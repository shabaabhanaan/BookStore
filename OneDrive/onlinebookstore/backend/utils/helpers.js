const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Generate random string
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Generate UUID
const generateUUID = () => {
  return require('uuid').v4();
};

// Generate order number
const generateOrderNumber = () => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${timestamp.slice(-6)}-${random}`;
};

// Calculate order totals
const calculateOrderTotals = (items, shippingCost = 0, taxRate = 0.08, discountAmount = 0) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const tax = calculateTax(discountedSubtotal, taxRate);
  const total = discountedSubtotal + tax + shippingCost;
  
  return {
    subtotal,
    discountAmount,
    discountedSubtotal,
    tax,
    shippingCost,
    total
  };
};

// Calculate pagination
const calculatePagination = (page = 1, limit = 10, totalItems = 0) => {
  const currentPage = Math.max(1, parseInt(page));
  const itemsPerPage = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (currentPage - 1) * itemsPerPage;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  return {
    currentPage,
    itemsPerPage,
    skip,
    totalPages,
    totalItems,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
    nextPage: currentPage < totalPages ? currentPage + 1 : null,
    prevPage: currentPage > 1 ? currentPage - 1 : null
  };
};

// Format currency
const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

// Calculate discount
const calculateDiscount = (originalPrice, discountPercentage) => {
  const discountAmount = (originalPrice * discountPercentage) / 100;
  const discountedPrice = originalPrice - discountAmount;
  
  return {
    originalPrice,
    discountPercentage,
    discountAmount,
    discountedPrice,
    savings: discountAmount
  };
};

// Calculate tax
const calculateTax = (amount, taxRate = 0.08) => {
  return amount * taxRate;
};

// Calculate shipping cost
const calculateShipping = (weight, shippingMethod = 'standard', destination = 'domestic') => {
  const shippingRates = {
    standard: { domestic: 5.99, international: 15.99 },
    express: { domestic: 12.99, international: 25.99 },
    overnight: { domestic: 24.99, international: 45.99 }
  };
  
  let baseCost = shippingRates[shippingMethod][destination] || shippingRates.standard.domestic;
  
  // Add weight-based cost (per kg over 1kg)
  if (weight > 1000) { // weight in grams
    const extraKg = Math.ceil((weight - 1000) / 1000);
    baseCost += extraKg * 2.50;
  }
  
  return baseCost;
};

// Sanitize user input
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/<script[^>]*>.*?<\\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim();
};

// Generate slug from string
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

// Email transporter configuration
const createEmailTransporter = () => {
  return nodemailer.createTransporter({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Send email
const sendEmail = async (options) => {
  try {
    if (!process.env.EMAIL_USERNAME || !process.env.EMAIL_PASSWORD) {
      console.log('Email credentials not configured, skipping email send');
      return { success: false, message: 'Email not configured' };
    }
    
    const transporter = createEmailTransporter();
    
    const mailOptions = {
      from: `\"BookStore\" <${process.env.EMAIL_USERNAME}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };
    
    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

// Generate welcome email template
const generateWelcomeEmail = (user) => {
  return {
    subject: 'Welcome to BookStore!',
    html: `
      <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;\">
        <h1 style=\"color: #333; text-align: center;\">Welcome to BookStore!</h1>
        <p>Dear ${user.firstName},</p>
        <p>Thank you for joining BookStore! We're excited to have you as part of our reading community.</p>
        <p>You can now:</p>
        <ul>
          <li>Browse thousands of books across all genres</li>
          <li>Add books to your cart and wishlist</li>
          <li>Track your orders and delivery status</li>
          <li>Write reviews and ratings for books you've read</li>
          <li>Get personalized book recommendations</li>
        </ul>
        <p>Start exploring our collection today!</p>
        <p style=\"text-align: center;\">
          <a href=\"${process.env.FRONTEND_URL || 'http://localhost:3000'}\" 
             style=\"background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;\">
            Start Shopping
          </a>
        </p>
        <p>Happy reading!</p>
        <p>The BookStore Team</p>
      </div>
    `,
    text: `Welcome to BookStore! Dear ${user.firstName}, Thank you for joining BookStore! Start exploring our collection today at ${process.env.FRONTEND_URL || 'http://localhost:3000'}`
  };
};

