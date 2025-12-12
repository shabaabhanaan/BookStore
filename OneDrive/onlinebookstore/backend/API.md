# Online Bookstore API Documentation

## Base URL
- Development: `http://localhost:5000/api`
- Production: `https://your-api-domain.com/api`

## Authentication
Most endpoints require authentication via JWT token. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Response Format
All API responses follow this structure:
```json
{
  "status": "success|error",
  "message": "Response message",
  "data": {},
  "pagination": {} // For paginated endpoints
}
```

## Error Responses
```json
{
  "status": "error",
  "message": "Error description",
  "errors": [] // Validation errors if applicable
}
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "token": "jwt-token-here",
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer"
    }
  }
}
```

### Login User
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "token": "jwt-token-here",
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer"
    }
  }
}
```

### Get User Profile
**GET** `/auth/profile`

Get current user's profile information.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer",
      "createdAt": "2023-01-01T00:00:00.000Z"
    }
  }
}
```

### Update User Profile
**PUT** `/auth/profile`

Update current user's profile information.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "John Smith",
  "email": "johnsmith@example.com"
}
```

---

## Books Endpoints

### Get All Books
**GET** `/books`

Retrieve books with optional filtering and pagination.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 12)
- `q` (string): Search query
- `category` (string): Category ID
- `author` (string): Author ID
- `genre` (string): Genre filter
- `minPrice` (number): Minimum price
- `maxPrice` (number): Maximum price
- `rating` (number): Minimum rating
- `format` (string): Book format
- `sortBy` (string): Sort order (newest, oldest, price-low, price-high, rating, name)

**Example:** `/books?page=1&limit=12&category=fiction&minPrice=10&maxPrice=50&sortBy=price-low`

**Response:**
```json
{
  "status": "success",
  "data": {
    "books": [
      {
        "_id": "book-id",
        "title": "Book Title",
        "author": {
          "_id": "author-id",
          "name": "Author Name"
        },
        "price": 19.99,
        "imageUrl": "image-url",
        "averageRating": 4.5,
        "category": {
          "_id": "category-id",
          "name": "Fiction"
        }
      }
    ]
  },
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalBooks": 50,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get Single Book
**GET** `/books/:id`

Get detailed information about a specific book.

**Response:**
```json
{
  "status": "success",
  "data": {
    "book": {
      "_id": "book-id",
      "title": "Book Title",
      "author": {
        "_id": "author-id",
        "name": "Author Name",
        "biography": "Author biography"
      },
      "isbn": "9780123456789",
      "description": "Book description",
      "price": 19.99,
      "category": {
        "_id": "category-id",
        "name": "Fiction"
      },
      "genre": "Mystery",
      "publicationDate": "2023-01-01T00:00:00.000Z",
      "publisher": "Publisher Name",
      "pages": 300,
      "language": "English",
      "format": "Paperback",
      "stockQuantity": 25,
      "imageUrl": "image-url",
      "averageRating": 4.5,
      "totalReviews": 10,
      "featured": true
    }
  }
}
```

### Create Book (Admin Only)
**POST** `/books`

Create a new book in the catalog.

**Headers:** `Authorization: Bearer <admin-token>`

**Request Body:**
```json
{
  "title": "New Book Title",
  "author": "author-id",
  "isbn": "9780123456789",
  "description": "Book description",
  "price": 24.99,
  "category": "category-id",
  "genre": "Fiction",
  "publicationDate": "2023-01-01",
  "publisher": "Publisher Name",
  "pages": 350,
  "language": "English",
  "format": "Hardcover",
  "stockQuantity": 100,
  "imageUrl": "image-url"
}
```

---

## Categories Endpoints

### Get All Categories
**GET** `/categories`

Get all book categories.

**Response:**
```json
{
  "status": "success",
  "data": {
    "categories": [
      {
        "_id": "category-id",
        "name": "Fiction",
        "description": "Fiction books and novels",
        "bookCount": 25
      }
    ]
  }
}
```

---

## Authors Endpoints

### Get All Authors
**GET** `/authors`

Get all authors with optional pagination.

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page

**Response:**
```json
{
  "status": "success",
  "data": {
    "authors": [
      {
        "_id": "author-id",
        "name": "Author Name",
        "biography": "Author biography",
        "birthDate": "1965-07-31T00:00:00.000Z",
        "nationality": "British",
        "bookCount": 7
      }
    ]
  }
}
```

### Get Single Author
**GET** `/authors/:id`

Get detailed information about a specific author.

**Response:**
```json
{
  "status": "success",
  "data": {
    "author": {
      "_id": "author-id",
      "name": "Author Name",
      "biography": "Detailed biography",
      "birthDate": "1965-07-31T00:00:00.000Z",
      "nationality": "British",
      "books": [
        {
          "_id": "book-id",
          "title": "Book Title",
          "price": 19.99,
          "imageUrl": "image-url"
        }
      ]
    }
  }
}
```

---

## Cart Endpoints

### Get User's Cart
**GET** `/cart`

Get current user's shopping cart.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "status": "success",
  "data": {
    "cart": {
      "_id": "cart-id",
      "user": "user-id",
      "items": [
        {
          "_id": "item-id",
          "book": {
            "_id": "book-id",
            "title": "Book Title",
            "price": 19.99,
            "imageUrl": "image-url"
          },
          "quantity": 2,
          "subtotal": 39.98
        }
      ],
      "totalAmount": 39.98,
      "totalItems": 2
    }
  }
}
```

### Add Item to Cart
**POST** `/cart`

Add a book to the user's cart.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "bookId": "book-id",
  "quantity": 1
}
```

