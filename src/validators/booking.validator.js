const Joi = require('joi');

// ── Booking ──────────────────────────────────────────────────────────────────

const createBookingSchema = Joi.object({
  propertyId: Joi.string().hex().length(24).required(),
  checkIn: Joi.date().iso().min('now').required(),
  checkOut: Joi.date().iso().greater(Joi.ref('checkIn')).required(),
  guests: Joi.object({
    adults: Joi.number().integer().min(1).required(),
    children: Joi.number().integer().min(0).default(0),
    infants: Joi.number().integer().min(0).default(0),
  }).required(),
  specialRequests: Joi.string().max(500).allow('', null).default(''),
});

const bookingQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  status: Joi.string().valid('pending','confirmed','cancelled','completed','rejected'),
  sortBy: Joi.string().valid('newest','oldest','checkIn').default('newest'),
});

const updateBookingStatusSchema = Joi.object({
  status: Joi.string().valid('confirmed','rejected','cancelled').required(),
  cancellationReason: Joi.when('status', {
    is: Joi.valid('cancelled','rejected'),
    then: Joi.string().max(500).allow('', null),
  }),
});

// ── Review ────────────────────────────────────────────────────────────────────

const createReviewSchema = Joi.object({
  bookingId: Joi.string().hex().length(24).required(),
  rating: Joi.object({
    overall: Joi.number().integer().min(1).max(5).required(),
    cleanliness: Joi.number().integer().min(1).max(5),
    communication: Joi.number().integer().min(1).max(5),
    checkIn: Joi.number().integer().min(1).max(5),
    accuracy: Joi.number().integer().min(1).max(5),
    location: Joi.number().integer().min(1).max(5),
    value: Joi.number().integer().min(1).max(5),
  }).required(),
  comment: Joi.string().min(10).max(2000).required(),
});

const hostResponseSchema = Joi.object({
  comment: Joi.string().min(5).max(1000).required(),
});

const reviewQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  sortBy: Joi.string().valid('newest','oldest','rating_asc','rating_desc').default('newest'),
});

// ── User Profile ──────────────────────────────────────────────────────────────

const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim(),
  phone: Joi.string().trim().allow('', null),
  bio: Joi.string().max(500).allow('', null),
});

module.exports = {
  createBookingSchema,
  bookingQuerySchema,
  updateBookingStatusSchema,
  createReviewSchema,
  hostResponseSchema,
  reviewQuerySchema,
  updateProfileSchema,
};
