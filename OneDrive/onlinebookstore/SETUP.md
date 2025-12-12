# Development Setup Guide

This guide will help you set up the Online Bookstore application for development.

## 📋 Prerequisites

### Required Software
1. **Node.js** (v14 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version` and `npm --version`

2. **MongoDB** (v4.4 or higher)
   - **Option 1: Local Installation**
     - Download from [MongoDB Community Edition](https://www.mongodb.com/try/download/community)
     - Follow installation instructions for your OS
   - **Option 2: MongoDB Atlas (Cloud)**
     - Create free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
     - Create a cluster and get connection string

3. **Git**
   - Download from [git-scm.com](https://git-scm.com/)
   - Verify installation: `git --version`

### Optional but Recommended
- **MongoDB Compass** - GUI for MongoDB
- **Postman** or **Insomnia** - API testing
- **VS Code** - Code editor with extensions:
  - ES7+ React/Redux/React-Native snippets
  - Prettier - Code formatter
  - ESLint
  - MongoDB for VS Code

## 🚀 Quick Start

### 1. Clone and Install
```bash
# Clone the repository
git clone <repository-url>
cd onlinebookstore

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies  
cd ../frontend
npm install
```

### 2. Environment Configuration
```bash
# In backend directory
cd ../backend
cp .env.example .env

# Edit .env file with your settings
# Use your preferred text editor
code .env  # VS Code
notepad .env  # Windows
nano .env  # Linux/Mac
```

**Required Environment Variables:**
```env
MONGODB_URI=mongodb://localhost:27017/onlinebookstore
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### 3. Database Setup
```bash
# Make sure MongoDB is running
# Local MongoDB: Start the MongoDB service
# Atlas: Ensure your connection string is correct in .env

# Seed the database with sample data
npm run seed
```

### 4. Start Development Servers
```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm start
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## 🔧 Detailed Setup Instructions

### MongoDB Setup Options

#### Option 1: Local MongoDB
1. **Install MongoDB Community Edition**
   - Follow the [official installation guide](https://docs.mongodb.com/manual/installation/)

2. **Start MongoDB Service**
   ```bash
   # Windows (if installed as service)
   net start MongoDB
   
   # Windows (manual start)
   mongod --dbpath C:\data\db
   
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

3. **Verify Connection**
   ```bash
   # Connect to MongoDB shell
   mongosh
   # or
   mongo
   ```

#### Option 2: MongoDB Atlas (Cloud)
1. **Create Atlas Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Sign up for free account

2. **Create Cluster**
   - Choose "Build a Database"
   - Select "Shared" (free tier)
   - Choose cloud provider and region
   - Create cluster

3. **Setup Database Access**
   - Go to "Database Access"
   - Add new database user
   - Choose "Password" authentication
   - Set username and strong password

4. **Setup Network Access**
   - Go to "Network Access"
   - Add IP address (0.0.0.0/0 for development)

5. **Get Connection String**
   - Go to "Clusters" → "Connect"
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your database user password

### Environment Configuration Details

Create `.env` file in backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/onlinebookstore

# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.xxxxx.mongodb.net/onlinebookstore

# JWT Configuration (CHANGE THESE IN PRODUCTION)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email Configuration (Optional - for features like password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@bookstore.com

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

## 🎯 Development Workflow

### Backend Development
1. **Start development server:** `npm run dev`
2. **Seed database:** `npm run seed`
3. **Run tests:** `npm test`
4. **API testing:** Use Postman/Insomnia with `http://localhost:5000/api`

### Frontend Development
1. **Start development server:** `npm start`
2. **Run tests:** `npm test`
3. **Build for production:** `npm run build`

### Database Management
```bash
# Seed database with sample data
npm run seed

# Connect to MongoDB shell
mongosh onlinebookstore  # Local
mongosh "your-atlas-connection-string"  # Atlas

# View collections
show collections

# View sample data
db.books.find().limit(5)
db.users.find()
db.categories.find()
```

## 🧪 Testing Your Setup

### 1. Backend API Test
```bash
# Health check
curl http://localhost:5000/api/health

# Get books
curl http://localhost:5000/api/books

# Register test user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com", 
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

### 2. Frontend Test
- Navigate to http://localhost:3000
- Browse books without login
- Try registering a new account
- Test login functionality
- Add books to cart

### 3. Database Test
```bash
# Connect to MongoDB
mongosh onlinebookstore

# Check if collections exist
show collections

# Verify sample data
db.books.countDocuments()
db.categories.find()
```

## 🔍 Troubleshooting

### Common Issues

#### MongoDB Connection Issues
- **Error:** `MongooseServerSelectionError`
- **Solution:** 
  - Ensure MongoDB is running
  - Check connection string in `.env`
  - For Atlas: verify network access and credentials

#### Port Already in Use
- **Error:** `EADDRINUSE :::5000`
- **Solution:** 
  - Kill process: `lsof -ti:5000 | xargs kill -9` (Mac/Linux)
  - Use different port: Change `PORT` in `.env`

#### JWT Secret Error
- **Error:** `secretOrPrivateKey is required`
- **Solution:** Set `JWT_SECRET` in `.env` file

#### CORS Issues
- **Error:** Cross-origin errors in browser
- **Solution:** 
  - Ensure backend CORS is configured for `http://localhost:3000`
  - Check `FRONTEND_URL` in `.env`

### Development Tips

1. **Hot Reloading**
   - Backend: `nodemon` automatically restarts on file changes
   - Frontend: React dev server hot reloads on save

2. **Database Inspection**
   - Use MongoDB Compass for visual database exploration
   - Use `mongosh` for command-line database operations

3. **API Testing**
   - Import the included Postman collection (if available)
   - Use browser dev tools Network tab for debugging

4. **Logging**
   - Backend logs appear in terminal running `npm run dev`
   - Frontend logs appear in browser console

## 📂 Folder Structure

```
onlinebookstore/
├── backend/                 # Node.js/Express API
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   ├── .env               # Environment variables
│   └── server.js          # Main server file
├── frontend/               # React application
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React contexts
│   │   ├── pages/         # Page components
│   │   └── App.js         # Main app component
│   └── package.json
└── README.md
```

## 🎉 You're Ready!

Once you've completed these steps, you should have:
- ✅ Backend API running on port 5000
- ✅ Frontend React app running on port 3000  
- ✅ MongoDB database with sample data
- ✅ Default admin account (admin@bookstore.com / admin123)

**Next Steps:**
- Explore the codebase
- Try the different features
- Check out the API documentation
- Start developing new features!

## 📚 Additional Resources

- [React Documentation](https://reactjs.org/docs)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [MongoDB Manual](https://docs.mongodb.com/manual/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [React Bootstrap Components](https://react-bootstrap.github.io/)
