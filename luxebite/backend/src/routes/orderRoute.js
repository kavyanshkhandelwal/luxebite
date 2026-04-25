const express = require('express');
const { body } = require('express-validator');
const { auth } = require('express-oauth2-jwt-bearer');
const {
  createCheckoutSession,
  stripeWebhook,
  getMyOrders,
} = require('../controllers/orderController');

const router = express.Router();

// Authentication middleware
const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
});

// Validation rules
const orderValidation = [
  body('restaurantId').notEmpty().withMessage('Restaurant ID is required'),
  body('cartItems').isArray({ min: 1 }).withMessage('Cart items must be a non-empty array'),
  body('deliveryDetails.email').isEmail().withMessage('Valid delivery email is required'),
  body('deliveryDetails.name').notEmpty().withMessage('Delivery name is required'),
  body('deliveryDetails.addressLine1').notEmpty().withMessage('Delivery address is required'),
  body('deliveryDetails.city').notEmpty().withMessage('Delivery city is required'),
  body('totalAmount').isNumeric().withMessage('Total amount must be a number'),
];

// Routes
router.post('/checkout', checkJwt, orderValidation, createCheckoutSession);
router.get('/', checkJwt, getMyOrders);

// Stripe webhook (no auth required)
router.post('/checkout/webhook', express.raw({ type: '*/*' }), stripeWebhook);

module.exports = router;
