import api from './api';

class ReviewService {
  // Get reviews for a book
  async getBookReviews(bookId, params = {}) {
    const response = await api.get(`/books/${bookId}/reviews`, { params });
    return response.data;
  }

  // Get all reviews (admin only)
  async getAllReviews(params = {}) {
    const response = await api.get('/reviews', { params });
    return response.data;
  }

  // Get review by ID
  async getReviewById(id) {
    const response = await api.get(`/reviews/${id}`);
    return response.data;
  }

  // Create a review
  async createReview(bookId, reviewData) {
    const response = await api.post(`/books/${bookId}/reviews`, reviewData);
    return response.data;
  }

  // Update a review
  async updateReview(id, reviewData) {
    const response = await api.put(`/reviews/${id}`, reviewData);
    return response.data;
  }

  // Delete a review
  async deleteReview(id) {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
  }

  // Get user's reviews
  async getUserReviews(userId = null, params = {}) {
    const endpoint = userId ? `/users/${userId}/reviews` : '/reviews/my-reviews';
    const response = await api.get(endpoint, { params });
    return response.data;
  }

  // Like/Unlike a review
  async toggleReviewLike(reviewId) {
    const response = await api.post(`/reviews/${reviewId}/like`);
    return response.data;
  }

  // Report a review
  async reportReview(reviewId, reason) {
    const response = await api.post(`/reviews/${reviewId}/report`, { reason });
    return response.data;
  }

  // Get review statistics for a book
  async getBookReviewStats(bookId) {
    const response = await api.get(`/books/${bookId}/reviews/stats`);
    return response.data;
  }
}

export const reviewService = new ReviewService();
export default reviewService;
