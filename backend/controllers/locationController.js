const Location = require('../models/Location');

exports.updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const userId = req.user.id;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    // Save new location (keep history)
    const newLocation = new Location({
      userId,
      latitude,
      longitude,
      timestamp: new Date()
    });
    await newLocation.save();

    res.status(200).json({ message: 'Location updated successfully', data: newLocation });
  } catch (err) {
    res.status(500).json({ message: 'Error updating location', error: err.message });
  }
};

exports.getLocation = async (req, res) => {
  try {
    const locations = await Location.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(50); // Get last 50 locations
    
    if (!locations || locations.length === 0) {
      return res.status(200).json({ locations: [] });
    }
    res.status(200).json({ locations });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching locations', error: err.message });
  }
};