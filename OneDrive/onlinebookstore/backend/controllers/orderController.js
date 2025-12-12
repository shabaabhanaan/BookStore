const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Book = require('../models/Book');
const User = require('../models/User');

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private (Admin)
const getAllOrders = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      startDate,
      endDate
    } = req.query;
    
    // Try database first, fallback to mock data if it fails
    let orders;
    let total;
    let usingMockData = false;

    try {
      // Build filter
      const filter = {};
      if (status) filter.status = status;
      
      if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate);
        if (endDate) filter.createdAt.$lte = new Date(endDate);
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      orders = await Order.find(filter)
        .populate('user', 'firstName lastName email phone')
        .populate('items.book', 'title author images')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));

      total = await Order.countDocuments(filter);
    } catch (dbError) {
      // Database failed, use mock data
      console.log('Database unavailable, using mock orders for admin:', dbError.message);
      usingMockData = true;
      
      const mockOrders = [
        {
          _id: '507f1f77bcf86cd799439011',
          orderNumber: 'ORD-2024-001',
          user: {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            phone: '+1234567890'
          },
          items: [
            {
              book: {
                title: 'Future Worlds',
                author: 'Jane Doe'
              },
              quantity: 1,
              price: 24.99
            }
          ],
          totalAmount: 24.99,
          status: 'delivered',
          createdAt: '2024-01-15T10:30:00Z',
          deliveryAddress: {
            street: '123 Main St',
            city: 'New York',
            state: 'NY',
            zipCode: '10001'
          }
        },
        {
          _id: '507f1f77bcf86cd799439012',
          orderNumber: 'ORD-2024-002',
          user: {
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane.smith@example.com',
            phone: '+1987654321'
          },
          items: [
            {
              book: {
                title: 'The Missing Clue',
                author: 'Robert Brown'
              },
              quantity: 2,
              price: 16.99
            }
          ],
          totalAmount: 33.98,
          status: 'pending',
          createdAt: '2024-01-20T14:20:00Z',
          deliveryAddress: {
            street: '456 Oak Ave',
            city: 'Los Angeles',
            state: 'CA',
            zipCode: '90210'
          }
        },
        {
          _id: '507f1f77bcf86cd799439013',
          orderNumber: 'ORD-2024-003',
          user: {
            firstName: 'Mike',
            lastName: 'Johnson',
            email: 'mike.johnson@example.com',
            phone: '+1555666777'
          },
          items: [
            {
              book: {
                title: 'Learning JavaScript',
                author: 'John Smith'
              },
              quantity: 1,
              price: 39.99
            }
          ],
          totalAmount: 39.99,
          status: 'shipped',
          createdAt: '2024-01-25T16:45:00Z',
          deliveryAddress: {
            street: '789 Pine St',
            city: 'Chicago',
            state: 'IL',
            zipCode: '60601'
          }
        }
      ];
      
      orders = mockOrders;
      total = mockOrders.length;
    }

    res.json({
      status: 'success',
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        ...(usingMockData && { notice: 'Using demo data - database temporarily unavailable' })
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get orders',
      error: error.message
    });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private (Owner or Admin)
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'firstName lastName email phone')
      .populate('items.book', 'title author images')
      .populate('items.book.author', 'firstName lastName fullName');

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Check if user owns the order or is admin
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    res.json({
      status: 'success',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get order',
      error: error.message
    });
  }
};

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { 
      items, 
      shippingAddress, 
      billingAddress, 
      paymentMethod, 
      shippingMethod = 'standard',
      couponCode,
      notes 
    } = req.body;

    // Validate items and check stock
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const book = await Book.findById(item.book);
      if (!book || !book.isActive) {
        return res.status(400).json({
          status: 'error',
          message: `Book not found: ${item.book}`
        });
      }

      if (book.stock < item.quantity) {
        return res.status(400).json({
          status: 'error',
          message: `Not enough stock for ${book.title}. Available: ${book.stock}`
        });
      }

      const price = book.discountedPrice || book.price;
      const itemTotal = price * item.quantity;
      
      orderItems.push({
        book: book._id,
        quantity: item.quantity,
        price: price,
        title: book.title,
        isbn: book.isbn
      });

      subtotal += itemTotal;
    }

    // Calculate shipping (simple logic)
    let shipping = 0;
    if (shippingMethod === 'express') shipping = 15;
    else if (shippingMethod === 'overnight') shipping = 25;
    else if (subtotal < 50) shipping = 5; // Free shipping over $50

    // Calculate tax (8% for demo)
    const tax = subtotal * 0.08;

    // Create order
    const order = new Order({
      user: req.user._id,
      items: orderItems,
      subtotal,
      tax,
      shipping,
      total: subtotal + tax + shipping,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      shippingMethod,
      couponCode,
      notes
    });

    await order.save();

    // Update book stock and sales count
    for (const item of orderItems) {
      await Book.findByIdAndUpdate(item.book, {
        $inc: { 
          stock: -item.quantity,
          salesCount: item.quantity
        }
      });
    }

    // Clear user's cart
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      await cart.clearCart();
    }

    // Populate order details
    await order.populate('user', 'firstName lastName email')
      .populate('items.book', 'title author images');

    res.status(201).json({
      status: 'success',
      message: 'Order created successfully',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create order',
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const { status, note, trackingNumber } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Update tracking number if provided
    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
    }

    // Update status
    await order.updateStatus(status, note);

    await order.populate('user', 'firstName lastName email');

    res.json({
      status: 'success',
      message: 'Order status updated successfully',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update order status',
      error: error.message
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private (Owner or Admin)
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Check if user owns the order or is admin
    if (req.user.role !== 'admin' && order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Check if order can be cancelled
    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({
        status: 'error',
        message: `Cannot cancel order with status: ${order.status}`
      });
    }

    // Restore book stock
    for (const item of order.items) {
      await Book.findByIdAndUpdate(item.book, {
        $inc: { 
          stock: item.quantity,
          salesCount: -item.quantity
        }
      });
    }

    // Update order status
    await order.updateStatus('cancelled', 'Order cancelled by user');

    res.json({
      status: 'success',
      message: 'Order cancelled successfully',
      data: {
        order
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to cancel order',
      error: error.message
    });
  }
};

// @desc    Get orders by user
// @route   GET /api/orders/user/:userId
// @access  Private (User or Admin)
const getUserOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const { userId } = req.params;

    // Check if user can access these orders
    if (req.user.role !== 'admin' && userId !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const filter = { user: userId };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const orders = await Order.find(filter)
      .populate('items.book', 'title author images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        orders,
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
      message: 'Failed to get user orders',
      error: error.message
    });
  }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Private (Admin)
const getOrderStats = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          averageOrderValue: { $avg: '$total' },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          confirmedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
          },
          shippedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0] }
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    // Get monthly revenue
    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          status: { $in: ['confirmed', 'shipped', 'delivered'] },
          createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      status: 'success',
      data: {
        stats: stats[0] || {},
        monthlyRevenue
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get order statistics',
      error: error.message
    });
  }
};

