require('dotenv').config();
const app = require('./app');
const mongoose = require('mongoose');
const logger = require('./config/logger');

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    logger.info('MongoDB connected');
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      // keep console log too
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => {
    logger.error('MongoDB connection error', err);
    console.error(err);
    process.exit(1);
  });