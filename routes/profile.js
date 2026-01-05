const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const profileController = require('../controllers/profileController');

router.get('/', authenticate, profileController.me);

module.exports = router;