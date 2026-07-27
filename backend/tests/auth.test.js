const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, db } = require('./helpers/mockApp');

beforeEach(() => db.reset());

test('GET /api/health returns success', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
});

test('unknown route returns 404 JSON', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

test('register rejects invalid email', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'A', email: 'not-an-email', phone: '+919876543210', password: 'password123',
  });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /valid email/i);
});

test('register rejects short password', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'A', email: 'a@b.com', phone: '+919876543210', password: 'short',
  });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /8 characters/i);
});

test('register rejects duplicate email', async () => {
  db.next([{ email: 'a@b.com', phone: '+911111111111' }]); // dupe lookup
  const res = await request(app).post('/api/auth/register').send({
    name: 'A', email: 'a@b.com', phone: '+919876543210', password: 'password123',
  });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /already registered/i);
});

test('register succeeds and returns a token', async () => {
  db.next([]);                       // dupe check — none found
  db.next({ insertId: 7 });          // INSERT users (mysql2 result object)
  db.next({});                       // activity log
  db.next([{
    id: 7, name: 'A', email: 'a@b.com', phone: '+919876543210',
    blood_group: null, address: null, medical_notes: null, role: 'user',
  }]);                               // SELECT new user
  const res = await request(app).post('/api/auth/register').send({
    name: 'A', email: 'a@b.com', phone: '+919876543210', password: 'password123',
  });
  assert.equal(res.status, 201);
  assert.ok(res.body.token, 'expected a JWT');
  assert.equal(res.body.user.email, 'a@b.com');
});

test('login rejects wrong credentials with generic message', async () => {
  db.next([]); // no user found
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'ghost@example.com', password: 'whatever123' });
  assert.equal(res.status, 401);
  assert.match(res.body.message, /invalid email or password/i);
});

test('GET /api/auth/me requires a token', async () => {
  const res = await request(app).get('/api/auth/me');
  assert.equal(res.status, 401);
});
