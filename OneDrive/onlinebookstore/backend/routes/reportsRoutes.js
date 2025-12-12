const express = require('express');
const router = express.Router();
const {
  getOverviewReport,
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
  getRevenueReport,
  getComprehensiveReport
} = require('../controllers/reportsController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Apply authentication and admin check to all routes
router.use(authenticateToken, requireAdmin);

// @route   GET /api/reports/overview
// @desc    Get dashboard overview data
// @access  Private (Admin only)
router.get('/overview', getOverviewReport);

// @route   GET /api/reports/sales
// @desc    Get sales analytics report
// @access  Private (Admin only)
router.get('/sales', getSalesReport);

// @route   GET /api/reports/inventory
// @desc    Get inventory management report
// @access  Private (Admin only)
router.get('/inventory', getInventoryReport);

// @route   GET /api/reports/customers
// @desc    Get customer analytics report
// @access  Private (Admin only)
router.get('/customers', getCustomerReport);

// @route   GET /api/reports/revenue
// @desc    Get revenue trends report
// @access  Private (Admin only)
router.get('/revenue', getRevenueReport);

// @route   GET /api/reports/comprehensive
// @desc    Get comprehensive reports data (all in one)
// @access  Private (Admin only)
router.get('/comprehensive', getComprehensiveReport);

module.exports = router;