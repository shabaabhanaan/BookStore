#!/usr/bin/env node

/**
 * MongoDB Backup and Restore Script
 * 
 * This script provides comprehensive backup and restore functionality for the MongoDB database.
 * It supports both manual and automated backup operations with compression and retention policies.
 * 
 * Usage:
 *   node scripts/db-backup.js backup
 *   node scripts/db-backup.js backup --compress
 *   node scripts/db-backup.js restore --file=backup-2024-01-01.json
 *   node scripts/db-backup.js list
 *   node scripts/db-backup.js cleanup --days=30
 */

require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const zlib = require('zlib');

// Parse command line arguments
const args = process.argv.slice(2);
const command = args[0];
const compress = args.includes('--compress');
const fileArg = args.find(arg => arg.startsWith('--file='));
const backupFile = fileArg ? fileArg.split('=')[1] : null;
const daysArg = args.find(arg => arg.startsWith('--days='));
const retentionDays = daysArg ? parseInt(daysArg.split('=')[1]) : 30;

// Configuration
const BACKUP_DIR = process.env.DB_BACKUP_PATH || './backups';
const DB_NAME = process.env.MONGODB_DB_NAME || 'onlinebookstore';

// Ensure backup directory exists
const ensureBackupDir = async () => {
  try {
    await fs.access(BACKUP_DIR);
  } catch {
    await fs.mkdir(BACKUP_DIR, { recursive: true });
    console.log(`✅ Created backup directory: ${BACKUP_DIR}`);
  }
};

// Generate backup filename
const generateBackupFilename = (compress = false) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const extension = compress ? '.json.gz' : '.json';
  return `backup-${timestamp}${extension}`;
};

// Backup database using mongodump (recommended for production)
const backupWithMongodump = async (outputPath) => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore';
    const uri = new URL(mongoURI);
    
    let command = `mongodump --host ${uri.host} --db ${DB_NAME} --out "${path.dirname(outputPath)}"`;
    
    // Add authentication if present in URI
    if (uri.username && uri.password) {
      command += ` --username ${uri.username} --password ${uri.password}`;
    }

    console.log('Running mongodump...');
    execSync(command, { stdio: 'inherit' });
    
    // Compress if requested
    if (compress) {
      const tarCommand = `tar -czf "${outputPath}" -C "${path.dirname(outputPath)}" ${DB_NAME}`;
      execSync(tarCommand);
      
      // Remove uncompressed directory
      execSync(`rm -rf "${path.join(path.dirname(outputPath), DB_NAME)}"`);
    } else {
      // Rename directory to match expected filename
      const backupDir = path.join(path.dirname(outputPath), DB_NAME);
      await fs.rename(backupDir, outputPath.replace('.json', ''));
    }

    return true;
  } catch (error) {
    console.warn('⚠️  mongodump not available, falling back to JSON export');
    return false;
  }
};

// Backup database using JSON export (fallback method)
const backupWithJSON = async (outputPath) => {
  console.log('Exporting database to JSON...');
  
  const collections = ['users', 'categories', 'authors', 'books', 'reviews', 'orders', 'carts'];
  const backup = {
    metadata: {
      timestamp: new Date().toISOString(),
      database: DB_NAME,
      version: '1.0',
      method: 'json_export'
    },
    collections: {}
  };

  // Export each collection
  for (const collectionName of collections) {
    try {
      const collection = mongoose.connection.db.collection(collectionName);
      const documents = await collection.find({}).toArray();
      backup.collections[collectionName] = documents;
      console.log(`✅ Exported ${documents.length} documents from ${collectionName}`);
    } catch (error) {
      console.log(`⚠️  Collection ${collectionName} might not exist: ${error.message}`);
      backup.collections[collectionName] = [];
    }
  }

  // Write backup file
  const backupData = JSON.stringify(backup, null, 2);
  
  if (compress) {
    const compressed = zlib.gzipSync(backupData);
    await fs.writeFile(outputPath, compressed);
  } else {
    await fs.writeFile(outputPath, backupData);
  }

  return backup;
};

// Restore database from JSON backup
const restoreFromJSON = async (backupPath) => {
  console.log(`Restoring from: ${backupPath}`);
  
  // Read backup file
  let backupData;
  try {
    const fileData = await fs.readFile(backupPath);
    
    if (backupPath.endsWith('.gz')) {
      backupData = JSON.parse(zlib.gunzipSync(fileData).toString());
    } else {
      backupData = JSON.parse(fileData.toString());
    }
  } catch (error) {
    throw new Error(`Failed to read backup file: ${error.message}`);
  }

  console.log(`Backup created: ${backupData.metadata.timestamp}`);
  console.log(`Backup method: ${backupData.metadata.method}`);

  // Restore each collection
  for (const [collectionName, documents] of Object.entries(backupData.collections)) {
    if (documents.length > 0) {
      try {
        // Clear existing data
        await mongoose.connection.db.collection(collectionName).deleteMany({});
        
        // Insert backup data
        await mongoose.connection.db.collection(collectionName).insertMany(documents);
        console.log(`✅ Restored ${documents.length} documents to ${collectionName}`);
      } catch (error) {
        console.error(`❌ Failed to restore ${collectionName}: ${error.message}`);
      }
    }
  }

  return backupData;
};

