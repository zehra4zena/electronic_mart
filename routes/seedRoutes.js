const express = require('express');
const router = express.Router();
const seedController = require('../controllers/seedController');

// POST /api/seed - creates sample products if they don't exist
router.post('/', seedController.seed);

module.exports = router;
