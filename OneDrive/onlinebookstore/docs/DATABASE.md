# MongoDB Database Documentation

## Table of Contents
- [Overview](#overview)
- [Setup and Installation](#setup-and-installation)
- [Configuration](#configuration)
- [Database Schema](#database-schema)
- [Scripts and Utilities](#scripts-and-utilities)
- [Performance Optimization](#performance-optimization)
- [Backup and Recovery](#backup-and-recovery)
- [Monitoring and Health Checks](#monitoring-and-health-checks)
- [Troubleshooting](#troubleshooting)
- [Security Best Practices](#security-best-practices)

## Overview

The Online Bookstore application uses MongoDB as its primary database. MongoDB is a NoSQL document database that provides high performance, high availability, and easy scalability.

### Database Name
- **Development**: `onlinebookstore`
- **Test**: `onlinebookstore_test`
- **Production**: `onlinebookstore_prod`

### Collections
- `users` - User accounts and authentication data
- `categories` - Book categories and classifications
- `authors` - Author information and biographies
- `books` - Book catalog with details and inventory
- `reviews` - Customer reviews and ratings
- `orders` - Purchase orders and order history
- `carts` - Shopping cart data

## Setup and Installation

### Prerequisites
- Node.js (v14+ recommended)
- MongoDB (v4.4+ recommended)
- npm or yarn package manager

### Local Development Setup

1. **Install MongoDB**
   ```bash
   # On Windows (using Chocolatey)
   choco install mongodb
   
   # On macOS (using Homebrew)
   brew tap mongodb/brew
   brew install mongodb-community
   
   # On Ubuntu/Debian
   sudo apt-get install mongodb
   ```

2. **Start MongoDB Service**
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   # or
   brew services start mongodb/brew/mongodb-community
   ```

3. **Configure Environment Variables**
   ```bash
   cp backend/.env.example backend/.env
   ```
   
   Edit the `.env` file with your specific configuration.

4. **Initialize Database**
   ```bash
   cd backend
   node scripts/seed-database.js --reset
   ```

### Production Setup

1. **MongoDB Atlas (Recommended)**
   - Create a MongoDB Atlas account
   - Set up a cluster
   - Configure network access and database users
   - Update `MONGODB_URI` in your environment variables

2. **Self-Hosted MongoDB**
   - Install MongoDB on your server
   - Configure authentication and security
   - Set up SSL/TLS encryption
   - Configure backup strategies

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/onlinebookstore` | Yes |
| `DB_MAX_POOL_SIZE` | Maximum connection pool size | `10` | No |
| `DB_MIN_POOL_SIZE` | Minimum connection pool size | `1` | No |
| `DB_SERVER_SELECTION_TIMEOUT` | Server selection timeout (ms) | `5000` | No |
| `DB_SOCKET_TIMEOUT` | Socket timeout (ms) | `45000` | No |
| `DB_CONNECT_TIMEOUT` | Connection timeout (ms) | `10000` | No |
| `DB_MAX_IDLE_TIME` | Maximum idle time (ms) | `30000` | No |

### SSL Configuration (Production)

For secure connections in production:

```env
DB_SSL_CERT=path/to/client-cert.pem
DB_SSL_KEY=path/to/client-key.pem
DB_SSL_CA=path/to/ca-cert.pem
```

### Connection String Examples

**Local Development:**
```
mongodb://localhost:27017/onlinebookstore
```

**MongoDB Atlas:**
```
mongodb+srv://username:password@cluster.mongodb.net/onlinebookstore?retryWrites=true&w=majority
```

**Replica Set:**
```
mongodb://host1:27017,host2:27017,host3:27017/onlinebookstore?replicaSet=myRepl
```

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  role: String (enum: ['customer', 'admin']),
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  phone: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Books Collection
```javascript
{
  _id: ObjectId,
  title: String (indexed),
  description: String,
  author: ObjectId (ref: 'Author'),
  category: ObjectId (ref: 'Category'),
  price: Number,
  stock: Number,
  isbn: String (unique, indexed),
  publishedDate: Date,
  language: String,
  pages: Number,
  format: String,
  imageUrl: String,
  featured: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Reviews Collection
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: 'User'),
  book: ObjectId (ref: 'Book'),
  rating: Number (1-5),
  comment: String,
  helpful: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Orders Collection
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: 'User'),
  items: [{
    book: ObjectId (ref: 'Book'),
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: String (enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  paymentMethod: String,
  paymentStatus: String,
  trackingNumber: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Scripts and Utilities

### Database Seeding
```bash
# Full seeding with sample data
node scripts/seed-database.js

# Reset and seed
node scripts/seed-database.js --reset

# Minimal seeding
node scripts/seed-database.js --minimal
```

### Health Monitoring
```bash
# Basic health check
node scripts/db-health-check.js

# Detailed health check
node scripts/db-health-check.js --detailed

# Export health report
node scripts/db-health-check.js --export=health-report.json
```

### Backup and Restore
```bash
# Create backup
node scripts/db-backup.js backup

# Create compressed backup
node scripts/db-backup.js backup --compress

# List backups
node scripts/db-backup.js list

# Restore from backup
node scripts/db-backup.js restore --file=backup-2024-01-01.json

# Cleanup old backups
node scripts/db-backup.js cleanup --days=30
```

## Performance Optimization

### Indexing Strategy

**Critical Indexes:**
```javascript
// Users collection
db.users.createIndex({ email: 1 }, { unique: true })

// Books collection
db.books.createIndex({ title: "text", description: "text" })
db.books.createIndex({ category: 1 })
db.books.createIndex({ author: 1 })
db.books.createIndex({ isbn: 1 }, { unique: true })
db.books.createIndex({ featured: 1, createdAt: -1 })

// Reviews collection
db.reviews.createIndex({ book: 1, createdAt: -1 })
db.reviews.createIndex({ user: 1 })

// Orders collection
db.orders.createIndex({ user: 1, createdAt: -1 })
db.orders.createIndex({ status: 1 })
```

### Query Optimization

1. **Use Projection**: Only fetch required fields
   ```javascript
   Book.find({}, 'title author price imageUrl')
   ```

2. **Pagination**: Use `limit()` and `skip()` for large datasets
   ```javascript
   Book.find().limit(20).skip(page * 20)
   ```

3. **Aggregation Pipeline**: For complex queries
   ```javascript
   Book.aggregate([
     { $match: { category: categoryId } },
     { $lookup: { from: 'authors', localField: 'author', foreignField: '_id', as: 'authorInfo' } },
     { $sort: { createdAt: -1 } }
   ])
   ```

### Connection Pool Optimization

- **Development**: 5-10 connections
- **Production**: 10-100 connections (based on load)
- **Monitor**: Connection usage and adjust accordingly

## Backup and Recovery

### Automated Backup Strategy

1. **Daily Backups**: Automated daily backups with 30-day retention
2. **Weekly Full Backups**: Comprehensive backups for long-term storage
3. **Pre-deployment Backups**: Before any major updates

### Backup Types

1. **JSON Export** (Development)
   - Human-readable format
   - Easy to inspect and modify
   - Suitable for small datasets

2. **MongoDB Dump** (Production)
   - Binary format
   - Faster for large datasets
   - Preserves indexes and metadata

### Recovery Procedures

1. **Point-in-time Recovery**
   ```bash
   node scripts/db-backup.js restore --file=backup-2024-01-01.json
   ```

2. **Selective Collection Recovery**
   - Modify backup script to restore specific collections
   - Useful for partial data corruption

## Monitoring and Health Checks

### Key Metrics to Monitor

1. **Connection Health**
   - Active connections
   - Connection pool utilization
   - Connection errors

2. **Performance Metrics**
   - Query response times
   - Index usage
   - Lock percentage

3. **Storage Metrics**
   - Database size
   - Collection sizes
   - Index sizes

### Health Check Script

The health check script provides:
- Database connectivity status
- Collection statistics
- Performance metrics
- Index information
- Server status (in detailed mode)

## Troubleshooting

### Common Issues

#### Connection Timeouts
```
Error: MongoServerSelectionError: connect ECONNREFUSED
```

**Solutions:**
1. Verify MongoDB is running
2. Check connection string
3. Verify network connectivity
4. Check firewall settings

#### Authentication Failures
```
Error: Authentication failed
```

**Solutions:**
1. Verify username/password in connection string
2. Check user permissions
3. Ensure authentication database is correct

#### Memory Issues
```
Error: not enough memory for sort operation
```

**Solutions:**
1. Add appropriate indexes
2. Increase sort memory limit
3. Optimize query patterns

### Performance Issues

#### Slow Queries
1. Enable MongoDB profiler
2. Analyze slow query logs
3. Add missing indexes
4. Optimize query patterns

#### High Memory Usage
1. Review index sizes
2. Optimize document structure
3. Implement data archiving
4. Use aggregation for complex operations

## Security Best Practices

### Authentication and Authorization

1. **Enable Authentication**
   ```javascript
   // Create admin user
   use admin
   db.createUser({
     user: "admin",
     pwd: "securePassword",
     roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase"]
   })
   ```

2. **Create Application User**
   ```javascript
   use onlinebookstore
   db.createUser({
     user: "bookstore_app",
     pwd: "appPassword",
     roles: ["readWrite"]
   })
   ```

### Network Security

1. **Bind to Specific IP**
   ```
   bindIp: 127.0.0.1,192.168.1.100
   ```

2. **Use SSL/TLS**
   ```
   ssl:
     mode: requireSSL
     PEMKeyFile: /path/to/cert.pem
   ```

### Data Protection

1. **Encrypt Sensitive Fields**
   ```javascript
   // Use mongoose-encryption for sensitive data
   userSchema.plugin(encrypt, { 
     secret: process.env.ENCRYPTION_SECRET,
     encryptedFields: ['creditCard', 'ssn']
   });
   ```

2. **Input Validation**
   ```javascript
   // Always validate and sanitize input
   const { body, validationResult } = require('express-validator');
   ```

### Access Control

1. **Role-Based Permissions**
   - Admin: Full access
   - Customer: Limited to own data
   - Guest: Read-only public data

2. **API Rate Limiting**
   ```javascript
   const rateLimit = require('express-rate-limit');
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   ```

## Maintenance Tasks

### Regular Maintenance

1. **Index Optimization**
   ```bash
   # Check index usage
   db.books.aggregate([{$indexStats: {}}])
   
   # Rebuild indexes
   db.books.reIndex()
   ```

2. **Database Compaction**
   ```bash
   # Compact collections to reclaim space
   db.runCommand({compact: 'books'})
   ```

3. **Statistics Update**
   ```bash
   # Update collection statistics
   db.runCommand({collStats: 'books'})
   ```

### Automated Tasks

Set up cron jobs for:
- Daily backups
- Weekly index optimization
- Monthly cleanup of old data
- Health checks and alerts

## Environment-Specific Configurations

### Development
```env
MONGODB_URI=mongodb://localhost:27017/onlinebookstore
NODE_ENV=development
DB_MAX_POOL_SIZE=5
```

### Testing
```env
MONGODB_URI=mongodb://localhost:27017/onlinebookstore_test
NODE_ENV=test
DB_MAX_POOL_SIZE=3
```

### Production
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/onlinebookstore_prod
NODE_ENV=production
DB_MAX_POOL_SIZE=50
DB_SSL_CERT=path/to/cert.pem
DB_SSL_KEY=path/to/key.pem
```

## Migration Guidelines

### Schema Changes

1. **Adding Fields**
   - Add with default values
   - Use migration scripts for existing documents

2. **Removing Fields**
   - Mark as deprecated first
   - Remove in subsequent release

3. **Index Changes**
   - Create new indexes in background
   - Remove old indexes after verification

### Version Control

- Keep migration scripts in `backend/migrations/`
- Document all schema changes
- Test migrations on staging before production

## API Integration

### Database Connection in Express
```javascript
const { connectDB } = require('./config/database');

// Connect to database
connectDB();

// Health check endpoint
app.get('/api/health/database', async (req, res) => {
  const { checkDatabaseHealth } = require('./config/database');
  const health = await checkDatabaseHealth();
  res.json(health);
});
```

### Error Handling
```javascript
// Global error handler for database errors
app.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: error.errors
    });
  }
  
  if (error.name === 'MongoError' && error.code === 11000) {
    return res.status(409).json({
      error: 'Duplicate Entry',
      message: 'Resource already exists'
    });
  }
  
  next(error);
});
```

## Best Practices

### Schema Design
1. **Embed vs Reference**: Embed frequently accessed related data
2. **Denormalization**: Duplicate data for read performance when appropriate
3. **Array Size Limits**: Keep arrays under 16MB document limit
4. **Atomic Operations**: Use atomic updates for consistency

### Query Patterns
1. **Use Indexes**: Ensure all queries use appropriate indexes
2. **Limit Results**: Always paginate large result sets
3. **Project Fields**: Only fetch required fields
4. **Batch Operations**: Use bulk operations for multiple documents

### Development Workflow
1. **Local Testing**: Use seeded data for consistent testing
2. **Schema Validation**: Implement both database and application validation
3. **Error Logging**: Comprehensive error logging and monitoring
4. **Performance Testing**: Regular performance testing with realistic data

## Useful MongoDB Commands

### Database Administration
```javascript
// Show databases
show dbs

// Use database
use onlinebookstore

// Show collections
show collections

// Collection statistics
db.books.stats()

// Index information
db.books.getIndexes()

// Query plan analysis
db.books.find({category: ObjectId("...")}).explain("executionStats")
```

### Data Operations
```javascript
// Count documents
db.books.countDocuments()

// Find with conditions
db.books.find({price: {$lt: 20}})

// Update multiple documents
db.books.updateMany({stock: {$lt: 5}}, {$set: {lowStock: true}})

// Aggregate operations
db.books.aggregate([
  {$group: {_id: "$category", avgPrice: {$avg: "$price"}}},
  {$sort: {avgPrice: -1}}
])
```

---

For additional help or questions about the database setup, please refer to the MongoDB official documentation or contact the development team.
