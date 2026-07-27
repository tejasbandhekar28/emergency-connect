const jwt = require('jsonwebtoken');
const pool = require('../config/db');

/** Verifies the Bearer JWT and attaches `req.user`. */
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, blood_group, address, medical_notes, role FROM users WHERE id = ?',
      [payload.id]
    );
    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Account no longer exists' });
    }
    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

/** Restricts a route to admin users. Must run after authenticate. */
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
}

module.exports = { authenticate, adminOnly };
