const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    payer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      default: 'USD',
    },
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentIntentId: { type: String, unique: true, sparse: true },
    paymentMethodId: { type: String, default: null },
    stripeChargeId: { type: String, default: null },
    receiptUrl: { type: String, default: null },
    refundId: { type: String, default: null },
    refundAmount: { type: Number, default: 0 },
    refundReason: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    failureCode: { type: String, default: null },
    failureMessage: { type: String, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

paymentSchema.index({ paymentIntentId: 1 });
paymentSchema.index({ createdAt: -1 });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;
