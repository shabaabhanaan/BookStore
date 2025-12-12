# Online Bookstore - MERN Stack Application

A full-featured online bookstore application built with the MERN stack (MongoDB, Express.js, React, Node.js). This application allows customers to browse books, add them to cart, place orders, and manage their accounts, while providing administrators with tools to manage inventory and orders.

## 🚀 Features

### Customer Features
- **Browse Books**: Search and filter books by category, author, genre, price, and rating
- **Book Details**: View detailed information about books including reviews and ratings
- **User Authentication**: Secure registration and login system
- **Shopping Cart**: Add books to cart and manage quantities
- **Checkout Process**: Secure order placement with user details
- **Order Management**: View order history and track order status
- **User Profile**: Manage personal information and preferences
- **Reviews & Ratings**: Rate and review purchased books

### Admin Features
- **Inventory Management**: Add, edit, and remove books from the catalog
- **Order Management**: View and update order statuses
- **User Management**: View and manage customer accounts
- **Analytics**: Basic reporting on sales and inventory

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-rate-limit** - Rate limiting
- **helmet** - Security headers
- **cors** - Cross-origin resource sharing

### Frontend
- **React** - User interface library
- **React Router** - Client-side routing
- **React Bootstrap** - UI components
- **Axios** - HTTP client
- **React Query** - Data fetching and caching
- **React Toastify** - Notifications
- **React Hook Form** - Form handling

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd onlinebookstore
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env file with your configurations
# At minimum, set:
# - MONGODB_URI
# - JWT_SECRET
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

### 4. Database Setup
```bash
# Make sure MongoDB is running
# Windows: Start MongoDB service or run mongod
# macOS/Linux: sudo service mongod start or mongod

# Seed the database with sample data
cd ../backend
npm run seed
```

### 5. Start the Application
```bash
# Start backend (from backend directory)
npm run dev

# In a new terminal, start frontend (from frontend directory)
cd ../frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔧 Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/onlinebookstore

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=30d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

## 📚 API Documentation

The API provides endpoints for:

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Books
- `GET /api/books` - Get all books (with filters)
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Create book (admin only)
- `PUT /api/books/:id` - Update book (admin only)
- `DELETE /api/books/:id` - Delete book (admin only)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin only)

### Authors
- `GET /api/authors` - Get all authors
- `GET /api/authors/:id` - Get single author
- `POST /api/authors` - Create author (admin only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove item from cart

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get single order

### Reviews
- `GET /api/reviews/book/:bookId` - Get book reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

## 🗂️ Project Structure

```
onlinebookstore/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookController.js
│   │   ├── cartController.js
│   │   └── ...
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── models/
│   │   ├── Book.js
│   │   ├── User.js
│   │   ├── Order.js
│   │   └── ...
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   └── ...
│   ├── utils/
│   │   ├── seedData.js
│   │   └── dbHelpers.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BookCard.js
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   └── ...
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   └── CartContext.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Books.js
│   │   │   ├── Login.js
│   │   │   └── ...
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── README.md
└── README.md
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
1. Set up a MongoDB database (MongoDB Atlas recommended)
2. Configure environment variables for production
3. Deploy to your preferred platform (Heroku, Railway, DigitalOcean, etc.)

### Frontend Deployment
1. Build the React application: `npm run build`
2. Deploy the build folder to your hosting service (Netlify, Vercel, etc.)
3. Update CORS settings in backend to allow your frontend domain

## 📝 Available Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests

### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## 🔐 Default Admin Account

After seeding the database, you can login with:
- **Email**: admin@bookstore.com
- **Password**: admin123

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email support@bookstore.com or create an issue in the repository.

## 🙏 Acknowledgments

- React Bootstrap for UI components
- MongoDB for database services
- All contributors and testers
