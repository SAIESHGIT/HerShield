const User = require('../models/User');

exports.getUserDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching dashboard', error: err.message });
  }
};

exports.updatePreferences = async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { preferences: req.body.preferences },
      { new: true }
    ).select('-password');

    res.status(200).json({ message: 'Preferences updated', user: updatedUser });
  } catch (err) {
    res.status(500).json({ message: 'Error updating preferences', error: err.message });
  }
};

exports.addEmergencyContact = async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    const user = await User.findById(req.user.id);
    user.emergencyContacts.push({ name, phone, email });
    await user.save();

    res.status(200).json({ message: 'Emergency contact added', contacts: user.emergencyContacts });
  } catch (err) {
    res.status(500).json({ message: 'Error adding contact', error: err.message });
  }
};