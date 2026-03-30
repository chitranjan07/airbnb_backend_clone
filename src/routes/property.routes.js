const express = require('express');
const router = express.Router();

const propertyController = require('../controllers/property.controller');
const reviewController = require('../controllers/review.controller');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { upload, handleUploadError } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');
const {
  createPropertySchema,
  updatePropertySchema,
  propertyQuerySchema,
} = require('../validators/property.validator');
const { reviewQuerySchema } = require('../validators/booking.validator');

// GET /api/v1/properties
router.get(
  '/',
  optionalAuth,
  validate(propertyQuerySchema, 'query'),
  propertyController.listProperties
);

// GET /api/v1/properties/:propertyId
router.get('/:propertyId', optionalAuth, propertyController.getProperty);

// GET /api/v1/properties/:propertyId/availability
router.get('/:propertyId/availability', propertyController.checkAvailability);

// GET /api/v1/properties/:propertyId/reviews
router.get(
  '/:propertyId/reviews',
  validate(reviewQuerySchema, 'query'),
  reviewController.getPropertyReviews
);

// POST /api/v1/properties  (host only)
router.post(
  '/',
  authenticate,
  authorize('host', 'admin'),
  validate(createPropertySchema),
  propertyController.createProperty
);

// PATCH /api/v1/properties/:propertyId  (host only)
router.patch(
  '/:propertyId',
  authenticate,
  authorize('host', 'admin'),
  validate(updatePropertySchema),
  propertyController.updateProperty
);

// DELETE /api/v1/properties/:propertyId
router.delete(
  '/:propertyId',
  authenticate,
  authorize('host', 'admin'),
  propertyController.deleteProperty
);

// POST /api/v1/properties/:propertyId/images
router.post(
  '/:propertyId/images',
  authenticate,
  authorize('host', 'admin'),
  uploadLimiter,
  upload.array('images', 10),
  handleUploadError,
  propertyController.uploadPropertyImages
);

module.exports = router;
