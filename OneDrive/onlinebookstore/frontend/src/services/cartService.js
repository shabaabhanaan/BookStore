import api from './api';

class CartService {
  // Get user's cart
  async getCart() {
    const response = await api.get('/cart');
    return response.data;
  }

  // Add item to cart
  async addToCart(bookId, quantity = 1) {
    const response = await api.post('/cart/add', { bookId, quantity });
    return response.data;
  }

  // Update cart item quantity
  async updateCartItem(itemId, quantity) {
    const response = await api.put(`/cart/item/${itemId}`, { quantity });
    return response.data;
  }

  // Remove item from cart
  async removeFromCart(itemId) {
    const response = await api.delete(`/cart/item/${itemId}`);
    return response.data;
  }

  // Clear entire cart
  async clearCart() {
    const response = await api.delete('/cart/clear');
    return response.data;
  }

  // Apply coupon
  async applyCoupon(couponCode) {
    const response = await api.post('/cart/coupon', { couponCode });
    return response.data;
  }

  // Remove coupon
  async removeCoupon() {
    const response = await api.delete('/cart/coupon');
    return response.data;
  }

  // Get cart summary (totals, taxes, etc.)
  async getCartSummary() {
    const response = await api.get('/cart/summary');
    return response.data;
  }
}

export default new CartService();
