const router = require('express').Router();
const alert = require('../controllers/alertController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', alert.list);
router.post('/', alert.create);
router.delete('/:id', alert.remove);

module.exports = router;
