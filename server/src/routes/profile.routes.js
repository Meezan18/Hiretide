// routes/profile.routes.js
// ---------------------------------------------------------------
// Your profile: name and resume text (used by the matcher).
//
//   GET /api/profile   -> { name, email, resumeText }
//   PUT /api/profile   { name, resumeText } -> same
// ---------------------------------------------------------------
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  resumeText: z.string().max(30000, 'Resume is too long (max 30,000 characters)'),
});

function toProfile(row) {
  return { name: row.name, email: row.email, resumeText: row.resume_text };
}

export function profileRoutes(db) {
  const router = Router();

  // Every route in this file needs a logged-in user
  router.use(requireAuth);

  router.get('/', (req, res) => {
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json(toProfile(row));
  });

  router.put('/', validate(profileSchema), (req, res) => {
    db.prepare('UPDATE users SET name = ?, resume_text = ? WHERE id = ?').run(
      req.body.name,
      req.body.resumeText,
      req.user.id,
    );
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json(toProfile(row));
  });

  return router;
}
