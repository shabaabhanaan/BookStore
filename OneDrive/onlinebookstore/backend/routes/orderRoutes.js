const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getUserOrders,
  getOrderStats,
  generateInvoice,
  trackOrder
} = require('../controllers/orderController');
const { authenticateToken, requireAdmin, requireOwnershipOrAdmin } = require('../middleware/auth');
const { validateOrder, validateObjectId } = require('../middleware/validation');

// @route   GET /api/orders/demo
// @desc    Get demo orders for development
// @access  Public
router.get('/demo', (req, res) => {
  const mockOrders = [
    {
      _id: '507f1f77bcf86cd799439011',
      orderNumber: 'ORD-2024-001',
      user: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com'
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
        email: 'jane.smith@example.com'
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
      status: 'shipped',
      createdAt: '2024-01-20T14:20:00Z',
      deliveryAddress: {
        street: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210'
      }
    }
  ];

  res.json({
    status: 'success',
    data: {
      orders: mockOrders,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: mockOrders.length,
        itemsPerPage: 10
      },
      notice: 'Demo orders - authentication required for real orders'
    }
  });
});

// @route   GET /api/orders
// @desc    Get all orders (Admin only)
// @access  Private (Admin)
router.get('/', authenticateToken, requireAdmin, getAllOrders);

// @route   GET /api/orders/stats
// @desc    Get order statistics (Admin only)
// @access  Private (Admin)
router.get('/stats', authenticateToken, requireAdmin, getOrderStats);

// @route   GET /api/orders/user/:userId
// @desc    Get orders by user
// @access  Private (User or Admin)
router.get('/user/:userId', authenticateToken, requireOwnershipOrAdmin(), getUserOrders);

// @route   GET /api/orders/track/:orderNumber
// @desc    Track order by order number
// @access  Public
router.get('/track/:orderNumber', trackOrder);

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private (Owner or Admin)
router.get('/:id', authenticateToken, validateObjectId, getOrderById);

// @route   GET /api/orders/:id/invoice
// @desc    Generate invoice for order
// @access  Private (Owner or Admin)
router.get('/:id/invoice', authenticateToken, validateObjectId, generateInvoice);

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post('/', authenticateToken, validateOrder, createOrder);

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private (Admin only)
router.put('/:id/status', authenticateToken, requireAdmin, validateObjectId, updateOrderStatus);

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private (Owner or Admin)
router.put('/:id/cancel', authenticateToken, validateObjectId, cancelOrder);

module.exports = router;
