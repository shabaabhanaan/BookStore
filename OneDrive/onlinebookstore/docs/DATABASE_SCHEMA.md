# Database Schema Documentation

## Overview

This document provides detailed information about the MongoDB database schema for the Online Bookstore application. The database follows a document-oriented design with well-defined relationships between collections.

## Schema Relationships

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│    User     │    │     Cart     │    │    Order    │
│             │◄──►│              │    │             │
│ _id         │    │ user         │    │ user        │
│ email       │    │ items[]      │    │ items[]     │
│ password    │    │ totalPrice   │    │ total       │
│ role        │    └──────────────┘    │ status      │
│ address     │                        └─────────────┘
└─────────────┘                                │
       │                                       │
       │                                       │
       ▼                                       ▼
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Review    │    │     Book     │◄───┤  OrderItem  │
│             │    │              │    │             │
│ user        │───►│ _id          │    │ book        │
│ book        │───►│ title        │    │ quantity    │
│ rating      │    │ author       │    │ price       │
│ comment     │    │ category     │    └─────────────┘
└─────────────┘    │ price        │
                   │ stock        │
                   │ isbn         │
                   └──────────────┘
                          │
                          │
                          ▼
                   ┌──────────────┐    ┌─────────────┐
                   │   Author     │    │  Category   │
                   │              │    │             │
                   │ _id          │◄───┤ _id         │
                   │ firstName    │    │ name        │
                   │ lastName     │    │ description │
                   │ biography    │    │ slug        │
                   │ nationality  │    │ parent      │
                   └──────────────┘    └─────────────┘
