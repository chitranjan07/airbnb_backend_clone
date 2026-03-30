const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { UnauthorizedError, ConflictError, NotFoundError } = require('../utils/errors');
const logger = require('../utils/logger');

// ── Token Helpers ─────────────────────────────────────────────────────────────

const signAccessToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const signRefreshToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });

const generateTokenPair = (userId) => ({
  accessToken: signAccessToken(userId),
  refreshToken: signRefreshToken(userId),
});

// ── Service Methods ───────────────────────────────────────────────────────────

const register = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new ConflictError('Email already registered');

  const user = await User.create({ name, email, password, role });

  const tokens = generateTokenPair(user._id);

  // Persist refresh token hash (store plaintext here; hash if stricter security needed)
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  logger.info(`New user registered: ${user.email} (${user.role})`);

  return { user: user.toSafeObject(), ...tokens };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user) throw new UnauthorizedError('Invalid email or password');
  if (!user.isActive) throw new UnauthorizedError('Account has been deactivated');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new UnauthorizedError('Invalid email or password');

  const tokens = generateTokenPair(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  logger.info(`User logged in: ${user.email}`);

  return { user: user.toSafeObject(), ...tokens };
};

const refreshTokens = async (token) => {
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw new UnauthorizedError('Refresh token reuse detected or token invalid');
  }

  const tokens = generateTokenPair(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return tokens;
};

const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new NotFoundError('User');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new UnauthorizedError('Current password is incorrect');

  user.password = newPassword;
  await user.save();
  logger.info(`Password changed for user: ${user.email}`);
};

module.exports = { register, login, refreshTokens, logout, changePassword };
