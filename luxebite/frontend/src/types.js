// User type definition
export const User = {
  id: 'number',
  email: 'string',
  name: 'string',
  addressLine1: 'string',
  city: 'string',
  country: 'string',
};

// MenuItem type definition
export const MenuItem = {
  id: 'number',
  name: 'string',
  price: 'number',
};

// Restaurant type definition
export const Restaurant = {
  id: 'number',
  userId: 'number',
  restaurantName: 'string',
  city: 'string',
  country: 'string',
  deliveryPrice: 'number',
  estimatedDeliveryTime: 'number',
  cuisines: 'array',
  menuItems: 'array',
  imageUrl: 'string',
  lastUpdated: 'string',
};

// Order status enum
export const OrderStatus = {
  PLACED: 'placed',
  PAID: 'paid',
  IN_PROGRESS: 'inProgress',
  OUT_FOR_DELIVERY: 'outForDelivery',
  DELIVERED: 'delivered',
};

// Order type definition
export const Order = {
  id: 'number',
  restaurantId: 'number',
  userId: 'number',
  cartItems: 'array',
  deliveryDetails: 'object',
  totalAmount: 'number',
  status: 'string',
  createdAt: 'string',
};

// Restaurant search response type
export const RestaurantSearchResponse = {
  data: 'array',
  pagination: {
    total: 'number',
    page: 'number',
    pages: 'number',
  },
};