```

## Collection Schemas

### Users Collection

**Purpose**: Store user account information, authentication data, and preferences.

#### Schema Definition
```javascript
{
  _id: ObjectId,
  firstName: String,           // Required, max 50 chars
  lastName: String,            // Required, max 50 chars
  email: String,               // Required, unique, validated email format
  password: String,            // Required, hashed, min 6 chars, select: false
  role: String,                // Enum: ['customer', 'admin'], default: 'customer'
  phone: String,               // Optional, validated phone format
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String            // Default: 'USA'
  },
  dateOfBirth: Date,           // Optional
  isEmailVerified: Boolean,    // Default: false
  emailVerificationToken: String, // select: false
  passwordResetToken: String,  // select: false
  passwordResetExpires: Date,  // select: false
  lastLogin: Date,
  isActive: Boolean,           // Default: true
  avatar: String,              // URL to profile image
  preferences: {
    newsletter: Boolean,       // Default: true
    notifications: Boolean,    // Default: true
    favoriteGenres: [String]
  },
  createdAt: Date,             // Timestamp
  updatedAt: Date              // Timestamp
}
```

#### Indexes
- `{ email: 1 }` - Unique index for email lookups
- `{ createdAt: -1 }` - For recent user queries
- `{ role: 1 }` - For role-based queries

#### Virtuals
- `fullName` - Combines firstName and lastName
- `formattedAddress` - Formatted address string

#### Methods
- `comparePassword(candidatePassword)` - Compare provided password with hashed password
- `getPublicProfile()` - Return user object without sensitive fields
- `findByEmail(email)` - Static method to find user by email

#### Constraints
- Email must be unique and valid format
- Password minimum 6 characters
- Phone number validated with regex pattern
- First name and last name required, max 50 characters each

---

### Books Collection

**Purpose**: Store book catalog information including pricing, inventory, and metadata.

#### Schema Definition
```javascript
{
  _id: ObjectId,
  title: String,               // Required, max 200 chars, indexed for text search
  author: ObjectId,            // Required, references Author collection
  isbn: String,                // Required, unique, validated ISBN format
  description: String,         // Required, max 2000 chars
  price: Number,               // Required, min 0
  originalPrice: Number,       // Optional, min 0
  category: ObjectId,          // Required, references Category collection
  genre: String,               // Required
  language: String,            // Required, default: 'English'
  pages: Number,               // Required, min 1
  publisher: String,           // Required
  publishedDate: Date,         // Required
  stock: Number,               // Required, min 0, default: 0
  lowStockThreshold: Number,   // Default: 10
  images: [{
    url: String,               // Required
    alt: String,               // Default: ''
    isPrimary: Boolean         // Default: false
  }],
  reviews: [ReviewSubSchema],  // Embedded review documents
  averageRating: Number,       // Default: 0, min: 0, max: 5
  totalReviews: Number,        // Default: 0
  tags: [String],              // Optional tags
  dimensions: {
    height: Number,            // in cm
    width: Number,             // in cm
    depth: Number              // in cm
  },
  weight: Number,              // in grams
  format: String,              // Enum: ['Hardcover', 'Paperback', 'eBook', 'Audiobook']
  isActive: Boolean,           // Default: true
  isFeatured: Boolean,         // Default: false
  isBestseller: Boolean,       // Default: false
  isNewRelease: Boolean,       // Default: false
  discount: {
    percentage: Number,        // Min: 0, max: 100, default: 0
    startDate: Date,
    endDate: Date
  },
  views: Number,               // Default: 0, tracking page views
  salesCount: Number,          // Default: 0, tracking sales
  createdAt: Date,             // Timestamp
  updatedAt: Date              // Timestamp
}
```

#### Indexes
- `{ title: 'text', description: 'text' }` - Text search index
- `{ category: 1 }` - Category filtering
- `{ author: 1 }` - Author filtering
- `{ price: 1 }` - Price range queries
- `{ averageRating: -1 }` - Rating-based sorting
- `{ salesCount: -1 }` - Bestseller sorting
- `{ createdAt: -1 }` - Recent books
- `{ isFeatured: 1 }`, `{ isBestseller: 1 }`, `{ isNewRelease: 1 }` - Feature flags

#### Virtuals
- `discountedPrice` - Calculated price after discount (if applicable)
- `stockStatus` - Returns 'out-of-stock', 'low-stock', or 'in-stock'
- `primaryImage` - Returns primary image URL or first image

#### Methods
- `addReview(userId, rating, comment)` - Add review to book
- `updateStock(quantity)` - Update stock quantity
- `findByCategory(categoryId)` - Static method to find books by category
- `findFeatured()` - Static method to find featured books
- `findBestsellers()` - Static method to find bestseller books
- `findNewReleases()` - Static method to find new release books

#### Constraints
- ISBN must be unique and valid format
- Price and originalPrice cannot be negative
- Rating must be between 1-5
- Stock cannot be negative
- Description max 2000 characters, title max 200 characters

---

### Categories Collection

**Purpose**: Organize books into hierarchical categories and subcategories.

#### Schema Definition
```javascript
{
  _id: ObjectId,
  name: String,                // Required, unique, max 50 chars
  slug: String,                // Required, unique, auto-generated from name
  description: String,         // Optional, max 500 chars
  image: String,               // Optional, URL to category image
  parentCategory: ObjectId,    // Optional, references Category (for subcategories)
  isActive: Boolean,           // Default: true
  sortOrder: Number,           // Default: 0, for custom ordering
  metaTitle: String,           // Optional, max 60 chars, for SEO
  metaDescription: String,     // Optional, max 160 chars, for SEO
  createdAt: Date,             // Timestamp
  updatedAt: Date              // Timestamp
}
```

#### Indexes
- `{ slug: 1 }` - URL-friendly category lookup
- `{ parentCategory: 1 }` - Subcategory queries
- `{ sortOrder: 1 }` - Custom ordering

#### Virtuals
- `subcategories` - Virtual populate to get child categories
- `booksCount` - Virtual populate to count books in category

#### Methods
- `findRootCategories()` - Static method to find top-level categories
- `findBySlug(slug)` - Static method to find category by slug

#### Constraints
- Category name must be unique
- Slug auto-generated from name, must be unique
- Description max 500 characters
- Meta fields for SEO optimization

---

### Authors Collection

**Purpose**: Store author information, biographies, and social media links.

#### Schema Definition
```javascript
{
  _id: ObjectId,
  firstName: String,           // Required, max 50 chars
  lastName: String,            // Required, max 50 chars
  biography: String,           // Optional, max 2000 chars
  photo: String,               // Optional, URL to author photo
  nationality: String,         // Optional
  dateOfBirth: Date,           // Optional
  dateOfDeath: Date,           // Optional
  website: String,             // Optional, validated URL format
  socialMedia: {
    twitter: String,
    facebook: String,
    instagram: String,
    linkedin: String
  },
  awards: [{
    name: String,              // Required
    year: Number,              // Optional
    description: String        // Optional
  }],
  genres: [String],            // Author's writing genres
  isActive: Boolean,           // Default: true
  slug: String,                // Auto-generated, unique
  createdAt: Date,             // Timestamp
  updatedAt: Date              // Timestamp
}
```

#### Indexes
- `{ firstName: 1, lastName: 1 }` - Name-based queries
- `{ slug: 1 }` - URL-friendly author lookup
- `{ genres: 1 }` - Genre-based filtering

#### Virtuals
- `fullName` - Combines firstName and lastName
- `booksCount` - Virtual populate to count author's books
- `age` - Calculated age (or age at death)

#### Methods
- `findByFullName(firstName, lastName)` - Static method to find author by name
- `searchAuthors(query)` - Static method to search authors by name or biography

#### Constraints
- First name and last name required, max 50 characters each
- Biography max 2000 characters
- Website must be valid URL format
- Slug auto-generated from name, must be unique

---

### Reviews Collection

**Purpose**: Store customer reviews and ratings for books with moderation capabilities.

#### Schema Definition
```javascript
{
  _id: ObjectId,
  user: ObjectId,              // Required, references User collection
  book: ObjectId,              // Required, references Book collection
  order: ObjectId,             // Optional, references Order collection
  rating: Number,              // Required, min: 1, max: 5
  title: String,               // Required, max 100 chars
  comment: String,             // Required, max 1000 chars
  pros: [String],              // Optional, max 100 chars each
  cons: [String],              // Optional, max 100 chars each
  helpful: {
    count: Number,             // Default: 0
    users: [ObjectId]          // Users who marked as helpful
  },
  notHelpful: {
    count: Number,             // Default: 0
    users: [ObjectId]          // Users who marked as not helpful
  },
  isVerifiedPurchase: Boolean, // Default: false
  status: String,              // Enum: ['pending', 'approved', 'rejected'], default: 'approved'
  moderatorNote: String,       // Optional, for moderation
  editHistory: [{
    editedAt: Date,            // Default: Date.now
    previousRating: Number,
    previousComment: String,
    reason: String
  }],
  createdAt: Date,             // Timestamp
  updatedAt: Date              // Timestamp
}
```

#### Indexes
- `{ user: 1, book: 1 }` - Compound unique index (one review per user per book)
- `{ book: 1 }` - Book-based review queries
- `{ user: 1 }` - User's review history
- `{ rating: 1 }` - Rating-based filtering
- `{ createdAt: -1 }` - Recent reviews
- `{ status: 1 }` - Moderation queries
- `{ 'helpful.count': -1 }` - Most helpful reviews

#### Virtuals
- `helpfulnessRatio` - Percentage of users who found review helpful

#### Methods
- `markHelpful(userId)` - Mark review as helpful by user
- `markNotHelpful(userId)` - Mark review as not helpful by user
- `editReview(newRating, newComment, reason)` - Edit review with history tracking
- `findByBook(bookId, options)` - Static method to find reviews for a book
- `findByUser(userId)` - Static method to find user's reviews
- `getBookReviewStats(bookId)` - Static method to get aggregated review statistics

#### Constraints
- One review per user per book (compound unique index)
- Rating must be between 1-5
- Comment required, max 1000 characters
- Title required, max 100 characters
- Helpful/not helpful tracking to prevent duplicate votes

---

### Orders Collection

**Purpose**: Store customer purchase orders with complete order lifecycle management.

#### Schema Definition
```javascript
{
  _id: ObjectId,
  orderNumber: String,         // Unique, auto-generated
  user: ObjectId,              // Required, references User collection
  items: [{
    book: ObjectId,            // References Book collection
    quantity: Number,          // Min: 1
    price: Number,             // Price at time of purchase, min: 0
    title: String,             // Book title at time of purchase
    isbn: String               // ISBN at time of purchase
  }],
  
  // Pricing
  subtotal: Number,            // Required, min: 0
  tax: Number,                 // Default: 0, min: 0
  shipping: Number,            // Default: 0, min: 0
  discount: Number,            // Default: 0, min: 0
  total: Number,               // Required, min: 0
  
  // Addresses
  shippingAddress: {
    firstName: String,         // Required
    lastName: String,          // Required
    email: String,             // Required
    phone: String,             // Required
    street: String,            // Required
    city: String,              // Required
    state: String,             // Required
    zipCode: String,           // Required
    country: String            // Required, default: 'USA'
  },
  billingAddress: {
    // Same structure as shippingAddress
  },
  
  // Status and Payment
  status: String,              // Enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']
  paymentMethod: String,       // Enum: ['credit_card', 'debit_card', 'paypal', 'stripe', 'cash_on_delivery']
  paymentStatus: String,       // Enum: ['pending', 'completed', 'failed', 'refunded']
  paymentIntentId: String,     // For Stripe integration
  
  // Shipping
  shippingMethod: String,      // Enum: ['standard', 'express', 'overnight']
  trackingNumber: String,
  estimatedDelivery: Date,
  actualDelivery: Date,
  
  // Dates
  orderDate: Date,             // Default: Date.now
  shippedDate: Date,
  deliveredDate: Date,
  
  // Additional Information
  notes: String,               // Max 500 chars
  adminNotes: String,          // Max 500 chars
  couponCode: String,
  
  // Status History
  statusHistory: [{
    status: String,            // Required
    date: Date,                // Default: Date.now
    note: String
  }],
  
  createdAt: Date,             // Timestamp
  updatedAt: Date              // Timestamp
}
```

#### Indexes
- `{ user: 1 }` - User's order history
- `{ status: 1 }` - Order status filtering
- `{ orderNumber: 1 }` - Order lookup
- `{ orderDate: -1 }` - Recent orders
- `{ paymentStatus: 1 }` - Payment status queries

#### Virtuals
- `formattedOrderNumber` - Returns formatted order number (ORD-########)
- `totalItems` - Total quantity of all items in order

#### Methods
- `calculateTotals()` - Recalculate subtotal and total
- `updateStatus(newStatus, note)` - Update order status with history
- `findByUser(userId)` - Static method to find user's orders
- `findByStatus(status)` - Static method to find orders by status

#### Constraints
- Order number auto-generated and unique
- All prices must be non-negative
- Status history automatically updated on status changes
- Item quantities must be at least 1

---

### Carts Collection

**Purpose**: Store shopping cart data for users with real-time price calculations.

#### Schema Definition
```javascript
{
  _id: ObjectId,
  user: ObjectId,              // Required, unique, references User collection
  items: [{
    book: ObjectId,            // Required, references Book collection
    quantity: Number,          // Required, min: 1, max: 100
    addedAt: Date              // Default: Date.now
  }],
  totalItems: Number,          // Default: 0, auto-calculated
  totalPrice: Number,          // Default: 0, auto-calculated
  lastModified: Date,          // Default: Date.now, auto-updated
  isActive: Boolean,           // Default: true
  createdAt: Date,             // Timestamp
  updatedAt: Date              // Timestamp
}
```

#### Indexes
- `{ user: 1 }` - User's cart lookup (unique)
- `{ lastModified: -1 }` - Recent cart activity

#### Virtuals
- `summary` - Cart summary with totals and item count

#### Methods
- `addItem(bookId, quantity)` - Add item to cart or update quantity
- `removeItem(bookId)` - Remove item from cart
- `updateItemQuantity(bookId, quantity)` - Update item quantity
- `clearCart()` - Remove all items from cart
- `calculateTotalPrice()` - Recalculate total price with current book prices
- `findByUser(userId)` - Static method to find user's cart
- `getOrCreateCart(userId)` - Static method to get or create cart for user

#### Constraints
- One cart per user (unique index on user field)
- Item quantities between 1-100
- Total items and price auto-calculated on save

---

### Authors Collection (Detailed)

**Purpose**: Comprehensive author information with social media integration and awards tracking.

#### Extended Features
- **Biography Management**: Rich text biography with length validation
- **Social Media Integration**: Links to author's social media profiles
- **Awards Tracking**: List of awards and recognitions
- **Genre Association**: Track genres the author writes in
- **SEO Optimization**: Slug generation for URL-friendly author pages

#### Constraints and Validations
- Names required and limited to 50 characters
- Website URLs validated for proper format
- Biography limited to 2000 characters
- Slug auto-generated from full name
- Date validation for birth/death dates

---

### Categories Collection (Detailed)

**Purpose**: Hierarchical category system with SEO optimization and custom ordering.

#### Extended Features
- **Hierarchical Structure**: Support for parent-child category relationships
- **SEO Optimization**: Meta titles and descriptions for search engine optimization
- **Custom Ordering**: Sort order field for administrative control
- **URL-Friendly Slugs**: Auto-generated slugs for clean URLs

#### Constraints and Validations
- Category names must be unique
- Slugs auto-generated and unique
- Meta fields optimized for SEO (title: 60 chars, description: 160 chars)
- Description limited to 500 characters

## Data Relationships

### Primary Relationships

1. **User ↔ Cart** (One-to-One)
   - Each user has exactly one active cart
   - Cart items reference books

2. **User ↔ Orders** (One-to-Many)
   - Users can have multiple orders
   - Orders contain order items referencing books

3. **User ↔ Reviews** (One-to-Many)
   - Users can write multiple reviews
   - Each review is for one specific book

4. **Book ↔ Author** (Many-to-One)
   - Multiple books can have the same author
   - Each book has exactly one primary author

5. **Book ↔ Category** (Many-to-One)
   - Multiple books can belong to the same category
   - Each book belongs to exactly one category

6. **Book ↔ Reviews** (One-to-Many)
   - Books can have multiple reviews
   - Reviews are linked to specific books and users

### Secondary Relationships

1. **Category ↔ Category** (Self-Referencing)
   - Categories can have parent categories (hierarchical structure)
   - Supports unlimited nesting levels

2. **Order ↔ Reviews** (One-to-Many, Optional)
   - Reviews can optionally reference the order where the book was purchased
   - Enables verified purchase badges

## Performance Considerations

### Indexing Strategy

#### Critical Indexes (High Priority)
```javascript
// Users
db.users.createIndex({ email: 1 }, { unique: true })

