const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:7000';

// Get current user
export const getCurrentUser = async (token) => {
  const response = await fetch(`${API_BASE_URL}/api/my/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }

  return response.json();
};

// Create current user
export const createCurrentUser = async (userData, token) => {
  const response = await fetch(`${API_BASE_URL}/api/my/user`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create user');
  }

  return response.json();
};

// Update current user
export const updateCurrentUser = async (userData, token) => {
  const response = await fetch(`${API_BASE_URL}/api/my/user`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update user');
  }

  return response.json();
};
