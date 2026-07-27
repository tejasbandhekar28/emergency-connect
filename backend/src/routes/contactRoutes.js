const router = require('express').Router();
const contact = require('../controllers/contactController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', contact.list);
router.post('/', contact.create);
router.put('/:id', contact.update);
router.delete('/:id', contact.remove);

module.exports = router;
