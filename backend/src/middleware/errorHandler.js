const winston = require('winston');

// Configure logger
const logger = winston.createLogger({
  level: 'error',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
    user: req.userId || 'anonymous',
    timestamp: new Date().toISOString()
  });

  // Default error
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errorCode = err.code;
  let details = err.details;

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    details = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message
    }));
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate key error';
    const field = Object.keys(err.keyPattern)[0];
    details = `A record with this ${field} already exists`;
  }

  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    errorCode = 'TOKEN_EXPIRED';
  }

  if (err.name === 'MongoError') {
    // Handle MongoDB errors
    if (err.code === 13) {
      statusCode = 503;
      message = 'Database authentication failed';
    } else if (err.code === 18) {
      statusCode = 400;
      message = 'Authentication failed';
    } else if (err.code === 112) {
      statusCode = 409;
      message = 'Write conflict';
    }
  }

  // Send error response
  const errorResponse = {
    success: false,
    error: message,
    ...(errorCode && { code: errorCode }),
    ...(details && { details }),
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      path: req.path 
    })
  };

  // Remove stack trace in production
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    errorResponse.error = 'Internal Server Error';
    delete errorResponse.details;
  }

  res.status(statusCode).json(errorResponse);
};

/**
 * Async error handler wrapper
 * Catches async errors and passes them to errorHandler
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 404 handler middleware
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Create custom error class
 */
class AppError extends Error {
  constructor(message, statusCode = 500, code = null, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Common error types
 */
const errors = {
  BadRequest: (message = 'Bad Request', details = null) => 
    new AppError(message, 400, 'BAD_REQUEST', details),
  
  Unauthorized: (message = 'Unauthorized') => 
    new AppError(message, 401, 'UNAUTHORIZED'),
  
  Forbidden: (message = 'Forbidden') => 
    new AppError(message, 403, 'FORBIDDEN'),
  
  NotFound: (message = 'Not Found') => 
    new AppError(message, 404, 'NOT_FOUND'),
  
  Conflict: (message = 'Conflict') => 
    new AppError(message, 409, 'CONFLICT'),
  
  ValidationError: (details) => 
    new AppError('Validation Error', 400, 'VALIDATION_ERROR', details),
  
  RateLimitExceeded: (message = 'Rate limit exceeded') => 
    new AppError(message, 429, 'RATE_LIMIT_EXCEEDED'),
  
  InternalServerError: (message = 'Internal Server Error') => 
    new AppError(message, 500, 'INTERNAL_SERVER_ERROR')
};

module.exports = {
  errorHandler,
  asyncHandler,
  notFoundHandler,
  AppError,
  errors
};