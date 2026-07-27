/**
 * Test helper — mocks the MySQL pool and the Nodemailer transporter
 * BEFORE the app is required, so integration tests run without a
 * database or SMTP server.
 *
 * Usage:  const { app, db } = require('./helpers/mockApp');
 */
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';

const path = require('path');

/* ── Mock DB pool ──────────────────────────────────────── */
const db = {
  // Queue of results returned by successive execute/query calls
  _queue: [],
  /** Push the next result set: db.next([rows]) or db.next([rows, fields]) */
  next(rows, meta) {
    this._queue.push([rows, meta]);
  },
  reset() {
    this._queue = [];
    this.calls = [];
  },
  calls: [],
  async execute(sql, params) {
    this.calls.push({ sql, params });
    return this._queue.length ? this._queue.shift() : [[], undefined];
  },
  async query(sql, params) {
    this.calls.push({ sql, params });
    return this._queue.length ? this._queue.shift() : [[], undefined];
  },
};

/* ── Mock mailer ───────────────────────────────────────── */
const mailer = {
  sent: [],
  async sendMail(opts) {
    this.sent.push(opts);
    return { messageId: 'test' };
  },
  reset() {
    this.sent = [];
  },
};

/* Inject mocks into the require cache before loading the app */
const dbPath = path.resolve(__dirname, '../../src/config/db.js');
const mailerPath = path.resolve(__dirname, '../../src/config/mailer.js');
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: db };
require.cache[mailerPath] = { id: mailerPath, filename: mailerPath, loaded: true, exports: mailer };

const app = require('../../src/server');
const jwt = require('jsonwebtoken');

/** Create a signed JWT for a given user id. */
const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h' });

/** Standard user row as stored in MySQL. */
const userRow = (over = {}) => ({
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  phone: '+919876543210',
  blood_group: 'O+',
  address: 'Mumbai',
  medical_notes: null,
  role: 'user',
  ...over,
});

module.exports = { app, db, mailer, tokenFor, userRow };
