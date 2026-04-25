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

// Enhanced error handling middleware
app.use((error, req, res, next) => {
  console.error('=== ERROR DETAILS ===');
  console.error('Timestamp:', new Date().toISOString());
  console.error('Method:', req.method);
  console.error('URL:', req.url);
  console.error('Headers:', req.headers);
  console.error('Body:', req.body);
  console.error('Error Name:', error.name);
  console.error('Error Message:', error.message);
  console.error('Error Stack:', error.stack);
  console.error('=== END ERROR DETAILS ===');
  
  // Database/Sequelize errors
  if (error.name === 'ValidationError') {
    console.error('Sequelize Validation Error Details:', error.errors);
    return res.status(400).json({
      message: 'Validation Error',
      errors: error.errors.map(err => ({
        field: err.path,
        message: err.message,
        value: err.value,
      })),
    });
  }
  
  if (error.name === 'SequelizeUniqueConstraintError') {
    console.error('Sequelize Unique Constraint Error:', error.errors);
    return res.status(409).json({
      message: 'Duplicate entry',
      field: error.errors[0]?.path,
      value: error.errors[0]?.value,
    });
  }
  
  if (error.name === 'SequelizeForeignKeyConstraintError') {
    console.error('Sequelize Foreign Key Constraint Error:', error);
    return res.status(400).json({
      message: 'Invalid reference',
      field: error.index,
      table: error.table,
    });
  }
  
  if (error.name === 'SequelizeDatabaseError') {
    console.error('Sequelize Database Error:', error);
    return res.status(500).json({
      message: 'Database operation failed',
      ...(process.env.NODE_ENV === 'development' && { 
        sql: error.sql,
        error: error.message 
      }),
    });
  }
  
  if (error.name === 'SequelizeConnectionError') {
    console.error('Sequelize Connection Error:', error);
    return res.status(503).json({
      message: 'Database connection failed',
      ...(process.env.NODE_ENV === 'development' && { error: error.message }),
    });
  }
  
  // Auth0 errors
  if (error.name === 'UnauthorizedError') {
    console.error('Auth0 Unauthorized Error:', error);
    return res.status(401).json({
      message: 'Authentication failed',
      ...(process.env.NODE_ENV === 'development' && { error: error.message }),
    });
  }
  
  // General errors
  res.status(500).json({
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { 
      error: error.message,
      stack: error.stack 
    }),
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
