const express = require('express');
const router = express.Router();
const { createAlert, getAlerts, resolveAlert } = require('../controllers/alertController');
const verifyToken = require('../middleware/verifyToken');

router.post('/', verifyToken, createAlert);
router.get('/', verifyToken, getAlerts);
router.patch('/:id/resolve', verifyToken, resolveAlert);

module.exports = router;