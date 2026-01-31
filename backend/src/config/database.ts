import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/prf_technology';
const USE_MEMORY_DB = process.env.USE_MEMORY_DB === 'true';

// Track database connection status
let isConnected = false;
let mongoServer: any = null;

export const isDatabaseConnected = (): boolean => isConnected;

export const connectDatabase = async (): Promise<void> => {
  // Skip database connection if SKIP_DATABASE is set
  if (process.env.SKIP_DATABASE === 'true') {
    console.log('⏭️  Database connection skipped (SKIP_DATABASE=true)');
    console.log('📝 Note: API calls requiring database will fail.');
    return;
  }

  try {
    const options = {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    let connectionUri = MONGODB_URI;

    // Try connecting to the configured MongoDB first
    try {
      await mongoose.connect(connectionUri, options);
      isConnected = true;
      console.log('✅ MongoDB connected successfully to:', connectionUri.replace(/\/\/[^:]+:[^@]+@/, '//****:****@'));
    } catch (initialError: any) {
      console.log('⚠️  Could not connect to configured MongoDB:', initialError.message);
      
      // Fallback to in-memory MongoDB for development
      if (process.env.NODE_ENV !== 'production') {
        console.log('🔄 Starting in-memory MongoDB for development...');
        
        try {
          const { MongoMemoryServer } = await import('mongodb-memory-server');
          mongoServer = await MongoMemoryServer.create();
          connectionUri = mongoServer.getUri();
          
          await mongoose.connect(connectionUri, options);
          isConnected = true;
          console.log('✅ In-memory MongoDB started successfully!');
          console.log('📝 Note: Data will be lost when server restarts. For persistent data, install MongoDB or use MongoDB Atlas.');
        } catch (memoryDbError: any) {
          console.error('❌ Failed to start in-memory MongoDB:', memoryDbError.message);
          throw memoryDbError;
        }
      } else {
        throw initialError;
      }
    }
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
      isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
      isConnected = true;
    });

  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    console.log('⚠️  Server will continue running. API calls requiring database will fail.');
    isConnected = false;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
      mongoServer = null;
    }
    console.log('MongoDB disconnected');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
  }
};
