#!/usr/bin/env node

/**
 * Database Restore Script
 * 
 * This script restores MongoDB database from backup files with validation and rollback capabilities.
 * Supports both full and collection-specific restores with safety checks.
 * 
 * Usage:
 *   node scripts/restore-database.js --backup <filename>
 *   node scripts/restore-database.js --backup <filename> --force
 *   node scripts/restore-database.js --backup <filename> --collection users
 *   node scripts/restore-database.js --list
 */

require('dotenv').config();
const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const zlib = require('zlib');
const { pipeline } = require('stream');
const { promisify } = require('util');
const mongoose = require('mongoose');
const readline = require('readline');

const pipe = promisify(pipeline);

// Parse command line arguments
const args = process.argv.slice(2);
const backupIndex = args.indexOf('--backup');
const backupFilename = backupIndex !== -1 ? args[backupIndex + 1] : null;
const collectionIndex = args.indexOf('--collection');
const specificCollection = collectionIndex !== -1 ? args[collectionIndex + 1] : null;
const forceRestore = args.includes('--force');
const listBackups = args.includes('--list');
const dryRun = args.includes('--dry-run');

// Configuration
const config = {
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore',
  backupDir: process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups'),
  restoreTimeout: parseInt(process.env.RESTORE_TIMEOUT) || 300000, // 5 minutes
  createPreRestoreBackup: process.env.CREATE_PRE_RESTORE_BACKUP !== 'false'
};

// Create readline interface for user interaction
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Promisify readline question
const askQuestion = (question) => {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
};

// Get database name from URI
const getDatabaseName = (uri) => {
  const match = uri.match(/\/([^?]+)(\?|$)/);
  return match ? match[1] : 'onlinebookstore';
};

// List available backups
const listAvailableBackups = async () => {
  try {
    const files = await fs.readdir(config.backupDir);
    const backupFiles = files.filter(file => 
      (file.endsWith('.archive') || file.endsWith('.archive.gz')) && 
      !file.endsWith('.meta.json')
    );

    if (backupFiles.length === 0) {
      console.log('📁 No backup files found');
      return [];
    }

    console.log(`📁 Available backups in ${config.backupDir}:`);
    console.log('');
    
    const backupsWithMetadata = [];
    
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
        // Metadata file doesn't exist
      }
      
      console.log(`   📄 ${file}`);
      console.log(`      Size: ${size} MB`);
      console.log(`      Date: ${stats.mtime.toLocaleString()}`);
      
      if (metadata) {
        console.log(`      Type: ${metadata.type}`);
        console.log(`      Collection: ${metadata.collection}`);
        console.log(`      Database: ${metadata.database}`);
        console.log(`      Compressed: ${metadata.compressed ? 'Yes' : 'No'}`);
      }
      console.log('');
      
      backupsWithMetadata.push({
        filename: file,
        filepath: filePath,
        metadata,
        stats
      });
    }
    
    return backupsWithMetadata;
  } catch (error) {
    console.error('❌ Error listing backups:', error.message);
    return [];
  }
};

