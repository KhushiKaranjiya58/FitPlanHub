import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Signup
router.post('/signup', async (req, res) => {
  try {
    // Enhanced logging for debugging
    console.log('=== SIGNUP ROUTE HANDLER ===');
    console.log('Request body type:', typeof req.body);
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    console.log('Request body keys:', req.body ? Object.keys(req.body) : 'NO BODY');
    console.log('Content-Type header:', req.headers['content-type']);
    console.log('Raw body exists:', req.body !== undefined);
    console.log('============================');

    // Check if request body exists and is an object
    if (!req.body || typeof req.body !== 'object') {
      console.error('ERROR: Request body is missing or not an object');
      return res.status(400).json({ 
        message: 'Request body is empty. Please provide signup data.',
        error: 'Request body is empty. Please provide signup data.'
      });
    }
    
    // Extract fields - handle both name and username for compatibility
    const { name, username, email, password, role } = req.body;
    
    // Debug: Log raw extracted values
    console.log('Raw extracted values:', {
      name: name,
      username: username,
      email: email,
      password: password ? '***' : undefined,
      role: role
    });
    
    const userName = name || username; // Support both 'name' and 'username'
    
    // Validate and trim fields - handle all edge cases
    let trimmedName = '';
    if (userName) {
      if (typeof userName === 'string') {
        trimmedName = userName.trim();
      } else {
        trimmedName = String(userName).trim();
      }
    }
    
    let trimmedEmail = '';
    if (email) {
      if (typeof email === 'string') {
        trimmedEmail = email.trim();
      } else {
        trimmedEmail = String(email).trim();
      }
    }
    
    let trimmedPassword = '';
    if (password) {
      if (typeof password === 'string') {
        trimmedPassword = password; // Don't trim password
      } else {
        trimmedPassword = String(password);
      }
    }
    
    console.log('Trimmed values:', {
      name: trimmedName || '(empty)',
      email: trimmedEmail || '(empty)',
      password: trimmedPassword ? '***' : '(empty)'
    });

    // Check if all required fields are present
    const missingFields = [];
    if (!trimmedName || trimmedName.length === 0) {
      missingFields.push('name');
    }
    if (!trimmedEmail || trimmedEmail.length === 0) {
      missingFields.push('email');
    }
    if (!trimmedPassword || trimmedPassword.length === 0) {
      missingFields.push('password');
    }

    // If any required fields are missing, return error
    if (missingFields.length > 0) {
      console.error('Validation failed - missing fields:', missingFields);
      console.error('Received data:', {
        name: name,
        username: username,
        email: email,
        hasPassword: !!password,
        role: role
      });
      return res.status(400).json({ 
        message: `Missing required fields: ${missingFields.join(', ')}`,
        error: 'Username, email and password are required'
      });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      console.error('Validation failed - invalid email format');
      return res.status(400).json({ 
        message: 'Please provide a valid email address',
        error: 'Please provide a valid email address'
      });
    }

    if (trimmedPassword.length < 6) {
      console.error('Validation failed - password too short');
      return res.status(400).json({ 
        message: 'Password must be at least 6 characters',
        error: 'Password must be at least 6 characters'
      });
    }
    
    console.log('All validations passed, proceeding to create user...');

    // Validate and normalize role - handle various input formats
    let validRole = 'user'; // default
    if (role) {
      const normalizedRole = typeof role === 'string' ? role.trim().toLowerCase() : String(role).trim().toLowerCase();
      if (normalizedRole === 'trainer') {
        validRole = 'trainer';
      } else if (normalizedRole === 'user' || normalizedRole === 'regular user') {
        validRole = 'user';
      }
      // If role doesn't match expected values, default to 'user' (already set)
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: trimmedEmail.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User already exists with this email',
        error: 'User already exists with this email'
      });
    }

    // Create user
    const user = await User.create({
      name: trimmedName,
      email: trimmedEmail.toLowerCase(),
      password: trimmedPassword,
      role: validRole,
    });

    // Generate token
    const token = generateToken(user._id);

    console.log('User created successfully:', user.email);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Signup error details:', {
      name: error.name,
      message: error.message,
      code: error.code,
      errors: error.errors,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: messages.join(', '),
        error: messages.join(', '),
        details: process.env.NODE_ENV === 'development' ? error.errors : undefined
      });
    }
    
    // Handle duplicate key error (unique constraint)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const errorMsg = `${field} already exists. Please use a different ${field}.`;
      return res.status(400).json({ 
        message: errorMsg,
        error: errorMsg
      });
    }
    
    // Handle database connection errors
    if (error.name === 'MongoServerError' || error.message?.includes('MongoDB')) {
      const errorMsg = 'Database connection error. Please try again later.';
      return res.status(503).json({ 
        message: errorMsg,
        error: errorMsg
      });
    }
    
    const errorMsg = error.message || 'Server error during signup';
    res.status(500).json({ 
      message: errorMsg,
      error: errorMsg
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Get user by ID (for trainer profiles)
router.get('/user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name email role');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error fetching user' });
  }
});

export default router;

