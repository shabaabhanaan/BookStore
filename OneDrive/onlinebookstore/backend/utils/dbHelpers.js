const mongoose = require('mongoose');

/**
 * Check if MongoDB is connected
 */
const isConnected = () => {
  return mongoose.connection.readyState === 1;
};

/**
 * Get database connection status
 */
const getConnectionStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  return states[mongoose.connection.readyState] || 'unknown';
};

/**
 * Close database connection gracefully
 */
const closeConnection = async () => {
  if (isConnected()) {
    await mongoose.connection.close();
    console.log('📡 MongoDB connection closed');
  }
};

/**
 * Clear all collections (useful for testing)
 */
const clearAllCollections = async () => {
  if (!isConnected()) {
    throw new Error('Database not connected');
  }

  const collections = await mongoose.connection.db.collections();
  
  for (let collection of collections) {
    await collection.deleteMany({});
  }
  
  console.log('🗑️ All collections cleared');
};

/**
 * Get database statistics
 */
const getDatabaseStats = async () => {
  if (!isConnected()) {
    throw new Error('Database not connected');
  }

  const stats = await mongoose.connection.db.stats();
  const collections = await mongoose.connection.db.collections();
  
  const collectionStats = {};
  for (let collection of collections) {
    const count = await collection.countDocuments();
    collectionStats[collection.collectionName] = count;
  }

  return {
    databaseName: mongoose.connection.name,
    collections: collectionStats,
    totalCollections: collections.length,
    dataSize: stats.dataSize,
    storageSize: stats.storageSize,
    indexSize: stats.indexSize
  };
};

/**
 * Create database indexes for better performance
 */
const createIndexes = async () => {
  try {
    // Book indexes
    const Book = require('../models/Book');
    await Book.collection.createIndex({ title: 'text', description: 'text' });
    await Book.collection.createIndex({ author: 1 });
    await Book.collection.createIndex({ category: 1 });
    await Book.collection.createIndex({ price: 1 });
    await Book.collection.createIndex({ averageRating: -1 });
    await Book.collection.createIndex({ createdAt: -1 });
    await Book.collection.createIndex({ featured: 1 });

    // User indexes
    const User = require('../models/User');
    await User.collection.createIndex({ email: 1 }, { unique: true });

    // Order indexes
    const Order = require('../models/Order');
    await Order.collection.createIndex({ user: 1 });
    await Order.collection.createIndex({ createdAt: -1 });
    await Order.collection.createIndex({ status: 1 });

    console.log('📊 Database indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    throw error;
  }
};

/**
 * Backup database
 */
const backupDatabase = async (backupPath) => {
  // This would typically use mongodump or similar tools
  // For now, we'll just log the intention
  console.log(`📦 Database backup would be created at: ${backupPath}`);
  console.log('💡 Use mongodump for actual backups: mongodump --uri="mongodb://localhost:27017/onlinebookstore"');
};

module.exports = {
  isConnected,
  getConnectionStatus,
  closeConnection,
  clearAllCollections,
  getDatabaseStats,
  createIndexes,
  backupDatabase
};
