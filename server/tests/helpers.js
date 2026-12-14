// tests/helpers.js
// ---------------------------------------------------------------
// Shared setup for tests. Every test gets a brand-new in-memory
// database, so tests never affect each other or your real data.
// ---------------------------------------------------------------
import request from 'supertest';
import { openDatabase } from '../src/db/database.js';
import { createApp } from '../src/app.js';

export function makeApp() {
  const db = openDatabase(':memory:', { silent: true });
  const app = createApp({ db, logRequests: false });
  return { app, db };
}

/** Register a user and return their token, for tests that need to be logged in. */
export async function registerUser(app, overrides = {}) {
  const body = { name: 'Test User', email: 'test@example.com', password: 'password123', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  if (res.status !== 201) throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.token;
}
