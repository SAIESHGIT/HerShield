const express = require('express');
const router = express.Router();
const {
  getUserDashboard,
  updatePreferences,
  addEmergencyContact,
} = require('../controllers/userController');
const verifyToken = require('../middleware/verifyToken');

router.get('/dashboard', verifyToken, getUserDashboard);
router.put('/preferences', verifyToken, updatePreferences);
router.post('/contacts', verifyToken, addEmergencyContact);

module.exports = router;