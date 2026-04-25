const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const { auth } = require('express-oauth2-jwt-bearer');
const {
  getMyRestaurant,
  createMyRestaurant,
  updateMyRestaurant,
} = require('../controllers/myRestaurantController');

const router = express.Router();

// Authentication middleware
const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
});

// Multer configuration for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Validation rules
const restaurantValidation = [
  body('restaurantName').notEmpty().withMessage('Restaurant name is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('country').notEmpty().withMessage('Country is required'),
  body('deliveryPrice').isNumeric().withMessage('Delivery price must be a number'),
  body('estimatedDeliveryTime').isNumeric().withMessage('Estimated delivery time must be a number'),
  body('cuisines').notEmpty().withMessage('Cuisines are required'),
  // menuItems can be empty string (no menu items) or JSON string
  body('menuItems').optional().isJSON().withMessage('Menu items must be valid JSON'),
];

// Routes
router.get('/', checkJwt, getMyRestaurant);
router.post('/', checkJwt, upload.single('imageFile'), restaurantValidation, createMyRestaurant);
router.put('/', checkJwt, upload.single('imageFile'), restaurantValidation, updateMyRestaurant);

module.exports = router;
