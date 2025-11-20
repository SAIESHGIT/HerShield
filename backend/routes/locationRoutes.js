const express = require('express');
const router = express.Router();
const { updateLocation, getLocation } = require('../controllers/locationController');
const verifyToken = require('../middleware/verifyToken');

router.post('/', verifyToken, updateLocation);
router.get('/:userId', verifyToken, getLocation);

module.exports = router;