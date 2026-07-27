const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const contactUs = require('../controllers/contactUsController');

// Spam protection for the public form
const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages. Please try again later.' },
});

router.post('/', formLimiter, contactUs.submit);

module.exports = router;
