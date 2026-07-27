const router = require('express').Router();
const admin = require('../controllers/adminController');
const contactUs = require('../controllers/contactUsController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.use(authenticate, adminOnly);
router.get('/stats', admin.stats);
router.get('/users', admin.users);
router.delete('/users/:id', admin.deleteUser);
router.get('/alerts', admin.alerts);
router.get('/messages', contactUs.list);

module.exports = router;
