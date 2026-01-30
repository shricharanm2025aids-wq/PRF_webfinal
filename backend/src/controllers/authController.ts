import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { Secret } from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { User, IUser } from '../models/User';
import mongoose from 'mongoose';

// Verify environment variables are loaded
const checkEnvironment = () => {
  const missing: string[] = [];
  if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
    missing.push('JWT_SECRET');
  }
  if (missing.length > 0) {
    console.warn(`⚠️  Missing environment variables: ${missing.join(', ')}`);
  }
};
checkEnvironment();

const JWT_SECRET: Secret = process.env.JWT_SECRET || 'fallback_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Check database connection status
const isDatabaseConnected = (): boolean => {
  return mongoose.connection.readyState === 1; // 1 = connected
};

// Generate JWT Token
const generateToken = (userId: string, expiresIn: string = JWT_EXPIRES_IN): string => {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn } as jwt.SignOptions);
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check database connection first
    if (!isDatabaseConnected()) {
      console.error('[Register] Database not connected. MongoDB state:', mongoose.connection.readyState);
      res.status(503).json({
        success: false,
        message: 'Database service unavailable. Please try again later.',
        errorCode: 'DB_UNAVAILABLE'
      });
      return;
    }

    // Validate request body
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('[Register] Validation errors:', errors.array());
      res.status(400).json({ 
        success: false, 
        message: 'Validation failed',
        errors: errors.array() 
      });
      return;
    }

    const { phoneNumber, password, personalDetails } = req.body;

    // Log incoming request (without sensitive data)
    console.log('[Register] Attempting registration for phone:', phoneNumber?.substring(0, 4) + '******');

    // Validate required fields
    if (!phoneNumber || !password) {
      res.status(400).json({
        success: false,
        message: 'Phone number and password are required',
        errorCode: 'MISSING_FIELDS'
      });
      return;
    }

    // Validate phone number format
    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      res.status(400).json({
        success: false,
        message: 'Phone number must be exactly 10 digits',
        errorCode: 'INVALID_PHONE'
      });
      return;
    }

    // Validate password strength
    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
        errorCode: 'WEAK_PASSWORD'
      });
      return;
    }

    // Check if user exists with timeout handling
    let existingUser;
    try {
      existingUser = await User.findOne({ phoneNumber }).maxTimeMS(5000);
    } catch (findError: any) {
      console.error('[Register] Database query error:', findError.message);
      if (findError.message.includes('buffering timed out')) {
        res.status(503).json({
          success: false,
          message: 'Database connection timeout. Please check if MongoDB is running.',
          errorCode: 'DB_TIMEOUT'
        });
        return;
      }
      throw findError;
    }

    if (existingUser) {
      console.log('[Register] Phone number already registered:', phoneNumber?.substring(0, 4) + '******');
      res.status(409).json({ 
        success: false, 
        message: 'An account with this phone number already exists. Please login instead.',
        errorCode: 'PHONE_EXISTS'
      });
      return;
    }

    // Hash password with error handling
    let hashedPassword;
    try {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    } catch (hashError: any) {
      console.error('[Register] Password hashing error:', hashError);
      res.status(500).json({
        success: false,
        message: 'Error processing password. Please try again.',
        errorCode: 'HASH_ERROR'
      });
      return;
    }

    // Create first land from personal details
    const firstLand = personalDetails ? {
      state: personalDetails.state,
      city: personalDetails.city,
      surveyNumber: personalDetails.surveyNumber,
      address: personalDetails.address
    } : null;

    // Create user with error handling
    let user;
    try {
      user = await User.create({
        phoneNumber,
        password: hashedPassword,
        personalDetails,
        lands: firstLand ? [firstLand] : [],
        activeLandId: firstLand ? '0' : null,
        isAuthenticated: true,
        lastUpdated: new Date()
      });
    } catch (createError: any) {
      console.error('[Register] User creation error:', {
        name: createError.name,
        code: createError.code,
        message: createError.message
      });

      // Handle specific MongoDB errors
      if (createError.code === 11000) {
        // Duplicate key error
        res.status(409).json({
          success: false,
          message: 'An account with this phone number already exists.',
          errorCode: 'DUPLICATE_PHONE'
        });
        return;
      }

      if (createError.name === 'ValidationError') {
        // Mongoose validation error
        const validationMessages = Object.values(createError.errors || {}).map((e: any) => e.message);
        res.status(400).json({
          success: false,
          message: validationMessages.join('. ') || 'Validation failed',
          errorCode: 'VALIDATION_ERROR',
          errors: validationMessages
        });
        return;
      }

      throw createError;
    }

    // Generate token
    const token = generateToken(user._id.toString());

    console.log('[Register] Registration successful for user:', user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        token,
        user: {
          id: user._id,
          phoneNumber: user.phoneNumber,
          personalDetails: user.personalDetails,
          lands: user.lands,
          activeLandId: user.activeLandId,
          lastUpdated: user.lastUpdated
        }
      }
    });
  } catch (error: any) {
    // Comprehensive error logging
    console.error('[Register] Unhandled error:', {
      name: error.name,
      message: error.message,
      code: error.code,
      stack: error.stack
    });

    // Determine appropriate error response
    let statusCode = 500;
    let errorMessage = 'Server error during registration';
    let errorCode = 'SERVER_ERROR';

    if (error.message?.includes('buffering timed out')) {
      statusCode = 503;
      errorMessage = 'Database connection timeout. Please ensure MongoDB is running.';
      errorCode = 'DB_TIMEOUT';
    } else if (error.name === 'MongoNetworkError') {
      statusCode = 503;
      errorMessage = 'Cannot connect to database. Please try again later.';
      errorCode = 'DB_NETWORK_ERROR';
    }

    res.status(statusCode).json({ 
      success: false, 
      message: errorMessage,
      errorCode,
      ...(process.env.NODE_ENV === 'development' && { debug: error.message })
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    // Check database connection first
    if (!isDatabaseConnected()) {
      console.error('[Login] Database not connected. MongoDB state:', mongoose.connection.readyState);
      res.status(503).json({
        success: false,
        message: 'Database service unavailable. Please try again later.',
        errorCode: 'DB_UNAVAILABLE'
      });
      return;
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const { phoneNumber, password, rememberMe } = req.body;

    console.log('[Login] Attempting login for phone:', phoneNumber?.substring(0, 4) + '******');

    // Check if user exists with timeout handling
    let user;
    try {
      user = await User.findOne({ phoneNumber }).maxTimeMS(5000);
    } catch (findError: any) {
      console.error('[Login] Database query error:', findError.message);
      if (findError.message.includes('buffering timed out')) {
        res.status(503).json({
          success: false,
          message: 'Database connection timeout. Please check if MongoDB is running.',
          errorCode: 'DB_TIMEOUT'
        });
        return;
      }
      throw findError;
    }

    if (!user) {
      console.log('[Login] User not found for phone:', phoneNumber?.substring(0, 4) + '******');
      res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials',
        errorCode: 'INVALID_CREDENTIALS'
      });
      return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      console.log('[Login] Invalid password for user:', user._id);
      res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials',
        errorCode: 'INVALID_CREDENTIALS'
      });
      return;
    }

    // Update last login
    user.isAuthenticated = true;
    user.lastUpdated = new Date();
    await user.save();

    // Generate token
    const tokenExpiry = rememberMe ? '30d' : JWT_EXPIRES_IN;
    const token = generateToken(user._id.toString(), tokenExpiry);

    console.log('[Login] Login successful for user:', user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          phoneNumber: user.phoneNumber,
          personalDetails: user.personalDetails,
          lands: user.lands,
          activeLandId: user.activeLandId,
          lastUpdated: user.lastUpdated
        }
      }
    });
  } catch (error: any) {
    console.error('[Login] Unhandled error:', {
      name: error.name,
      message: error.message,
      code: error.code
    });

    let statusCode = 500;
    let errorMessage = 'Server error during login';
    let errorCode = 'SERVER_ERROR';

    if (error.message?.includes('buffering timed out')) {
      statusCode = 503;
      errorMessage = 'Database connection timeout. Please ensure MongoDB is running.';
      errorCode = 'DB_TIMEOUT';
    }

    res.status(statusCode).json({ 
      success: false, 
      message: errorMessage,
      errorCode,
      ...(process.env.NODE_ENV === 'development' && { debug: error.message })
    });
  }
};

// @desc    Verify OTP (Mock for now)
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phoneNumber, otp } = req.body;

    // Mock OTP verification (in production, verify against sent OTP)
    const MOCK_OTP = '123456';

    if (otp !== MOCK_OTP) {
      res.status(400).json({ 
        success: false, 
        message: 'Invalid OTP' 
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully'
    });
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during OTP verification',
      error: error.message 
    });
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phoneNumber, newPassword } = req.body;

    const user = await User.findOne({ phoneNumber });
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.lastUpdated = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error: any) {
    console.error('Reset password error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during password reset',
      error: error.message 
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    // In a stateless JWT system, logout is handled client-side
    // But we can update user status in database
    const userId = (req as any).user?.id;
    
    if (userId) {
      await User.findByIdAndUpdate(userId, { 
        isAuthenticated: false 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error: any) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during logout',
      error: error.message 
    });
  }
};