### Update Cart Item
**PUT** `/cart/:itemId`

Update quantity of an item in the cart.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "quantity": 3
}
```

### Remove Item from Cart
**DELETE** `/cart/:itemId`

Remove an item from the cart.

**Headers:** `Authorization: Bearer <token>`

---

## Orders Endpoints

### Get User's Orders
**GET** `/orders`

Get all orders for the current user.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `status` (string): Filter by order status

**Response:**
```json
{
  "status": "success",
  "data": {
    "orders": [
      {
        "_id": "order-id",
        "orderNumber": "ORD-001",
        "status": "processing",
        "totalAmount": 59.97,
        "items": [
          {
            "book": {
              "_id": "book-id",
              "title": "Book Title",
              "imageUrl": "image-url"
            },
            "quantity": 1,
            "price": 19.99
          }
        ],
        "shippingAddress": {
          "fullName": "John Doe",
          "street": "123 Main St",
          "city": "New York",
          "state": "NY",
          "zipCode": "10001",
          "country": "USA"
        },
        "createdAt": "2023-01-01T00:00:00.000Z"
      }
    ]
  },
  "pagination": {
    "currentPage": 1,
    "totalPages": 2,
    "totalOrders": 15
  }
}
```

### Create Order
**POST** `/orders`

Create a new order from the user's cart.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "shippingAddress": {
    "fullName": "John Doe",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "credit_card"
}
```

### Get Single Order
**GET** `/orders/:id`

Get detailed information about a specific order.

**Headers:** `Authorization: Bearer <token>`

---

## Reviews Endpoints

### Get Book Reviews
**GET** `/reviews/book/:bookId`

Get all reviews for a specific book.

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `sortBy` (string): Sort order (newest, oldest, rating-high, rating-low)

**Response:**
```json
{
  "status": "success",
  "data": {
    "reviews": [
      {
        "_id": "review-id",
        "user": {
          "_id": "user-id",
          "name": "John Doe"
        },
        "rating": 5,
        "comment": "Great book!",
        "createdAt": "2023-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

### Create Review
**POST** `/reviews`

Create a new review for a book.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "book": "book-id",
  "rating": 5,
  "comment": "Excellent book, highly recommended!"
}
```

---

## Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Rate Limiting

API requests are limited to:
- 100 requests per 15 minutes per IP address
- Authenticated requests may have higher limits

## Pagination

Paginated endpoints return data in the following format:
```json
{
  "pagination": {
    "currentPage": 1,
    "totalPages": 10,
    "totalItems": 100,
    "itemsPerPage": 10,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## Search and Filtering

### Book Search
Books can be searched and filtered using various parameters:

- **Text Search**: Use `q` parameter for full-text search across title and description
- **Category Filter**: Use `category` parameter with category ID
- **Author Filter**: Use `author` parameter with author ID
- **Price Range**: Use `minPrice` and `maxPrice` parameters
- **Rating Filter**: Use `rating` parameter for minimum rating
- **Genre Filter**: Use `genre` parameter
- **Format Filter**: Use `format` parameter (Hardcover, Paperback, eBook, Audiobook)

### Sorting Options
- `newest` - Recently added books first
- `oldest` - Oldest books first  
- `price-low` - Lowest price first
- `price-high` - Highest price first
- `rating` - Highest rated first
- `name` - Alphabetical order

## Examples

### Search for Fiction Books Under $25
```
GET /books?q=fiction&maxPrice=25&sortBy=price-low
```

### Get Books by Specific Author
```
GET /books?author=author-id&sortBy=newest
```

### Get User's Recent Orders
```
GET /orders?page=1&limit=5&sortBy=newest
```

---

## Testing the API

You can test the API using tools like:
- [Postman](https://www.postman.com/)
- [Insomnia](https://insomnia.rest/)
- [curl](https://curl.se/)

### Example curl Commands

**Register a new user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Get books (with token):**
```bash
curl -X GET http://localhost:5000/api/books \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```
