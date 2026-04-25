const { Restaurant, MenuItem, User } = require('../models');
const { body, validationResult } = require('express-validator');
const { v2: cloudinary } = require('cloudinary').config();

// Get current user's restaurant
const getMyRestaurant = async (req, res) => {
  try {
    const auth0Id = req.auth.payload.sub;
    
    const user = await User.findOne({ where: { auth0Id } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const restaurant = await Restaurant.findOne({
      where: { userId: user.id },
      include: [{
        model: MenuItem,
        as: 'menuItems',
        attributes: ['id', 'name', 'price']
      }]
    });

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.json(restaurant);
  } catch (error) {
    console.error('Error getting restaurant:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create restaurant
const createMyRestaurant = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const auth0Id = req.auth.payload.sub;
    const user = await User.findOne({ where: { auth0Id } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if restaurant already exists
    const existingRestaurant = await Restaurant.findOne({ where: { userId: user.id } });
    if (existingRestaurant) {
      return res.status(409).json({ message: 'User restaurant already exists' });
    }

    const {
      restaurantName,
      city,
      country,
      deliveryPrice,
      estimatedDeliveryTime,
      cuisines,
      menuItems,
    } = req.body;

    // Upload image to Cloudinary
    let imageUrl = '';
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      imageUrl = result.url;
    }

    // Create restaurant
    const restaurant = await Restaurant.create({
      userId: user.id,
      restaurantName,
      city,
      country,
      deliveryPrice,
      estimatedDeliveryTime,
      cuisines: JSON.parse(cuisines),
      imageUrl,
      lastUpdated: new Date(),
    });

    // Create menu items
    if (menuItems) {
      const parsedMenuItems = JSON.parse(menuItems);
      const menuItemsToCreate = parsedMenuItems.map(item => ({
        restaurantId: restaurant.id,
        name: item.name,
        price: item.price,
      }));

      await MenuItem.bulkCreate(menuItemsToCreate);
    }

    // Return restaurant with menu items
    const createdRestaurant = await Restaurant.findByPk(restaurant.id, {
      include: [{
        model: MenuItem,
        as: 'menuItems',
        attributes: ['id', 'name', 'price']
      }]
    });

    res.status(201).json(createdRestaurant);
  } catch (error) {
    console.error('Error creating restaurant:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update restaurant
const updateMyRestaurant = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const auth0Id = req.auth.payload.sub;
    const user = await User.findOne({ where: { auth0Id } });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const restaurant = await Restaurant.findOne({ where: { userId: user.id } });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const {
      restaurantName,
      city,
      country,
      deliveryPrice,
      estimatedDeliveryTime,
      cuisines,
      menuItems,
    } = req.body;

    // Upload new image if provided
    let imageUrl = restaurant.imageUrl;
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      imageUrl = result.url;
    }

    // Update restaurant
    await restaurant.update({
      restaurantName,
      city,
      country,
      deliveryPrice,
      estimatedDeliveryTime,
      cuisines: JSON.parse(cuisines),
      imageUrl,
      lastUpdated: new Date(),
    });

    // Update menu items
    if (menuItems) {
      // Delete existing menu items
      await MenuItem.destroy({ where: { restaurantId: restaurant.id } });

      // Create new menu items
      const parsedMenuItems = JSON.parse(menuItems);
      const menuItemsToCreate = parsedMenuItems.map(item => ({
        restaurantId: restaurant.id,
        name: item.name,
        price: item.price,
      }));

      await MenuItem.bulkCreate(menuItemsToCreate);
    }

    // Return updated restaurant with menu items
    const updatedRestaurant = await Restaurant.findByPk(restaurant.id, {
      include: [{
        model: MenuItem,
        as: 'menuItems',
        attributes: ['id', 'name', 'price']
      }]
    });

    res.json(updatedRestaurant);
  } catch (error) {
    console.error('Error updating restaurant:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getMyRestaurant,
  createMyRestaurant,
  updateMyRestaurant,
};
