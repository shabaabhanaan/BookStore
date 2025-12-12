const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getFeaturedBooks,
  getBestsellers,
  getNewReleases,
  searchBooks,
  getBooksByCategory,
  getBooksByAuthor,
  incrementBookViews
} = require('../controllers/bookController');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateBook, validateSearch, validateObjectId } = require('../middleware/validation');

// @route   GET /api/books
// @desc    Get all books with filtering, sorting, and pagination
// @access  Public
router.get('/', validateSearch, getAllBooks);

// @route   GET /api/books/search
// @desc    Search books
// @access  Public
router.get('/search', validateSearch, searchBooks);

// @route   GET /api/books/featured
// @desc    Get featured books
// @access  Public
router.get('/featured', getFeaturedBooks);

// @route   GET /api/books/bestsellers
// @desc    Get bestseller books
// @access  Public
router.get('/bestsellers', getBestsellers);

// @route   GET /api/books/new-releases
// @desc    Get new release books
// @access  Public
router.get('/new-releases', getNewReleases);

// @route   GET /api/books/category/:categoryId
// @desc    Get books by category
// @access  Public
router.get('/category/:categoryId', validateObjectId, getBooksByCategory);

// @route   GET /api/books/author/:authorId
// @desc    Get books by author
// @access  Public
router.get('/author/:authorId', validateObjectId, getBooksByAuthor);

// @route   GET /api/books/:id
// @desc    Get single book by ID
// @access  Public
router.get('/:id', validateObjectId, optionalAuth, getBookById);

// @route   POST /api/books/:id/view
// @desc    Increment book view count
// @access  Public
router.post('/:id/view', validateObjectId, incrementBookViews);

// @route   POST /api/books
// @desc    Create a new book
// @access  Private (Admin only)
router.post('/', authenticateToken, requireAdmin, validateBook, createBook);

// @route   PUT /api/books/:id
// @desc    Update a book
// @access  Private (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateObjectId, validateBook, updateBook);

// @route   DELETE /api/books/:id
// @desc    Delete a book
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, validateObjectId, deleteBook);

module.exports = router;
