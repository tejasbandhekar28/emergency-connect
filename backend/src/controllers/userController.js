const bcrypt = require('bcrypt');
const pool = require('../config/db');
const { asyncHandler } = require('../middleware/error');
const { isPhone, isNonEmpty, sanitize, badRequest } = require('../utils/validators');

/** PUT /api/users/profile */
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, bloodGroup, address, medicalNotes } = req.body;

  if (!isNonEmpty(name)) throw badRequest('Name is required');
  if (phone && !isPhone(phone)) throw badRequest('Enter a valid phone number');

  // Duplicate phone check (excluding self)
  if (phone) {
    const [dupes] = await pool.execute('SELECT id FROM users WHERE phone = ? AND id != ?', [
      phone.trim(), req.user.id,
    ]);
    if (dupes.length) throw badRequest('This phone number is already in use');
  }

  await pool.execute(
    `UPDATE users SET name = ?, phone = ?, blood_group = ?, address = ?, medical_notes = ?
     WHERE id = ?`,
    [
      sanitize(name), phone?.trim() || null, bloodGroup || null,
      sanitize(address) || null, sanitize(medicalNotes) || null, req.user.id,
    ]
  );

  await pool.execute('INSERT INTO activity_logs (user_id, action) VALUES (?, ?)', [
    req.user.id, 'UPDATE_PROFILE',
  ]);

  const [rows] = await pool.execute(
    'SELECT id, name, email, phone, blood_group, address, medical_notes, role FROM users WHERE id = ?',
    [req.user.id]
  );
  const u = rows[0];
  res.json({
    success: true,
    user: {
      id: u.id, name: u.name, email: u.email, phone: u.phone,
      bloodGroup: u.blood_group, address: u.address, medicalNotes: u.medical_notes, role: u.role,
    },
  });
});

/** PUT /api/users/password */
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!isNonEmpty(currentPassword)) throw badRequest('Current password is required');
  if (!newPassword || newPassword.length < 8) throw badRequest('New password must be at least 8 characters');

  const [rows] = await pool.execute('SELECT password FROM users WHERE id = ?', [req.user.id]);
  const ok = await bcrypt.compare(currentPassword, rows[0].password);
  if (!ok) throw badRequest('Current password is incorrect');

  const hash = await bcrypt.hash(newPassword, 12);
  await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hash, req.user.id]);
  await pool.execute('INSERT INTO activity_logs (user_id, action) VALUES (?, ?)', [
    req.user.id, 'CHANGE_PASSWORD',
  ]);

  res.json({ success: true, message: 'Password updated' });
});
