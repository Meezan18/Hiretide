// routes/applications.routes.js
// ---------------------------------------------------------------
// CRUD = Create, Read, Update, Delete: the four basic operations
// almost every app does on its data. In REST style each one maps
// to an HTTP method on a URL:
//
//   GET    /api/applications            list (filters: ?status=&search=)
//   GET    /api/applications/stats      counts for the dashboard
//   GET    /api/applications/:id        one application
//   POST   /api/applications            create
//   PATCH  /api/applications/:id        update some fields
//   DELETE /api/applications/:id        delete
//   POST   /api/applications/:id/match  score your resume against the job description
//
// SECURITY: every query includes "AND user_id = ?" so a user can
// only ever see or change THEIR OWN applications.
// ---------------------------------------------------------------
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { HttpError } from '../utils/httpError.js';
import { matchResume } from '../services/matcher.js';

export const STATUSES = ['wishlist', 'applied', 'online_test', 'interview', 'offer', 'rejected'];

// ---------- Validation schemas ----------

// Empty string from a form date input means "no date" -> store NULL
const optionalDate = z.preprocess(
  (value) => (value === '' ? null : value),
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD')
    .nullable(),
);

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || /^https?:\/\//i.test(v), 'Link must start with http:// or https://');

// All fields an application can have
const fields = {
  company: z.string().trim().min(1, 'Company is required').max(100),
  role: z.string().trim().min(1, 'Role is required').max(100),
  jobUrl: optionalUrl,
  location: z.string().trim().max(100),
  status: z.enum(STATUSES, { message: `Status must be one of: ${STATUSES.join(', ')}` }),
  appliedOn: optionalDate,
  followUpOn: optionalDate,
  jobDescription: z.string().max(20000, 'Job description is too long'),
  notes: z.string().max(5000, 'Notes are too long'),
};

// Create: company + role required, everything else optional
const createSchema = z.object({
  ...fields,
  jobUrl: fields.jobUrl.optional(),
  location: fields.location.optional(),
  status: fields.status.optional(),
  appliedOn: fields.appliedOn.optional(),
  followUpOn: fields.followUpOn.optional(),
  jobDescription: fields.jobDescription.optional(),
  notes: fields.notes.optional(),
});

