#!/usr/bin/env node

/**
 * MongoDB Health Check Script
 * 
 * This script provides comprehensive health monitoring for the MongoDB database.
 * It can be run manually or scheduled as a cron job for continuous monitoring.
 * 
 * Usage:
 *   node scripts/db-health-check.js
 *   node scripts/db-health-check.js --detailed
 *   node scripts/db-health-check.js --export=health-report.json
 */

require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Parse command line arguments
const args = process.argv.slice(2);
const detailed = args.includes('--detailed');
const exportArg = args.find(arg => arg.startsWith('--export='));
const exportFile = exportArg ? exportArg.split('=')[1] : null;

// Health check functions
const performHealthCheck = async () => {
  const results = {
    timestamp: new Date().toISOString(),
    database: {},
    collections: {},
    performance: {},
    errors: []
  };

  try {
    // Basic connectivity test
    const adminDb = mongoose.connection.db.admin();
    const pingResult = await adminDb.ping();
    
    if (pingResult.ok === 1) {
      results.database.connectivity = 'healthy';
    } else {
      results.database.connectivity = 'unhealthy';
      results.errors.push('Database ping failed');
    }

    // Database statistics
    const dbStats = await mongoose.connection.db.stats();
    results.database.stats = {
      collections: dbStats.collections,
      views: dbStats.views,
      objects: dbStats.objects,
      dataSize: formatBytes(dbStats.dataSize),
      storageSize: formatBytes(dbStats.storageSize),
      indexSize: formatBytes(dbStats.indexSize),
      totalSize: formatBytes(dbStats.dataSize + dbStats.indexSize),
      avgObjSize: formatBytes(dbStats.avgObjSize),
      indexes: dbStats.indexes
    };

    // Server status (if detailed check)
    if (detailed) {
      try {
        const serverStatus = await adminDb.serverStatus();
        results.database.serverInfo = {
          version: serverStatus.version,
          uptime: formatUptime(serverStatus.uptime),
          connections: serverStatus.connections,
          network: {
            bytesIn: formatBytes(serverStatus.network.bytesIn),
            bytesOut: formatBytes(serverStatus.network.bytesOut),
            numRequests: serverStatus.network.numRequests
          },
          opcounters: serverStatus.opcounters,
          memory: {
            resident: formatBytes(serverStatus.mem.resident * 1024 * 1024),
            virtual: formatBytes(serverStatus.mem.virtual * 1024 * 1024),
            mapped: formatBytes((serverStatus.mem.mapped || 0) * 1024 * 1024)
          }
        };
      } catch (error) {
        results.errors.push(`Failed to get server status: ${error.message}`);
      }
    }

    // Collection-level health checks
    const collections = await mongoose.connection.db.listCollections().toArray();
    
    for (const collection of collections) {
      const collName = collection.name;
      
      try {
        const collStats = await mongoose.connection.db.collection(collName).stats();
        const indexInfo = await mongoose.connection.db.collection(collName).indexes();
        
        results.collections[collName] = {
          count: collStats.count,
          size: formatBytes(collStats.size),
          storageSize: formatBytes(collStats.storageSize),
          indexCount: indexInfo.length,
          indexes: indexInfo.map(idx => ({
            name: idx.name,
            keys: idx.key,
            unique: idx.unique || false,
            sparse: idx.sparse || false
          }))
        };

        // Check for potential issues
        if (collStats.count > 100000) {
          results.collections[collName].warnings = results.collections[collName].warnings || [];
          results.collections[collName].warnings.push('Large collection - consider indexing optimization');
        }

        if (indexInfo.length > 10) {
          results.collections[collName].warnings = results.collections[collName].warnings || [];
          results.collections[collName].warnings.push('Many indexes - monitor query performance');
        }

      } catch (error) {
        results.errors.push(`Failed to get stats for collection ${collName}: ${error.message}`);
      }
    }

    // Performance tests
    const performanceStart = Date.now();
    
    // Test basic operations
    try {
      // Simple find operation
      const testCollection = mongoose.connection.db.collection('books');
      await testCollection.findOne({});
      
      results.performance.basicQuery = `${Date.now() - performanceStart}ms`;
    } catch (error) {
      results.errors.push(`Performance test failed: ${error.message}`);
    }

    // Connection pool status
    results.database.connectionPool = {
      maxPoolSize: mongoose.connection.options.maxPoolSize,
      currentConnections: mongoose.connection.readyState === 1 ? 'active' : 'inactive'
    };

  } catch (error) {
    results.errors.push(`Health check failed: ${error.message}`);
    results.database.connectivity = 'unhealthy';
  }

  return results;
};

