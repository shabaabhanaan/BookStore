import api from './api';

class AuthService {
  // Register user
  async register(userData, isAdminCreating = false) {
    const endpoint = isAdminCreating ? '/auth/admin/register' : '/auth/register';
    const response = await api.post(endpoint, userData);
    return response.data; // Backend returns {status, message, data: {user, token, refreshToken}}
  }

  // Login user
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    const { data } = response.data; // Backend returns {status, message, data: {user, token}}
    const { token, user } = data;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    return data; // Return the data object containing user and token
  }

  // Logout user
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // Get current user
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('token');
    return !!token;
  }

  // Forgot password
  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  }

  // Alias for pages expecting requestPasswordReset
  async requestPasswordReset(email) {
    return this.forgotPassword(email);
  }

  // Verify reset token
  async verifyResetToken(token) {
    const response = await api.get('/auth/verify-reset-token', { params: { token } });
    return response.data;
  }

  // Reset password
  async resetPassword(token, password) {
    const response = await api.post('/auth/reset-password', { token, password });
    return response.data;
  }

  // Update profile
  async updateProfile(userId, userData) {
    const response = await api.put(`/auth/profile/${userId}`, userData);
    const { user } = response.data;
    localStorage.setItem('user', JSON.stringify(user));
    return response.data;
  }

  // Change password
  async changePassword(userId, passwords) {
    const response = await api.put(`/auth/change-password/${userId}`, passwords);
    return response.data;
  }
}

export default new AuthService();