// Update (PATCH): any subset of fields, but at least one
const updateSchema = z
  .object(fields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Send at least one field to update');

// JavaScript uses camelCase, SQL uses snake_case. This maps between them
// and doubles as a whitelist of columns that may be updated.
const COLUMN_FOR = {
  company: 'company',
  role: 'role',
  jobUrl: 'job_url',
  location: 'location',
  status: 'status',
  appliedOn: 'applied_on',
  followUpOn: 'follow_up_on',
  jobDescription: 'job_description',
  notes: 'notes',
};

// Database row (snake_case) -> API object (camelCase)
export function toApplication(row) {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    jobUrl: row.job_url,
    location: row.location,
    status: row.status,
    appliedOn: row.applied_on,
    followUpOn: row.follow_up_on,
    jobDescription: row.job_description,
    notes: row.notes,
    matchScore: row.match_score,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Today's date as 'YYYY-MM-DD' in the server's local time zone
function today() {
  return new Date().toLocaleDateString('en-CA');
}

export function applicationRoutes(db) {
  const router = Router();
  router.use(requireAuth);

  // Fetch one application that belongs to the current user, or throw 404.
  // (404, not 403, so we don't even reveal that someone else's id exists.)
  function findOwned(req) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Application not found');

    const row = db
      .prepare('SELECT * FROM applications WHERE id = ? AND user_id = ?')
      .get(id, req.user.id);
    if (!row) throw new HttpError(404, 'Application not found');
    return row;
  }

  // ----- LIST -----
  router.get('/', (req, res) => {
    const { status, search } = req.query;

    // Build the WHERE clause step by step. Values go in `params`,
    // never directly into the SQL string.
    let sql = 'SELECT * FROM applications WHERE user_id = ?';
    const params = [req.user.id];

    if (status) {
      if (!STATUSES.includes(status)) throw new HttpError(400, `Unknown status "${status}"`);
      sql += ' AND status = ?';
      params.push(status);
    }

    if (search && String(search).trim()) {
      sql += ' AND (company LIKE ? OR role LIKE ? OR location LIKE ?)';
      const pattern = `%${String(search).trim()}%`;
      params.push(pattern, pattern, pattern);
    }

    sql += ' ORDER BY updated_at DESC, id DESC';

    const rows = db.prepare(sql).all(...params);
    res.json(rows.map(toApplication));
  });

  // ----- STATS for the dashboard -----
  // Must be defined BEFORE '/:id', otherwise Express would treat
  // "stats" as an id. Route order matters!
  router.get('/stats', (req, res) => {
    // GROUP BY counts rows per status in a single query
    const rows = db
      .prepare('SELECT status, COUNT(*) AS count FROM applications WHERE user_id = ? GROUP BY status')
      .all(req.user.id);

    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const row of rows) byStatus[row.status] = row.count;
    const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

    // Follow-ups due today or earlier, for jobs still in progress
    const followUps = db
      .prepare(
        `SELECT * FROM applications
         WHERE user_id = ?
           AND follow_up_on IS NOT NULL
           AND follow_up_on <= ?
           AND status NOT IN ('offer', 'rejected')
         ORDER BY follow_up_on ASC`,
      )
      .all(req.user.id, today());

    // Of the jobs you actually applied to, how many got past the first stage?
    const applied = total - byStatus.wishlist;
    const progressed = byStatus.online_test + byStatus.interview + byStatus.offer;
    const responseRate = applied > 0 ? Math.round((progressed / applied) * 100) : 0;

    res.json({ total, byStatus, responseRate, followUpsDue: followUps.map(toApplication) });
  });

  // ----- READ ONE -----
  router.get('/:id', (req, res) => {
    res.json(toApplication(findOwned(req)));
  });

  // ----- CREATE -----
  router.post('/', validate(createSchema), (req, res) => {
    const b = req.body;
    const result = db
      .prepare(
        `INSERT INTO applications
           (user_id, company, role, job_url, location, status, applied_on, follow_up_on, job_description, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        req.user.id,
        b.company,
        b.role,
        b.jobUrl ?? '',
        b.location ?? '',
        b.status ?? 'applied',
        b.appliedOn ?? null,
        b.followUpOn ?? null,
        b.jobDescription ?? '',
        b.notes ?? '',
      );

    const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(toApplication(row));
  });

  // ----- UPDATE -----
  router.patch('/:id', validate(updateSchema), (req, res) => {
    const existing = findOwned(req);

    // Build "SET company = ?, status = ?" only for fields that were sent.
    // Column names come from our whitelist (COLUMN_FOR), never from the user.
    const sets = [];
    const params = [];
    for (const [key, value] of Object.entries(req.body)) {
      sets.push(`${COLUMN_FOR[key]} = ?`);
      params.push(value);
    }

    // If the job description changed, the old match score is out of date
    if ('jobDescription' in req.body && req.body.jobDescription !== existing.job_description) {
      sets.push('match_score = NULL');
    }

    sets.push("updated_at = datetime('now')");

    db.prepare(`UPDATE applications SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`).run(
      ...params,
      existing.id,
      req.user.id,
    );

    const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(existing.id);
    res.json(toApplication(row));
  });

  // ----- DELETE -----
  router.delete('/:id', (req, res) => {
    const existing = findOwned(req);
    db.prepare('DELETE FROM applications WHERE id = ? AND user_id = ?').run(existing.id, req.user.id);
    // 204 No Content: success, nothing to send back
    res.status(204).end();
  });

  // ----- MATCH resume vs job description -----
  router.post('/:id/match', async (req, res) => {
    const application = findOwned(req);
    const user = db.prepare('SELECT resume_text FROM users WHERE id = ?').get(req.user.id);

    if (!user.resume_text.trim()) {
      throw new HttpError(400, 'Add your resume on the Profile page first');
    }
    if (!application.job_description.trim()) {
      throw new HttpError(400, 'Paste the job description into this application first');
    }

    const useAi = req.body?.useAi !== false;
    const result = await matchResume(user.resume_text, application.job_description, { useAi });

    // Remember the score so the list page can show it
    db.prepare('UPDATE applications SET match_score = ? WHERE id = ?').run(result.score, application.id);

    res.json(result);
  });

  return router;
}
