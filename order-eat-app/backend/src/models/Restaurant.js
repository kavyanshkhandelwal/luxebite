const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');
const User = require('./User');

const Restaurant = sequelize.define('Restaurant', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  restaurantName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  country: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  deliveryPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  estimatedDeliveryTime: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cuisines: {
    type: DataTypes.JSON,
    allowNull: false,
  },
  imageUrl: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  lastUpdated: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: true,
  tableName: 'restaurants',
});

// Define associations
Restaurant.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Restaurant, { foreignKey: 'userId', as: 'restaurants' });

module.exports = Restaurant;
