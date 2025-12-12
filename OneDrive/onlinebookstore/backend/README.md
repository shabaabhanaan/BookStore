# Online Bookstore Backend API

This is the Node.js/Express backend API for the Online Bookstore application. It provides a RESTful API for managing books, users, orders, and authentication.

## 🛠️ Built With

- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **helmet** - Security middleware
- **cors** - Cross-origin resource sharing
- **express-rate-limit** - Rate limiting middleware

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your configuration
# Set MONGODB_URI and JWT_SECRET at minimum

# Seed the database
npm run seed

# Start development server
npm run dev
```

The API will be available at http://localhost:5000

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with sample data
- `npm test` - Run test suite

## 📁 Project Structure

```
backend/
├── config/              # Configuration files
│   └── database.js     # MongoDB connection setup
├── controllers/         # Route controllers
│   ├── authController.js
│   ├── authorController.js
│   ├── bookController.js
│   ├── cartController.js
│   ├── categoryController.js
│   ├── orderController.js
│   ├── reviewController.js
│   └── userController.js
├── middleware/          # Custom middleware
│   ├── auth.js         # Authentication middleware
│   ├── errorHandler.js # Global error handling
│   └── validation.js   # Input validation
├── models/             # MongoDB models
│   ├── Author.js
│   ├── Book.js
│   ├── Cart.js
│   ├── Category.js
│   ├── Order.js
│   ├── Review.js
│   └── User.js
├── routes/             # API routes
│   ├── authRoutes.js
│   ├── authorRoutes.js
│   ├── bookRoutes.js
│   ├── cartRoutes.js
│   ├── categoryRoutes.js
│   ├── orderRoutes.js
│   ├── reviewRoutes.js
│   └── userRoutes.js
├── utils/              # Utility functions
│   ├── dbHelpers.js    # Database utility functions
│   └── seedData.js     # Database seeding script
├── .env.example        # Environment variables template
├── package.json
└── server.js           # Main server file
```

## 🗄️ Database Models

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (customer/admin),
  isVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Book Model
```javascript
{
  title: String,
  author: ObjectId (ref: Author),
  isbn: String (unique),
  description: String,
  price: Number,
  category: ObjectId (ref: Category),
  genre: String,
  publicationDate: Date,
  publisher: String,
  pages: Number,
  language: String,
  format: String,
  stockQuantity: Number,
  imageUrl: String,
  featured: Boolean,
  averageRating: Number,
  totalReviews: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Order Model
```javascript
{
  user: ObjectId (ref: User),
  orderNumber: String (unique),
  items: [{
    book: ObjectId (ref: Book),
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: String (pending/processing/shipped/delivered/cancelled),
  shippingAddress: {
    fullName: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  paymentMethod: String,
  paymentStatus: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Authentication & Authorization

### JWT Implementation
- JWT tokens are used for authentication
- Tokens expire in 30 days (configurable)
- Refresh token mechanism (optional)

### Authorization Levels
- **Customer**: Can browse, purchase, review books
- **Admin**: Full access to all resources

### Protected Routes
Routes requiring authentication use the `auth` middleware:
```javascript
router.get('/profile', auth, getUserProfile);
```

Admin-only routes use additional role checking:
```javascript
router.post('/books', auth, requireAdmin, createBook);
```

## 📚 API Endpoints Overview

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile

### Books (`/api/books`)
- `GET /` - Get all books (with filtering)
- `GET /:id` - Get single book
- `POST /` - Create book (admin)
- `PUT /:id` - Update book (admin)
- `DELETE /:id` - Delete book (admin)

### Orders (`/api/orders`)
- `GET /` - Get user's orders
- `POST /` - Create new order
- `GET /:id` - Get single order
- `PUT /:id/status` - Update order status (admin)

### Cart (`/api/cart`)
- `GET /` - Get user's cart
- `POST /` - Add item to cart
- `PUT /:itemId` - Update cart item
- `DELETE /:itemId` - Remove cart item

## 🔧 Environment Configuration

### Required Variables
```env
MONGODB_URI=mongodb://localhost:27017/onlinebookstore
JWT_SECRET=your-super-secret-jwt-key
```

### Optional Variables
```env
PORT=5000
NODE_ENV=development
JWT_EXPIRE=30d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
FRONTEND_URL=http://localhost:3000
```

## 🛡️ Security Features

### Middleware Stack
1. **Helmet** - Sets various HTTP headers
2. **CORS** - Configures cross-origin requests
3. **Rate Limiting** - Prevents abuse
4. **Body Parser** - Limits request size
5. **Authentication** - JWT verification
6. **Validation** - Input sanitization

### Security Best Practices
- Password hashing with bcrypt (12 rounds)
- JWT tokens with expiration
- Input validation and sanitization
- Rate limiting on API endpoints
- Secure HTTP headers
- CORS configuration

## 📊 Database Operations

### Seeding Data
```bash
# Seed database with sample data
npm run seed

# This creates:
# - 10 categories
# - 5 authors  
# - 5 sample books
# - 2 users (including admin)
```

### Database Utilities
Use the database helper functions:
```javascript
const { getDatabaseStats, createIndexes } = require('./utils/dbHelpers');

// Get database statistics
const stats = await getDatabaseStats();

// Create performance indexes
await createIndexes();
```

### Backup and Restore
```bash
# Backup database
mongodump --uri="mongodb://localhost:27017/onlinebookstore"

# Restore database
mongorestore --uri="mongodb://localhost:27017/onlinebookstore" dump/
```

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

### Test Categories
- **Unit Tests** - Individual function testing
- **Integration Tests** - API endpoint testing
- **Model Tests** - Database model validation
- **Middleware Tests** - Authentication and validation

### Test Database
Tests use a separate test database to avoid affecting development data.

## 📈 Performance Optimization

### Database Indexes
Automatically created indexes for:
- Text search on books (title, description)
- Book filtering (author, category, price, rating)
- User lookup (email)
- Order queries (user, status, date)

### Caching Strategy
- MongoDB query optimization
- Efficient population of related documents
- Pagination for large datasets

### Rate Limiting
- 100 requests per 15 minutes per IP
- Configurable limits in environment variables

## 🔍 Monitoring & Logging

### Health Check
```bash
GET /api/health
```
Returns server status and basic information.

### Error Logging
- All errors logged to console
- Structured error responses
- Stack traces in development mode

### Performance Monitoring
Consider adding:
- Morgan for HTTP request logging
- Winston for advanced logging
- New Relic or similar for APM

## 🚀 Deployment

### Production Setup
1. **Environment Variables**
   ```env
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/bookstore
   JWT_SECRET=your-production-secret
   FRONTEND_URL=https://your-frontend-domain.com
   ```

2. **Database Setup**
   - Use MongoDB Atlas or managed MongoDB
   - Create production database
   - Run seeding script if needed

3. **Security Checklist**
   - [ ] Strong JWT secret
   - [ ] Database connection secured
   - [ ] CORS properly configured
   - [ ] Rate limiting enabled
   - [ ] HTTPS enabled

### Deployment Platforms
- **Heroku** - Easy deployment with Git
- **Railway** - Modern deployment platform
- **DigitalOcean** - VPS hosting
- **AWS** - Elastic Beanstalk or EC2

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🔧 Development Workflow

### Local Development
1. Start MongoDB service
2. Run `npm run dev` for auto-restart
3. Use Postman/Insomnia for API testing
4. Monitor logs in terminal

### Code Changes
1. Follow existing code patterns
2. Add appropriate validation
3. Update tests
4. Update documentation

### Database Changes
1. Update model files
2. Create migration scripts if needed
3. Update seed data
4. Test with fresh database

## 📞 Troubleshooting

### Common Issues

#### MongoDB Connection
```
Error: MongooseServerSelectionError
```
- Check MongoDB is running
- Verify connection string
- Check network connectivity

#### JWT Errors
```
Error: secretOrPrivateKey is required
```
- Set JWT_SECRET in .env file
- Ensure .env is loaded correctly

#### CORS Errors
```
Access-Control-Allow-Origin error
```
- Check CORS configuration
- Verify FRONTEND_URL setting

### Debug Mode
Enable debug logging:
```bash
DEBUG=bookstore:* npm run dev
```

## 📊 API Statistics

After seeding, the database contains:
- **Users**: 2 (1 admin, 1 customer)
- **Categories**: 10 book categories
- **Authors**: 5 sample authors
- **Books**: 5 sample books
- **Orders**: 0 (created by users)
- **Reviews**: 0 (created by users)

## 🔐 Default Credentials

### Admin Account
- **Email**: admin@bookstore.com
- **Password**: admin123

### Test Customer
- **Email**: john@example.com  
- **Password**: password123

## 📈 Future Enhancements

Potential improvements:
- [ ] Payment gateway integration (Stripe, PayPal)
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Inventory management
- [ ] Bulk operations
- [ ] Advanced search with Elasticsearch
- [ ] Image upload functionality
- [ ] Order tracking system

## 📞 Support

For backend-specific issues:
1. Check server logs
2. Verify database connection
3. Test API endpoints with Postman
4. Review middleware execution order

For general support, refer to the main project documentation.
