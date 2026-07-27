const pool = require('../config/db');
const { asyncHandler } = require('../middleware/error');
const { isEmail, isPhone, isNonEmpty, sanitize, badRequest } = require('../utils/validators');

const MAX_CONTACTS = 5;

/** GET /api/contacts */
exports.list = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT id, name, relation, phone, email FROM emergency_contacts WHERE user_id = ? ORDER BY id',
    [req.user.id]
  );
  res.json({ success: true, contacts: rows });
});

/** POST /api/contacts */
exports.create = asyncHandler(async (req, res) => {
  const { name, relation, phone, email } = req.body;
  if (!isNonEmpty(name)) throw badRequest('Contact name is required');
  if (!isNonEmpty(relation)) throw badRequest('Relation is required');
  if (!isPhone(phone)) throw badRequest('A valid phone number is required');
  if (!isEmail(email)) throw badRequest('A valid email is required (alerts are sent by email)');

  const [[{ count }]] = await pool.query(
    'SELECT COUNT(*) AS count FROM emergency_contacts WHERE user_id = ?',
    [req.user.id]
  );
  if (count >= MAX_CONTACTS) throw badRequest(`Maximum of ${MAX_CONTACTS} emergency contacts allowed`);

  const [result] = await pool.execute(
    'INSERT INTO emergency_contacts (user_id, name, relation, phone, email) VALUES (?, ?, ?, ?, ?)',
    [req.user.id, sanitize(name), sanitize(relation), phone.trim(), email.toLowerCase().trim()]
  );

  res.status(201).json({
    success: true,
    contact: { id: result.insertId, name, relation, phone, email },
  });
});

/** PUT /api/contacts/:id */
exports.update = asyncHandler(async (req, res) => {
  const { name, relation, phone, email } = req.body;
  if (!isNonEmpty(name)) throw badRequest('Contact name is required');
  if (!isPhone(phone)) throw badRequest('A valid phone number is required');
  if (!isEmail(email)) throw badRequest('A valid email is required');

  const [result] = await pool.execute(
    `UPDATE emergency_contacts SET name = ?, relation = ?, phone = ?, email = ?
     WHERE id = ? AND user_id = ?`,
    [sanitize(name), sanitize(relation), phone.trim(), email.toLowerCase().trim(), req.params.id, req.user.id]
  );
  if (!result.affectedRows) throw badRequest('Contact not found');

  res.json({ success: true, message: 'Contact updated' });
});

/** DELETE /api/contacts/:id */
exports.remove = asyncHandler(async (req, res) => {
  const [result] = await pool.execute(
    'DELETE FROM emergency_contacts WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id]
  );
  if (!result.affectedRows) throw badRequest('Contact not found');
  res.json({ success: true, message: 'Contact deleted' });
});
