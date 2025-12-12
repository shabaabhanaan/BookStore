const express = require('express');
const router = express.Router();
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryBySlug,
  getRootCategories,
  getSubcategories
} = require('../controllers/categoryController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateCategory, validateObjectId } = require('../middleware/validation');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', getAllCategories);

// @route   GET /api/categories/root
// @desc    Get root categories (no parent)
// @access  Public
router.get('/root', getRootCategories);

// @route   GET /api/categories/slug/:slug
// @desc    Get category by slug
// @access  Public
router.get('/slug/:slug', getCategoryBySlug);

// @route   GET /api/categories/:id
// @desc    Get single category by ID
// @access  Public
router.get('/:id', validateObjectId, getCategoryById);

// @route   GET /api/categories/:id/subcategories
// @desc    Get subcategories of a category
// @access  Public
router.get('/:id/subcategories', validateObjectId, getSubcategories);

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private (Admin only)
router.post('/', authenticateToken, requireAdmin, validateCategory, createCategory);

// @route   PUT /api/categories/:id
// @desc    Update a category
// @access  Private (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateObjectId, validateCategory, updateCategory);

// @route   DELETE /api/categories/:id
// @desc    Delete a category
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, validateObjectId, deleteCategory);

module.exports = router;
