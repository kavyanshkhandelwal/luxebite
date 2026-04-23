const express = require('express');
const { body } = require('express-validator');
const { auth, requiredScopes } = require('express-oauth2-jwt-bearer');
const {
  getCurrentUser,
  createCurrentUser,
  updateCurrentUser,
} = require('../controllers/myUserController');

const router = express.Router();

// Authentication middleware
const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
});

// Validation rules
const userValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('name').optional().isString().withMessage('Name must be a string'),
  body('addressLine1').optional().isString().withMessage('Address must be a string'),
  body('city').optional().isString().withMessage('City must be a string'),
  body('country').optional().isString().withMessage('Country must be a string'),
];

const updateUserValidation = [
  body('name').optional().isString().withMessage('Name must be a string'),
  body('addressLine1').optional().isString().withMessage('Address must be a string'),
  body('city').optional().isString().withMessage('City must be a string'),
  body('country').optional().isString().withMessage('Country must be a string'),
];

// Routes
router.get('/', checkJwt, getCurrentUser);
router.post('/', checkJwt, userValidation, createCurrentUser);
router.put('/', checkJwt, updateUserValidation, updateCurrentUser);

module.exports = router;
