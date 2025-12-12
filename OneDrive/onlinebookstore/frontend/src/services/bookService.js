import api from './api';

class BookService {
  // Get all books with optional filters and pagination
  async getBooks(params = {}) {
    // Clean up parameters to remove empty values and NaN
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined && !Number.isNaN(value)) {
        cleanParams[key] = value;
      }
    });
    const response = await api.get('/books', { params: cleanParams });
    return response.data;
  }

  // Get book by ID
  async getBookById(id) {
    const response = await api.get(`/books/${id}`);
    return response.data;
  }

  // Search books
  async searchBooks(query, filters = {}) {
    const params = { q: query, ...filters };
    const response = await api.get('/books/search', { params });
    return response.data;
  }

  // Get featured books
  async getFeaturedBooks() {
    const response = await api.get('/books/featured');
    return response.data;
  }

  // Get books by category
  async getBooksByCategory(categoryId, params = {}) {
    const response = await api.get(`/books/category/${categoryId}`, { params });
    return response.data;
  }

  // Get books by author
  async getBooksByAuthor(authorId, params = {}) {
    const response = await api.get(`/books/author/${authorId}`, { params });
    return response.data;
  }

  // Get book recommendations
  async getRecommendations(bookId) {
    const response = await api.get(`/books/${bookId}/recommendations`);
    return response.data;
  }

  // Create book (admin only)
  async createBook(bookData) {
    const response = await api.post('/books', bookData);
    return response.data;
  }

  // Update book (admin only)
  async updateBook(id, bookData) {
    const response = await api.put(`/books/${id}`, bookData);
    return response.data;
  }

  // Delete book (admin only)
  async deleteBook(id) {
    const response = await api.delete(`/books/${id}`);
    return response.data;
  }

  // Get categories
  async getCategories() {
    const response = await api.get('/categories');
    return response.data;
  }

  // Get authors
  async getAuthors() {
    const response = await api.get('/authors');
    return response.data;
  }

  // Get author by ID
  async getAuthorById(id) {
    const response = await api.get(`/authors/${id}`);
    return response.data;
  }
}

export default new BookService();
