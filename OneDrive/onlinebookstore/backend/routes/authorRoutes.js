const express = require('express');
const router = express.Router();
const {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
  getAuthorBySlug,
  searchAuthors,
  getAuthorBooks
} = require('../controllers/authorController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateAuthor, validateObjectId, validateSearch } = require('../middleware/validation');

// @route   GET /api/authors
// @desc    Get all authors
// @access  Public
router.get('/', getAllAuthors);

// @route   GET /api/authors/search
// @desc    Search authors
// @access  Public
router.get('/search', validateSearch, searchAuthors);

// @route   GET /api/authors/slug/:slug
// @desc    Get author by slug
// @access  Public
router.get('/slug/:slug', getAuthorBySlug);

// @route   GET /api/authors/:id
// @desc    Get single author by ID
// @access  Public
router.get('/:id', validateObjectId, getAuthorById);

// @route   GET /api/authors/:id/books
// @desc    Get books by author
// @access  Public
router.get('/:id/books', validateObjectId, getAuthorBooks);

// @route   POST /api/authors
// @desc    Create a new author
// @access  Private (Admin only)
router.post('/', authenticateToken, requireAdmin, validateAuthor, createAuthor);

// @route   PUT /api/authors/:id
// @desc    Update an author
// @access  Private (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateObjectId, validateAuthor, updateAuthor);

// @route   DELETE /api/authors/:id
// @desc    Delete an author
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, validateObjectId, deleteAuthor);

module.exports = router;
