const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/booking.controller');
const paymentController = require('../controllers/payment.controller');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  createBookingSchema,
  bookingQuerySchema,
  updateBookingStatusSchema,
} = require('../validators/booking.validator');

// POST /api/v1/bookings
router.post(
  '/',
  authenticate,
  validate(createBookingSchema),
  bookingController.createBooking
);

// GET /api/v1/bookings/my  (guest's own bookings)
router.get(
  '/my',
  authenticate,
  validate(bookingQuerySchema, 'query'),
  bookingController.getMyBookings
);

// GET /api/v1/bookings/host  (host's incoming bookings)
router.get(
  '/host',
  authenticate,
  authorize('host', 'admin'),
  validate(bookingQuerySchema, 'query'),
  bookingController.getHostBookings
);

// GET /api/v1/bookings/:bookingId
router.get('/:bookingId', authenticate, bookingController.getBooking);

// PATCH /api/v1/bookings/:bookingId/status  (host confirms/rejects)
router.patch(
  '/:bookingId/status',
  authenticate,
  validate(updateBookingStatusSchema),
  bookingController.updateBookingStatus
);

// POST /api/v1/bookings/:bookingId/cancel
router.post('/:bookingId/cancel', authenticate, bookingController.cancelBooking);

// ── Payment sub-routes ────────────────────────────────────────────────────────

// POST /api/v1/bookings/:bookingId/payment-intent
router.post(
  '/:bookingId/payment-intent',
  authenticate,
  paymentController.createPaymentIntent
);

// GET /api/v1/bookings/:bookingId/payment
router.get('/:bookingId/payment', authenticate, paymentController.getPaymentDetails);

// POST /api/v1/bookings/:bookingId/simulate-webhook  (dev/test only)
router.post(
  '/:bookingId/simulate-webhook',
  authenticate,
  paymentController.simulateWebhook
);

module.exports = router;
