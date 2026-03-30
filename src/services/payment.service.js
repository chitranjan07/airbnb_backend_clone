const stripe = require('../config/stripe');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const { NotFoundError, ForbiddenError, AppError } = require('../utils/errors');
const logger = require('../utils/logger');

// ── Payment Intent ────────────────────────────────────────────────────────────

const createPaymentIntent = async (bookingId, userId) => {
  const booking = await Booking.findById(bookingId).populate('property', 'title');
  if (!booking) throw new NotFoundError('Booking');
  if (booking.guest.toString() !== userId.toString()) {
    throw new ForbiddenError('You cannot pay for someone else\'s booking');
  }
  if (booking.paymentStatus === 'paid') {
    throw new AppError('This booking has already been paid', 400);
  }
  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw new AppError('Cannot create payment for this booking status', 400);
  }

  const amountInCents = Math.round(booking.pricing.total * 100);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: process.env.STRIPE_CURRENCY || 'usd',
    metadata: {
      bookingId: booking._id.toString(),
      guestId: userId.toString(),
      propertyTitle: booking.property?.title || '',
    },
    description: `Booking for ${booking.property?.title || bookingId}`,
  });

  // Persist the intent
  await Payment.findOneAndUpdate(
    { booking: bookingId },
    {
      booking: bookingId,
      payer: userId,
      amount: booking.pricing.total,
      currency: (process.env.STRIPE_CURRENCY || 'usd').toUpperCase(),
      status: 'pending',
      paymentIntentId: paymentIntent.id,
    },
    { upsert: true, new: true }
  );

  booking.paymentIntentId = paymentIntent.id;
  await booking.save({ validateBeforeSave: false });

  return { clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id };
};

// ── Webhook Handling ──────────────────────────────────────────────────────────

const handleWebhook = async (rawBody, signature) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error(`Stripe webhook signature verification failed: ${err.message}`);
    throw new AppError(`Webhook Error: ${err.message}`, 400);
  }

  logger.info(`Stripe webhook received: ${event.type}`);

  switch (event.type) {
    case 'payment_intent.succeeded':
      await onPaymentSucceeded(event.data.object);
      break;
    case 'payment_intent.payment_failed':
      await onPaymentFailed(event.data.object);
      break;
    case 'charge.refunded':
      await onChargeRefunded(event.data.object);
      break;
    default:
      logger.info(`Unhandled webhook event type: ${event.type}`);
  }

  return { received: true };
};

const onPaymentSucceeded = async (paymentIntent) => {
  const { bookingId } = paymentIntent.metadata;

  await Promise.all([
    Payment.findOneAndUpdate(
      { paymentIntentId: paymentIntent.id },
      { status: 'succeeded', stripeChargeId: paymentIntent.latest_charge },
      { new: true }
    ),
    Booking.findByIdAndUpdate(bookingId, {
      paymentStatus: 'paid',
      status: 'confirmed',
      stripeChargeId: paymentIntent.latest_charge,
    }),
  ]);

  logger.info(`Payment succeeded for booking ${bookingId}`);
};

const onPaymentFailed = async (paymentIntent) => {
  const { bookingId } = paymentIntent.metadata;

  await Payment.findOneAndUpdate(
    { paymentIntentId: paymentIntent.id },
    {
      status: 'failed',
      failureCode: paymentIntent.last_payment_error?.code,
      failureMessage: paymentIntent.last_payment_error?.message,
    }
  );

  logger.warn(`Payment failed for booking ${bookingId}`);
};

const onChargeRefunded = async (charge) => {
  const payment = await Payment.findOneAndUpdate(
    { stripeChargeId: charge.id },
    {
      status: 'refunded',
      refundId: charge.refunds?.data?.[0]?.id,
      refundAmount: charge.amount_refunded / 100,
    },
    { new: true }
  );

  if (payment) {
    await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: 'refunded' });
    logger.info(`Refund processed for booking ${payment.booking}`);
  }
};

// ── Simulate Webhook (dev/test only) ─────────────────────────────────────────

const simulateWebhook = async (bookingId, eventType, userId) => {
  if (process.env.NODE_ENV === 'production') {
    throw new AppError('Webhook simulation is not available in production', 403);
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking');
  if (booking.guest.toString() !== userId.toString()) {
    throw new ForbiddenError('Not authorised');
  }

  if (eventType === 'payment_intent.succeeded') {
    await Promise.all([
      Payment.findOneAndUpdate(
        { booking: bookingId },
        { status: 'succeeded' },
        { new: true }
      ),
      Booking.findByIdAndUpdate(bookingId, {
        paymentStatus: 'paid',
        status: 'confirmed',
      }),
    ]);
    return { simulated: true, event: 'payment_intent.succeeded', bookingId };
  }

  if (eventType === 'payment_intent.payment_failed') {
    await Payment.findOneAndUpdate({ booking: bookingId }, { status: 'failed' });
    return { simulated: true, event: 'payment_intent.payment_failed', bookingId };
  }

  throw new AppError(`Unknown simulation event: ${eventType}`, 400);
};

const getPaymentByBooking = async (bookingId, userId, userRole) => {
  const payment = await Payment.findOne({ booking: bookingId }).populate('booking');
  if (!payment) throw new NotFoundError('Payment');

  const booking = await Booking.findById(bookingId);
  const isGuest = booking?.guest.toString() === userId.toString();
  const isHost = booking?.host.toString() === userId.toString();
  if (!isGuest && !isHost && userRole !== 'admin') {
    throw new ForbiddenError('Access denied');
  }

  return payment;
};

module.exports = {
  createPaymentIntent,
  handleWebhook,
  simulateWebhook,
  getPaymentByBooking,
};
