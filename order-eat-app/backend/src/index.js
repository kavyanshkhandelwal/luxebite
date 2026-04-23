require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');
const { v2: cloudinary } = require('cloudinary');

// Import routes
const myUserRoute = require('./routes/myUserRoute');
const myRestaurantRoute = require('./routes/myRestaurantRoute');
const restaurantRoute = require('./routes/restaurantRoute');
const orderRoute = require('./routes/orderRoute');

// Initialize Express app
const app = express();

// Connect to database
connectDB();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Raw body parser for Stripe webhook
app.use('/api/order/checkout/webhook', express.raw({ type: '*/*' }));

// JSON body parser for other routes
app.use(express.json());

// Health check endpoint
app.get('/healthy', (req, res) => {
  res.send({ message: 'Health OK!' });
});

// API routes
app.use('/api/my/user', myUserRoute);
app.use('/api/my/restaurant', myRestaurantRoute);
app.use('/api/restaurant', restaurantRoute);
app.use('/api/order', orderRoute);

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: error.errors.map(err => ({
        field: err.path,
        message: err.message,
      })),
    });
  }
  
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      message: 'Duplicate entry',
      field: error.errors[0]?.path,
    });
  }
  
  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      message: 'Invalid reference',
      field: error.index,
    });
  }
  
  res.status(500).json({
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: error.message }),
  });
});

// 404 handler
app.use('/*path', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 7000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
