const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const sequelize = require('./config/database');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const supportRoutes = require('./routes/supportRoutes');
const seedRoutes = require('./routes/seedRoutes');
const authRoutes = require('./routes/authRoutes');
const messageRoutes = require('./routes/messageRoutes');
const { Product, User } = require('./models');
const SAMPLE_PRODUCTS = require('./data/sample_products');

const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/seed', seedRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);

// Serve static frontend
app.use(express.static('public'));

// Database sync and server start
const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.sync();
    console.log('Database connected successfully');

    // Auto-seed if no products exist (safe default)
    try {
      const count = await Product.count();
      if (count === 0) {
        console.log('No products found — creating sample products...');
        for (const p of SAMPLE_PRODUCTS) {
          await Product.findOrCreate({ where: { name: p.name }, defaults: p });
        }
        console.log('Sample products created');
      }
    } catch (err) {
      console.warn('Auto-seed warning:', err.message);
    }

    // Auto-create sample users if none
    try {
      const userCount = await User.count();
      if (userCount === 0) {
        const bcrypt = require('bcrypt');
        const users = [
          { name: 'Admin', email: 'admin@example.com', password: 'password123', role: 'admin' },
          { name: 'Seller', email: 'seller@example.com', password: 'password123', role: 'seller' },
          { name: 'Buyer', email: 'buyer@example.com', password: 'password123', role: 'buyer' }
        ];
        for (const u of users) {
          const hash = await bcrypt.hash(u.password, 10);
          await User.findOrCreate({ where: { email: u.email }, defaults: { name: u.name, email: u.email, passwordHash: hash, role: u.role } });
        }
        console.log('Sample users created: admin@example.com / seller@example.com / buyer@example.com (password: password123)');
      }
    } catch (err) {
      console.warn('User auto-seed warning:', err.message);
    }
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
  }
}

startServer();
