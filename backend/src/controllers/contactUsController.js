const pool = require('../config/db');
const transporter = require('../config/mailer');
const { asyncHandler } = require('../middleware/error');
const { isEmail, isNonEmpty, sanitize, badRequest } = require('../utils/validators');

/**
 * POST /api/contact-us — public contact form.
 * Stores the message and (best-effort) forwards it to the support inbox.
 */
exports.submit = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;

  if (!isNonEmpty(name)) throw badRequest('Name is required');
  if (!isEmail(email)) throw badRequest('A valid email is required');
  if (!isNonEmpty(message) || message.trim().length < 10)
    throw badRequest('Message must be at least 10 characters');

  await pool.execute(
    'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
    [sanitize(name), email.toLowerCase().trim(), sanitize(message)]
  );

  // Best-effort email to support — never fail the request because of SMTP
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: process.env.SMTP_USER,
      subject: `📩 Contact form — ${sanitize(name)}`,
      html: `<p><strong>From:</strong> ${sanitize(name)} (${email})</p><p>${sanitize(message)}</p>`,
    });
  } catch (e) {
    console.warn('[contact-us] mail forward failed:', e.message);
  }

  res.status(201).json({ success: true, message: 'Message received. We will get back to you soon!' });
});

/** GET /api/admin/messages — admin can review contact messages. */
exports.list = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, name, email, message, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 200'
  );
  res.json({ success: true, messages: rows });
});
