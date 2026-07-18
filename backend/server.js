import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import tractorRoutes from './routes/tractorRoutes.js';
import dealerRoutes from './routes/dealerRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import newsRoutes from './routes/newsRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import loanRoutes from './routes/loanRoutes.js';
import insuranceRoutes from './routes/insuranceRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import compareHistoryRoutes from './routes/compareHistoryRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import Visitor from './models/Visitor.js';

dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Turn off for simpler local testing/iframe maps if needed
}));
app.use(cors({
  origin: '*', // Allow all origins for dev/sandbox environment
  credentials: true,
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
  app.use(morgan('dev'));
}

// Visitor Tracking Middleware
app.use(async (req, res, next) => {
  try {
    if (req.path.startsWith('/api') && req.path !== '/api/health') {
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
      const todayStr = new Date().toISOString().split('T')[0];
      await Visitor.findOneAndUpdate(
        { ip, date: todayStr },
        { ip, date: todayStr },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
  } catch (err) {
    // Ignore duplicate errors silently
  }
  next();
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/tractors', tractorRoutes);
app.use('/api/dealers', dealerRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/compare-history', compareHistoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
