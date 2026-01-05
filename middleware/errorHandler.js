const logger = require('../config/logger');

module.exports = (err, req, res, next) => {
  const status = err.status || 500;
  const resp = { message: err.message || 'Internal Server Error' };

  if (process.env.NODE_ENV !== 'production' && err.stack) resp.stack = err.stack;

  // log at appropriate level
  if (status >= 500) logger.error(err);
  else if (status >= 400) logger.warn(err);
  else logger.info(err);

  res.status(status).json(resp);
};