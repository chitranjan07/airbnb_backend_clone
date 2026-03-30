const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');

/**
 * Verifies JWT and attaches the user to req.user.
 */
const authenticate = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.access_token) {
      token = req.cookies.access_token;
    }

    if (!token) throw new UnauthorizedError('Authentication token required');

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') throw new UnauthorizedError('Token expired');
      throw new UnauthorizedError('Invalid token');
    }

    const user = await User.findById(decoded.id).select('-password -refreshToken');
    if (!user) throw new UnauthorizedError('User no longer exists');
    if (!user.isActive) throw new UnauthorizedError('Account has been deactivated');

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Authorise by role. Pass one or more allowed roles.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return next(new UnauthorizedError());
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError(`Role '${req.user.role}' is not permitted to perform this action`));
    }
    next();
  };
};

/**
 * Optional auth – attaches user if token present, but does NOT fail if absent.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return next();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password -refreshToken');
    if (user && user.isActive) req.user = user;
  } catch (_) {
    // swallow – optional
  }
  next();
};

module.exports = { authenticate, authorize, optionalAuth };