// Generate order confirmation email template
const generateOrderConfirmationEmail = (order, user) => {
  const itemsList = order.items.map(item => 
    `<li>${item.title} - Quantity: ${item.quantity} - $${item.price.toFixed(2)}</li>`
  ).join('');
  
  return {
    subject: `Order Confirmation - ${order.formattedOrderNumber}`,
    html: `
      <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;\">
        <h1 style=\"color: #333; text-align: center;\">Order Confirmation</h1>
        <p>Dear ${user.firstName},</p>
        <p>Thank you for your order! Your order ${order.formattedOrderNumber} has been confirmed.</p>
        
        <h3>Order Details:</h3>
        <ul>${itemsList}</ul>
        
        <div style=\"border-top: 1px solid #ddd; padding-top: 10px; margin-top: 20px;\">
          <p><strong>Subtotal: $${order.subtotal.toFixed(2)}</strong></p>
          <p><strong>Shipping: $${order.shipping.toFixed(2)}</strong></p>
          <p><strong>Tax: $${order.tax.toFixed(2)}</strong></p>
          <p style=\"font-size: 18px;\"><strong>Total: $${order.total.toFixed(2)}</strong></p>
        </div>
        
        <p>We'll send you another email when your order ships.</p>
        <p>Thank you for shopping with BookStore!</p>
      </div>
    `,
    text: `Order Confirmation - ${order.formattedOrderNumber}. Thank you for your order! Total: $${order.total.toFixed(2)}`
  };
};

// Check if date is within range
const isDateInRange = (date, startDate, endDate) => {
  const checkDate = new Date(date);
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;
  
  if (start && checkDate < start) return false;
  if (end && checkDate > end) return false;
  return true;
};

// Format date
const formatDate = (date, format = 'MM/DD/YYYY') => {
  const d = new Date(date);
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  };
  
  return d.toLocaleDateString('en-US', options);
};

// Generate search filters
const buildSearchFilters = (query) => {
  const filters = { isActive: true };
  
  if (query.category) filters.category = query.category;
  if (query.author) filters.author = query.author;
  if (query.genre) filters.genre = new RegExp(query.genre, 'i');
  if (query.format) filters.format = query.format;
  if (query.rating) filters.averageRating = { $gte: parseInt(query.rating) };
  
  if (query.minPrice || query.maxPrice) {
    filters.price = {};
    if (query.minPrice) filters.price.$gte = parseFloat(query.minPrice);
    if (query.maxPrice) filters.price.$lte = parseFloat(query.maxPrice);
  }
  
  if (query.q) {
    filters.$or = [
      { title: new RegExp(query.q, 'i') },
      { description: new RegExp(query.q, 'i') },
      { genre: new RegExp(query.q, 'i') },
      { tags: { $in: [new RegExp(query.q, 'i')] } }
    ];
  }
  
  return filters;
};

// Generate sort options
const buildSortOptions = (sortBy) => {
  const sortOptions = {};
  
  switch (sortBy) {
    case 'price_asc':
      sortOptions.price = 1;
      break;
    case 'price_desc':
      sortOptions.price = -1;
      break;
    case 'rating':
      sortOptions.averageRating = -1;
      break;
    case 'popularity':
      sortOptions.salesCount = -1;
      break;
    case 'newest':
      sortOptions.createdAt = -1;
      break;
    case 'oldest':
      sortOptions.createdAt = 1;
      break;
    case 'title_asc':
      sortOptions.title = 1;
      break;
    case 'title_desc':
      sortOptions.title = -1;
      break;
    default:
      sortOptions.createdAt = -1;
  }
  
  return sortOptions;
};

module.exports = {
  generateRandomString,
  generateUUID,
  generateOrderNumber,
  calculateOrderTotals,
  calculatePagination,
  formatCurrency,
  calculateDiscount,
  calculateTax,
  calculateShipping,
  sanitizeInput,
  generateSlug,
  sendEmail,
  generateWelcomeEmail,
  generateOrderConfirmationEmail,
  isDateInRange,
  formatDate,
  buildSearchFilters,
  buildSortOptions
};
