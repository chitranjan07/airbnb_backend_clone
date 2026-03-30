const paymentService = require('../services/payment.service');
const { sendSuccess, sendCreated } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

const createPaymentIntent = asyncHandler(async (req, res) => {
  const result = await paymentService.createPaymentIntent(
    req.params.bookingId,
    req.user._id
  );
  sendCreated(res, { message: 'Payment intent created', data: result });
});

// Raw body needed for Stripe signature verification — handled at route level
const handleWebhook = async (req, res, next) => {
  try {
    const sig = req.headers['stripe-signature'];
    const result = await paymentService.handleWebhook(req.body, sig);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const simulateWebhook = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  const { eventType } = req.body;
  const result = await paymentService.simulateWebhook(bookingId, eventType, req.user._id);
  sendSuccess(res, { message: 'Webhook simulated', data: result });
});

const getPaymentDetails = asyncHandler(async (req, res) => {
  const payment = await paymentService.getPaymentByBooking(
    req.params.bookingId,
    req.user._id,
    req.user.role
  );
  sendSuccess(res, { data: payment });
});

module.exports = { createPaymentIntent, handleWebhook, simulateWebhook, getPaymentDetails };
