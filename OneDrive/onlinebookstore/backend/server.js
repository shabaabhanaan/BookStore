const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const authorRoutes = require('./routes/authorRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const cartRoutes = require('./routes/cartRoutes');
const userRoutes = require('./routes/userRoutes');
const reportsRoutes = require('./routes/reportsRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? 'https://your-frontend-domain.com'
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Enhanced SVG Image Generator for book covers
const generateSVG = (title, primaryColor, secondaryColor = null, genre = '') => {
  const bgColor = secondaryColor ?
    `url(#gradient)` : `#${primaryColor}`;

  const gradient = secondaryColor ? `
    <defs>
      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#${primaryColor};stop-opacity:1" />
        <stop offset="100%" style="stop-color:#${secondaryColor};stop-opacity:1" />
      </linearGradient>
      <filter id="shadow">
        <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.3"/>
      </filter>
    </defs>` : '<defs><filter id="shadow"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.3"/></filter></defs>';

  const words = title.split(' ');
  const titleLines = words.map((word, i) =>
    `<tspan x="150" dy="${i === 0 ? 0 : 30}">${word}</tspan>`
  ).join('');

  return `<svg width="300" height="400" xmlns="http://www.w3.org/2000/svg">
    ${gradient}
    <rect width="300" height="400" fill="${bgColor}"/>
    <rect x="20" y="20" width="260" height="360" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2" rx="5"/>
    ${genre ? `<text x="150" y="50" text-anchor="middle" fill="rgba(255,255,255,0.8)" font-family="Arial, sans-serif" font-size="12" font-weight="normal" letter-spacing="2">${genre.toUpperCase()}</text>` : ''}
    <text x="150" y="${genre ? '180' : '200'}" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="24" font-weight="bold" filter="url(#shadow)">
      ${titleLines}
    </text>
    <rect x="100" y="340" width="100" height="2" fill="rgba(255,255,255,0.5)"/>
  </svg>`;
};

// Image routes - serve enhanced SVG placeholders
app.get('/images/future-worlds.svg', (req, res) => {
  const svg = generateSVG('Future Worlds', '2563eb', '7c3aed', 'Science Fiction');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/missing-clue.svg', (req, res) => {
  const svg = generateSVG('The Missing Clue', 'dc2626', '991b1b', 'Mystery');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/great-adventure.svg', (req, res) => {
  const svg = generateSVG('The Great Adventure', '059669', '047857', 'Adventure');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/space-odyssey.svg', (req, res) => {
  const svg = generateSVG('Space Odyssey 2024', '7c3aed', '4c1d95', 'Sci-Fi');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/learning-js.svg', (req, res) => {
  const svg = generateSVG('Learning JavaScript', 'ea580c', 'c2410c', 'Programming');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

// Generic book cover generator endpoint
app.get('/images/book-cover/:title', (req, res) => {
  const title = decodeURIComponent(req.params.title);
  const color = req.query.color || '667eea';
  const color2 = req.query.color2 || null;
  const genre = req.query.genre || '';
  const svg = generateSVG(title, color, color2, genre);
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

// Database connection
const { connectDB, checkDatabaseHealth } = require('./config/database');
connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/authors', authorRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportsRoutes);

// Health check endpoints
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Database health check endpoint
app.get('/api/health/database', async (req, res) => {
  try {
    const health = await checkDatabaseHealth();
    const statusCode = health.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(health);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Catch-all route for undefined endpoints
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}/api`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;
