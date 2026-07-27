const pool = require('../config/db');
const transporter = require('../config/mailer');
const { asyncHandler } = require('../middleware/error');
const { isLat, isLng, badRequest } = require('../utils/validators');

/** Build the emergency email HTML sent to each contact. */
function buildAlertEmail({ user, contact, latitude, longitude, when }) {
  const mapLink = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;border:1px solid #eee;border-radius:12px;overflow:hidden">
    <div style="background:#dc2626;color:#fff;padding:24px;text-align:center">
      <h1 style="margin:0;font-size:22px">🚨 EMERGENCY ALERT</h1>
      <p style="margin:8px 0 0;opacity:.9">Sent via Emergency Connect</p>
    </div>
    <div style="padding:24px;color:#333;line-height:1.6">
      <p>Dear <strong>${contact.name}</strong>,</p>
      <p><strong style="color:#dc2626">${user.name}</strong> has triggered an emergency alert and may need immediate help.</p>
      <table style="width:100%;font-size:14px;border-collapse:collapse">
        <tr><td style="padding:6px 0;color:#888">Time</td><td style="padding:6px 0"><strong>${when}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#888">Phone</td><td style="padding:6px 0"><strong>${user.phone || 'Not provided'}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#888">Blood group</td><td style="padding:6px 0"><strong>${user.blood_group || 'Not provided'}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#888">Medical notes</td><td style="padding:6px 0"><strong>${user.medical_notes || 'None'}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#888">Coordinates</td><td style="padding:6px 0"><strong>${latitude}, ${longitude}</strong></td></tr>
      </table>
      <a href="${mapLink}"
         style="display:block;background:#dc2626;color:#fff;text-decoration:none;text-align:center;padding:14px;border-radius:8px;margin:20px 0;font-weight:bold">
        📍 VIEW LIVE LOCATION ON MAP
      </a>
      <p style="font-size:13px;color:#888">Please try calling ${user.name} immediately. If unreachable, contact local emergency services (108 / 112) and share the location above.</p>
    </div>
  </div>`;
}

/** POST /api/alerts — the SOS endpoint. */
exports.create = asyncHandler(async (req, res) => {
  const latitude = Number(req.body.latitude);
  const longitude = Number(req.body.longitude);
  if (!isLat(latitude) || !isLng(longitude)) throw badRequest('Valid GPS coordinates are required');

  // 1. Save the alert immediately (status: pending)
  const [result] = await pool.execute(
    'INSERT INTO emergency_alerts (user_id, latitude, longitude, status) VALUES (?, ?, ?, ?)',
    [req.user.id, latitude, longitude, 'pending']
  );
  const alertId = result.insertId;

  await pool.execute('INSERT INTO activity_logs (user_id, action) VALUES (?, ?)', [
    req.user.id, 'SOS_TRIGGERED',
  ]);

  // 2. Load the user's emergency contacts
  const [contacts] = await pool.execute(
    'SELECT name, email FROM emergency_contacts WHERE user_id = ?',
    [req.user.id]
  );

  // 3. Send emails in parallel — speed matters here
  const when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  let sentCount = 0;

  if (contacts.length) {
    const results = await Promise.allSettled(
      contacts.map((contact) =>
        transporter.sendMail({
          from: process.env.MAIL_FROM || process.env.SMTP_USER,
          to: contact.email,
          subject: `🚨 EMERGENCY — ${req.user.name} needs help!`,
          html: buildAlertEmail({ user: req.user, contact, latitude, longitude, when }),
        })
      )
    );
    sentCount = results.filter((r) => r.status === 'fulfilled').length;

    // Log each notification attempt
    await Promise.all(
      results.map((r) =>
        pool.execute(
          'INSERT INTO notification_logs (user_id, alert_id, email_status) VALUES (?, ?, ?)',
          [req.user.id, alertId, r.status === 'fulfilled' ? 'sent' : 'failed']
        )
      )
    );
  }

  // 4. Update alert status
  const status = contacts.length === 0 ? 'sent' : sentCount > 0 ? 'sent' : 'failed';
  await pool.execute('UPDATE emergency_alerts SET status = ? WHERE id = ?', [status, alertId]);

  const [rows] = await pool.execute('SELECT * FROM emergency_alerts WHERE id = ?', [alertId]);
  res.status(201).json({
    success: true,
    message:
      contacts.length === 0
        ? 'Alert saved — add emergency contacts to notify people automatically'
        : `Alert sent to ${sentCount} of ${contacts.length} contacts`,
    alert: rows[0],
    notified: sentCount,
  });
});

/** GET /api/alerts?limit=n */
exports.list = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 100, 200);
  const [rows] = await pool.query(
    'SELECT id, latitude, longitude, status, created_at FROM emergency_alerts WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
    [req.user.id, limit]
  );
  res.json({ success: true, alerts: rows });
});

/** DELETE /api/alerts/:id */
exports.remove = asyncHandler(async (req, res) => {
  const [result] = await pool.execute(
    'DELETE FROM emergency_alerts WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id]
  );
  if (!result.affectedRows) throw badRequest('Alert not found');
  res.json({ success: true, message: 'Alert record deleted' });
});
