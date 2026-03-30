const reviewService = require('../services/review.service');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user._id, req.body);
  sendCreated(res, { message: 'Review submitted successfully', data: review });
});

const getPropertyReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sortBy } = req.query;
  const { reviews, total } = await reviewService.getPropertyReviews(
    req.params.propertyId,
    { page, limit, sortBy }
  );
  sendPaginated(res, { data: reviews, page, limit, total });
});

const getReview = asyncHandler(async (req, res) => {
  const review = await reviewService.getReviewById(req.params.reviewId);
  sendSuccess(res, { data: review });
});

const addHostResponse = asyncHandler(async (req, res) => {
  const review = await reviewService.addHostResponse(
    req.params.reviewId,
    req.user._id,
    req.body.comment
  );
  sendSuccess(res, { message: 'Response added', data: review });
});

const deleteReview = asyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.params.reviewId, req.user._id, req.user.role);
  sendSuccess(res, { message: 'Review deleted' });
});

module.exports = { createReview, getPropertyReviews, getReview, addHostResponse, deleteReview };
