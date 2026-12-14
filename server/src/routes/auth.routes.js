// routes/auth.routes.js
// ---------------------------------------------------------------
// Sign up, log in, and "who am I?".
//
//   POST /api/auth/register   { name, email, password } -> { token, user }
//   POST /api/auth/login      { email, password }       -> { token, user }
//   GET  /api/auth/me         (needs token)             -> { user }
// ---------------------------------------------------------------
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/httpError.js';

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

// Only send safe fields to the client - never password_hash!
export function toPublicUser(row) {
  return { id: row.id, name: row.name, email: row.email, createdAt: row.created_at };
}

export function authRoutes(db) {
  const router = Router();

  router.post('/register', validate(registerSchema), (req, res) => {
    const { name, email, password } = req.body;

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      // 409 Conflict: the request is valid, but clashes with existing data
      throw new HttpError(409, 'An account with this email already exists');
    }

    // bcrypt turns the password into a one-way hash. Even if someone
    // steals the database, they cannot get the original passwords back.
    // The "10" is the cost: higher = slower to crack (and slower to compute).
    const passwordHash = bcrypt.hashSync(password, 10);

    // "?" placeholders = PARAMETERISED QUERY. The database treats the
    // values as plain data, which makes SQL injection impossible.
    // Never build SQL by gluing strings: `... VALUES ('${name}')` is dangerous.
    const result = db
      .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
      .run(name, email, passwordHash);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);

    // 201 Created
    res.status(201).json({ token: signToken(user.id), user: toPublicUser(user) });
  });

  router.post('/login', validate(loginSchema), (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    // Same message for "no such email" and "wrong password", so attackers
    // can't use the login form to discover which emails are registered.
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      throw new HttpError(401, 'Invalid email or password');
    }

    res.json({ token: signToken(user.id), user: toPublicUser(user) });
  });

  router.get('/me', requireAuth, (req, res) => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!user) throw new HttpError(401, 'Account not found. Please log in again.');
    res.json({ user: toPublicUser(user) });
  });

  return router;
}
