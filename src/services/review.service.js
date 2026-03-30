const Review = require('../models/Review');
const Booking = require('../models/Booking');
const { NotFoundError, ForbiddenError, ConflictError, AppError } = require('../utils/errors');

const createReview = async (reviewerId, { bookingId, rating, comment }) => {
  const booking = await Booking.findById(bookingId).populate('property');
  if (!booking) throw new NotFoundError('Booking');

  // Only the guest can review
  if (booking.guest.toString() !== reviewerId.toString()) {
    throw new ForbiddenError('Only the guest can review this booking');
  }

  // Booking must be completed or at minimum checked-out
  if (!['completed', 'confirmed'].includes(booking.status)) {
    throw new AppError('You can only review completed stays', 400);
  }

  // Must be after checkout date
  if (new Date() < new Date(booking.checkOut)) {
    throw new AppError('You can only review after your checkout date', 400);
  }

  // Prevent duplicate reviews
  if (booking.hasReview) {
    throw new ConflictError('You have already reviewed this booking');
  }

  const review = await Review.create({
    property: booking.property._id,
    booking: bookingId,
    reviewer: reviewerId,
    host: booking.host,
    rating,
    comment,
  });

  // Mark booking as reviewed
  booking.hasReview = true;
  await booking.save({ validateBeforeSave: false });

  return review.populate([
    { path: 'reviewer', select: 'name avatar' },
    { path: 'property', select: 'title' },
  ]);
};

const getPropertyReviews = async (propertyId, { page = 1, limit = 10, sortBy = 'newest' }) => {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    rating_desc: { 'rating.overall': -1 },
    rating_asc: { 'rating.overall': 1 },
  };
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    Review.find({ property: propertyId, isVisible: true })
      .populate('reviewer', 'name avatar createdAt')
      .sort(sortMap[sortBy] || sortMap.newest)
      .skip(skip)
      .limit(+limit)
      .lean(),
    Review.countDocuments({ property: propertyId, isVisible: true }),
  ]);

  return { reviews, total };
};

const getReviewById = async (reviewId) => {
  const review = await Review.findById(reviewId)
    .populate('reviewer', 'name avatar')
    .populate('property', 'title');
  if (!review || !review.isVisible) throw new NotFoundError('Review');
  return review;
};

const addHostResponse = async (reviewId, hostId, comment) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new NotFoundError('Review');
  if (review.host.toString() !== hostId.toString()) {
    throw new ForbiddenError('Only the property host can respond to this review');
  }
  if (review.hostResponse?.comment) {
    throw new ConflictError('You have already responded to this review');
  }

  review.hostResponse = { comment, respondedAt: new Date() };
  await review.save();
  return review;
};

const deleteReview = async (reviewId, userId, userRole) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new NotFoundError('Review');

  const isOwner = review.reviewer.toString() === userId.toString();
  if (!isOwner && userRole !== 'admin') {
    throw new ForbiddenError('You cannot delete this review');
  }

  await Review.findByIdAndDelete(reviewId);
};

module.exports = {
  createReview,
  getPropertyReviews,
  getReviewById,
  addHostResponse,
  deleteReview,
};