// List available backups
const listBackups = async () => {
  await ensureBackupDir();
  
  try {
    const files = await fs.readdir(BACKUP_DIR);
    const backupFiles = files.filter(file => 
      file.startsWith('backup-') && (file.endsWith('.json') || file.endsWith('.json.gz'))
    );

    if (backupFiles.length === 0) {
      console.log('No backup files found.');
      return;
    }

    console.log('\\n📁 Available Backups:');
    console.log('=====================');

    for (const file of backupFiles.sort().reverse()) {
      const filePath = path.join(BACKUP_DIR, file);
      const stats = await fs.stat(filePath);
      const size = (stats.size / 1024 / 1024).toFixed(2);
      const date = stats.mtime.toISOString().split('T')[0];
      const time = stats.mtime.toTimeString().split(' ')[0];
      
      console.log(`📄 ${file}`);
      console.log(`   Size: ${size} MB`);
      console.log(`   Created: ${date} ${time}`);
      console.log();
    }

  } catch (error) {
    console.error('❌ Error listing backups:', error.message);
  }
};

// Cleanup old backups
const cleanupBackups = async (retentionDays) => {
  await ensureBackupDir();
  
  try {
    const files = await fs.readdir(BACKUP_DIR);
    const backupFiles = files.filter(file => 
      file.startsWith('backup-') && (file.endsWith('.json') || file.endsWith('.json.gz'))
    );

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    let deletedCount = 0;
    let totalSize = 0;

    for (const file of backupFiles) {
      const filePath = path.join(BACKUP_DIR, file);
      const stats = await fs.stat(filePath);
      
      if (stats.mtime < cutoffDate) {
        totalSize += stats.size;
        await fs.unlink(filePath);
        deletedCount++;
        console.log(`🗑️  Deleted: ${file}`);
      }
    }

    if (deletedCount > 0) {
      const sizeMB = (totalSize / 1024 / 1024).toFixed(2);
      console.log(`\\n✅ Cleanup completed: ${deletedCount} files deleted (${sizeMB} MB freed)`);
    } else {
      console.log('No old backup files to delete.');
    }

  } catch (error) {
    console.error('❌ Error during cleanup:', error.message);
  }
};

// Main backup function
const performBackup = async () => {
  try {
    await ensureBackupDir();
    
    const filename = generateBackupFilename(compress);
    const outputPath = path.join(BACKUP_DIR, filename);

    console.log('🔄 Starting database backup...');
    console.log(`Output: ${outputPath}`);
    console.log(`Compression: ${compress ? 'enabled' : 'disabled'}`);

    // Connect to database
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    const startTime = Date.now();

    // Try mongodump first, fallback to JSON export
    const mongodumpSuccess = await backupWithMongodump(outputPath);
    
    if (!mongodumpSuccess) {
      await backupWithJSON(outputPath);
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    const stats = await fs.stat(outputPath);
    const sizeMB = (stats.size / 1024 / 1024).toFixed(2);

    console.log(`\\n✅ Backup completed successfully!`);
    console.log(`File: ${filename}`);
    console.log(`Size: ${sizeMB} MB`);
    console.log(`Duration: ${duration} seconds`);

    // Auto-cleanup if enabled
    if (process.env.DB_AUTO_BACKUP_ENABLED === 'true') {
      const retentionDays = parseInt(process.env.DB_BACKUP_RETENTION_DAYS) || 30;
      await cleanupBackups(retentionDays);
    }

  } catch (error) {
    console.error('❌ Backup failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

// Main restore function
const performRestore = async (backupFile) => {
  try {
    if (!backupFile) {
      throw new Error('Backup file is required for restore operation. Use --file=filename.json');
    }

    const backupPath = path.isAbsolute(backupFile) ? backupFile : path.join(BACKUP_DIR, backupFile);
    
    // Check if backup file exists
    try {
      await fs.access(backupPath);
    } catch {
      throw new Error(`Backup file not found: ${backupPath}`);
    }

    console.log('🔄 Starting database restore...');
    console.log(`Source: ${backupPath}`);

    // Connect to database
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    const startTime = Date.now();

    // Perform restore
    await restoreFromJSON(backupPath);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`\\n✅ Restore completed successfully!`);
    console.log(`Duration: ${duration} seconds`);

  } catch (error) {
    console.error('❌ Restore failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

// Display help
const showHelp = () => {
  console.log('\\n📚 MongoDB Backup & Restore Utility');
  console.log('====================================');
  console.log('\\nCommands:');
  console.log('  backup              Create a new backup');
  console.log('  backup --compress   Create a compressed backup');
  console.log('  restore --file=X    Restore from backup file');
  console.log('  list                List all available backups');
  console.log('  cleanup --days=X    Remove backups older than X days');
  console.log('\\nExamples:');
  console.log('  node scripts/db-backup.js backup');
  console.log('  node scripts/db-backup.js backup --compress');
  console.log('  node scripts/db-backup.js restore --file=backup-2024-01-01.json');
  console.log('  node scripts/db-backup.js cleanup --days=30');
  console.log('\\nEnvironment Variables:');
  console.log('  DB_BACKUP_PATH              Backup directory (default: ./backups)');
  console.log('  DB_BACKUP_RETENTION_DAYS    Auto-cleanup retention (default: 30)');
  console.log('  DB_AUTO_BACKUP_ENABLED      Enable auto-cleanup (default: false)');
};

// Main execution
const main = async () => {
  try {
    switch (command) {
      case 'backup':
        await performBackup();
        break;
        
      case 'restore':
        await performRestore(backupFile);
        break;
        
      case 'list':
        await listBackups();
        break;
        
      case 'cleanup':
        await cleanupBackups(retentionDays);
        break;
        
      case 'help':
      case '--help':
      case '-h':
        showHelp();
        break;
        
      default:
        console.log('❌ Invalid command. Use "help" to see available commands.');
        showHelp();
        process.exit(1);
    }
  } catch (error) {
    console.error('❌ Operation failed:', error.message);
    process.exit(1);
  }
};

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the script
if (require.main === module) {
  main();
}

module.exports = {
  performBackup,
  performRestore,
  listBackups,
  cleanupBackups,
  ensureBackupDir
};
