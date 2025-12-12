# Database Scripts

This directory contains scripts for database management, maintenance, and operations.

## Available Scripts

### 🏥 Health Check Script (`healthCheck.js`)

Comprehensive database health monitoring and diagnostics.

```bash
npm run db:health
# or
node scripts/healthCheck.js
```

**Features**:
- ✅ Connection status verification
- 📊 Collection statistics and document counts
- 🔍 Index information and analysis
- 🖥️ MongoDB server information
- ⚡ Performance metrics and query timing
- 👤 Admin user verification
- 💡 Automatic recommendations

**Output Example**:
```
🔍 Starting database health check...

✅ MongoDB Connection: HEALTHY
📊 Connection State: connected

📈 Collection Statistics:
   • Users: 4 documents
   • Categories: 8 documents
   • Authors: 6 documents
   • Books: 8 documents
   • Orders: 0 documents
   • Reviews: 16 documents
   • Carts: 0 documents

🔍 Index Information:
   • users: 3 indexes
   • books: 8 indexes
   • categories: 2 indexes

🖥️ Server Information:
   • MongoDB Version: 7.0.2
   • Host: localhost
   • Uptime: 5 hours
   • Connections: 2/838860

⚡ Performance Metrics:
   • Simple query time: 2ms

👤 Admin User Check:
   ✅ Admin user found: admin@bookstore.com

🎉 Database health check completed successfully!
```

---

### 🌱 Database Seeding Script (`seed-database.js`)

Populate the database with comprehensive sample data for development and testing.

```bash
# Full seeding with all sample data
npm run db:seed

# Reset database and seed fresh data
npm run db:seed-reset

# Minimal seeding (basic data only)
npm run db:seed-minimal
```

**Direct Usage**:
```bash
node scripts/seed-database.js [options]

Options:
  --reset      Clear existing data before seeding
  --minimal    Create minimal dataset for basic testing
```

**What Gets Seeded**:
- 👨‍💼 **Admin User**: `admin@bookstore.com` / `admin123`
- 👥 **Sample Users**: 3 customer accounts
- 📚 **Categories**: 8 book categories (Fiction, Mystery, etc.)
- ✍️ **Authors**: 6 famous authors with biographies
- 📖 **Books**: 6-8 books with complete metadata
- ⭐ **Reviews**: 2-3 reviews per book (full mode only)

**Sample Data Includes**:
- J.K. Rowling - Harry Potter and the Philosopher's Stone
- Stephen King - The Shining
- Agatha Christie - Murder on the Orient Express
- Isaac Asimov - Foundation
- Jane Austen - Pride and Prejudice
- Malcolm Gladwell - Outliers

---

### 💾 Database Backup Script (`backup-database.js`)

Create secure database backups with compression and metadata.

```bash
# Create full backup
npm run db:backup

# Create compressed backup
npm run db:backup-compress

# List existing backups
npm run db:backup-list
```

**Advanced Usage**:
```bash
node scripts/backup-database.js [options]

Options:
  --compress              Enable gzip compression
  --collection <name>     Backup specific collection only
  --incremental          Create incremental backup
  --list                 List existing backups
  --help                 Show help message
```

**Examples**:
```bash
# Backup specific collection
node scripts/backup-database.js --collection users --compress

# List all backups with metadata
node scripts/backup-database.js --list
```

**Features**:
- 📦 Full and collection-specific backups
- 🗜️ Gzip compression (reduces size by ~70%)
- 📋 Metadata files with checksums and backup info
- 🧹 Automatic cleanup with configurable retention
- 🔐 Secure credential handling
- ⏱️ Configurable timeouts and retry logic

---

### 🔄 Database Restore Script (`restore-database.js`)

Restore database from backup files with safety checks and rollback capability.

```bash
# Interactive restore (shows backup menu)
npm run db:restore

# List available restore files
npm run db:restore-list
```

**Advanced Usage**:
```bash
node scripts/restore-database.js [options]

Options:
  --backup <filename>     Backup file to restore from
  --collection <name>     Restore specific collection only
  --force                Skip confirmation prompts
  --dry-run              Show what would be restored (no changes)
  --list                 List available backup files
```

**Examples**:
```bash
# Restore specific backup
node scripts/restore-database.js --backup onlinebookstore_full_2024-01-15.archive.gz

# Dry run to see what would be restored
node scripts/restore-database.js --backup backup.archive --dry-run

# Force restore without prompts
node scripts/restore-database.js --backup backup.archive --force

# Restore only users collection
node scripts/restore-database.js --backup full_backup.archive --collection users
```

