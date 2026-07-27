const pool = require('../config/db');
const { asyncHandler } = require('../middleware/error');
const { badRequest } = require('../utils/validators');

/** GET /api/admin/stats */
exports.stats = asyncHandler(async (req, res) => {
  const [[{ totalUsers }]] = await pool.query(
    "SELECT COUNT(*) AS totalUsers FROM users WHERE role = 'user'"
  );
  const [[{ totalAlerts }]] = await pool.query(
    'SELECT COUNT(*) AS totalAlerts FROM emergency_alerts'
  );
  const [[{ alertsThisWeek }]] = await pool.query(
    'SELECT COUNT(*) AS alertsThisWeek FROM emergency_alerts WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
  );
  const [[{ emailsSent }]] = await pool.query(
    "SELECT COUNT(*) AS emailsSent FROM notification_logs WHERE email_status = 'sent'"
  );
  const [recentAlerts] = await pool.query(
    `SELECT a.id, a.status, a.created_at, u.name AS user_name
     FROM emergency_alerts a JOIN users u ON u.id = a.user_id
     ORDER BY a.created_at DESC LIMIT 8`
  );

  res.json({ success: true, totalUsers, totalAlerts, alertsThisWeek, emailsSent, recentAlerts });
});

/** GET /api/admin/users */
exports.users = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, phone, blood_group, created_at
     FROM users WHERE role = 'user' ORDER BY created_at DESC`
  );
  res.json({ success: true, users: rows });
});

/** DELETE /api/admin/users/:id — cascades to contacts/alerts/logs */
exports.deleteUser = asyncHandler(async (req, res) => {
  if (Number(req.params.id) === req.user.id) throw badRequest('You cannot delete your own account');
  const [result] = await pool.execute("DELETE FROM users WHERE id = ? AND role = 'user'", [
    req.params.id,
  ]);
  if (!result.affectedRows) throw badRequest('User not found');
  res.json({ success: true, message: 'User deleted' });
});

/** GET /api/admin/alerts */
exports.alerts = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.id, a.latitude, a.longitude, a.status, a.created_at, u.name AS user_name
     FROM emergency_alerts a JOIN users u ON u.id = a.user_id
     ORDER BY a.created_at DESC LIMIT 500`
  );
  res.json({ success: true, alerts: rows });
});
