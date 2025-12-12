const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Database configuration options
const getDatabaseConfig = () => {
  const config = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE) || 10,
    serverSelectionTimeoutMS: parseInt(process.env.DB_SERVER_SELECTION_TIMEOUT) || 30000, // Increased to 30 seconds
    socketTimeoutMS: parseInt(process.env.DB_SOCKET_TIMEOUT) || 45000,
    connectTimeoutMS: parseInt(process.env.DB_CONNECT_TIMEOUT) || 30000, // 30 seconds for connection
    heartbeatFrequencyMS: parseInt(process.env.DB_HEARTBEAT_FREQUENCY_MS) || 10000,
    maxIdleTimeMS: parseInt(process.env.DB_MAX_IDLE_TIME) || 30000,
    family: 4, // Use IPv4, skip trying IPv6
    bufferCommands: false,
    // Retry settings
    retryWrites: true,
    retryReads: true,
  };

  // Add SSL configuration if certificates are provided
  if (process.env.DB_SSL_CERT && process.env.DB_SSL_KEY) {
    config.ssl = true;
    config.sslCert = fs.readFileSync(path.resolve(process.env.DB_SSL_CERT));
    config.sslKey = fs.readFileSync(path.resolve(process.env.DB_SSL_KEY));
    
    if (process.env.DB_SSL_CA) {
      config.sslCA = fs.readFileSync(path.resolve(process.env.DB_SSL_CA));
    }
  }

  return config;
};

// Helper function to convert SRV connection to standard connection
const convertSRVToStandard = (srvURI) => {
  try {
    // Extract components from SRV URI
    const match = srvURI.match(/mongodb\+srv:\/\/([^:]+):([^@]+)@([^/]+)\/(.+)/);
    if (!match) return null;
    
    const [, username, password, host, database] = match;
    
    // For Atlas, try common shard configurations
    const shardHosts = [
      `${host.split('.')[0]}-shard-00-00.${host.split('.').slice(1).join('.')}:27017`,
      `${host.split('.')[0]}-shard-00-01.${host.split('.').slice(1).join('.')}:27017`,
      `${host.split('.')[0]}-shard-00-02.${host.split('.').slice(1).join('.')}:27017`
    ];
    
    return `mongodb://${username}:${password}@${shardHosts.join(',')}/${database}?ssl=true&replicaSet=atlas-${host.split('.')[0]}-shard-0&authSource=admin&retryWrites=true&w=majority`;
  } catch (error) {
    console.error('Error converting SRV URI:', error.message);
    return null;
  }
};

// Connection retry logic
const connectWithRetry = async (mongoURI, options, retries = 5) => {
  for (let i = 0; i < retries; i++) {
    try {
      const conn = await mongoose.connect(mongoURI, options);
      return conn;
    } catch (error) {
      console.warn(`MongoDB connection attempt ${i + 1} failed:`, error.message);
      
      if (i === retries - 1) {
        throw error;
      }
      
      // Exponential backoff
      const delay = Math.pow(2, i) * 1000;
      console.log(`Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// Database health check
const checkDatabaseHealth = async () => {
  try {
    const adminDb = mongoose.connection.db.admin();
    const result = await adminDb.ping();
    const stats = await mongoose.connection.db.stats();
    
    return {
      status: 'healthy',
      ping: result,
      stats: {
        collections: stats.collections,
        dataSize: stats.dataSize,
        indexSize: stats.indexSize,
        storageSize: stats.storageSize
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

const connectDB = async () => {
  try {
    // Get MongoDB connection string
    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore';
    
    // Validate connection string
    if (!mongoURI) {
      throw new Error('MongoDB URI is required. Please set MONGODB_URI environment variable.');
    }

    console.log('Connecting to MongoDB...');
    
    // Get database configuration
    const config = getDatabaseConfig();
    
    // Try alternative connection methods if Atlas SRV fails
    let conn;
    try {
      // First attempt with original URI
      conn = await connectWithRetry(mongoURI, config, 3);
    } catch (error) {
      console.warn('SRV connection failed, trying alternative connection methods...');
      
      // If SRV connection fails, try direct connection string
      if (mongoURI.includes('mongodb+srv://')) {
        // Convert SRV to standard connection
        const altURI = convertSRVToStandard(mongoURI);
        if (altURI) {
          console.log('Attempting direct connection...');
          conn = await connectWithRetry(altURI, config, 3);
        } else {
          throw error;
        }
      } else {
        throw error;
      }
    }
    
    console.log(`MongoDB Connected: ${conn.connection.host}:${conn.connection.port}`);
    console.log(`Database: ${conn.connection.name}`);
    
    // Set up connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('✅ Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Mongoose connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  Mongoose disconnected from MongoDB');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 Mongoose reconnected to MongoDB');
    });

    // Log connection pool events in development
    if (process.env.NODE_ENV === 'development') {
      mongoose.connection.on('fullsetup', () => {
        console.log('🔗 MongoDB connection pool established');
      });
    }

    // Graceful shutdown handlers
    const gracefulShutdown = async (signal) => {
      console.log(`\n${signal} received. Closing MongoDB connection...`);
      try {
        await mongoose.connection.close();
        console.log('✅ MongoDB connection closed successfully');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error closing MongoDB connection:', error);
        process.exit(1);
      }
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGUSR2', () => gracefulShutdown('SIGUSR2')); // nodemon restart

    // Periodic health check in production
    if (process.env.NODE_ENV === 'production') {
      setInterval(async () => {
        const health = await checkDatabaseHealth();
        if (health.status === 'unhealthy') {
          console.error('❌ Database health check failed:', health.error);
        }
      }, 60000); // Check every minute
    }

    return conn;
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    
    // Log detailed error in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Full error details:', error);
    }
    
    process.exit(1);
  }
};

// Export functions
module.exports = {
  connectDB,
  checkDatabaseHealth,
  getDatabaseConfig
};