// Validate backup file
const validateBackupFile = async (backupPath) => {
  try {
    // Check if file exists
    await fs.access(backupPath);
    
    // Read metadata if available
    let metadata = null;
    try {
      const metadataPath = backupPath + '.meta.json';
      const metadataContent = await fs.readFile(metadataPath, 'utf8');
      metadata = JSON.parse(metadataContent);
    } catch (error) {
      console.warn('⚠️  Warning: No metadata file found for backup');
    }
    
    // Verify checksum if metadata exists
    if (metadata && metadata.checksum) {
      console.log('🔍 Verifying backup integrity...');
      const crypto = require('crypto');
      const hash = crypto.createHash('sha256');
      const fileBuffer = await fs.readFile(backupPath);
      hash.update(fileBuffer);
      const currentChecksum = hash.digest('hex');
      
      if (currentChecksum !== metadata.checksum) {
        throw new Error('Backup file checksum mismatch - file may be corrupted');
      }
      
      console.log('✅ Backup integrity verified');
    }
    
    return { valid: true, metadata };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// Decompress backup if needed
const decompressBackup = async (compressedPath) => {
  try {
    const tempPath = compressedPath.replace('.gz', '');
    console.log('📦 Decompressing backup...');
    
    const readStream = require('fs').createReadStream(compressedPath);
    const writeStream = require('fs').createWriteStream(tempPath);
    const gunzip = zlib.createGunzip();

    await pipe(readStream, gunzip, writeStream);
    console.log('✅ Decompression completed');
    
    return tempPath;
  } catch (error) {
    console.error('❌ Decompression failed:', error.message);
    throw error;
  }
};

// Create pre-restore backup
const createPreRestoreBackup = async () => {
  try {
    console.log('💾 Creating pre-restore backup...');
    
    const dbName = getDatabaseName(config.mongoUri);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const preBackupPath = path.join(config.backupDir, `${dbName}_pre-restore_${timestamp}.archive`);
    
    await executeBackup(preBackupPath, dbName);
    console.log(`✅ Pre-restore backup created: ${path.basename(preBackupPath)}`);
    
    return preBackupPath;
  } catch (error) {
    console.error('❌ Failed to create pre-restore backup:', error.message);
    throw error;
  }
};

// Execute mongorestore command
const executeRestore = async (backupPath, dbName, collection = null, drop = false) => {
  return new Promise((resolve, reject) => {
    const args = [
      '--uri', config.mongoUri,
      '--archive=' + backupPath
    ];

    if (collection) {
      args.push('--nsInclude', `${dbName}.${collection}`);
    }

    if (drop) {
      args.push('--drop');
    }

    // Add authentication if provided
    if (process.env.DB_USERNAME && process.env.DB_PASSWORD) {
      args.push('--username', process.env.DB_USERNAME);
      args.push('--password', process.env.DB_PASSWORD);
    }

    console.log('🔄 Starting restore process...');
    if (collection) {
      console.log(`📦 Collection: ${collection}`);
    } else {
      console.log('📦 Restoring entire database');
    }

    const mongorestore = spawn('mongorestore', args);

    mongorestore.stdout.on('data', (data) => {
      console.log(`📋 ${data.toString().trim()}`);
    });

    mongorestore.stderr.on('data', (data) => {
      const message = data.toString().trim();
      if (message && !message.includes('done')) {
        console.error(`⚠️  ${message}`);
      }
    });

    mongorestore.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Restore completed successfully');
        resolve();
      } else {
        reject(new Error(`Mongorestore exited with code ${code}`));
      }
    });

    mongorestore.on('error', (error) => {
      reject(new Error(`Failed to start mongorestore: ${error.message}`));
    });
  });
};