// Utility functions
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatUptime = (seconds) => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${days}d ${hours}h ${minutes}m`;
};

// Display results
const displayResults = (results) => {
  console.log('\n🔍 MongoDB Health Check Report');
  console.log('================================');
  console.log(`Timestamp: ${results.timestamp}`);
  
  // Database connectivity
  console.log(`\n📊 Database Status: ${results.database.connectivity === 'healthy' ? '✅ Healthy' : '❌ Unhealthy'}`);
  
  if (results.database.stats) {
    console.log(`Collections: ${results.database.stats.collections}`);
    console.log(`Total Objects: ${results.database.stats.objects}`);
    console.log(`Data Size: ${results.database.stats.dataSize}`);
    console.log(`Storage Size: ${results.database.stats.storageSize}`);
    console.log(`Index Size: ${results.database.stats.indexSize}`);
  }

  // Performance
  if (results.performance.basicQuery) {
    console.log(`\n⚡ Performance:`);
    console.log(`Basic Query Time: ${results.performance.basicQuery}`);
  }

  // Collections
  console.log(`\n📚 Collections (${Object.keys(results.collections).length}):`);
  for (const [name, stats] of Object.entries(results.collections)) {
    console.log(`  ${name}: ${stats.count} documents (${stats.size})`);
    if (stats.warnings) {
      stats.warnings.forEach(warning => console.log(`    ⚠️  ${warning}`));
    }
  }

  // Server info (if detailed)
  if (results.database.serverInfo) {
    console.log(`\n🖥️  Server Information:`);
    console.log(`Version: ${results.database.serverInfo.version}`);
    console.log(`Uptime: ${results.database.serverInfo.uptime}`);
    console.log(`Active Connections: ${results.database.serverInfo.connections.current}`);
    console.log(`Memory Usage: ${results.database.serverInfo.memory.resident}`);
  }

  // Errors
  if (results.errors.length > 0) {
    console.log(`\n❌ Errors (${results.errors.length}):`);
    results.errors.forEach(error => console.log(`  • ${error}`));
  }

  // Summary
  const isHealthy = results.database.connectivity === 'healthy' && results.errors.length === 0;
  console.log(`\n${isHealthy ? '✅' : '❌'} Overall Status: ${isHealthy ? 'HEALTHY' : 'ISSUES DETECTED'}`);
};

// Main execution
const main = async () => {
  try {
    // Connect to database
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore';
    
    console.log('Connecting to MongoDB for health check...');
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000
    });

    // Perform health check
    const results = await performHealthCheck();

    // Display results
    displayResults(results);

    // Export results if requested
    if (exportFile) {
      const outputPath = path.resolve(exportFile);
      fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
      console.log(`\n📄 Results exported to: ${outputPath}`);
    }

    // Close connection
    await mongoose.connection.close();
    console.log('\nHealth check completed successfully.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    
    if (detailed) {
      console.error('Full error details:', error);
    }
    
    process.exit(1);
  }
};

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the health check
if (require.main === module) {
  main();
}

module.exports = {
  performHealthCheck,
  displayResults,
  formatBytes,
  formatUptime
};
