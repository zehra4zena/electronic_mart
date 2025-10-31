const sequelize = require('../config/database');
const Product = require('./product');
const Cart = require('./cart');
const Order = require('./order');
const User = require('./user');
const Message = require('./message');

// Associations
Product.hasMany(Cart, { foreignKey: 'productId' });
Cart.belongsTo(Product, { foreignKey: 'productId' });

User.hasMany(Cart, { foreignKey: 'userId' });
Cart.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Message, { foreignKey: 'fromUserId', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'toUserId', as: 'receivedMessages' });

// Orders won't have a full relational model here for simplicity; items are stored as JSON
module.exports = {
  sequelize,
  Product,
  Cart,
  Order,
  User,
  Message
};
