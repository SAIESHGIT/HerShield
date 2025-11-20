const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { createUnsafeArea, getUnsafeAreas, deleteUnsafeArea } = require('../controllers/unsafeAreaController');

router.post('/', verifyToken, createUnsafeArea);
router.get('/', verifyToken, getUnsafeAreas);
router.delete('/:id', verifyToken, deleteUnsafeArea);

module.exports = router;

