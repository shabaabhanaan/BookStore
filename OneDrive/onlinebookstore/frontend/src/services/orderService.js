import api from './api';

class OrderService {
  // Create new order
  async createOrder(orderData) {
    const response = await api.post('/orders', orderData);
    return response.data;
  }

  // Get user's orders
  async getUserOrders(params = {}) {
    // For development/demo: use demo endpoint since authentication isn't implemented yet
    const response = await api.get('/orders/demo', { params });
    return response.data;
  }

  // Get order by ID
  async getOrderById(id) {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  }

  // Update order status (admin only)
  async updateOrderStatus(id, status) {
    const response = await api.put(`/orders/${id}/status`, { status });
    return response.data;
  }

  // Cancel order
  async cancelOrder(id) {
    const response = await api.put(`/orders/${id}/cancel`);
    return response.data;
  }

  // Get order tracking info
  async getOrderTracking(id) {
    const response = await api.get(`/orders/${id}/tracking`);
    return response.data;
  }

  // Process payment
  async processPayment(orderId, paymentData) {
    const response = await api.post(`/orders/${orderId}/payment`, paymentData);
    return response.data;
  }

  // Get all orders (admin only)
  async getAllOrders(params = {}) {
    // For development: use regular orders endpoint with admin auth
    const response = await api.get('/orders', { params });
    return response.data;
  }

  // Get order statistics (admin only)
  async getOrderStats() {
    const response = await api.get('/admin/orders/stats');
    return response.data;
  }
}

export default new OrderService();
