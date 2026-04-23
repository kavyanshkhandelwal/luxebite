const express = require('express');
const { query } = require('express-validator');
const { searchRestaurant, getRestaurant } = require('../controllers/restaurantController');

const router = express.Router();

// Validation rules
const searchValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
];

// Routes
router.get('/search/:city', searchValidation, searchRestaurant);
router.get('/:restaurantId', getRestaurant);

module.exports = router;
