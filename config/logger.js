const { createLogger, format, transports } = require('winston');
require('winston-mongodb');

const { combine, timestamp, errors, json, colorize, printf } = format;

const simpleFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} ${level}: ${stack || message}`;
});

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp(),
    errors({ stack: true }),
    json()
  ),
  transports: [
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/warn.log', level: 'warn' }),
    new transports.File({ filename: 'logs/combined.log' })
  ],
  exceptionHandlers: [
    new transports.File({ filename: 'logs/exceptions.log' })
  ]
});

// write logs to MongoDB if MONGO_URI provided
if (process.env.MONGO_URI) {
  logger.add(new transports.MongoDB({
    db: process.env.MONGO_URI,
    options: { useUnifiedTopology: true },
    collection: 'logs',
    level: 'info'
  }));
}

if (process.env.NODE_ENV !== 'production') {
  logger.add(new transports.Console({
    format: combine(colorize(), timestamp(), simpleFormat)
  }));
}

module.exports = logger;