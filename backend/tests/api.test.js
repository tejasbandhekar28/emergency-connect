const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, db, mailer, tokenFor, userRow } = require('./helpers/mockApp');

beforeEach(() => { db.reset(); mailer.reset(); });

const auth = (req) => req.set('Authorization', `Bearer ${tokenFor(1)}`);

/* ── Contacts ─────────────────────────────────────────── */

test('contacts require authentication', async () => {
  const res = await request(app).get('/api/contacts');
  assert.equal(res.status, 401);
});

test('contact create enforces the 5-contact limit', async () => {
  db.next([userRow()]);        // auth lookup
  db.next([{ count: 5 }]);     // COUNT(*)
  const res = await auth(request(app).post('/api/contacts')).send({
    name: 'Mom', relation: 'Mother', phone: '+919876500002', email: 'mom@example.com',
  });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /maximum of 5/i);
});

test('contact create validates email', async () => {
  db.next([userRow()]);
  const res = await auth(request(app).post('/api/contacts')).send({
    name: 'Mom', relation: 'Mother', phone: '+919876500002', email: 'bad-email',
  });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /valid email/i);
});

test('contact create succeeds under the limit', async () => {
  db.next([userRow()]);        // auth
  db.next([{ count: 2 }]);     // COUNT(*)
  db.next({ insertId: 9 });    // INSERT (mysql2 returns a result object)
  const res = await auth(request(app).post('/api/contacts')).send({
    name: 'Mom', relation: 'Mother', phone: '+919876500002', email: 'mom@example.com',
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.contact.id, 9);
});

/* ── Alerts (SOS) ─────────────────────────────────────── */

test('SOS rejects invalid coordinates', async () => {
  db.next([userRow()]);
  const res = await auth(request(app).post('/api/alerts')).send({ latitude: 999, longitude: 0 });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /coordinates/i);
});

test('SOS saves the alert and emails every contact', async () => {
  db.next([userRow()]);                                 // auth
  db.next({ insertId: 42 });                            // INSERT alert
  db.next({});                                          // activity log
  db.next([                                             // contacts
    { name: 'Mom', email: 'mom@example.com' },
    { name: 'Bro', email: 'bro@example.com' },
  ]);
  db.next([{}]);                                        // notification log 1
  db.next([{}]);                                        // notification log 2
  db.next({});                                          // UPDATE status
  db.next([{ id: 42, latitude: 19.076, longitude: 72.8777, status: 'sent' }]); // SELECT alert

  const res = await auth(request(app).post('/api/alerts')).send({
    latitude: 19.076, longitude: 72.8777,
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.notified, 2);
  assert.equal(mailer.sent.length, 2);
  assert.match(mailer.sent[0].subject, /EMERGENCY/);
  assert.match(mailer.sent[0].html, /openstreetmap\.org/);
});

/* ── Admin guard ──────────────────────────────────────── */

test('admin routes reject non-admin users', async () => {
  db.next([userRow({ role: 'user' })]);
  const res = await auth(request(app).get('/api/admin/stats'));
  assert.equal(res.status, 403);
});

/* ── Contact form ─────────────────────────────────────── */

test('contact-us validates message length', async () => {
  const res = await request(app).post('/api/contact-us').send({
    name: 'A', email: 'a@b.com', message: 'short',
  });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /10 characters/i);
});

test('contact-us stores valid submissions', async () => {
  db.next({ insertId: 1 }); // INSERT message
  const res = await request(app).post('/api/contact-us').send({
    name: 'Asha', email: 'asha@example.com', message: 'I love this project, well done!',
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
});
