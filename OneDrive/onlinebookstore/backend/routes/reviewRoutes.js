const express = require('express');
const router = express.Router();
const {
  getAllReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
  getBookReviews,
  getUserReviews,
  markReviewHelpful,
  markReviewNotHelpful,
  getReviewStats
} = require('../controllers/reviewController');
const { authenticateToken, requireAdmin, requireOwnershipOrAdmin } = require('../middleware/auth');
const { validateReview, validateObjectId } = require('../middleware/validation');

// @route   GET /api/reviews
// @desc    Get all reviews (Admin only)
// @access  Private (Admin)
router.get('/', authenticateToken, requireAdmin, getAllReviews);

// @route   GET /api/reviews/book/:bookId
// @desc    Get reviews for a specific book
// @access  Public
router.get('/book/:bookId', validateObjectId, getBookReviews);

// @route   GET /api/reviews/book/:bookId/stats
// @desc    Get review statistics for a book
// @access  Public
router.get('/book/:bookId/stats', validateObjectId, getReviewStats);

// @route   GET /api/reviews/user/:userId
// @desc    Get reviews by user
// @access  Private (User or Admin)
router.get('/user/:userId', authenticateToken, requireOwnershipOrAdmin(), getUserReviews);

// @route   GET /api/reviews/:id
// @desc    Get single review by ID
// @access  Public
router.get('/:id', validateObjectId, getReviewById);

// @route   POST /api/reviews/book/:bookId
// @desc    Create a review for a book
// @access  Private
router.post('/book/:bookId', authenticateToken, validateObjectId, validateReview, createReview);

// @route   PUT /api/reviews/:id
// @desc    Update a review
// @access  Private (Owner or Admin)
router.put('/:id', authenticateToken, validateObjectId, validateReview, updateReview);

// @route   DELETE /api/reviews/:id
// @desc    Delete a review
// @access  Private (Owner or Admin)
router.delete('/:id', authenticateToken, validateObjectId, deleteReview);

// @route   POST /api/reviews/:id/helpful
// @desc    Mark review as helpful
// @access  Private
router.post('/:id/helpful', authenticateToken, validateObjectId, markReviewHelpful);

// @route   POST /api/reviews/:id/not-helpful
// @desc    Mark review as not helpful
// @access  Private
router.post('/:id/not-helpful', authenticateToken, validateObjectId, markReviewNotHelpful);

module.exports = router;
