const userService = require('../services/user.service');
const { sendSuccess, sendPaginated } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

const getProfile = asyncHandler(async (req, res) => {
  const profile = await userService.getProfile(req.user._id);
  sendSuccess(res, { data: profile });
});

const updateProfile = asyncHandler(async (req, res) => {
  const updated = await userService.updateProfile(req.user._id, req.body);
  sendSuccess(res, { message: 'Profile updated', data: updated });
});

const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const updated = await userService.updateAvatar(req.user._id, req.file.filename);
  sendSuccess(res, { message: 'Avatar updated', data: updated });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const { bookings, total } = await userService.getUserBookings(req.user._id, { page, limit, status });
  sendPaginated(res, { data: bookings, page, limit, total, message: 'Bookings retrieved' });
});

const getMyListings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const { properties, total } = await userService.getUserListings(req.user._id, { page, limit });
  sendPaginated(res, { data: properties, page, limit, total, message: 'Listings retrieved' });
});

const getPublicProfile = asyncHandler(async (req, res) => {
  const profile = await userService.getPublicProfile(req.params.userId);
  sendSuccess(res, { data: profile });
});

module.exports = { getProfile, updateProfile, uploadAvatar, getMyBookings, getMyListings, getPublicProfile };
