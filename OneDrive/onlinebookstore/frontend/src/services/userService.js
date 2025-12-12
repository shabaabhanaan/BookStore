import api from './api';

class UserService {
  // Get all users (admin only)
  async getAllUsers(params = {}) {
    const response = await api.get('/users', { params });
    return response.data;
  }

  // Get user by ID
  async getUserById(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
  }

  // Get current user profile
  async getCurrentUser() {
    const response = await api.get('/users/profile');
    return response.data;
  }

  // Update user profile
  async updateProfile(userData) {
    const response = await api.put('/users/profile', userData);
    return response.data;
  }

  // Update user (admin only)
  async updateUser(id, userData) {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  }

  // Delete user (admin only)
  async deleteUser(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }

  // Change password
  async changePassword(passwordData) {
    const response = await api.put('/users/change-password', passwordData);
    return response.data;
  }

  // Reset password request
  async requestPasswordReset(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  }

  // Reset password with token
  async resetPassword(token, newPassword) {
    const response = await api.post('/auth/reset-password', { token, password: newPassword });
    return response.data;
  }

  // Get user statistics (admin only)
  async getUserStats() {
    const response = await api.get('/users/stats');
    return response.data;
  }

  // Upload user avatar
  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    
    const response = await api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Get user's wishlist
  async getWishlist() {
    const response = await api.get('/users/wishlist');
    return response.data;
  }

  // Add book to wishlist
  async addToWishlist(bookId) {
    const response = await api.post('/users/wishlist', { bookId });
    return response.data;
  }

  // Remove book from wishlist
  async removeFromWishlist(bookId) {
    const response = await api.delete(`/users/wishlist/${bookId}`);
    return response.data;
  }

  // Get user's order history
  async getUserOrders(params = {}) {
    const response = await api.get('/users/orders', { params });
    return response.data;
  }

  // Verify email
  async verifyEmail(token) {
    const response = await api.post('/auth/verify-email', { token });
    return response.data;
  }

  // Resend verification email
  async resendVerificationEmail() {
    const response = await api.post('/auth/resend-verification');
    return response.data;
  }
}

export const userService = new UserService();
export default userService;
