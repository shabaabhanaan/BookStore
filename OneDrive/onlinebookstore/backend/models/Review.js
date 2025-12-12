const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book is required']
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: false // Optional: Link to the order where the book was purchased
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  title: {
    type: String,
    required: [true, 'Review title is required'],
    trim: true,
    maxlength: [100, 'Review title cannot exceed 100 characters']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    maxlength: [1000, 'Review cannot exceed 1000 characters']
  },
  pros: [{
    type: String,
    trim: true,
    maxlength: [100, 'Pro cannot exceed 100 characters']
  }],
  cons: [{
    type: String,
    trim: true,
    maxlength: [100, 'Con cannot exceed 100 characters']
  }],
  helpful: {
    count: { type: Number, default: 0 },
    users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  notHelpful: {
    count: { type: Number, default: 0 },
    users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  isVerifiedPurchase: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  moderatorNote: {
    type: String,
    trim: true
  },
  editHistory: [{
    editedAt: { type: Date, default: Date.now },
    previousRating: Number,
    previousComment: String,
    reason: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index to ensure one review per user per book
reviewSchema.index({ user: 1, book: 1 }, { unique: true });

// Virtual for helpfulness ratio
reviewSchema.virtual('helpfulnessRatio').get(function() {
  const total = this.helpful.count + this.notHelpful.count;
  return total > 0 ? (this.helpful.count / total) * 100 : 0;
});

// Instance method to mark as helpful
reviewSchema.methods.markHelpful = function(userId) {
  // Remove from not helpful if exists
  this.notHelpful.users = this.notHelpful.users.filter(id => id.toString() !== userId.toString());
  
  // Add to helpful if not already there
  if (!this.helpful.users.includes(userId)) {
    this.helpful.users.push(userId);
  }
  
  this.helpful.count = this.helpful.users.length;
  this.notHelpful.count = this.notHelpful.users.length;
  
  return this.save();
};

// Instance method to mark as not helpful
reviewSchema.methods.markNotHelpful = function(userId) {
  // Remove from helpful if exists
  this.helpful.users = this.helpful.users.filter(id => id.toString() !== userId.toString());
  
  // Add to not helpful if not already there
  if (!this.notHelpful.users.includes(userId)) {
    this.notHelpful.users.push(userId);
  }
  
  this.helpful.count = this.helpful.users.length;
  this.notHelpful.count = this.notHelpful.users.length;
  
  return this.save();
};

// Instance method to edit review
reviewSchema.methods.editReview = function(newRating, newComment, reason = 'User edit') {
  // Save edit history
  this.editHistory.push({
    previousRating: this.rating,
    previousComment: this.comment,
    reason: reason
  });
  
  this.rating = newRating;
  this.comment = newComment;
  
  return this.save();
};

// Static method to find reviews by book
reviewSchema.statics.findByBook = function(bookId, options = {}) {
  const query = this.find({ book: bookId, status: 'approved' });
  
  if (options.rating) {
    query.where({ rating: options.rating });
  }
  
  if (options.sortBy) {
    if (options.sortBy === 'helpful') {
      query.sort({ 'helpful.count': -1 });
    } else if (options.sortBy === 'newest') {
      query.sort({ createdAt: -1 });
    } else if (options.sortBy === 'oldest') {
      query.sort({ createdAt: 1 });
    }
  } else {
    query.sort({ createdAt: -1 });
  }
  
  return query.populate('user', 'firstName lastName avatar');
};

// Static method to find reviews by user
reviewSchema.statics.findByUser = function(userId) {
  return this.find({ user: userId }).sort({ createdAt: -1 }).populate('book', 'title author images');
};

// Static method to get review statistics for a book
reviewSchema.statics.getBookReviewStats = function(bookId) {
  return this.aggregate([
    { $match: { book: mongoose.Types.ObjectId(bookId), status: 'approved' } },
    {
      $group: {
        _id: '$book',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating'
        }
      }
    },
    {
      $addFields: {
        ratingBreakdown: {
          5: { $size: { $filter: { input: '$ratingDistribution', cond: { $eq: ['$$this', 5] } } } },
          4: { $size: { $filter: { input: '$ratingDistribution', cond: { $eq: ['$$this', 4] } } } },
          3: { $size: { $filter: { input: '$ratingDistribution', cond: { $eq: ['$$this', 3] } } } },
          2: { $size: { $filter: { input: '$ratingDistribution', cond: { $eq: ['$$this', 2] } } } },
          1: { $size: { $filter: { input: '$ratingDistribution', cond: { $eq: ['$$this', 1] } } } }
        }
      }
    }
  ]);
};

// Indexes
reviewSchema.index({ book: 1 });
reviewSchema.index({ user: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ status: 1 });
reviewSchema.index({ 'helpful.count': -1 });

module.exports = mongoose.model('Review', reviewSchema);
