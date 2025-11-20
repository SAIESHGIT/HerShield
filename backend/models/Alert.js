const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['SOS', 'Safety', 'Emergency'], default: 'SOS' },
  message: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  timestamp: { type: Date, default: Date.now }
});

// Create a 2dsphere index for geospatial queries
alertSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Alert', alertSchema);