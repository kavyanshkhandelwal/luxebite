const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:7000';

// Search restaurants by city
export const searchRestaurants = async (city, page = 1, limit = 10) => {
  const response = await fetch(
    `${API_BASE_URL}/api/restaurant/search/${city}?page=${page}&limit=${limit}`
  );

  if (!response.ok) {
    throw new Error('Failed to search restaurants');
  }

  return response.json();
};

// Get restaurant by ID
export const getRestaurant = async (restaurantId) => {
  const response = await fetch(`${API_BASE_URL}/api/restaurant/${restaurantId}`);

  if (!response.ok) {
    throw new Error('Failed to fetch restaurant');
  }

  return response.json();
};

// Get current user's restaurant
export const getMyRestaurant = async (token) => {
  const response = await fetch(`${API_BASE_URL}/api/my/restaurant`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch restaurant');
  }

  return response.json();
};

// Create restaurant
export const createRestaurant = async (restaurantData, token) => {
  const formData = new FormData();
  
  // Add form fields
  Object.keys(restaurantData).forEach(key => {
    if (key !== 'imageFile') {
      formData.append(key, restaurantData[key]);
    }
  });

  // Add image file if exists
  if (restaurantData.imageFile) {
    formData.append('imageFile', restaurantData.imageFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/my/restaurant`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create restaurant');
  }

  return response.json();
};

// Update restaurant
export const updateRestaurant = async (restaurantData, token) => {
  const formData = new FormData();
  
  // Add form fields
  Object.keys(restaurantData).forEach(key => {
    if (key !== 'imageFile') {
      formData.append(key, restaurantData[key]);
    }
  });

  // Add image file if exists
  if (restaurantData.imageFile) {
    formData.append('imageFile', restaurantData.imageFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/my/restaurant`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update restaurant');
  }

  return response.json();
};
