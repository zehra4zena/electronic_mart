const { Message, User, Product } = require('../models');

// send message from authenticated user
exports.send = async (req, res) => {
  try {
    const fromUserId = req.user.id;
    const { toUserId, productId, text } = req.body;
    if (!toUserId || !text) return res.status(400).json({ error: 'toUserId and text required' });
    // optionally, one could validate existence of toUser and product
    const msg = await Message.create({ fromUserId, toUserId, productId: productId || null, text });
    return res.status(201).json(msg);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// list conversation between current user and another user (and optionally product)
exports.conversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const other = Number(req.query.userId);
    const productId = req.query.productId ? Number(req.query.productId) : null;
    if (!other) return res.status(400).json({ error: 'userId query param required' });
    const where = {
      productId: productId || null,
      // messages where (from=user and to=other) OR (from=other and to=user)
    };
    const messages = await Message.findAll({
      where: productId ? { productId } : {},
      order: [['createdAt','ASC']],
      // filter after fetch
    });
    // simple filter to include only between the two users
    const convo = messages.filter(m => (m.fromUserId === userId && m.toUserId === other) || (m.fromUserId === other && m.toUserId === userId));
    return res.json(convo);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
