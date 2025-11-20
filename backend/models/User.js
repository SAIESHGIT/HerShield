const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'guardian'], default: 'user' },
  emergencyContacts: [{ name: String, phone: String, email: String }],
  preferences: { type: Object },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);