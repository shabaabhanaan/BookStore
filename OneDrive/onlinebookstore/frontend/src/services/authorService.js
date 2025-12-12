import api from './api';

class AuthorService {
  // Get all authors
  async getAllAuthors() {
    const response = await api.get('/authors');
    return response.data;
  }

  // Get author by ID
  async getAuthorById(id) {
    const response = await api.get(`/authors/${id}`);
    return response.data;
  }

  // Search authors
  async searchAuthors(query) {
    const response = await api.get('/authors/search', { params: { q: query } });
    return response.data;
  }

  // Create author (admin only)
  async createAuthor(authorData) {
    const response = await api.post('/authors', authorData);
    return response.data;
  }

  // Update author (admin only)
  async updateAuthor(id, authorData) {
    const response = await api.put(`/authors/${id}`, authorData);
    return response.data;
  }

  // Delete author (admin only)
  async deleteAuthor(id) {
    const response = await api.delete(`/authors/${id}`);
    return response.data;
  }

  // Get books by author
  async getBooksByAuthor(authorId, params = {}) {
    const response = await api.get(`/authors/${authorId}/books`, { params });
    return response.data;
  }
}

export const authorService = new AuthorService();
export default authorService;
