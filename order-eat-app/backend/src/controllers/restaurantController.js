const { Restaurant, MenuItem } = require('../models');
const { query, validationResult } = require('express-validator');

// Search restaurants by city
const searchRestaurant = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const city = req.params.city;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: restaurants } = await Restaurant.findAndCountAll({
      where: {
        city: {
          [require('sequelize').Op.like]: `%${city}%`
        }
      },
      include: [{
        model: MenuItem,
        as: 'menuItems',
        attributes: ['id', 'name', 'price']
      }],
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      data: restaurants,
      pagination: {
        total: count,
        page,
        pages: totalPages,
      },
    });
  } catch (error) {
    console.error('Error searching restaurants:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get restaurant by ID
const getRestaurant = async (req, res) => {
  try {
    const restaurantId = req.params.restaurantId;

    const restaurant = await Restaurant.findByPk(restaurantId, {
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

module.exports = {
  searchRestaurant,
  getRestaurant,
};
