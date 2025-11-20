const Message = require('../models/Message');

exports.sendMessage = async (req, res) => {
  try {
    const { to, content } = req.body;
    const message = new Message({
      from: req.user.id,
      to,
      content
    });
    await message.save();
    res.status(201).json({ message: 'Message sent', data: message });
  } catch (err) {
    res.status(500).json({ message: 'Error sending message', error: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { withUser } = req.params;
    const messages = await Message.find({
      $or: [
        { from: req.user.id, to: withUser },
        { from: withUser, to: req.user.id }
      ]
    }).sort({ timestamp: 1 });

    res.status(200).json({ messages });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching messages', error: err.message });
  }
};