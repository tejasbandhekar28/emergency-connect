require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const contactRoutes = require('./routes/contactRoutes');
const alertRoutes = require('./routes/alertRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const adminRoutes = require('./routes/adminRoutes');
const contactUsRoutes = require('./routes/contactUsRoutes');
const { errorHandler, notFound } = require('./middleware/error');

const app = express();

/* ── Security & parsing middleware ─────────────────────── */
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim());
app.use(
  cors({
    origin(origin, cb) {
      // Allow tools like curl/Postman (no origin) and whitelisted origins
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

// Global rate limit
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

/* ── Routes ────────────────────────────────────────────── */
app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'Emergency Connect API is running', time: new Date().toISOString() })
);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact-us', contactUsRoutes);

/* ── Errors ────────────────────────────────────────────── */
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
// Don't bind a port during automated tests (supertest manages its own)
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚑 Emergency Connect API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
