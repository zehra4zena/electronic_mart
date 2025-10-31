const { Cart, Product, Order } = require('../models');
const sequelize = require('../config/database');

// Checkout: create order from user's cart, decrement stock, clear cart
exports.checkout = async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const cartItems = await Cart.findAll({ where: { userId } });
  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const t = await sequelize.transaction();
  try {
    let total = 0;
    const orderItems = [];

    // Validate stock and compute totals
    for (const item of cartItems) {
      const product = await Product.findByPk(item.productId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Not enough stock for product ${product.id}`);
      }

      const subtotal = parseFloat(product.price) * item.quantity;
      total += subtotal;
      orderItems.push({ productId: product.id, name: product.name, price: parseFloat(product.price), quantity: item.quantity, subtotal });

      // decrement stock
      product.stock = product.stock - item.quantity;
      await product.save({ transaction: t });
    }

    // create order
    const order = await Order.create({ userId, total, items: orderItems }, { transaction: t });

    // clear cart
    await Cart.destroy({ where: { userId }, transaction: t });

    await t.commit();

    // simple invoice
    const invoice = {
      orderId: order.id,
      userId: order.userId,
      total: parseFloat(order.total),
      items: order.items,
      createdAt: order.createdAt
    };

    return res.status(201).json({ invoice });
  } catch (err) {
    await t.rollback();
    return res.status(400).json({ error: err.message });
  }
};