// @desc    Track order by order number
// @route   GET /api/orders/track/:orderNumber
// @access  Public
const trackOrder = async (req, res) => {
  try {
    const { orderNumber } = req.params;

    const order = await Order.findOne({ orderNumber })
      .populate('user', 'firstName lastName email')
      .populate('items.book', 'title images');

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Return limited information for public tracking
    const trackingInfo = {
      orderNumber: order.formattedOrderNumber,
      status: order.status,
      orderDate: order.orderDate,
      shippedDate: order.shippedDate,
      deliveredDate: order.deliveredDate,
      estimatedDelivery: order.estimatedDelivery,
      trackingNumber: order.trackingNumber,
      shippingMethod: order.shippingMethod,
      statusHistory: order.statusHistory.map(item => ({
        status: item.status,
        date: item.date,
        note: item.note
      }))
    };

    res.json({
      status: 'success',
      data: {
        order: trackingInfo
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to track order',
      error: error.message
    });
  }
};

// @desc    Generate invoice for order
// @route   GET /api/orders/:id/invoice
// @access  Private (Owner or Admin)
const generateInvoice = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'firstName lastName email phone address')
      .populate('items.book', 'title author')
      .populate('items.book.author', 'firstName lastName fullName');

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Check if user owns the order or is admin
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Generate invoice data
    const invoice = {
      orderNumber: order.formattedOrderNumber,
      orderDate: order.orderDate,
      customer: {
        name: `${order.user.firstName} ${order.user.lastName}`,
        email: order.user.email,
        phone: order.user.phone
      },
      billingAddress: order.billingAddress,
      shippingAddress: order.shippingAddress,
      items: order.items.map(item => ({
        title: item.title,
        author: item.book.author.fullName,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity
      })),
      subtotal: order.subtotal,
      tax: order.tax,
      shipping: order.shipping,
      discount: order.discount,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus
    };

    res.json({
      status: 'success',
      data: {
        invoice
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to generate invoice',
      error: error.message
    });
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getUserOrders,
  getOrderStats,
  generateInvoice,
  trackOrder
};
