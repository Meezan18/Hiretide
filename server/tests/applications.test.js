// tests/applications.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { makeApp, registerUser } from './helpers.js';

// Small helper so each test reads like a story
async function setup() {
  const { app, db } = makeApp();
  const token = await registerUser(app);
  const api = {
    get: (url) => request(app).get(url).set('Authorization', `Bearer ${token}`),
    post: (url, body) => request(app).post(url).set('Authorization', `Bearer ${token}`).send(body),
    patch: (url, body) => request(app).patch(url).set('Authorization', `Bearer ${token}`).send(body),
    put: (url, body) => request(app).put(url).set('Authorization', `Bearer ${token}`).send(body),
    delete: (url) => request(app).delete(url).set('Authorization', `Bearer ${token}`),
  };
  return { app, db, api };
}

test('create, read, update and delete an application', async () => {
  const { api } = await setup();

  const created = await api.post('/api/applications', { company: 'Acme', role: 'SDE-1' });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'applied'); // default status
  const id = created.body.id;

  const fetched = await api.get(`/api/applications/${id}`);
  assert.equal(fetched.body.company, 'Acme');

  const updated = await api.patch(`/api/applications/${id}`, { status: 'interview', notes: 'Round 1 on Monday' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.status, 'interview');
  assert.equal(updated.body.company, 'Acme'); // untouched fields stay the same

  const deleted = await api.delete(`/api/applications/${id}`);
  assert.equal(deleted.status, 204);

  const gone = await api.get(`/api/applications/${id}`);
  assert.equal(gone.status, 404);
});

test('company and role are required', async () => {
  const { api } = await setup();
  const res = await api.post('/api/applications', { company: '  ' });
  assert.equal(res.status, 400);
  assert.ok(res.body.details.company);
  assert.ok(res.body.details.role);
});

test('invalid status and date formats are rejected', async () => {
  const { api } = await setup();
  const res = await api.post('/api/applications', {
    company: 'Acme',
    role: 'SDE',
    status: 'hired',
    appliedOn: '12/01/2026',
  });
  assert.equal(res.status, 400);
  assert.ok(res.body.details.status);
  assert.ok(res.body.details.appliedOn);
});

test('an empty date from a form is stored as null', async () => {
  const { api } = await setup();
  const res = await api.post('/api/applications', { company: 'Acme', role: 'SDE', appliedOn: '' });
  assert.equal(res.status, 201);
  assert.equal(res.body.appliedOn, null);
});

test('list can filter by status and search text', async () => {
  const { api } = await setup();
  await api.post('/api/applications', { company: 'Acme', role: 'Frontend Dev', status: 'applied' });
  await api.post('/api/applications', { company: 'Globex', role: 'Backend Dev', status: 'interview' });
  await api.post('/api/applications', { company: 'Initech', role: 'Data Analyst', status: 'interview' });

  const interviews = await api.get('/api/applications?status=interview');
  assert.equal(interviews.body.length, 2);

  const devs = await api.get('/api/applications?search=dev');
  assert.deepEqual(devs.body.map((a) => a.company).sort(), ['Acme', 'Globex']);
});

test('users cannot see or change each other\'s applications', async () => {
  const { app, api } = await setup();
  const mine = await api.post('/api/applications', { company: 'Secret Co', role: 'SDE' });

  const otherToken = await registerUser(app, { email: 'other@example.com' });
  const asOther = (req) => req.set('Authorization', `Bearer ${otherToken}`);

  const list = await asOther(request(app).get('/api/applications'));
  assert.equal(list.body.length, 0);

  const read = await asOther(request(app).get(`/api/applications/${mine.body.id}`));
  assert.equal(read.status, 404);

  const del = await asOther(request(app).delete(`/api/applications/${mine.body.id}`));
  assert.equal(del.status, 404);
});

test('stats count applications by status and calculate response rate', async () => {
  const { api } = await setup();
  await api.post('/api/applications', { company: 'A', role: 'x', status: 'wishlist' });
  await api.post('/api/applications', { company: 'B', role: 'x', status: 'applied' });
  await api.post('/api/applications', { company: 'C', role: 'x', status: 'interview' });
  await api.post('/api/applications', { company: 'D', role: 'x', status: 'rejected' });
  await api.post('/api/applications', { company: 'E', role: 'x', status: 'applied', followUpOn: '2020-01-01' });

  const res = await api.get('/api/applications/stats');
  assert.equal(res.status, 200);
  assert.equal(res.body.total, 5);
  assert.equal(res.body.byStatus.applied, 2);
  // 4 applied-to jobs (wishlist excluded), 1 progressed -> 25%
  assert.equal(res.body.responseRate, 25);
  assert.equal(res.body.followUpsDue.length, 1);
  assert.equal(res.body.followUpsDue[0].company, 'E');
});

test('match scores resume against job description and saves the score', async () => {
  const { api } = await setup();
  const created = await api.post('/api/applications', {
    company: 'Acme',
    role: 'Full Stack',
    jobDescription: 'Must know React, Node.js and PostgreSQL. Docker is a plus.',
  });

  // No resume yet -> helpful 400
  const noResume = await api.post(`/api/applications/${created.body.id}/match`, { useAi: false });
  assert.equal(noResume.status, 400);

  await api.put('/api/profile', { name: 'Test User', resumeText: 'Projects in React and Node.js' });

  const res = await api.post(`/api/applications/${created.body.id}/match`, { useAi: false });
  assert.equal(res.status, 200);
  assert.equal(res.body.method, 'keyword');
  assert.ok(res.body.missingSkills.includes('PostgreSQL'));

  const saved = await api.get(`/api/applications/${created.body.id}`);
  assert.equal(saved.body.matchScore, res.body.score);
});

test('changing the job description clears the old match score', async () => {
  const { api } = await setup();
  await api.put('/api/profile', { name: 'Test User', resumeText: 'React' });
  const created = await api.post('/api/applications', { company: 'A', role: 'x', jobDescription: 'React' });
  await api.post(`/api/applications/${created.body.id}/match`, { useAi: false });

  const updated = await api.patch(`/api/applications/${created.body.id}`, { jobDescription: 'Java and Spring Boot' });
  assert.equal(updated.body.matchScore, null);
});

test('broken JSON gets a clear 400, not a crash', async () => {
  const { api } = await setup();
  const res = await api
    .post('/api/applications')
    .set('Content-Type', 'application/json')
    .send('{"company": "Acme",');
  assert.equal(res.status, 400);
  assert.match(res.body.error, /not valid JSON/);
});
