const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.get('/', carController.list);
router.get('/:id', carController.get);
router.post('/', authenticate, requireAdmin, carController.create);
router.put('/:id', authenticate, requireAdmin, carController.update);
router.delete('/:id', authenticate, requireAdmin, carController.remove);

module.exports = router;