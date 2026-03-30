const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/review.controller');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createReviewSchema, hostResponseSchema } = require('../validators/booking.validator');

// POST /api/v1/reviews
router.post('/', authenticate, validate(createReviewSchema), reviewController.createReview);

// GET /api/v1/reviews/:reviewId
router.get('/:reviewId', reviewController.getReview);

// POST /api/v1/reviews/:reviewId/response  (host replies)
router.post(
  '/:reviewId/response',
  authenticate,
  authorize('host', 'admin'),
  validate(hostResponseSchema),
  reviewController.addHostResponse
);

// DELETE /api/v1/reviews/:reviewId
router.delete('/:reviewId', authenticate, reviewController.deleteReview);

module.exports = router;
