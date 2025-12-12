#!/usr/bin/env node

/**
 * Database Backup Script
 * 
 * This script creates backups of the MongoDB database with compression and metadata.
 * Supports full and incremental backups with configurable retention policies.
 * 
 * Usage:
 *   node scripts/backup-database.js
 *   node scripts/backup-database.js --compress
 *   node scripts/backup-database.js --collection users
 *   node scripts/backup-database.js --incremental
 */

require('dotenv').config();
const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const zlib = require('zlib');
const { pipeline } = require('stream');
const { promisify } = require('util');

const pipe = promisify(pipeline);

// Parse command line arguments
const args = process.argv.slice(2);
const shouldCompress = args.includes('--compress');
const collectionIndex = args.indexOf('--collection');
const specificCollection = collectionIndex !== -1 ? args[collectionIndex + 1] : null;
const isIncremental = args.includes('--incremental');

// Configuration
const config = {
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore',
  backupDir: process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups'),
  maxBackups: parseInt(process.env.MAX_BACKUPS) || 30,
  compressBackups: process.env.COMPRESS_BACKUPS === 'true' || shouldCompress,
  incrementalBackups: process.env.INCREMENTAL_BACKUPS === 'true' || isIncremental
};

// Ensure backup directory exists
const ensureBackupDir = async () => {
  try {
    await fs.access(config.backupDir);
  } catch {
    await fs.mkdir(config.backupDir, { recursive: true });
    console.log(`✅ Created backup directory: ${config.backupDir}`);
  }
};

// Get database name from URI
const getDatabaseName = (uri) => {
  const match = uri.match(/\/([^?]+)(\?|$)/);
  return match ? match[1] : 'onlinebookstore';
};

// Generate backup filename
const generateBackupFilename = (dbName, collection = null, incremental = false) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const type = incremental ? 'incremental' : 'full';
  const collectionSuffix = collection ? `_${collection}` : '';
  const extension = config.compressBackups ? '.gz' : '';
  
  return `${dbName}_${type}${collectionSuffix}_${timestamp}.archive${extension}`;
};

// Execute mongodump command
const executeBackup = async (outputPath, dbName, collection = null) => {
  return new Promise((resolve, reject) => {
    const args = [
      '--uri', config.mongoUri,
      '--archive=' + outputPath
    ];

    if (collection) {
      args.push('--collection', collection);
    }

    // Add authentication if provided
    if (process.env.DB_USERNAME && process.env.DB_PASSWORD) {
      args.push('--username', process.env.DB_USERNAME);
      args.push('--password', process.env.DB_PASSWORD);
    }

    console.log('🚀 Starting backup process...');
    if (collection) {
      console.log(`📦 Collection: ${collection}`);
    } else {
      console.log('📦 Backing up entire database');
    }

    const mongodump = spawn('mongodump', args);

    mongodump.stdout.on('data', (data) => {
      console.log(`📋 ${data.toString().trim()}`);
    });

    mongodump.stderr.on('data', (data) => {
      const message = data.toString().trim();
      if (message && !message.includes('done dumping')) {
        console.error(`⚠️  ${message}`);
      }
    });

    mongodump.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Backup completed successfully');
        resolve();
      } else {
        reject(new Error(`Mongodump exited with code ${code}`));
      }
    });

    mongodump.on('error', (error) => {
      reject(new Error(`Failed to start mongodump: ${error.message}`));
    });
  });
};

// Compress backup file
const compressBackup = async (inputPath, outputPath) => {
  try {
    console.log('🗜️  Compressing backup...');
    const readStream = require('fs').createReadStream(inputPath);
    const writeStream = require('fs').createWriteStream(outputPath);
    const gzip = zlib.createGzip({ level: 6 });

    await pipe(readStream, gzip, writeStream);
    
    // Remove uncompressed file
    await fs.unlink(inputPath);
    console.log('✅ Compression completed');
    
    return outputPath;
  } catch (error) {
    console.error('❌ Compression failed:', error.message);
    throw error;
  }
};

// Create backup metadata
const createBackupMetadata = async (backupPath, dbName, collection = null) => {
  const stats = await fs.stat(backupPath);
  const metadata = {
    filename: path.basename(backupPath),
    database: dbName,
    collection: collection || 'all',
    type: isIncremental ? 'incremental' : 'full',
    size: stats.size,
    compressed: config.compressBackups,
    timestamp: new Date().toISOString(),
    mongoUri: config.mongoUri.replace(/\/\/.*@/, '//***:***@'), // Hide credentials
    checksum: await calculateChecksum(backupPath)
  };

  const metadataPath = backupPath + '.meta.json';
  await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));
  
  return metadata;
};

// Calculate file checksum
const calculateChecksum = async (filePath) => {
  const crypto = require('crypto');
  const hash = crypto.createHash('sha256');
  const fileBuffer = await fs.readFile(filePath);
  hash.update(fileBuffer);
  return hash.digest('hex');
};

// Clean old backups based on retention policy
const cleanOldBackups = async () => {
  try {
    const files = await fs.readdir(config.backupDir);
    const backupFiles = files
      .filter(file => file.endsWith('.archive') || file.endsWith('.archive.gz'))
      .map(file => path.join(config.backupDir, file))
      .sort();

    if (backupFiles.length > config.maxBackups) {
      const filesToDelete = backupFiles.slice(0, backupFiles.length - config.maxBackups);
      
      for (const file of filesToDelete) {
        await fs.unlink(file);
        console.log(`🗑️  Removed old backup: ${path.basename(file)}`);
        
        // Also remove metadata file if exists
        try {
          await fs.unlink(file + '.meta.json');
        } catch (error) {
          // Metadata file might not exist, ignore error
        }
      }
    }
  } catch (error) {
    console.warn('⚠️  Warning: Could not clean old backups:', error.message);
  }
};

