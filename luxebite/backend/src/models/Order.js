const { DataTypes } = require('sequelize');
const { sequelize } = require('../db');
const User = require('./User');
const Restaurant = require('./Restaurant');

const Order = sequelize.define('Order', {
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
  restaurantId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Restaurant,
      key: 'id',
    },
  },
  deliveryDetails: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {},
  },
  cartItems: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('placed', 'paid', 'inProgress', 'outForDelivery', 'delivered'),
    allowNull: false,
    defaultValue: 'placed',
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: true,
  tableName: 'orders',
});

// Define associations
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Order.belongsTo(Restaurant, { foreignKey: 'restaurantId', as: 'restaurant' });
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Restaurant.hasMany(Order, { foreignKey: 'restaurantId', as: 'orders' });

module.exports = Order;
