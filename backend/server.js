const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { connectDB, isUsingMemoryDB } = require('./config/db');
const { seedDemoData, ensureBaseDefaults } = require('./utils/seedDemoData');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const marketplaceRoutes = require('./routes/marketplaceRoutes');
const orderRoutes = require('./routes/orderRoutes');
const artisanRoutes = require('./routes/artisanRoutes');
const monitoringRoutes = require('./routes/monitoringRoutes');
const adminRoutes = require('./routes/adminRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Trust reverse proxy headers (Render, Railway, Nginx, Heroku, etc.) for accurate rate limiting & req.ip
app.set('trust proxy', 1);

// Security middleware with CSP allowing OpenStreetMap tiles, Cloudinary, and Razorpay Checkout
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://checkout.razorpay.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com'],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://*.tile.openstreetmap.org',
          'https://res.cloudinary.com',
          'https://unpkg.com',
        ],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
      },
    },
  })
);

const rawOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173',
  process.env.RENDER_EXTERNAL_URL || '',
].join(',');

const allowedOrigins = rawOrigins
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests; please try again later.' },
});
app.use('/api', apiLimiter);

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'VILLCRAFT API',
    tagline: 'Connecting Rural Artisans to the Digital World.',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/artisans', artisanRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/notifications', notificationRoutes);

// Serve built React frontend in single-service production deployments
const frontendDistDir = path.join(__dirname, '..', 'frontend', 'dist');
const frontendIndexPath = path.join(frontendDistDir, 'index.html');
if (
  (process.env.NODE_ENV === 'production' || process.env.SERVE_FRONTEND === 'true') &&
  fs.existsSync(frontendIndexPath)
) {
  app.use(express.static(frontendDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    return res.sendFile(frontendIndexPath);
  });
}

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  await ensureBaseDefaults();
  const shouldSeedDemo =
    process.env.SEED_DEMO_DATA === 'true' ||
    (process.env.SEED_DEMO_DATA !== 'false' && (process.env.NODE_ENV !== 'production' || isUsingMemoryDB()));
  if (shouldSeedDemo) {
    await seedDemoData();
  }
  const PORT = process.env.PORT || 5000;
  return app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] VILLCRAFT Backend running on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[Server] Startup error:', err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
