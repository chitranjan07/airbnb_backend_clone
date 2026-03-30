const authService = require('../services/auth.service');
const { sendSuccess, sendCreated } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  sendCreated(res, { message: 'Registration successful', data: result });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  sendSuccess(res, { message: 'Login successful', data: result });
});

const refreshTokens = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await authService.refreshTokens(refreshToken);
  sendSuccess(res, { message: 'Tokens refreshed', data: tokens });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  sendSuccess(res, { message: 'Logged out successfully' });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body);
  sendSuccess(res, { message: 'Password changed successfully' });
});

const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: req.user.toSafeObject() });
});

module.exports = { register, login, refreshTokens, logout, changePassword, getMe };
