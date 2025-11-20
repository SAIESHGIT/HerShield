const express = require('express');
const router = express.Router();
const { sendMessage, getMessages } = require('../controllers/messageController');
const verifyToken = require('../middleware/verifyToken');

router.post('/', verifyToken, sendMessage);
router.get('/:userId', verifyToken, getMessages);

module.exports = router;