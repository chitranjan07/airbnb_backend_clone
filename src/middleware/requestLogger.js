const morgan = require('morgan');
const logger = require('../utils/logger');

// Custom Morgan token: request body (sanitised)
morgan.token('body', (req) => {
  const body = { ...req.body };
  if (body.password) body.password = '[REDACTED]';
  if (body.confirmPassword) body.confirmPassword = '[REDACTED]';
  return JSON.stringify(body);
});

morgan.token('user-id', (req) => req.user?._id || 'anonymous');

const logFormat =
  process.env.NODE_ENV === 'production'
    ? ':remote-addr - :user-id [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms'
    : ':method :url :status :response-time ms - :res[content-length] - User: :user-id';

const requestLogger = morgan(logFormat, {
  stream: {
    write: (message) => logger.http(message.trim()),
  },
  skip: (req) => req.url === '/health',
});

module.exports = requestLogger;
