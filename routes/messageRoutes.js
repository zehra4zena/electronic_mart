const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { authRequired } = require('../middleware/auth');

router.post('/', authRequired, messageController.send);
router.get('/conversation', authRequired, messageController.conversation);

module.exports = router;