**Safety Features**:
- 💾 **Pre-restore backup**: Automatically backs up current data before restore
- 🔍 **Integrity verification**: Validates backup file checksums
- ⚠️ **User confirmation**: Requires confirmation before destructive operations
- 🔄 **Rollback capability**: Can rollback to pre-restore state if needed
- 📊 **Restore verification**: Verifies restoration success
- 🧪 **Dry run mode**: Preview restore operations without changes

---

## Configuration

### Environment Variables

The scripts use these environment variables (see `.env.example`):

```env
# Database Connection
MONGODB_URI=mongodb://localhost:27017/onlinebookstore
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Backup Configuration
BACKUP_DIR=./backups
MAX_BACKUPS=30
COMPRESS_BACKUPS=true
CREATE_PRE_RESTORE_BACKUP=true
RESTORE_TIMEOUT=300000

# Connection Pool Settings
DB_MAX_POOL_SIZE=10
DB_SERVER_SELECTION_TIMEOUT=5000
DB_SOCKET_TIMEOUT=45000
```

### Prerequisites

1. **MongoDB Tools**: Required for backup/restore operations
   ```bash
   # Install MongoDB Database Tools
   # https://docs.mongodb.com/database-tools/installation/
   ```

2. **MongoDB Server**: Running MongoDB instance
   ```bash
   # Check if MongoDB is running
   # Windows:
   net start MongoDB
   
   # Linux/Mac:
   sudo systemctl status mongod
   ```

3. **Node.js Dependencies**: Install project dependencies
   ```bash
   npm install
   ```

## Usage Patterns

### Development Workflow

1. **Setup New Environment**:
   ```bash
   npm run db:health          # Verify connection
   npm run db:seed-reset      # Fresh sample data
   npm run dev                # Start development server
   ```

2. **Daily Development**:
   ```bash
   npm run db:health          # Morning health check
   npm run db:backup          # End-of-day backup (optional)
   ```

3. **Testing New Features**:
   ```bash
   npm run db:backup          # Backup current state
   npm run db:seed-reset      # Reset to clean state
   # ... test your features ...
   npm run db:restore         # Restore if needed
   ```

### Production Workflow

1. **Deployment Preparation**:
   ```bash
   npm run db:backup-compress # Create deployment backup
   npm run db:health          # Verify database health
   ```

2. **Regular Maintenance**:
   ```bash
   npm run db:backup-compress # Daily backups
   npm run db:health          # Health monitoring
   npm run db:backup-list     # Review backup retention
   ```

3. **Emergency Recovery**:
   ```bash
   npm run db:restore-list    # Find appropriate backup
   npm run db:restore         # Interactive restoration
   npm run db:health          # Verify recovery
   ```

## Script Exit Codes

All scripts follow standard exit code conventions:

- `0`: Success
- `1`: General error
- `130`: Interrupted by user (SIGINT)
- `143`: Terminated (SIGTERM)

## Logging and Output

### Log Levels
- ✅ Success messages (green)
- ⚠️ Warning messages (yellow)  
- ❌ Error messages (red)
- 📊 Informational messages (blue)
- 💡 Recommendations (lightblue)

### Output Format
All scripts provide:
- Clear progress indicators
- Detailed statistics
- Error explanations with troubleshooting tips
- Success confirmations with summaries

## Troubleshooting

### Common Issues

1. **MongoDB Tools Not Found**
   - Install MongoDB Database Tools
   - Ensure tools are in system PATH
   - Verify installation: `mongodump --version`

2. **Permission Denied**
   - Check database user permissions
   - Verify authentication credentials
   - Ensure write access to backup directory

3. **Connection Timeouts**
   - Check MongoDB server status
   - Verify network connectivity
   - Review connection pool settings

4. **Disk Space Issues**
   - Monitor backup directory size
   - Adjust retention policies
   - Use compression for large backups

### Getting Help

1. **Script Help**: Add `--help` to any script
   ```bash
   node scripts/backup-database.js --help
   ```

2. **Health Check**: Always start with health check
   ```bash
   npm run db:health
   ```

3. **Verbose Logging**: Set environment for detailed output
   ```bash
   NODE_ENV=development npm run db:health
   ```

---

*For more detailed information, see the [Database Operations Guide](../docs/DATABASE_OPERATIONS.md) and [Database Schema Documentation](../docs/DATABASE_SCHEMA.md).*
