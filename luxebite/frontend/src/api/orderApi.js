const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:7000';

// Create checkout session
export const createCheckoutSession = async (orderData, token) => {
  const response = await fetch(`${API_BASE_URL}/api/order/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create checkout session');
  }

  return response.json();
};

// Get user orders
export const getMyOrders = async (token) => {
  const response = await fetch(`${API_BASE_URL}/api/order`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch orders');
  }

  return response.json();
};
