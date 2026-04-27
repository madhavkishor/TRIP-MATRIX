const mongoose = require('mongoose');
const winston = require('winston');

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/database.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// MongoDB connection options
const connectionOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4,
  maxPoolSize: 10,
  minPoolSize: 5,
  connectTimeoutMS: 10000
};

// Connection state
let isConnected = false;
let connectionRetries = 0;
const MAX_RETRIES = 5;

// Connection event handlers
mongoose.connection.on('connecting', () => {
  logger.info('🔄 Connecting to MongoDB...');
});

mongoose.connection.on('connected', () => {
  isConnected = true;
  connectionRetries = 0;
  logger.info('✅ MongoDB Connected Successfully');
  logger.info(`📊 Database: ${mongoose.connection.db.databaseName}`);
  logger.info(`🔗 Host: ${mongoose.connection.host}:${mongoose.connection.port}`);
});

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  logger.warn('⚠️ MongoDB Disconnected');
  
  // Attempt reconnection
  if (connectionRetries < MAX_RETRIES) {
    connectionRetries++;
    setTimeout(connectWithRetry, 5000 * connectionRetries);
  }
});

mongoose.connection.on('error', (err) => {
  logger.error('❌ MongoDB Connection Error:', {
    error: err.message,
    stack: err.stack,
    retryCount: connectionRetries
  });
  
  // Don't retry on authentication errors
  if (err.message.includes('Authentication failed')) {
    logger.error('🔐 Authentication failed. Please check credentials.');
    process.exit(1);
  }
});

mongoose.connection.on('reconnected', () => {
  logger.info('🔄 MongoDB Reconnected');
});

// Connection function with retry logic
const connectWithRetry = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripmatrix';
    
    await mongoose.connect(mongoUri, connectionOptions);
  } catch (error) {
    logger.error(`Connection attempt ${connectionRetries + 1} failed:`, error.message);
    
    if (connectionRetries < MAX_RETRIES) {
      connectionRetries++;
      const delay = Math.min(5000 * connectionRetries, 30000); // Max 30 seconds
      logger.info(`Retrying connection in ${delay/1000} seconds...`);
      setTimeout(connectWithRetry, delay);
    } else {
      logger.error('Max connection retries reached. Exiting...');
      process.exit(1);
    }
  }
};

// Main connection function
const connectDB = async () => {
  try {
    await connectWithRetry();
  } catch (error) {
    logger.error('Failed to connect to MongoDB:', error.message);
    
    logger.info('💡 Troubleshooting Tips:');
    logger.info('1. Check if MongoDB is running: mongod --version');
    logger.info('2. Start MongoDB service: sudo service mongod start');
    logger.info('3. Check connection string in .env file');
    logger.info('4. Try default: mongodb://127.0.0.1:27017/tripmatrix');
    
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Received shutdown signal. Closing MongoDB connection...');
  
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed gracefully');
    process.exit(0);
  } catch (error) {
    logger.error('Error during graceful shutdown:', error);
    process.exit(1);
  }
};

// Handle termination signals
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// Database utility functions
const db = {
  isConnected: () => isConnected,
  
  getStats: async () => {
    try {
      const adminDb = mongoose.connection.db.admin();
      const serverStatus = await adminDb.serverStatus();
      const dbStats = await mongoose.connection.db.stats();
      
      return {
        connections: serverStatus.connections,
        memory: serverStatus.mem,
        network: serverStatus.network,
        dbStats: {
          collections: dbStats.collections,
          objects: dbStats.objects,
          dataSize: dbStats.dataSize,
          storageSize: dbStats.storageSize,
          indexes: dbStats.indexes,
          indexSize: dbStats.indexSize
        },
        uptime: serverStatus.uptime
      };
    } catch (error) {
      logger.error('Failed to get database stats:', error);
      return null;
    }
  },
  
  ping: async () => {
    try {
      await mongoose.connection.db.admin().ping();
      return { ok: 1, ping: 'pong' };
    } catch (error) {
      return { ok: 0, error: error.message };
    }
  }
};

module.exports = connectDB;
module.exports.db = db;