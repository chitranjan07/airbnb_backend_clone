const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { upload, handleUploadError } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { updateProfileSchema } = require('../validators/booking.validator');

// GET /api/v1/users/profile
router.get('/profile', authenticate, userController.getProfile);

// PATCH /api/v1/users/profile
router.patch('/profile', authenticate, validate(updateProfileSchema), userController.updateProfile);

// POST /api/v1/users/avatar
router.post(
  '/avatar',
  authenticate,
  uploadLimiter,
  upload.single('avatar'),
  handleUploadError,
  userController.uploadAvatar
);

// GET /api/v1/users/bookings
router.get('/bookings', authenticate, userController.getMyBookings);

// GET /api/v1/users/listings
router.get('/listings', authenticate, userController.getMyListings);

// GET /api/v1/users/:userId  (public profile)
router.get('/:userId', userController.getPublicProfile);

module.exports = router;
