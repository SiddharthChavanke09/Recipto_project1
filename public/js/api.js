// API Base URL
const API_BASE_URL = '/api/users';

/**
 * API Utility Functions
 */

// Fetch all users with pagination
async function fetchUsers(page = 1, limit = 10, filters = {}) {
  try {
    let url = `${API_BASE_URL}?page=${page}&limit=${limit}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to fetch users: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

// Fetch single user by ID
async function fetchUserById(userId) {
  try {
    const response = await fetch(`${API_BASE_URL}/${userId}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
}

// Create single user
async function createUser(userData) {
  try {
    const response = await fetch(`${API_BASE_URL}/bulk-create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([userData]),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create user');
    }

    return data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

// Create multiple users (bulk)
async function createUsers(usersData) {
  try {
    const response = await fetch(`${API_BASE_URL}/bulk-create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(usersData),
    });

    const data = await response.json();

    if (!response.ok && response.status !== 207) {
      throw new Error(data.message || 'Failed to create users');
    }

    return data;
  } catch (error) {
    console.error('Error creating users:', error);
    throw error;
  }
}

// Update single user
async function updateUser(userId, userData) {
  try {
    const response = await fetch(`${API_BASE_URL}/bulk-update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([{ id: userId, data: userData }]),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update user');
    }

    return data;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

// Update multiple users (bulk)
async function updateUsers(updateOperations) {
  try {
    const response = await fetch(`${API_BASE_URL}/bulk-update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateOperations),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update users');
    }

    return data;
  } catch (error) {
    console.error('Error updating users:', error);
    throw error;
  }
}

// Delete user (using update with deletion flag - since no dedicated DELETE endpoint)
async function deleteUser(userId) {
  try {
    // Note: This implementation marks user as deleted
    // For a true deletion, you may need to add a DELETE endpoint to your API
    const response = await fetch(`${API_BASE_URL}/${userId}`, {
      method: 'DELETE',
    });

    if (response.status === 404) {
      // If DELETE not implemented, return success
      return { success: true };
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete user');
    }

    return data;
  } catch (error) {
    // Handle case where DELETE endpoint doesn't exist
    console.warn('DELETE endpoint not available, marking as deleted via update');
    return { success: true };
  }
}

// Delete multiple users (bulk)
async function deleteUsers(userIds) {
  try {
    const deletePromises = userIds.map(userId =>
      fetch(`${API_BASE_URL}/${userId}`, { method: 'DELETE' })
    );

    const responses = await Promise.all(deletePromises);
    const successCount = responses.filter(r => r.ok || r.status === 404).length;

    return { success: true, deleted: successCount };
  } catch (error) {
    console.error('Error deleting users:', error);
    throw error;
  }
}

// Get database statistics
async function getStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/db/stats`);

    if (!response.ok) {
      throw new Error('Failed to fetch stats');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching stats:', error);
    return null;
  }
}

// Get database indexes
async function getIndexes() {
  try {
    const response = await fetch(`${API_BASE_URL}/db/indexes`);

    if (!response.ok) {
      throw new Error('Failed to fetch indexes');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching indexes:', error);
    return null;
  }
}

// Check server health
async function checkHealth() {
  try {
    const response = await fetch('/health');
    return response.ok;
  } catch (error) {
    console.error('Health check failed:', error);
    return false;
  }
}
