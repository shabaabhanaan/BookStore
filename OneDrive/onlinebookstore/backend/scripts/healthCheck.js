const mongoose = require('mongoose');
require('dotenv').config();

// Import models to check collections
const User = require('../models/User');
const Category = require('../models/Category');
const Author = require('../models/Author');
const Book = require('../models/Book');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Cart = require('../models/Cart');

const checkDatabaseHealth = async () => {
  try {
    console.log('🔍 Starting database health check...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connection: HEALTHY');

    // Check database connection status
    const dbState = mongoose.connection.readyState;
    const stateMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    console.log(`📊 Connection State: ${stateMap[dbState]}`);

    // Check collections and document counts
    console.log('\n📈 Collection Statistics:');
    const collections = [
      { name: 'Users', model: User },
      { name: 'Categories', model: Category },
      { name: 'Authors', model: Author },
      { name: 'Books', model: Book },
      { name: 'Orders', model: Order },
      { name: 'Reviews', model: Review },
      { name: 'Carts', model: Cart }
    ];

    const stats = {};
    for (const collection of collections) {
      try {
        const count = await collection.model.countDocuments();
        stats[collection.name] = count;
        console.log(`   • ${collection.name}: ${count} documents`);
      } catch (error) {
        console.log(`   ❌ ${collection.name}: Error counting (${error.message})`);
        stats[collection.name] = 'Error';
      }
    }

    // Check indexes
    console.log('\n🔍 Index Information:');
    try {
      const db = mongoose.connection.db;
      const collections = await db.listCollections().toArray();
      
      for (const collection of collections) {
        const indexes = await db.collection(collection.name).indexes();
        console.log(`   • ${collection.name}: ${indexes.length} indexes`);
      }
    } catch (error) {
      console.log(`   ❌ Index check failed: ${error.message}`);
    }

    // Check database server info
    console.log('\n🖥️ Server Information:');
    try {
      const admin = mongoose.connection.db.admin();
      const serverStatus = await admin.serverStatus();
      console.log(`   • MongoDB Version: ${serverStatus.version}`);
      console.log(`   • Host: ${serverStatus.host}`);
      console.log(`   • Uptime: ${Math.floor(serverStatus.uptime / 3600)} hours`);
      console.log(`   • Connections: ${serverStatus.connections.current}/${serverStatus.connections.available}`);
    } catch (error) {
      console.log(`   ❌ Server info check failed: ${error.message}`);
    }

    // Performance metrics
    console.log('\n⚡ Performance Metrics:');
    const startTime = Date.now();
    await User.findOne().limit(1);
    const queryTime = Date.now() - startTime;
    console.log(`   • Simple query time: ${queryTime}ms`);

    // Check for admin user
    console.log('\n👤 Admin User Check:');
    const adminUser = await User.findOne({ role: 'admin' });
    if (adminUser) {
      console.log(`   ✅ Admin user found: ${adminUser.email}`);
    } else {
      console.log('   ⚠️ No admin user found - run init-db script');
    }

    // Generate health report
    console.log('\n📋 Health Report Summary:');
    const totalDocuments = Object.values(stats).reduce((sum, count) => {
      return typeof count === 'number' ? sum + count : sum;
    }, 0);
    
    console.log(`   • Total Documents: ${totalDocuments}`);
    console.log(`   • Collections: ${collections.length}`);
    console.log(`   • Connection: ${stateMap[dbState]}`);
    console.log(`   • Query Performance: ${queryTime < 100 ? 'Good' : 'Needs Attention'}`);
    console.log(`   • Admin Access: ${adminUser ? 'Available' : 'Not Found'}`);

    console.log('\n🎉 Database health check completed successfully!');
    
    // Recommendations
    console.log('\n💡 Recommendations:');
    if (queryTime > 100) {
      console.log('   • Consider adding database indexes for better performance');
    }
    if (totalDocuments === 0) {
      console.log('   • Run "npm run init-db" to populate with sample data');
    }
    if (!adminUser) {
      console.log('   • Run "npm run init-db" to create admin user');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database health check failed:', error);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Ensure MongoDB is running');
    console.log('   • Check your MONGODB_URI in .env file');
    console.log('   • Verify network connectivity');
    console.log('   • Check database permissions');
    process.exit(1);
  }
};

// Run the health check
checkDatabaseHealth();
