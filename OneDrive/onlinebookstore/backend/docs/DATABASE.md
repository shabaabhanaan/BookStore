# Database Management Documentation

## Overview

This document describes the database management features available in the Online Bookstore backend, including backup, restore, health monitoring, and performance optimization capabilities.

## Features

### 🔄 Database Connection
- **Enhanced connection pooling** with configurable pool sizes
- **Automatic retry logic** with exponential backoff
- **SSL/TLS support** for secure connections
- **Graceful shutdown** handling
- **Connection health monitoring**

### 💾 Backup System
- **Full database backups** with compression support
- **Collection-specific backups** for granular control
- **Incremental backup support** (when enabled)
- **Automatic retention policy** with configurable limits
- **Backup verification** with SHA256 checksums
- **Metadata tracking** for backup information

### 🔄 Restore System
- **Full database restoration** from backup files
- **Collection-specific restoration** 
- **Pre-restore backup creation** for safety
- **Backup integrity validation** before restore
- **Interactive backup selection** when no file specified
- **Rollback capability** if restore fails

### 🏥 Health Monitoring
- **Database connectivity checks** via API endpoint
- **Connection pool statistics** monitoring
- **Automated health checks** in production
- **Database performance metrics** tracking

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
    "collections": 8,
    "dataSize": 1048576,
    "indexSize": 262144,
    "storageSize": 2097152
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

## NPM Scripts

### Database Health
```bash
# Check database health
npm run db:health
```

### Database Seeding
```bash
# Seed database with sample data
npm run db:seed

# Reset and seed database
npm run db:seed-reset

# Seed with minimal data
npm run db:seed-minimal
```

### Database Backup
```bash
# Create full database backup
npm run db:backup

# Create compressed backup
npm run db:backup-compress

# List existing backups
npm run db:backup-list
```

### Database Restore
```bash
# Restore from backup (interactive selection)
npm run db:restore

# List available backups for restore
npm run db:restore-list
```

### Database Initialization
```bash
# Initialize database
npm run init-db

# Clear and initialize database
npm run init-db-clear
```

## Direct Script Usage

### Backup Script
```bash
# Basic backup
node scripts/backup-database.js

# Compressed backup
node scripts/backup-database.js --compress

# Backup specific collection
node scripts/backup-database.js --collection users

# Incremental backup
node scripts/backup-database.js --incremental

# List existing backups
node scripts/backup-database.js --list

# Show help
node scripts/backup-database.js --help
```

### Restore Script
```bash
# Restore from specific backup
node scripts/restore-database.js --backup filename.archive

# Force restore (skip confirmation)
node scripts/restore-database.js --backup filename.archive --force

# Restore specific collection
node scripts/restore-database.js --backup filename.archive --collection users

# Dry run (preview what would be restored)
node scripts/restore-database.js --backup filename.archive --dry-run

# List available backups
node scripts/restore-database.js --list

# Interactive backup selection
node scripts/restore-database.js

# Show help
node scripts/restore-database.js --help
```

## Environment Variables

### Core Database Settings
| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/onlinebookstore` |
| `DB_USERNAME` | Database username (optional) | - |
| `DB_PASSWORD` | Database password (optional) | - |

### Connection Pool Settings
| Variable | Description | Default |
|----------|-------------|---------|
| `DB_MAX_POOL_SIZE` | Maximum connection pool size | `10` |
| `DB_MIN_POOL_SIZE` | Minimum connection pool size | `1` |
| `DB_SERVER_SELECTION_TIMEOUT` | Server selection timeout (ms) | `5000` |
| `DB_SOCKET_TIMEOUT` | Socket timeout (ms) | `45000` |
| `DB_CONNECT_TIMEOUT` | Connection timeout (ms) | `10000` |
| `DB_MAX_IDLE_TIME` | Maximum idle time (ms) | `30000` |

### Backup Configuration
| Variable | Description | Default |
|----------|-------------|---------|
| `BACKUP_DIR` | Backup directory path | `./backups` |
| `MAX_BACKUPS` | Maximum backups to retain | `30` |
| `COMPRESS_BACKUPS` | Enable backup compression | `true` |
| `INCREMENTAL_BACKUPS` | Enable incremental backups | `false` |
| `CREATE_PRE_RESTORE_BACKUP` | Create backup before restore | `true` |
| `RESTORE_TIMEOUT` | Restore timeout (ms) | `300000` |

### Health Monitoring
| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HEALTH_CHECK_INTERVAL` | Health check interval (ms) | `60000` |
| `DB_HEALTH_CHECK_TIMEOUT` | Health check timeout (ms) | `5000` |
| `DB_HEALTH_CHECK_ENABLED` | Enable automated health checks | `true` |

### Performance Settings
| Variable | Description | Default |
|----------|-------------|---------|
| `DB_QUERY_TIMEOUT` | Query timeout (ms) | `30000` |
| `DB_ENABLE_QUERY_LOGGING` | Enable query logging | `false` |
| `DB_SLOW_QUERY_THRESHOLD` | Slow query threshold (ms) | `1000` |
| `DB_INDEX_BACKGROUND` | Create indexes in background | `true` |

### SSL Configuration (Optional)
| Variable | Description | Default |
|----------|-------------|---------|
| `DB_SSL_CERT` | Path to SSL certificate | - |
| `DB_SSL_KEY` | Path to SSL private key | - |
| `DB_SSL_CA` | Path to SSL CA certificate | - |
| `DB_SSL_VALIDATE` | Validate SSL certificates | `true` |

