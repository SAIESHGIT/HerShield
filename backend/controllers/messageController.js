const Message = require('../models/Message');

exports.sendMessage = async (req, res) => {
  try {
    const { to, content } = req.body;
    const from = req.user.id;

    const message = new Message({
      from,
      to,
      content,
    });

    await message.save();

    res.status(201).json({ message: 'Message sent successfully', data: message });
  } catch (err) {
    res.status(500).json({ message: 'Error sending message', error: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const userOne = req.user.id;
    const userTwo = req.params.userId;

    const messages = await Message.find({
      $or: [{ from: userOne, to: userTwo }, { from: userTwo, to: userOne }],
    }).sort({ timestamp: 'asc' });

    res.status(200).json({ messages });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching messages', error: err.message });
  }
};