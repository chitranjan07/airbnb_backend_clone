const User = require('../models/User');
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('User');
  return user.toSafeObject();
};

const updateProfile = async (userId, updates) => {
  const allowed = ['name', 'phone', 'bio'];
  const filtered = Object.fromEntries(
    Object.entries(updates).filter(([k]) => allowed.includes(k))
  );

  const user = await User.findByIdAndUpdate(userId, filtered, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new NotFoundError('User');
  return user.toSafeObject();
};

const updateAvatar = async (userId, filename) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { avatar: `/uploads/${filename}` },
    { new: true }
  );
  if (!user) throw new NotFoundError('User');
  return user.toSafeObject();
};

const getUserBookings = async (userId, { page = 1, limit = 10, status } = {}) => {
  const filter = { guest: userId };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('property', 'title images location price rating')
      .populate('host', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return { bookings, total };
};

const getUserListings = async (userId, { page = 1, limit = 10 } = {}) => {
  const skip = (page - 1) * limit;
  const [properties, total] = await Promise.all([
    Property.find({ host: userId, isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Property.countDocuments({ host: userId, isActive: true }),
  ]);
  return { properties, total };
};

const getPublicProfile = async (userId) => {
  const user = await User.findById(userId).select('name avatar bio createdAt role');
  if (!user || !user.isActive) throw new NotFoundError('User');

  const [listingCount, reviewCount] = await Promise.all([
    Property.countDocuments({ host: userId, isActive: true }),
    // Reviews written about this host's properties
    require('../models/Review').countDocuments({ host: userId }),
  ]);

  return { ...user.toObject(), listingCount, reviewCount };
};

module.exports = { getProfile, updateProfile, updateAvatar, getUserBookings, getUserListings, getPublicProfile };