## File Structure

```
backend/
├── config/
│   └── database.js          # Database connection configuration
├── scripts/
│   ├── backup-database.js   # Database backup script
│   ├── restore-database.js  # Database restore script
│   ├── healthCheck.js       # Health check script
│   ├── seed-database.js     # Database seeding script
│   ├── initDatabase.js      # Database initialization
│   └── README.md            # Scripts documentation
├── backups/                 # Default backup directory
│   ├── *.archive            # Backup files
│   ├── *.archive.gz         # Compressed backup files
│   └── *.meta.json          # Backup metadata files
└── docs/
    └── DATABASE.md          # This documentation
```

## Backup File Format

Backup files use MongoDB's archive format with optional gzip compression:

- **Full backups**: `{database}_full_{timestamp}.archive[.gz]`
- **Collection backups**: `{database}_full_{collection}_{timestamp}.archive[.gz]`
- **Incremental backups**: `{database}_incremental_{timestamp}.archive[.gz]`

### Metadata Files

Each backup includes a metadata file (`*.meta.json`) containing:

```json
{
  "filename": "onlinebookstore_full_2024-01-15T10-30-00-000Z.archive.gz",
  "database": "onlinebookstore",
  "collection": "all",
  "type": "full",
  "size": 1048576,
  "compressed": true,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "mongoUri": "mongodb://***:***@localhost:27017/onlinebookstore",
  "checksum": "a1b2c3d4e5f6..."
}
```

## Security Considerations

### Connection Security
- Use SSL/TLS for production deployments
- Rotate database credentials regularly
- Use MongoDB authentication in production
- Limit connection pool sizes appropriately

### Backup Security
- Store backups in secure locations
- Encrypt sensitive backup data
- Implement access controls for backup files
- Verify backup integrity before restoration

### Environment Variables
- Never commit `.env` files to version control
- Use different credentials for different environments
- Regularly rotate secrets and API keys

## Production Deployment

### MongoDB Atlas Setup
```bash
# For MongoDB Atlas, use connection string like:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/onlinebookstore?retryWrites=true&w=majority
```

### SSL Configuration
```bash
# Enable SSL for production
DB_SSL_CERT=/path/to/client.pem
DB_SSL_KEY=/path/to/client-key.pem
DB_SSL_CA=/path/to/ca.pem
```

### Performance Tuning
```bash
# Adjust pool sizes based on load
DB_MAX_POOL_SIZE=50
DB_MIN_POOL_SIZE=5

# Enable query logging for optimization
DB_ENABLE_QUERY_LOGGING=true
DB_SLOW_QUERY_THRESHOLD=500
```

## Troubleshooting

### Common Issues

#### MongoDB Tools Not Found
If you get "mongodump/mongorestore not found" errors:

1. Install MongoDB Database Tools: https://docs.mongodb.com/database-tools/installation/
2. Ensure tools are in your system PATH
3. For Windows: Add MongoDB tools bin directory to PATH

#### Connection Timeouts
If experiencing connection timeouts:

1. Check network connectivity to MongoDB server
2. Increase timeout values in environment variables
3. Verify firewall settings
4. Check MongoDB server status

#### Backup/Restore Failures
For backup or restore issues:

1. Verify MongoDB tools installation
2. Check disk space availability
3. Verify MongoDB connection credentials
4. Ensure backup directory permissions

### Performance Issues

#### Slow Queries
To identify and fix slow queries:

1. Enable query logging: `DB_ENABLE_QUERY_LOGGING=true`
2. Lower slow query threshold: `DB_SLOW_QUERY_THRESHOLD=100`
3. Monitor logs for slow operations
4. Add appropriate indexes

#### Connection Pool Exhaustion
If running out of connections:

1. Increase pool size: `DB_MAX_POOL_SIZE=20`
2. Check for connection leaks in application code
3. Monitor connection usage patterns
4. Implement connection timeout policies

## Monitoring and Alerts

### Health Check Integration
The health check endpoints can be integrated with:

- **Load balancers** for health-based routing
- **Monitoring systems** like Prometheus/Grafana
- **Alerting systems** for proactive notifications
- **Container orchestration** platforms (Kubernetes, Docker Swarm)

### Custom Health Checks
You can extend the health check functionality by modifying `config/database.js`:

```javascript
const customHealthCheck = async () => {
  // Add custom checks here
  const collectionCount = await db.collection('books').countDocuments();
  return {
    customMetrics: {
      totalBooks: collectionCount
    }
  };
};
```

## Best Practices

### Backup Strategy
1. **Regular automated backups** (daily for production)
2. **Test restore procedures** regularly
3. **Store backups off-site** for disaster recovery
4. **Verify backup integrity** before relying on them
5. **Document restore procedures** for your team

### Database Management
1. **Monitor connection pool usage**
2. **Implement query timeouts**
3. **Use indexes appropriately**
4. **Regular performance analysis**
5. **Plan for scaling requirements**

### Security
1. **Use strong authentication**
2. **Enable SSL/TLS in production**
3. **Regular security updates**
4. **Audit database access**
5. **Encrypt sensitive data**

## Support

For additional help:
1. Check the MongoDB official documentation
2. Review application logs for specific error messages
3. Use the `--help` flag on any script for detailed usage information
4. Test changes in development environment first

---

*Last updated: January 2024*
