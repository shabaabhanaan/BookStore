const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartSummary
} = require('../controllers/cartController');
const { authenticateToken } = require('../middleware/auth');
const { validateCartItem, validateObjectId } = require('../middleware/validation');

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', authenticateToken, getCart);

// @route   GET /api/cart/summary
// @desc    Get cart summary (items count and total)
// @access  Private
router.get('/summary', authenticateToken, getCartSummary);

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Private
router.post('/add', authenticateToken, validateCartItem, addToCart);

// @route   PUT /api/cart/item/:bookId
// @desc    Update cart item quantity
// @access  Private
router.put('/item/:bookId', authenticateToken, validateObjectId, updateCartItem);

// @route   DELETE /api/cart/item/:bookId
// @desc    Remove item from cart
// @access  Private
router.delete('/item/:bookId', authenticateToken, validateObjectId, removeFromCart);

// @route   DELETE /api/cart
// @desc    Clear entire cart
// @access  Private
router.delete('/', authenticateToken, clearCart);

module.exports = router;
