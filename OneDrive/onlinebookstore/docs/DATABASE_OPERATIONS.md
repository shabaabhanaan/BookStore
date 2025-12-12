# Database Operations Guide

## Overview

This guide provides comprehensive information about database operations for the Online Bookstore MongoDB database. It covers setup, maintenance, backup, restore, monitoring, and troubleshooting procedures.

## Quick Start

### 1. Initial Setup

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env file with your MongoDB URI and other settings
# MONGODB_URI=mongodb://localhost:27017/onlinebookstore

# Run database health check
npm run db:health

# Seed the database with sample data
npm run db:seed
```

### 2. Verify Setup

```bash
# Check database health
npm run db:health

# Start the application
npm run dev
```

## Database Scripts

### Health Check Script

**Purpose**: Monitor database connectivity, performance, and data integrity.

```bash
# Run health check
npm run db:health
node scripts/healthCheck.js
```

**Features**:
- Connection status verification
- Collection statistics
- Index information
- Server metrics
- Performance testing
- Admin user verification
- Recommendations for optimization

### Database Seeding

**Purpose**: Populate database with sample data for development and testing.

```bash
# Full seeding (recommended for development)
npm run db:seed

# Reset and seed (clears existing data first)
npm run db:seed-reset

# Minimal seeding (basic data only)
npm run db:seed-minimal
```

**What gets seeded**:
- Admin user (`admin@bookstore.com` / `admin123`)
- Sample users (3 customers)
- Book categories (8 categories)
- Authors (6 sample authors)
- Books (6-8 books with relationships)
- Reviews (2-3 per book, full mode only)

### Database Backup

**Purpose**: Create backups with compression, metadata, and retention management.

```bash
# Create full backup
npm run db:backup

# Create compressed backup
npm run db:backup-compress

# Backup specific collection
node scripts/backup-database.js --collection users

# List existing backups
npm run db:backup-list
```

**Features**:
- Full and collection-specific backups
- Gzip compression support
- Metadata generation with checksums
- Automatic cleanup of old backups
- Configurable retention policies

### Database Restore

**Purpose**: Restore database from backup files with safety checks and rollback capability.

```bash
# List available backups
npm run db:restore-list

# Interactive restore (shows backup selection menu)
npm run db:restore

# Restore specific backup
node scripts/restore-database.js --backup onlinebookstore_full_2024-01-15.archive

# Force restore (skip confirmations)
node scripts/restore-database.js --backup backup.archive --force

# Restore specific collection
node scripts/restore-database.js --backup backup.archive --collection users

# Dry run (show what would be restored)
node scripts/restore-database.js --backup backup.archive --dry-run
```

**Safety Features**:
- Pre-restore backup creation
- Backup integrity verification using checksums
- User confirmation prompts
- Rollback capability
- Collection-specific restore options

## Environment Configuration

### Database Settings

```env
# Basic Configuration
MONGODB_URI=mongodb://localhost:27017/onlinebookstore

# Authentication (if required)
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password

# Connection Pool Settings
DB_MAX_POOL_SIZE=10
DB_MIN_POOL_SIZE=1
DB_SERVER_SELECTION_TIMEOUT=5000
DB_SOCKET_TIMEOUT=45000
DB_CONNECT_TIMEOUT=10000
DB_MAX_IDLE_TIME=30000

# SSL Configuration (production)
DB_SSL_CERT=path/to/client-cert.pem
DB_SSL_KEY=path/to/client-key.pem
DB_SSL_CA=path/to/ca-cert.pem

# Backup Configuration
BACKUP_DIR=./backups
MAX_BACKUPS=30
COMPRESS_BACKUPS=true
CREATE_PRE_RESTORE_BACKUP=true

# Health Monitoring
DB_HEALTH_CHECK_INTERVAL=60000
DB_HEALTH_CHECK_ENABLED=true

# Performance Settings
DB_QUERY_TIMEOUT=30000
DB_SLOW_QUERY_THRESHOLD=1000
```

### MongoDB Atlas Configuration

For cloud deployment:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/onlinebookstore?retryWrites=true&w=majority
```

## API Endpoints

### Health Check Endpoints

#### Server Health
```
GET /api/health
```

