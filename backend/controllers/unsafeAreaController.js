const UnsafeArea = require('../models/UnsafeArea');
const mongoose = require('mongoose');

exports.createUnsafeArea = async (req, res) => {
  try {
    const { latitude, longitude, radius, description, severity } = req.body;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }

    const unsafeArea = new UnsafeArea({
      latitude,
      longitude,
      radius: radius || 100,
      description,
      severity: severity || 'medium',
      reportedBy: req.user.id
    });

    await unsafeArea.save();
    res.status(201).json({ message: 'Unsafe area marked', data: unsafeArea });
  } catch (err) {
    console.error('Error creating unsafe area:', err);
    res.status(500).json({ message: 'Error marking unsafe area', error: err.message });
  }
};

exports.getUnsafeAreas = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }

    const unsafeAreas = await UnsafeArea.find({ status: 'active' })
      .populate('reportedBy', 'name email')
      .sort({ timestamp: -1 });

    res.status(200).json({ unsafeAreas });
  } catch (err) {
    console.error('Error fetching unsafe areas:', err);
    res.status(500).json({ message: 'Error fetching unsafe areas', error: err.message });
  }
};

exports.deleteUnsafeArea = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database not connected' });
    }

    const unsafeArea = await UnsafeArea.findById(id);
    if (!unsafeArea) {
      return res.status(404).json({ message: 'Unsafe area not found' });
    }

    // Only allow deletion by the reporter or admin
    if (unsafeArea.reportedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this area' });
    }

    await UnsafeArea.findByIdAndDelete(id);
    res.status(200).json({ message: 'Unsafe area removed' });
  } catch (err) {
    console.error('Error deleting unsafe area:', err);
    res.status(500).json({ message: 'Error deleting unsafe area', error: err.message });
  }
};

