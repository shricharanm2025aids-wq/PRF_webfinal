import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
// @ts-ignore
import { initializeEarthEngine } from '../services/gee';

// Import routes
import authRoutes from './routes/authRoutes';
import landRoutes from './routes/landRoutes';
import userRoutes from './routes/userRoutes';
import seedRoutes from './routes/seedRoutes';
// @ts-ignore
const vegetationRoutes = require('../routes/vegetation.routes');

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(helmet()); // Security headers
app.use(compression()); // Compress responses
app.use(morgan('dev')); // HTTP request logger

// CORS configuration - Allow all origins in development
const corsOptions = {
  origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    const allowedOrigins = [
      FRONTEND_URL,
      'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log(`[CORS] Blocked origin: ${origin}`);
      callback(null, true); // Allow all in development
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200 // Some legacy browsers choke on 204
};

app.use(cors(corsOptions));

// Handle preflight requests explicitly
app.options('*', cors(corsOptions));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: 'PRF Technology Backend API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Earth Engine status route
app.get('/api/ee-status', (req, res) => {
  try {
    const { getEE, isInitialized } = require('../services/gee');
    res.status(200).json({
      initialized: isInitialized(),
      message: isInitialized() ? 'Earth Engine is ready' : 'Earth Engine not initialized'
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes
app.use('/api/seed', seedRoutes); // Must be before user routes!
app.use('/api/auth', authRoutes);
app.use('/api/lands', landRoutes);
app.use('/api', userRoutes);
app.use('/api/vegetation', vegetationRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize Google Earth Engine and start server
const startServer = async () => {
  try {
    console.log('🌍 Initializing Google Earth Engine...');
    await initializeEarthEngine();
    console.log('✅ Google Earth Engine initialized successfully');

    // Connect to database after EE initialization
    await connectDatabase();

    // Start server after EE and DB initialization
    const server = app.listen(PORT, () => {
      console.log('✅ Listen callback fired!');
      console.log(`
╔════════════════════════════════════════════════╗
║   🌱 PRF Technology Backend Server            ║
║   ✅ Server running on port ${PORT}              ║
║   🌐 Environment: ${process.env.NODE_ENV || 'development'}               ║
║   📡 API: http://localhost:${PORT}/api          ║
║   🏥 Health: http://localhost:${PORT}/api/health  ║
║   🛰️  Earth Engine: READY                       ║
╚════════════════════════════════════════════════╝
      `);
    });

    console.log('✅ app.listen() called, server object:', typeof server);
    console.log('✅ Server listening property:', server.listening);

    server.on('error', (error: any) => {
      console.error('❌ Server error:', error);
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use`);
        process.exit(1);
      }
    });

    server.on('listening', () => {
      console.log('✅ Server "listening" event fired!');
      const addr = server.address();
      console.log('✅ Server address:', addr);
      
      // Keep the event loop alive
      const keepAlive = setInterval(() => {
        // Empty interval to keep process running
      }, 2147483647); // Maximum safe interval
      
      keepAlive.unref(); // Allow process to exit if server closes naturally
    });

    console.log('✅ Server setup complete, listening for requests...');
  } catch (error) {
    console.error('❌ Failed to initialize Earth Engine:', error);
    console.error('❌ Server startup aborted');
    process.exit(1);
  }
};

// Start the server
startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  // Don't exit in development - just log the error
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('❌ Uncaught Exception:', err);
  // Don't exit in development - just log the error
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});
