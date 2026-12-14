// app.js
// ---------------------------------------------------------------
// Builds the Express application: middleware + routes + error handling.
//
// It receives the database as a parameter ("dependency injection")
// instead of opening it itself. That's why tests can pass in a fresh
// in-memory database and never touch your real data.
//
// The order of app.use(...) calls matters: each request flows
// through them top to bottom.
// ---------------------------------------------------------------
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { authRoutes } from './routes/auth.routes.js';
import { profileRoutes } from './routes/profile.routes.js';
import { applicationRoutes } from './routes/applications.routes.js';

const CLIENT_DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');

/**
 * @param {{ db: import('node:sqlite').DatabaseSync, logRequests?: boolean }} deps
 */
export function createApp({ db, logRequests = true }) {
  const app = express();

  // 1. Log every request (turned off in tests to keep output clean)
  if (logRequests) app.use(requestLogger);

  // 2. CORS: allows a frontend on another address to call this API
  app.use(cors());

  // 3. Parse JSON request bodies into req.body (with a size limit)
  app.use(express.json({ limit: '200kb' }));

  // 4. API routes
  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes(db));
  app.use('/api/profile', profileRoutes(db));
  app.use('/api/applications', applicationRoutes(db));

  // 5. Unknown /api URLs -> 404 JSON
  app.use('/api', notFound);

  // 6. In production, also serve the built React app from client/dist,
  //    so the whole project can be deployed as ONE service.
  if (fs.existsSync(CLIENT_DIST)) {
    app.use(express.static(CLIENT_DIST));
    // Any other GET (e.g. /applications/5) returns index.html and
    // React Router decides which page to show.
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      res.sendFile(path.join(CLIENT_DIST, 'index.html'));
    });
  }

  // 7. Error handler: must be LAST
  app.use(errorHandler);

  return app;
}
