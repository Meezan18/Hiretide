// middleware/auth.js
// ---------------------------------------------------------------
// MIDDLEWARE = a function that runs BEFORE your route handler.
// It can inspect the request, add things to it, or stop it early.
//
// requireAuth checks that the request carries a valid login token:
//   Authorization: Bearer <token>
// If it does, it sets req.user = { id } and calls next().
// If not, it stops the request with 401 Unauthorized.
// ---------------------------------------------------------------
import jwt from 'jsonwebtoken';
import config from '../config.js';
import { HttpError } from '../utils/httpError.js';

export function signToken(userId) {
  // The token contains the user id ("sub" = subject), signed with our secret.
  // Anyone can READ a JWT, but nobody can CHANGE it without the secret.
  return jwt.sign({ sub: String(userId) }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

export function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Please log in');
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: Number(payload.sub) };
    next();
  } catch {
    // Expired, tampered with, or signed with a different secret
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }
}
