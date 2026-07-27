const router = require('express').Router();
const hospital = require('../controllers/hospitalController');
const { authenticate } = require('../middleware/auth');

router.get('/nearby', authenticate, hospital.nearby);

module.exports = router;