// Books (most important for search and filtering)
db.books.createIndex({ title: "text", description: "text" })
db.books.createIndex({ category: 1 })
db.books.createIndex({ author: 1 })
db.books.createIndex({ price: 1 })
db.books.createIndex({ averageRating: -1 })

// Reviews
db.reviews.createIndex({ book: 1, createdAt: -1 })
db.reviews.createIndex({ user: 1, book: 1 }, { unique: true })

// Orders
db.orders.createIndex({ user: 1, orderDate: -1 })
db.orders.createIndex({ orderNumber: 1 }, { unique: true })

// Carts
db.carts.createIndex({ user: 1 }, { unique: true })
```

#### Secondary Indexes (Moderate Priority)
```javascript
// Books
db.books.createIndex({ isFeatured: 1, createdAt: -1 })
db.books.createIndex({ salesCount: -1 })
db.books.createIndex({ stock: 1 })

// Categories
db.categories.createIndex({ slug: 1 }, { unique: true })
db.categories.createIndex({ parentCategory: 1, sortOrder: 1 })

// Authors
db.authors.createIndex({ slug: 1 }, { unique: true })
db.authors.createIndex({ firstName: 1, lastName: 1 })

// Reviews
db.reviews.createIndex({ status: 1 })
db.reviews.createIndex({ helpful.count: -1 })
```

### Query Optimization Tips

1. **Use Projections**: Only fetch required fields
   ```javascript
   Book.find({}, 'title author price imageUrl')
   ```

2. **Leverage Aggregation**: For complex data processing
   ```javascript
   Book.aggregate([
     { $match: { category: categoryId } },
     { $lookup: { from: 'authors', localField: 'author', foreignField: '_id', as: 'authorInfo' } },
     { $sort: { averageRating: -1 } }
   ])
   ```

3. **Populate Wisely**: Limit populated fields
   ```javascript
   Book.find().populate('author', 'firstName lastName')
   ```

4. **Use Lean Queries**: For read-only operations
   ```javascript
   Book.find().lean()
   ```

## Data Validation

### Application-Level Validation

All models include comprehensive validation rules:

- **Required Field Validation**: Critical fields marked as required
- **Length Constraints**: Maximum and minimum length limits
- **Format Validation**: Email, phone, URL, ISBN format validation
- **Range Validation**: Numeric ranges for prices, ratings, quantities
- **Enum Validation**: Restricted values for status fields

### Database-Level Constraints

- **Unique Constraints**: Email, ISBN, slugs, order numbers
- **Index Constraints**: Compound unique indexes for business rules
- **Reference Integrity**: ObjectId references between collections

## Migration Guidelines

### Schema Evolution

1. **Adding Fields**
   ```javascript
   // Add with default values for backward compatibility
   newField: {
     type: String,
     default: 'defaultValue'
   }
   ```

2. **Modifying Fields**
   ```javascript
   // Create migration script to update existing documents
   db.books.updateMany({}, { $set: { newField: 'defaultValue' } })
   ```

3. **Removing Fields**
   ```javascript
   // Remove from schema first, then clean database
   db.books.updateMany({}, { $unset: { oldField: "" } })
   ```

### Index Management

1. **Adding Indexes**
   ```javascript
   // Create in background to avoid blocking
   db.books.createIndex({ newField: 1 }, { background: true })
   ```

2. **Removing Indexes**
   ```javascript
   // Remove unused indexes to improve write performance
   db.books.dropIndex({ oldField: 1 })
   ```

## Best Practices

### Schema Design
1. **Embed vs Reference**: Embed small, frequently accessed data; reference large or infrequently accessed data
2. **Denormalization**: Store computed values (like averageRating) for performance
3. **Array Limits**: Keep embedded arrays reasonable in size
4. **Field Selection**: Use `select: false` for sensitive fields

### Data Integrity
1. **Validation**: Implement both client-side and server-side validation
2. **Transactions**: Use transactions for operations affecting multiple collections
3. **Referential Integrity**: Validate references before saving
4. **Cleanup**: Implement cascade delete for related documents

### Performance
1. **Query Patterns**: Design indexes based on actual query patterns
2. **Aggregation**: Use aggregation pipeline for complex operations
3. **Pagination**: Always paginate large result sets
4. **Caching**: Cache frequently accessed data

---

## Quick Reference

### Common Query Patterns

```javascript
// Find books by category with author info
Book.find({ category: categoryId })
    .populate('author', 'firstName lastName')
    .populate('category', 'name')
    .sort({ averageRating: -1 })

// Get user's order history
Order.find({ user: userId })
     .sort({ orderDate: -1 })
     .populate('items.book', 'title author')

// Search books with text search
Book.find({ $text: { $search: searchQuery } })
    .populate('author category')

// Get book reviews with user info
Review.find({ book: bookId, status: 'approved' })
      .populate('user', 'firstName lastName avatar')
      .sort({ helpful.count: -1 })
```

### Aggregation Examples

```javascript
// Get category statistics
Category.aggregate([
  {
    $lookup: {
      from: 'books',
      localField: '_id',
      foreignField: 'category',
      as: 'books'
    }
  },
  {
    $addFields: {
      bookCount: { $size: '$books' },
      avgPrice: { $avg: '$books.price' }
    }
  }
])

// Get top-rated books
Book.aggregate([
  { $match: { averageRating: { $gte: 4 } } },
  { $sort: { averageRating: -1, totalReviews: -1 } },
  { $limit: 10 },
  {
    $lookup: {
      from: 'authors',
      localField: 'author',
      foreignField: '_id',
      as: 'authorInfo'
    }
  }
])
```

This schema documentation should be updated whenever changes are made to the database models. Always test schema changes in development before applying to production.
