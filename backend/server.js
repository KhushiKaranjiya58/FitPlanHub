import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import planRoutes from './routes/plans.js';
import subscriptionRoutes from './routes/subscriptions.js';
import followRoutes from './routes/follow.js';
import feedRoutes from './routes/feed.js';
import connectDB from './config/db.js';

dotenv.config();

// Check for required environment variables
if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is not defined in environment variables');
  console.error('Please create a .env file with JWT_SECRET');
  process.exit(1);
}

const app = express();

// Middleware
app.use(cors());

// Body parsing middleware - MUST be before routes
// Remove 'type' option as it can cause issues - let express auto-detect
app.use(express.json({ 
  limit: '10mb', 
  strict: false
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb'
}));

// Debug middleware to log ALL requests (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    if ((req.path === '/api/auth/signup' || req.originalUrl === '/api/auth/signup') && req.method === 'POST') {
      console.log('=== SIGNUP REQUEST DEBUG (SERVER MIDDLEWARE) ===');
      console.log('Method:', req.method);
      console.log('Path:', req.path);
      console.log('Original URL:', req.originalUrl);
      console.log('Content-Type:', req.headers['content-type']);
      console.log('Body type:', typeof req.body);
      console.log('Body keys:', req.body ? Object.keys(req.body) : 'NO BODY');
      console.log('Body (password hidden):', req.body ? { ...req.body, password: req.body.password ? '***' : undefined } : 'NO BODY');
      console.log('Body stringified:', JSON.stringify(req.body));
      console.log('================================================');
    }
    next();
  });
}

// Request logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`${req.method} ${req.path}`, {
        body: req.method !== 'GET' ? { ...req.body, password: req.body?.password ? '***' : undefined } : undefined,
        query: Object.keys(req.query).length > 0 ? req.query : undefined,
      });
    }
    next();
  });
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/follow', followRoutes);
app.use('/api/feed', feedRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'FitPlanHub API is running' });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ 
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    availableEndpoints: {
      auth: ['POST /api/auth/signup', 'POST /api/auth/login', 'GET /api/auth/me'],
      plans: ['GET /api/plans', 'GET /api/plans/:id', 'GET /api/plans/trainer/my-plans']
    }
  });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

