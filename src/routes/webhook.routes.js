const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');

// POST /api/v1/webhooks/stripe
// NOTE: Raw body required for Stripe signature verification.
// This route must be mounted BEFORE express.json() in app.js.
router.post(
  '/stripe',
  express.raw({ type: 'application/json' }),
  paymentController.handleWebhook
);

module.exports = router;
