const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  getCurrentUser,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  adminLogin,
  createAdminUser
} = require('../controllers/authController');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', optionalAuth, validateUserRegistration, register);

// @route   POST /api/auth/admin/register
// @desc    Register a new admin user (admin only)
// @access  Private (Admin only)
router.post('/admin/register', authenticateToken, requireAdmin, validateUserRegistration, register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validateUserLogin, login);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', authenticateToken, logout);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authenticateToken, getCurrentUser);

// @route   POST /api/auth/refresh
// @desc    Refresh access token
// @access  Public
router.post('/refresh', refreshToken);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', forgotPassword);

// @route   POST /api/auth/reset-password/:token
// @desc    Reset password with token
// @access  Public
router.post('/reset-password/:token', resetPassword);

// @route   GET /api/auth/verify-email/:token
// @desc    Verify email address
// @access  Public
router.get('/verify-email/:token', verifyEmail);

// @route   POST /api/auth/resend-verification
// @desc    Resend email verification
// @access  Public
router.post('/resend-verification', resendVerification);

// @route   POST /api/auth/admin/login
// @desc    Admin login
// @access  Public
router.post('/admin/login', validateUserLogin, adminLogin);

// @route   POST /api/auth/admin/create
// @desc    Create admin user (development only)
// @access  Public
router.post('/admin/create', createAdminUser);

// @route   POST /api/auth/admin/demo
// @desc    Demo admin login (development only)
// @access  Public
router.post('/admin/demo', async (req, res) => {
  try {
    // Check if demo admin user exists, create if not
    let adminUser = await require('../models/User').findOne({ 
      email: 'admin@bookstore.com',
      role: 'admin'
    });

    if (!adminUser) {
      // Create demo admin user
      adminUser = new (require('../models/User'))({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@bookstore.com',
        password: 'admin123',
        role: 'admin',
        isEmailVerified: true,
        isActive: true,
        address: {
          street: '123 Admin St',
          city: 'Admin City',
          state: 'Admin State',
          zipCode: '12345',
          country: 'USA'
        }
      });
      await adminUser.save();
    }

    // Generate real JWT tokens
    const { generateToken, generateRefreshToken } = require('../middleware/auth');
    const token = generateToken(adminUser._id);
    const refreshToken = generateRefreshToken(adminUser._id);

    // Update last login
    adminUser.lastLogin = new Date();
    await adminUser.save();

    res.json({
      status: 'success',
      message: 'Demo admin login successful',
      data: {
        user: adminUser.getPublicProfile(),
        token,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Demo login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Demo login failed',
      error: error.message
    });
  }
});

module.exports = router;