Response:
```json
{
  "status": "success",
  "message": "Server is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### Database Health
```
GET /api/health/database
```

Response (Healthy):
```json
{
  "status": "healthy",
  "ping": { "ok": 1 },
  "stats": {
    "collections": 7,
    "dataSize": 1024000,
    "indexSize": 512000,
    "storageSize": 2048000
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

Response (Unhealthy):
```json
{
  "status": "unhealthy",
  "error": "Connection timeout",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Database Maintenance

### Daily Operations

1. **Health Check**
   ```bash
   npm run db:health
   ```

2. **Monitor Performance**
   - Check the health check output for slow queries
   - Monitor connection pool usage
   - Review collection sizes

3. **Backup Creation**
   ```bash
   npm run db:backup-compress
   ```

### Weekly Operations

1. **Backup Management**
   ```bash
   # List and review backups
   npm run db:backup-list
   
   # Clean old backups (automatic with retention policy)
   ```

2. **Performance Review**
   - Review slow query logs
   - Analyze collection growth
   - Check index usage

### Monthly Operations

1. **Database Optimization**
   - Review and update indexes
   - Analyze query patterns
   - Optimize aggregation pipelines

2. **Backup Testing**
   ```bash
   # Test restore process (use test database)
   node scripts/restore-database.js --backup latest_backup.archive --dry-run
   ```

## Troubleshooting

### Common Issues

#### 1. Connection Timeout

**Symptoms**: 
- Health check fails with connection timeout
- Application cannot connect to database

**Solutions**:
```bash
# Check MongoDB service status
# Windows: 
net start MongoDB

# Linux/Mac:
sudo systemctl status mongod

# Verify connection string
echo $MONGODB_URI

# Test direct connection
mongo $MONGODB_URI
```

#### 2. Backup/Restore Tool Not Found

**Symptoms**: 
- `mongodump` or `mongorestore` command not found

**Solutions**:
```bash
# Install MongoDB Database Tools
# https://docs.mongodb.com/database-tools/installation/

# Verify installation
mongodump --version
mongorestore --version
```

#### 3. Insufficient Permissions

**Symptoms**: 
- Authentication failures
- Permission denied errors

**Solutions**:
```bash
# Check user permissions in MongoDB
# Ensure user has read/write access to the database

# For MongoDB Atlas, verify cluster access
```

#### 4. High Memory Usage

**Symptoms**: 
- Slow query performance
- Connection pool exhaustion

**Solutions**:
```bash
# Review connection pool settings in .env
DB_MAX_POOL_SIZE=10
DB_MAX_IDLE_TIME=30000

# Check for memory leaks in application code
# Monitor database statistics
npm run db:health
```

### Performance Optimization

#### 1. Index Optimization

```javascript
// Check index usage
db.books.getIndexes()

// Analyze query performance
db.books.find({ category: "fiction" }).explain("executionStats")

// Create compound indexes for common queries
db.books.createIndex({ category: 1, price: 1 })
```

#### 2. Query Optimization

```javascript
// Use projections to limit returned fields
Book.find({}, 'title author price')

// Use lean() for read-only operations
Book.find().lean()

// Implement pagination for large datasets
Book.find().skip(offset).limit(limit)
```

#### 3. Aggregation Optimization

```javascript
// Use $match early in pipeline
Book.aggregate([
  { $match: { category: categoryId } },  // Filter first
  { $lookup: { ... } },                  // Then join
  { $sort: { ... } }                     // Finally sort
])
```

## Monitoring and Alerts

### Database Metrics to Monitor

1. **Connection Health**
   - Connection pool utilization
   - Failed connection attempts
   - Connection timeouts

2. **Performance Metrics**
   - Query execution times
   - Index hit ratio
   - Memory usage

3. **Data Metrics**
   - Collection sizes
   - Document counts
   - Index sizes

### Setting Up Monitoring

#### 1. Application-Level Monitoring

The enhanced database configuration includes built-in monitoring:

```javascript
// Automatic health checks in production
if (process.env.NODE_ENV === 'production') {
  setInterval(async () => {
    const health = await checkDatabaseHealth();
    if (health.status === 'unhealthy') {
      console.error('❌ Database health check failed:', health.error);
      // Add alerting logic here (email, Slack, etc.)
    }
  }, 60000); // Check every minute
}
```

#### 2. External Monitoring

Consider integrating with:
- **MongoDB Atlas Monitoring** (for cloud deployments)
- **New Relic** or **DataDog** for application monitoring
- **Prometheus + Grafana** for custom dashboards

## Security Best Practices

### 1. Authentication and Authorization

```env
# Use strong authentication
DB_USERNAME=secure_username
DB_PASSWORD=very_secure_password_123!

# Enable SSL in production
DB_SSL_CERT=path/to/cert.pem
DB_SSL_KEY=path/to/key.pem
```

### 2. Network Security

```env
# Restrict network access
MONGODB_URI=mongodb://username:password@secure-server:27017/onlinebookstore?authSource=admin&ssl=true
```

### 3. Data Protection

- Use encryption at rest for sensitive data
- Implement field-level encryption for PII
- Regular security audits
- Backup encryption for sensitive environments

### 4. Access Control

- Principle of least privilege
- Role-based access control
- Regular access reviews
- Audit logging

## Production Deployment

### 1. Pre-Deployment Checklist

- [ ] Database health check passes
- [ ] Backup strategy configured
- [ ] SSL certificates in place
- [ ] Connection pool optimized
- [ ] Indexes created and optimized
- [ ] Monitoring alerts configured

### 2. Deployment Steps

```bash
# 1. Create production backup
npm run db:backup-compress

# 2. Update environment variables
# Set production MONGODB_URI, credentials, etc.

# 3. Run final health check
npm run db:health

# 4. Deploy application
npm start
```

### 3. Post-Deployment Verification

```bash
# Verify database connectivity
curl http://your-domain.com/api/health/database

# Test critical endpoints
curl http://your-domain.com/api/books

# Monitor application logs
```

## Disaster Recovery

### 1. Backup Strategy

**Frequency**:
- Daily automated backups (compressed)
- Weekly full backups
- Monthly archive backups

**Retention**:
- Daily backups: 30 days
- Weekly backups: 12 weeks
- Monthly backups: 12 months

### 2. Recovery Procedures

#### Quick Recovery (Recent Data Loss)
```bash
# List recent backups
npm run db:backup-list

# Restore latest backup
npm run db:restore
```

#### Full Recovery (Complete Data Loss)
```bash
# 1. Identify appropriate backup
npm run db:restore-list

# 2. Restore database
node scripts/restore-database.js --backup latest_full_backup.archive.gz --force

# 3. Verify restoration
npm run db:health

# 4. Test application functionality
```

### 3. Recovery Testing

**Monthly Testing**:
```bash
# 1. Create test environment
MONGODB_URI=mongodb://localhost:27017/onlinebookstore_test

# 2. Test restore process
node scripts/restore-database.js --backup production_backup.archive --force

# 3. Verify data integrity
npm run db:health

# 4. Test application functionality
```

## Additional Resources

### Documentation
- [MongoDB Schema Documentation](./DATABASE_SCHEMA.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Deployment Guide](./DEPLOYMENT.md)

### External Links
- [MongoDB Best Practices](https://docs.mongodb.com/manual/administration/production-notes/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [MongoDB Tools](https://docs.mongodb.com/database-tools/)

---

## Script Reference

| Script | Command | Description |
|--------|---------|-------------|
| Health Check | `npm run db:health` | Check database connectivity and performance |
| Seed Database | `npm run db:seed` | Populate with sample data |
| Reset & Seed | `npm run db:seed-reset` | Clear database and reseed |
| Minimal Seed | `npm run db:seed-minimal` | Basic data only |
| Backup | `npm run db:backup` | Create database backup |
| Compressed Backup | `npm run db:backup-compress` | Create compressed backup |
| List Backups | `npm run db:backup-list` | Show available backups |
| Restore | `npm run db:restore` | Interactive restore |
| List Restore Files | `npm run db:restore-list` | Show available restore files |

## Support

For additional support or questions:
1. Check the troubleshooting section above
2. Review the health check output for recommendations
3. Consult the MongoDB documentation
4. Check application logs for detailed error messages

---

*Last Updated: January 2024*
