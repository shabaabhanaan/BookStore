const Review = require('../models/Review');
const Book = require('../models/Book');
const Order = require('../models/Order');

// @desc    Get all reviews (Admin only)
// @route   GET /api/reviews
// @access  Private (Admin)
const getAllReviews = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status = 'approved', 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;
    
    const filter = status === 'all' ? {} : { status };
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const reviews = await Review.find(filter)
      .populate('user', 'firstName lastName email avatar')
      .populate('book', 'title author images')
      .populate('book.author', 'firstName lastName fullName')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get reviews',
      error: error.message
    });
  }
};

// @desc    Get single review by ID
// @route   GET /api/reviews/:id
// @access  Public
const getReviewById = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('user', 'firstName lastName avatar')
      .populate('book', 'title author images')
      .populate('book.author', 'firstName lastName fullName');

    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        review
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get review',
      error: error.message
    });
  }
};

// @desc    Get reviews for a specific book
// @route   GET /api/reviews/book/:bookId
// @access  Public
const getBookReviews = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      rating, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build filter
    const filter = { 
      book: req.params.bookId, 
      status: 'approved' 
    };
    
    if (rating) {
      filter.rating = parseInt(rating);
    }

    // Build sort object
    const sort = {};
    if (sortBy === 'helpful') {
      sort['helpful.count'] = -1;
    } else {
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    }

    const reviews = await Review.find(filter)
      .populate('user', 'firstName lastName avatar')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get book reviews',
      error: error.message
    });
  }
};

// @desc    Get reviews by user
// @route   GET /api/reviews/user/:userId
// @access  Private (User or Admin)
const getUserReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { userId } = req.params;

    // Check if user can access these reviews
    if (req.user.role !== 'admin' && userId !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ user: userId })
      .populate('book', 'title author images')
      .populate('book.author', 'firstName lastName fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({ user: userId });

    res.json({
      status: 'success',
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get user reviews',
      error: error.message
    });
  }
};

// @desc    Create a review for a book
// @route   POST /api/reviews/book/:bookId
// @access  Private
const createReview = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { rating, title, comment, pros, cons } = req.body;

    // Verify book exists
    const book = await Book.findById(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    // Check if user already reviewed this book
    const existingReview = await Review.findOne({
      user: req.user._id,
      book: bookId
    });

    if (existingReview) {
      return res.status(400).json({
        status: 'error',
        message: 'You have already reviewed this book'
      });
    }

    // Check if user purchased this book (for verified purchase)
    const userOrder = await Order.findOne({
      user: req.user._id,
      'items.book': bookId,
      status: { $in: ['delivered', 'confirmed'] }
    });

    const review = new Review({
      user: req.user._id,
      book: bookId,
      rating,
      title,
      comment,
      pros,
      cons,
      isVerifiedPurchase: !!userOrder,
      order: userOrder ? userOrder._id : undefined
    });

    await review.save();

    // Update book's average rating
    const reviews = await Review.find({ book: bookId, status: 'approved' });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    await Book.findByIdAndUpdate(bookId, {
      averageRating: averageRating,
      totalReviews: reviews.length
    });

    await review.populate('user', 'firstName lastName avatar');

    res.status(201).json({
      status: 'success',
      message: 'Review created successfully',
      data: {
        review
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create review',
      error: error.message
    });
  }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private (Owner or Admin)
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found'
      });
    }

    // Check if user owns the review or is admin
    if (req.user.role !== 'admin' && review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const { rating, title, comment, pros, cons } = req.body;

    // Use the editReview method to maintain history
    await review.editReview(rating, comment, 'User edit');
    
    // Update other fields
    review.title = title;
    review.pros = pros;
    review.cons = cons;
    
    await review.save();

    // Update book's average rating
    const reviews = await Review.find({ book: review.book, status: 'approved' });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    await Book.findByIdAndUpdate(review.book, {
      averageRating: averageRating,
      totalReviews: reviews.length
    });

    await review.populate('user', 'firstName lastName avatar');

    res.json({
      status: 'success',
      message: 'Review updated successfully',
      data: {
        review
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update review',
      error: error.message
    });
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (Owner or Admin)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found'
      });
    }

    // Check if user owns the review or is admin
    if (req.user.role !== 'admin' && review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const bookId = review.book;
    await Review.findByIdAndDelete(req.params.id);

    // Update book's average rating
    const reviews = await Review.find({ book: bookId, status: 'approved' });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    await Book.findByIdAndUpdate(bookId, {
      averageRating: averageRating,
      totalReviews: reviews.length
    });

    res.json({
      status: 'success',
      message: 'Review deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete review',
      error: error.message
    });
  }
};

// @desc    Mark review as helpful
// @route   POST /api/reviews/:id/helpful
// @access  Private
const markReviewHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found'
      });
    }

    await review.markHelpful(req.user._id);

    res.json({
      status: 'success',
      message: 'Review marked as helpful',
      data: {
        helpful: review.helpful,
        notHelpful: review.notHelpful
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to mark review as helpful',
      error: error.message
    });
  }
};

// @desc    Mark review as not helpful
// @route   POST /api/reviews/:id/not-helpful
// @access  Private
const markReviewNotHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: 'Review not found'
      });
    }

    await review.markNotHelpful(req.user._id);

    res.json({
      status: 'success',
      message: 'Review marked as not helpful',
      data: {
        helpful: review.helpful,
        notHelpful: review.notHelpful
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to mark review as not helpful',
      error: error.message
    });
  }
};

// @desc    Get review statistics for a book
// @route   GET /api/reviews/book/:bookId/stats
// @access  Public
const getReviewStats = async (req, res) => {
  try {
    const { bookId } = req.params;

    // Verify book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    const stats = await Review.getBookReviewStats(bookId);

    res.json({
      status: 'success',
      data: {
        stats: stats[0] || {
          averageRating: 0,
          totalReviews: 0,
          ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get review statistics',
      error: error.message
    });
  }
};

module.exports = {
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
};
