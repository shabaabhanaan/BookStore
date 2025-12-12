const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
    max: [100, 'Quantity cannot exceed 100']
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
    unique: true
  },
  items: [cartItemSchema],
  totalItems: {
    type: Number,
    default: 0
  },
  totalPrice: {
    type: Number,
    default: 0
  },
  lastModified: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for cart summary
cartSchema.virtual('summary').get(function() {
  return {
    totalItems: this.totalItems,
    totalPrice: this.totalPrice,
    itemCount: this.items.length
  };
});

// Pre-save middleware to update totals
cartSchema.pre('save', function(next) {
  this.totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
  this.lastModified = new Date();
  next();
});

// Instance method to add item to cart
cartSchema.methods.addItem = function(bookId, quantity = 1) {
  const existingItem = this.items.find(item => item.book.toString() === bookId.toString());
  
  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.addedAt = new Date();
  } else {
    this.items.push({
      book: bookId,
      quantity: quantity
    });
  }
  
  return this.save();
};

// Instance method to remove item from cart
cartSchema.methods.removeItem = function(bookId) {
  this.items = this.items.filter(item => item.book.toString() !== bookId.toString());
  return this.save();
};

// Instance method to update item quantity
cartSchema.methods.updateItemQuantity = function(bookId, quantity) {
  const item = this.items.find(item => item.book.toString() === bookId.toString());
  
  if (item) {
    if (quantity <= 0) {
      return this.removeItem(bookId);
    } else {
      item.quantity = quantity;
      item.addedAt = new Date();
      return this.save();
    }
  }
  
  return Promise.resolve(this);
};

// Instance method to clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  return this.save();
};

// Instance method to calculate total price
cartSchema.methods.calculateTotalPrice = async function() {
  await this.populate('items.book', 'price discountedPrice');
  
  this.totalPrice = this.items.reduce((total, item) => {
    const price = item.book.discountedPrice || item.book.price;
    return total + (price * item.quantity);
  }, 0);
  
  return this.save();
};

// Static method to find cart by user
cartSchema.statics.findByUser = function(userId) {
  return this.findOne({ user: userId, isActive: true }).populate('items.book');
};

// Static method to create or get cart
cartSchema.statics.getOrCreateCart = async function(userId) {
  let cart = await this.findByUser(userId);
  if (!cart) {
    cart = new this({ user: userId });
    await cart.save();
  }
  return cart;
};

// Indexes
cartSchema.index({ user: 1 });
cartSchema.index({ lastModified: -1 });

module.exports = mongoose.model('Cart', cartSchema);