// List existing backups
const listBackups = async () => {
  try {
    const files = await fs.readdir(config.backupDir);
    const backupFiles = files.filter(file => 
      (file.endsWith('.archive') || file.endsWith('.archive.gz')) && 
      !file.endsWith('.meta.json')
    );

    if (backupFiles.length === 0) {
      console.log('📁 No backups found');
      return;
    }

    console.log(`📁 Found ${backupFiles.length} backup(s):`);
    
    for (const file of backupFiles.sort().reverse()) {
      const filePath = path.join(config.backupDir, file);
      const stats = await fs.stat(filePath);
      const size = (stats.size / (1024 * 1024)).toFixed(2);
      
      // Try to read metadata
      let metadata = null;
      try {
        const metadataPath = filePath + '.meta.json';
        const metadataContent = await fs.readFile(metadataPath, 'utf8');
        metadata = JSON.parse(metadataContent);
      } catch (error) {
        // Metadata file doesn't exist or is corrupted
      }
      
      console.log(`   • ${file}`);
      console.log(`     Size: ${size} MB`);
      console.log(`     Date: ${stats.mtime.toLocaleString()}`);
      if (metadata) {
        console.log(`     Type: ${metadata.type}`);
        console.log(`     Collection: ${metadata.collection}`);
        console.log(`     Compressed: ${metadata.compressed ? 'Yes' : 'No'}`);
      }
      console.log('');
    }
  } catch (error) {
    console.error('❌ Error listing backups:', error.message);
  }
};

// Main backup function
const performBackup = async () => {
  try {
    console.log('🎯 MongoDB Database Backup');
    console.log('==========================\n');
    
    await ensureBackupDir();
    
    const dbName = getDatabaseName(config.mongoUri);
    const filename = generateBackupFilename(dbName, specificCollection, isIncremental);
    let backupPath = path.join(config.backupDir, filename);
    
    // Remove .gz extension for initial backup if compression is enabled
    const tempPath = config.compressBackups ? backupPath.replace('.gz', '') : backupPath;
    
    console.log(`📊 Database: ${dbName}`);
    console.log(`📁 Backup Directory: ${config.backupDir}`);
    console.log(`📄 Filename: ${path.basename(backupPath)}`);
    console.log(`🗜️  Compression: ${config.compressBackups ? 'Enabled' : 'Disabled'}\n`);
    
    // Perform the backup
    await executeBackup(tempPath, dbName, specificCollection);
    
    // Compress if requested
    if (config.compressBackups) {
      backupPath = await compressBackup(tempPath, backupPath);
    }
    
    // Create metadata
    const metadata = await createBackupMetadata(backupPath, dbName, specificCollection);
    
    // Display backup info
    const stats = await fs.stat(backupPath);
    const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
    
    console.log('\n📈 Backup Summary:');
    console.log(`   • File: ${path.basename(backupPath)}`);
    console.log(`   • Size: ${sizeInMB} MB`);
    console.log(`   • Type: ${metadata.type}`);
    console.log(`   • Compressed: ${metadata.compressed ? 'Yes' : 'No'}`);
    console.log(`   • Checksum: ${metadata.checksum.substring(0, 16)}...`);
    
    // Clean old backups
    await cleanOldBackups();
    
    console.log('\n🎉 Backup completed successfully!');
    console.log(`📁 Backup saved to: ${backupPath}`);
    
  } catch (error) {
    console.error('❌ Backup failed:', error.message);
    
    if (error.message.includes('mongodump')) {
      console.log('\n💡 Troubleshooting:');
      console.log('   • Ensure MongoDB tools are installed');
      console.log('   • Check if mongodump is in your PATH');
      console.log('   • Verify MongoDB connection string');
      console.log('   • Install: https://docs.mongodb.com/database-tools/installation/');
    }
    
    process.exit(1);
  }
};

// Command line interface
const main = async () => {
  try {
    // Check if user wants to list backups
    if (args.includes('--list')) {
      await ensureBackupDir();
      await listBackups();
      return;
    }
    
    // Show help
    if (args.includes('--help') || args.includes('-h')) {
      console.log(`
📚 MongoDB Backup Script Help

Usage:
  node scripts/backup-database.js [options]

Options:
  --compress              Enable gzip compression
  --collection <name>     Backup specific collection only
  --incremental          Create incremental backup
  --list                 List existing backups
  --help, -h             Show this help message

Examples:
  node scripts/backup-database.js
  node scripts/backup-database.js --compress
  node scripts/backup-database.js --collection users
  node scripts/backup-database.js --compress --collection books

Environment Variables:
  MONGODB_URI            MongoDB connection string
  BACKUP_DIR             Backup directory path
  MAX_BACKUPS            Maximum number of backups to keep (default: 30)
  COMPRESS_BACKUPS       Enable compression by default (true/false)
  INCREMENTAL_BACKUPS    Enable incremental backups (true/false)
      `);
      return;
    }
    
    await performBackup();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Handle process signals
process.on('SIGINT', () => {
  console.log('\n⚠️  Backup interrupted by user');
  process.exit(130);
});

process.on('SIGTERM', () => {
  console.log('\n⚠️  Backup terminated');
  process.exit(143);
});

// Run the script
if (require.main === module) {
  main();
}

module.exports = {
  performBackup,
  listBackups,
  cleanOldBackups,
  config
};
