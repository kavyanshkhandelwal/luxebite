const { User } = require('../models');
const { body, validationResult } = require('express-validator');

// Get current user profile
const getCurrentUser = async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;
    
    const user = await User.findOne({
      where: { auth0Id },
      attributes: { exclude: ['auth0Id'] }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error getting current user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create or update user profile
const createCurrentUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const auth0Id = req.auth.payload.sub;
    const { email, name, addressLine1, city, country } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { auth0Id } });
    
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    // Create new user
    const user = await User.create({
      auth0Id,
      email,
      name,
      addressLine1,
      city,
      country,
    });

    res.status(201).json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update current user profile
const updateCurrentUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const auth0Id = req.auth.payload.sub;
    const { name, addressLine1, city, country } = req.body;

    const user = await User.findOne({ where: { auth0Id } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update user
    await user.update({
      name,
      addressLine1,
      city,
      country,
    });

    res.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getCurrentUser,
  createCurrentUser,
  updateCurrentUser,
};
