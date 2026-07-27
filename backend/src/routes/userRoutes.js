const router = require('express').Router();
const user = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.put('/profile', user.updateProfile);
router.put('/password', user.changePassword);

module.exports = router;