// Verify restore success
const verifyRestore = async (expectedCollections = null) => {
  try {
    console.log('🔍 Verifying restore...');
    
    await mongoose.connect(config.mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    console.log(`✅ Found ${collections.length} collections in database`);
    
    // Check specific collections if provided
    if (expectedCollections && Array.isArray(expectedCollections)) {
      for (const expectedCollection of expectedCollections) {
        const exists = collections.some(col => col.name === expectedCollection);
        if (exists) {
          const count = await db.collection(expectedCollection).countDocuments();
          console.log(`   • ${expectedCollection}: ${count} documents`);
        } else {
          console.warn(`⚠️  Expected collection '${expectedCollection}' not found`);
        }
      }
    } else {
      // List all collections
      for (const collection of collections) {
        const count = await db.collection(collection.name).countDocuments();
        console.log(`   • ${collection.name}: ${count} documents`);
      }
    }
    
    await mongoose.connection.close();
    console.log('✅ Restore verification completed');
    
  } catch (error) {
    console.error('❌ Restore verification failed:', error.message);
    throw error;
  }
};

// Get user confirmation
const getUserConfirmation = async (message) => {
  const answer = await askQuestion(`${message} (y/N): `);
  return answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes';
};

// Main restore function
const performRestore = async () => {
  let tempBackupPath = null;
  let preRestoreBackupPath = null;
  
  try {
    if (!backupFilename) {
      console.error('❌ Error: No backup file specified');
      console.log('Use --backup <filename> to specify a backup file');
      console.log('Use --list to see available backups');
      process.exit(1);
    }

    console.log('🎯 MongoDB Database Restore');
    console.log('============================\n');
    
    // Determine backup file path
    let backupPath = path.isAbsolute(backupFilename) 
      ? backupFilename 
      : path.join(config.backupDir, backupFilename);
    
    // Validate backup file
    const validation = await validateBackupFile(backupPath);
    if (!validation.valid) {
      console.error(`❌ Backup validation failed: ${validation.error}`);
      process.exit(1);
    }
    
    const metadata = validation.metadata;
    const dbName = getDatabaseName(config.mongoUri);
    
    console.log('📊 Restore Information:');
    console.log(`   • Source: ${path.basename(backupPath)}`);
    console.log(`   • Target Database: ${dbName}`);
    console.log(`   • Target Collection: ${specificCollection || 'All'}`);
    
    if (metadata) {
      console.log(`   • Backup Type: ${metadata.type}`);
      console.log(`   • Backup Date: ${new Date(metadata.timestamp).toLocaleString()}`);
      console.log(`   • Original Database: ${metadata.database}`);
      console.log(`   • Compressed: ${metadata.compressed ? 'Yes' : 'No'}`);
      
      if (metadata.database !== dbName) {
        console.warn(`⚠️  Warning: Backup is from different database (${metadata.database})`);
      }
    }
    
    console.log('');
    
    // Dry run check
    if (dryRun) {
      console.log('🧪 DRY RUN MODE - No actual restore will be performed');
      console.log('✅ Dry run completed successfully');
      return;
    }
    
    // Safety confirmation
    if (!forceRestore) {
      console.log('⚠️  WARNING: This will overwrite existing data in your database!');
      const confirmed = await getUserConfirmation('Are you sure you want to proceed?');
      
      if (!confirmed) {
        console.log('❌ Restore cancelled by user');
        return;
      }
    }
    
    // Create pre-restore backup if enabled
    if (config.createPreRestoreBackup && !specificCollection) {
      preRestoreBackupPath = await createPreRestoreBackup();
    }
    
    // Handle compressed backups
    if (backupPath.endsWith('.gz')) {
      tempBackupPath = await decompressBackup(backupPath);
      backupPath = tempBackupPath;
    }
    
    // Perform the restore
    await executeRestore(backupPath, dbName, specificCollection, true);
    
    // Verify the restore
    const expectedCollections = specificCollection ? [specificCollection] : null;
    await verifyRestore(expectedCollections);
    
    console.log('\n📈 Restore Summary:');
    console.log(`   • Source: ${path.basename(validation.metadata?.filename || backupFilename)}`);
    console.log(`   • Target: ${dbName}${specificCollection ? '.' + specificCollection : ''}`);
    console.log(`   • Pre-backup: ${preRestoreBackupPath ? 'Created' : 'Skipped'}`);
    console.log(`   • Status: Success`);
    
    console.log('\n🎉 Database restore completed successfully!');
    
    if (preRestoreBackupPath) {
      console.log(`\n💡 Pre-restore backup saved to: ${path.basename(preRestoreBackupPath)}`);
      console.log('   You can use this to rollback if needed');
    }
    
  } catch (error) {
    console.error('❌ Restore failed:', error.message);
    
    if (error.message.includes('mongorestore')) {
      console.log('\n💡 Troubleshooting:');
      console.log('   • Ensure MongoDB tools are installed');
      console.log('   • Check if mongorestore is in your PATH');
      console.log('   • Verify MongoDB connection string');
      console.log('   • Ensure target database is accessible');
      console.log('   • Install: https://docs.mongodb.com/database-tools/installation/');
    }
    
    if (preRestoreBackupPath) {
      console.log(`\n🔄 Pre-restore backup available for rollback: ${path.basename(preRestoreBackupPath)}`);
    }
    
    process.exit(1);
  } finally {
    // Cleanup temporary files
    if (tempBackupPath) {
      try {
        await fs.unlink(tempBackupPath);
        console.log('🧹 Cleaned up temporary files');
      } catch (error) {
        console.warn('⚠️  Warning: Could not clean up temporary files');
      }
    }
    
    rl.close();
  }
};

// Execute backup for pre-restore
const executeBackup = async (outputPath, dbName) => {
  return new Promise((resolve, reject) => {
    const args = [
      '--uri', config.mongoUri,
      '--archive=' + outputPath
    ];

    // Add authentication if provided
    if (process.env.DB_USERNAME && process.env.DB_PASSWORD) {
      args.push('--username', process.env.DB_USERNAME);
      args.push('--password', process.env.DB_PASSWORD);
    }

    const mongodump = spawn('mongodump', args);

    mongodump.stdout.on('data', (data) => {
      // Silent backup for pre-restore
    });

    mongodump.stderr.on('data', (data) => {
      const message = data.toString().trim();
      if (message && !message.includes('done dumping')) {
        console.error(`⚠️  ${message}`);
      }
    });

    mongodump.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Pre-restore backup failed with code ${code}`));
      }
    });

    mongodump.on('error', (error) => {
      reject(new Error(`Failed to start pre-restore backup: ${error.message}`));
    });
  });
};

// Rollback to pre-restore backup
const rollback = async (preRestoreBackupPath) => {
  try {
    console.log('🔄 Starting rollback to pre-restore state...');
    
    const dbName = getDatabaseName(config.mongoUri);
    await executeRestore(preRestoreBackupPath, dbName, null, true);
    
    console.log('✅ Rollback completed successfully');
    
    // Clean up the pre-restore backup
    await fs.unlink(preRestoreBackupPath);
    console.log('🧹 Cleaned up pre-restore backup');
    
  } catch (error) {
    console.error('❌ Rollback failed:', error.message);
    console.log(`💾 Pre-restore backup preserved at: ${preRestoreBackupPath}`);
    throw error;
  }
};

// Interactive backup selection
const selectBackupInteractively = async () => {
  const backups = await listAvailableBackups();
  
  if (backups.length === 0) {
    console.log('❌ No backups available for restore');
    process.exit(1);
  }
  
  console.log('Please select a backup to restore:');
  backups.forEach((backup, index) => {
    const date = backup.stats.mtime.toLocaleString();
    const size = (backup.stats.size / (1024 * 1024)).toFixed(2);
    const type = backup.metadata?.type || 'unknown';
    console.log(`   ${index + 1}. ${backup.filename} (${type}, ${size}MB, ${date})`);
  });
  
  const selection = await askQuestion('\nEnter backup number: ');
  const selectedIndex = parseInt(selection) - 1;
  
  if (selectedIndex < 0 || selectedIndex >= backups.length) {
    console.log('❌ Invalid selection');
    process.exit(1);
  }
  
  return backups[selectedIndex].filename;
};

// Show help
const showHelp = () => {
  console.log(`
📚 MongoDB Restore Script Help

Usage:
  node scripts/restore-database.js [options]

Options:
  --backup <filename>     Backup file to restore from (required)
  --collection <name>     Restore specific collection only
  --force                Skip confirmation prompts
  --dry-run              Show what would be restored without doing it
  --list                 List available backup files
  --help, -h             Show this help message

Examples:
  node scripts/restore-database.js --list
  node scripts/restore-database.js --backup onlinebookstore_full_2024-01-15.archive
  node scripts/restore-database.js --backup backup.archive.gz --force
  node scripts/restore-database.js --backup backup.archive --collection users

Safety Features:
  • Creates pre-restore backup automatically (unless restoring single collection)
  • Validates backup file integrity using checksums
  • Requires user confirmation before proceeding
  • Provides rollback capability if restore fails

Environment Variables:
  MONGODB_URI               MongoDB connection string
  BACKUP_DIR               Backup directory path
  RESTORE_TIMEOUT          Restore timeout in milliseconds (default: 300000)
  CREATE_PRE_RESTORE_BACKUP Create backup before restore (default: true)
  `);
};

// Main function
const main = async () => {
  try {
    // Show help
    if (args.includes('--help') || args.includes('-h')) {
      showHelp();
      return;
    }
    
    // List backups
    if (listBackups) {
      await listAvailableBackups();
      return;
    }
    
    // Interactive selection if no backup specified
    let selectedBackup = backupFilename;
    if (!selectedBackup) {
      selectedBackup = await selectBackupInteractively();
    }
    
    // Update the global backup filename for the restore process
    process.argv = [...process.argv.slice(0, backupIndex || process.argv.length), '--backup', selectedBackup];
    
    await performRestore();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Handle process signals
process.on('SIGINT', async () => {
  console.log('\n⚠️  Restore interrupted by user');
  rl.close();
  process.exit(130);
});

process.on('SIGTERM', async () => {
  console.log('\n⚠️  Restore terminated');
  rl.close();
  process.exit(143);
});

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  rl.close();
  process.exit(1);
});

// Run the script
if (require.main === module) {
  main();
}

module.exports = {
  performRestore,
  listAvailableBackups,
  validateBackupFile,
  rollback,
  config
};
