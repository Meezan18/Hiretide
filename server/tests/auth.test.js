// tests/auth.test.js
// Run all tests with:  npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { makeApp, registerUser } from './helpers.js';

test('register returns a token and never returns the password hash', async () => {
  const { app } = makeApp();
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Asha', email: 'Asha@Example.com', password: 'password123' });

  assert.equal(res.status, 201);
  assert.ok(res.body.token);
  assert.equal(res.body.user.email, 'asha@example.com'); // stored lowercase
  assert.equal(res.body.user.password_hash, undefined);
});

test('register rejects a short password with a field error', async () => {
  const { app } = makeApp();
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Asha', email: 'asha@example.com', password: '123' });

  assert.equal(res.status, 400);
  assert.match(res.body.details.password, /at least 8/);
});

test('register rejects a duplicate email with 409', async () => {
  const { app } = makeApp();
  await registerUser(app, { email: 'same@example.com' });
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Other', email: 'same@example.com', password: 'password123' });

  assert.equal(res.status, 409);
});

test('login works with the right password and fails with the wrong one', async () => {
  const { app } = makeApp();
  await registerUser(app, { email: 'login@example.com', password: 'correct-horse' });

  const good = await request(app)
    .post('/api/auth/login')
    .send({ email: 'login@example.com', password: 'correct-horse' });
  assert.equal(good.status, 200);
  assert.ok(good.body.token);

  const bad = await request(app)
    .post('/api/auth/login')
    .send({ email: 'login@example.com', password: 'wrong-password' });
  assert.equal(bad.status, 401);
});

test('/me needs a valid token', async () => {
  const { app } = makeApp();
  const token = await registerUser(app);

  const noToken = await request(app).get('/api/auth/me');
  assert.equal(noToken.status, 401);

  const fakeToken = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');
  assert.equal(fakeToken.status, 401);

  const ok = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.name, 'Test User');
});
