const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const logger = require('./config/logger');
const authRoutes = require('./routes/auth');
const categoryRoutes = require('./routes/categories');
const carRoutes = require('./routes/cars');
const profileRoutes = require('./routes/profile');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// basic request logging via winston
app.use((req, res, next) => {
  logger.http({ message: `${req.method} ${req.originalUrl}`, meta: { ip: req.ip } });
  next();
});

// routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/profile', profileRoutes);

// health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// error handler (last)
app.use(errorHandler);

module.exports = app;