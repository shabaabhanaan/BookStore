import api from './api';

class CategoryService {
  // Get all categories
  async getAllCategories() {
    const response = await api.get('/categories');
    return response.data;
  }

  // Get category by ID
  async getCategoryById(id) {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  }

  // Create category (admin only)
  async createCategory(categoryData) {
    const response = await api.post('/categories', categoryData);
    return response.data;
  }

  // Update category (admin only)
  async updateCategory(id, categoryData) {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
  }

  // Delete category (admin only)
  async deleteCategory(id) {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  }

  // Get books by category
  async getBooksByCategory(categoryId, params = {}) {
    const response = await api.get(`/categories/${categoryId}/books`, { params });
    return response.data;
  }
}

export const categoryService = new CategoryService();
export default categoryService;
