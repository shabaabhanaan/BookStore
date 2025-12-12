const Cart = require('../models/Cart');
const Book = require('../models/Book');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res) => {
  try {
    let cart = await Cart.getOrCreateCart(req.user._id);
    
    // Populate book details and calculate total price
    await cart.populate('items.book', 'title price discountedPrice images stock author category');
    await cart.populate('items.book.author', 'firstName lastName fullName');
    await cart.populate('items.book.category', 'name slug');
    
    // Calculate total price
    await cart.calculateTotalPrice();

    res.json({
      status: 'success',
      data: {
        cart
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get cart',
      error: error.message
    });
  }
};

// @desc    Get cart summary (items count and total)
// @route   GET /api/cart/summary
// @access  Private
const getCartSummary = async (req, res) => {
  try {
    const cart = await Cart.getOrCreateCart(req.user._id);
    await cart.populate('items.book', 'price discountedPrice');
    await cart.calculateTotalPrice();

    res.json({
      status: 'success',
      data: {
        summary: cart.summary
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get cart summary',
      error: error.message
    });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
const addToCart = async (req, res) => {
  try {
    const { bookId, quantity = 1 } = req.body;

    // Verify book exists and is available
    const book = await Book.findById(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    // Check stock availability
    if (book.stock < quantity) {
      return res.status(400).json({
        status: 'error',
        message: `Not enough stock. Available: ${book.stock}`
      });
    }

    // Get or create cart
    const cart = await Cart.getOrCreateCart(req.user._id);
    
    // Check if adding more quantity would exceed stock
    const existingItem = cart.items.find(item => item.book.toString() === bookId);
    const totalQuantity = existingItem ? existingItem.quantity + quantity : quantity;
    
    if (totalQuantity > book.stock) {
      return res.status(400).json({
        status: 'error',
        message: `Cannot add ${quantity} items. Total would exceed available stock (${book.stock})`
      });
    }

    // Add item to cart
    await cart.addItem(bookId, quantity);
    
    // Populate and return updated cart
    await cart.populate('items.book', 'title price discountedPrice images');
    await cart.calculateTotalPrice();

    res.json({
      status: 'success',
      message: 'Item added to cart',
      data: {
        cart
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to add item to cart',
      error: error.message
    });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/item/:bookId
// @access  Private
const updateCartItem = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        status: 'error',
        message: 'Quantity must be at least 1'
      });
    }

    // Verify book exists and check stock
    const book = await Book.findById(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    if (book.stock < quantity) {
      return res.status(400).json({
        status: 'error',
        message: `Not enough stock. Available: ${book.stock}`
      });
    }

    // Get cart
    const cart = await Cart.getOrCreateCart(req.user._id);
    
    // Update item quantity
    await cart.updateItemQuantity(bookId, quantity);
    
    // Populate and return updated cart
    await cart.populate('items.book', 'title price discountedPrice images');
    await cart.calculateTotalPrice();

    res.json({
      status: 'success',
      message: 'Cart item updated',
      data: {
        cart
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update cart item',
      error: error.message
    });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/item/:bookId
// @access  Private
const removeFromCart = async (req, res) => {
  try {
    const { bookId } = req.params;

    const cart = await Cart.getOrCreateCart(req.user._id);
    
    // Remove item from cart
    await cart.removeItem(bookId);
    
    // Populate and return updated cart
    await cart.populate('items.book', 'title price discountedPrice images');
    await cart.calculateTotalPrice();

    res.json({
      status: 'success',
      message: 'Item removed from cart',
      data: {
        cart
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to remove item from cart',
      error: error.message
    });
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.getOrCreateCart(req.user._id);
    
    await cart.clearCart();

    res.json({
      status: 'success',
      message: 'Cart cleared successfully',
      data: {
        cart
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to clear cart',
      error: error.message
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartSummary
};
