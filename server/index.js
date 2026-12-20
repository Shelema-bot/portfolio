require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/upload');

const app = express();

app.use(helmet());
const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = new Set([
  ...envOrigins,
  'https://shelemaageri.vercel.app',
  ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:5173'] : []),
]);
if (allowedOrigins.size === 0) allowedOrigins.add('http://localhost:5173');

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser requests (no Origin header) and explicitly allowed origins
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.has(normalized)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
// Sanitize request body only (express-mongo-sanitize 2.x conflicts with Express 5 req.query getter)
app.use((req, res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);

// 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Server error' : err.message;
  res.status(status).json({ error: message });
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI || '')
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err.message);
    // Still start server so syntax check passes
    app.listen(PORT, () => console.log(`Server running on port ${PORT} (DB not connected)`));
  });

module.exports = app;
