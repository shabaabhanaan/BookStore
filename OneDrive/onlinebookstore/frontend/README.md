# Online Bookstore Frontend

This is the React frontend for the Online Bookstore application. It provides a modern, responsive web interface for browsing books, managing cart, and placing orders.

## 🛠️ Built With

- **React 19.1.1** - JavaScript library for building user interfaces
- **React Router Dom** - Client-side routing
- **React Bootstrap** - UI component library
- **Axios** - HTTP client for API requests
- **React Query** - Data fetching and caching
- **React Hook Form** - Form handling and validation
- **React Toastify** - Toast notifications

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Backend API running on http://localhost:5000

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm start
```

The application will open at http://localhost:3000

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (irreversible)

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── BookCard.js      # Individual book display
│   ├── BookFilters.js   # Book filtering component
│   ├── ErrorBoundary.js # Error handling component
│   ├── Footer.js        # Site footer
│   ├── LoadingSpinner.js# Loading indicator
│   ├── Navbar.js        # Navigation bar
│   ├── Pagination.js    # Pagination component
│   ├── PrivateRoute.js  # Protected route component
│   ├── SearchBar.js     # Search functionality
│   └── StarRating.js    # Rating display component
├── context/             # React contexts
│   ├── AuthContext.js   # Authentication state
│   └── CartContext.js   # Shopping cart state
├── pages/               # Page components
│   ├── AuthorDetail.js  # Author information page
│   ├── BookDetail.js    # Individual book page
│   ├── Books.js         # Book catalog page
│   ├── Cart.js          # Shopping cart page
│   ├── CategoryBooks.js # Books by category
│   ├── Checkout.js      # Order checkout page
│   ├── Home.js          # Homepage
│   ├── Login.js         # Login page
│   ├── OrderDetail.js   # Individual order page
│   ├── Orders.js        # Order history page
│   ├── Profile.js       # User profile page
│   ├── Register.js      # Registration page
│   └── SearchResults.js # Search results page
├── App.css              # Global styles
├── App.js               # Main app component
└── index.js             # Entry point
```

## 🎨 Components Overview

### Core Components

#### `<BookCard />`
Displays individual book information in a card format.
```jsx
<BookCard 
  book={bookData} 
  showAddToCart={true}
  onAddToCart={handleAddToCart}
/>
```

#### `<BookFilters />`
Provides filtering options for book catalog.
```jsx
<BookFilters 
  filters={currentFilters}
  onFilterChange={handleFilterChange}
/>
```

#### `<StarRating />`
Displays and optionally allows interaction with star ratings.
```jsx
<StarRating 
  rating={4.5}
  interactive={true}
  onRatingChange={handleRatingChange}
  showText={true}
/>
```

#### `<LoadingSpinner />`
Shows loading state with customizable appearance.
```jsx
<LoadingSpinner 
  size="lg"
  text="Loading books..."
  centered={true}
/>
```

#### `<Pagination />`
Handles page navigation for large datasets.
```jsx
<Pagination 
  currentPage={1}
  totalPages={10}
  onPageChange={handlePageChange}
/>
```

### Context Providers

#### AuthContext
Manages user authentication state throughout the app.
```jsx
const { user, login, logout, loading } = useAuth();
```

#### CartContext  
Manages shopping cart state and operations.
```jsx
const { cart, addToCart, removeFromCart, updateQuantity } = useCart();
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the frontend root directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
```

### API Configuration
The frontend is configured to work with the backend API. Make sure:
1. Backend is running on http://localhost:5000
2. CORS is properly configured in the backend
3. API endpoints match the expected format

## 🎯 Key Features

### Authentication
- User registration and login
- JWT token management
- Protected routes for authenticated users
- Automatic token refresh

### Book Browsing
- Advanced filtering and search
- Category-based browsing
- Author pages with book listings
- Detailed book information pages

### Shopping Experience
- Add books to cart
- Manage cart quantities
- Secure checkout process
- Order history and tracking

### User Management
- User profile management
- Order history
- Review and rating system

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

### Testing Strategy
- Unit tests for individual components
- Integration tests for user flows
- Snapshot tests for UI components
- API integration tests

## 🚀 Building for Production

### Build Process
```bash
# Create production build
npm run build

# Serve build locally for testing
npx serve -s build
```

### Deployment Checklist
- [ ] Update API URL in environment variables
- [ ] Configure proper CORS settings in backend
- [ ] Set up proper error monitoring
- [ ] Configure analytics (if needed)
- [ ] Set up SSL certificate

### Deployment Options
- **Netlify** - Easy deployment with automatic builds
- **Vercel** - Optimized for React applications  
- **AWS S3 + CloudFront** - AWS hosting solution
- **Nginx** - Self-hosted with web server

## 🔍 Development Tips

### Code Organization
- Keep components small and focused
- Use custom hooks for reusable logic
- Implement proper error boundaries
- Follow consistent naming conventions

### Performance
- Use React.memo() for expensive components
- Implement proper loading states
- Optimize images and assets
- Use React Query for efficient data fetching

### Debugging
- Use React Developer Tools browser extension
- Check Network tab for API calls
- Use console.log sparingly, prefer debugger
- Implement proper error logging

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

Breakpoints follow Bootstrap's responsive grid system:
- `xs` < 576px
- `sm` ≥ 576px  
- `md` ≥ 768px
- `lg` ≥ 992px
- `xl` ≥ 1200px

## 🎨 Styling

### CSS Framework
- **Bootstrap 5** for layout and components
- **React Bootstrap** for React integration
- Custom CSS for specific styling needs

### Theme Customization
Modify `src/App.css` for global style overrides:
```css
:root {
  --primary-color: #007bff;
  --secondary-color: #6c757d;
  --success-color: #28a745;
  --danger-color: #dc3545;
}
```

## 🔐 Security Considerations

- JWT tokens stored in memory (not localStorage)
- Input validation on all forms
- XSS protection through React's built-in escaping
- CSRF protection through JWT tokens
- Secure API communication over HTTPS in production

## 📞 Support

For frontend-specific issues:
1. Check browser console for errors
2. Verify API connectivity
3. Check component props and state
4. Review React Query cache status

For general support, refer to the main project README.
