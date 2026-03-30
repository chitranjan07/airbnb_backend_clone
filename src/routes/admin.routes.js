const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendSuccess, sendPaginated } = require('../utils/apiResponse');
const User = require('../models/User');
const Property = require('../models/Property');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// All admin routes require authentication + admin role
router.use(authenticate, authorize('admin'));

// GET /api/v1/admin/stats
router.get('/stats', asyncHandler(async (req, res) => {
  const [users, properties, bookings, reviews] = await Promise.all([
    User.countDocuments(),
    Property.countDocuments({ isActive: true }),
    Booking.countDocuments(),
    Review.countDocuments({ isVisible: true }),
  ]);

  const revenueAgg = await require('../models/Payment')
    .aggregate([{ $match: { status: 'succeeded' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]);

  sendSuccess(res, {
    data: {
      users,
      properties,
      bookings,
      reviews,
      revenue: revenueAgg[0]?.total || 0,
    },
  });
}));

// GET /api/v1/admin/users
router.get('/users', asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(+limit).lean(),
    User.countDocuments(filter),
  ]);
  sendPaginated(res, { data: users, page, limit, total });
}));

// PATCH /api/v1/admin/users/:userId/deactivate
router.patch('/users/:userId/deactivate', asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.userId, { isActive: false }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  sendSuccess(res, { message: 'User deactivated', data: user.toSafeObject() });
}));

// PATCH /api/v1/admin/reviews/:reviewId/hide
router.patch('/reviews/:reviewId/hide', asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.reviewId, { isVisible: false }, { new: true });
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
  sendSuccess(res, { message: 'Review hidden', data: review });
}));

module.exports = router;
