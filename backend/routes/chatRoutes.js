const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { sendMessage, getMessages } = require('../controllers/chatController');

router.post('/send', verifyToken, sendMessage);
router.get('/:withUser', verifyToken, getMessages);

module.exports = router;