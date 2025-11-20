const Alert = require('../models/Alert');

exports.createAlert = async (req, res) => {
  try {
    const { type, location, message } = req.body;

    const alert = new Alert({
      user: req.user.id,
      type,
      location,
      message,
    });

    await alert.save();

    res.status(201).json({ message: 'Alert created successfully', data: alert });
  } catch (err) {
    res.status(500).json({ message: 'Error creating alert', error: err.message });
  }
};

exports.getAlerts = async (req, res) => {
  try {
    // Fetches alerts created by the logged-in user
    const alerts = await Alert.find({ user: req.user.id }).sort({ timestamp: -1 });
    res.status(200).json({ alerts });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching alerts', error: err.message });
  }
};

exports.resolveAlert = async (req, res) => {
  try {
    const updatedAlert = await Alert.findByIdAndUpdate(req.params.id, { status: 'resolved' }, { new: true });
    res.status(200).json({ message: 'Alert resolved', data: updatedAlert });
  } catch (err) {
    res.status(500).json({ message: 'Error resolving alert', error: err.message });
  }
};