// middleware/errorHandler.js
// ---------------------------------------------------------------
// Express calls this whenever a route throws an error.
// It is the ONE place that decides what the client sees when
// something goes wrong, so error responses are always consistent:
//
//   { "error": "message", "details": { ...optional } }
//
// Express knows this is an error handler because it has FOUR
// parameters (err, req, res, next).
// ---------------------------------------------------------------
import { HttpError } from '../utils/httpError.js';

// Unknown URL under /api  ->  404
export function notFound(req, res) {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Errors we threw on purpose (validation, not found, unauthorized...)
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  // The client sent broken JSON, e.g. {"company": "Acme",}
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }

  // Anything else is a bug in OUR code. Log everything for debugging,
  // but don't leak internal details (stack traces, SQL) to the client.
  console.error('[error]', req.method, req.originalUrl, err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
}
