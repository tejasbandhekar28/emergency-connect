const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { asyncHandler } = require('../middleware/error');
const { isEmail, isPhone, isNonEmpty, sanitize, badRequest } = require('../utils/validators');

const SALT_ROUNDS = 12;

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  bloodGroup: u.blood_group,
  address: u.address,
  medicalNotes: u.medical_notes,
  role: u.role,
});

/** POST /api/auth/register */
exports.register = asyncHandler(async (req, res) => {
  let { name, email, phone, password, bloodGroup, address, medicalNotes } = req.body;

  if (!isNonEmpty(name)) throw badRequest('Full name is required');
  if (!isEmail(email)) throw badRequest('A valid email is required');
  if (!isPhone(phone)) throw badRequest('A valid phone number is required');
  if (!password || password.length < 8) throw badRequest('Password must be at least 8 characters');

  email = email.toLowerCase().trim();

  // Duplicate email / phone checks
  const [dupes] = await pool.execute(
    'SELECT email, phone FROM users WHERE email = ? OR phone = ?',
    [email, phone]
  );
  if (dupes.some((d) => d.email === email)) throw badRequest('This email is already registered');
  if (dupes.some((d) => d.phone === phone)) throw badRequest('This phone number is already registered');

  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  const [result] = await pool.execute(
    `INSERT INTO users (name, email, phone, password, blood_group, address, medical_notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      sanitize(name), email, phone.trim(), hash,
      bloodGroup || null, sanitize(address) || null, sanitize(medicalNotes) || null,
    ]
  );

  await pool.execute('INSERT INTO activity_logs (user_id, action) VALUES (?, ?)', [
    result.insertId, 'REGISTER',
  ]);

  const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [result.insertId]);
  res.status(201).json({
    success: true,
    token: signToken(result.insertId),
    user: publicUser(rows[0]),
  });
});

/** POST /api/auth/login */
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!isEmail(email) || !isNonEmpty(password)) throw badRequest('Email and password are required');

  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [
    email.toLowerCase().trim(),
  ]);
  const user = rows[0];
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) {
    // Generic message: don't reveal which field was wrong
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  await pool.execute('INSERT INTO activity_logs (user_id, action) VALUES (?, ?)', [
    user.id, 'LOGIN',
  ]);

  res.json({ success: true, token: signToken(user.id), user: publicUser(user) });
});

/** GET /api/auth/me — restore session from a stored token */
exports.me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      bloodGroup: req.user.blood_group,
      address: req.user.address,
      medicalNotes: req.user.medical_notes,
      role: req.user.role,
    },
  });
});

/** POST /api/auth/forgot-password — always responds success (no user enumeration) */
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!isEmail(email)) throw badRequest('A valid email is required');

  // NOTE: A production implementation stores a hashed reset token and emails
  // a reset link. Kept minimal here; endpoint always responds identically.
  res.json({ success: true, message: 'If an account exists, a reset link has been sent' });
});
