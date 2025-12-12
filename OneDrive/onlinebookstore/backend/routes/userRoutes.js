const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserProfile,
  updatePassword,
  getDashboardStats
} = require('../controllers/userController');
const { authenticateToken, requireAdmin, requireOwnershipOrAdmin } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validation');

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/', authenticateToken, requireAdmin, getAllUsers);

// @route   GET /api/users/dashboard
// @desc    Get user dashboard statistics (Admin only)
// @access  Private (Admin)
router.get('/dashboard', authenticateToken, requireAdmin, getDashboardStats);

// @route   GET /api/users/:id/profile
// @desc    Get user profile with statistics
// @access  Private (Admin or Self)
router.get('/:id/profile', authenticateToken, validateObjectId, getUserProfile);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private (Admin or Self)
router.get('/:id', authenticateToken, validateObjectId, getUserById);

// @route   PUT /api/users/profile
// @desc    Update own profile
// @access  Private
router.put('/profile', authenticateToken, async (req, res) => {
  req.params.id = req.user._id.toString();
  return updateUser(req, res);
});

// @route   PUT /api/users/:id/password
// @desc    Update user password
// @access  Private (Admin or Self)
router.put('/:id/password', authenticateToken, validateObjectId, updatePassword);

// @route   PUT /api/users/:id
// @desc    Update user (Admin only)
// @access  Private (Admin)
router.put('/:id', authenticateToken, requireAdmin, validateObjectId, updateUser);


// @route   DELETE /api/users/:id
// @desc    Delete user (Admin only)
// @access  Private (Admin)
router.delete('/:id', authenticateToken, requireAdmin, validateObjectId, deleteUser);

module.exports = router;
