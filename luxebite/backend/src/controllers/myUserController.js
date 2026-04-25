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
    console.log('Received create user request:', req.body);
    console.log('Auth0 ID from token:', req.auth?.payload?.sub);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const auth0Id = req.auth.payload.sub;
    const { email, name, addressLine1, city, country } = req.body;

    console.log('Creating user with data:', { auth0Id, email, name, addressLine1, city, country });

    // Use findOrCreate to handle both creation and existing user cases
    const [user, created] = await User.findOrCreate({
      where: { auth0Id },
      defaults: {
        auth0Id,
        email,
        name,
        addressLine1,
        city,
        country,
      },
    });

    if (!created) {
      console.log('User already exists, returning existing user');
      return res.status(200).json(user);
    }

    console.log('User created successfully:', { id: user.id, email: user.email });
    res.status(201).json(user);
  } catch (error) {
    console.error('Error creating user - Full error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      message: 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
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
