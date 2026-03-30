const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, trim: true },
    country: { type: String, required: true, trim: true },
    zipCode: { type: String, trim: true },
    coordinates: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    propertyType: {
      type: String,
      enum: ['apartment', 'house', 'villa', 'condo', 'cabin', 'studio', 'room', 'other'],
      required: true,
    },
    location: { type: locationSchema, required: true },
    price: {
      perNight: { type: Number, required: true, min: [1, 'Price must be at least 1'] },
      cleaningFee: { type: Number, default: 0 },
      serviceFee: { type: Number, default: 0 },
    },
    amenities: {
      type: [String],
      enum: [
        'wifi', 'parking', 'pool', 'gym', 'kitchen', 'washer', 'dryer',
        'ac', 'heating', 'tv', 'workspace', 'pet_friendly', 'smoking_allowed',
        'elevator', 'doorman', 'balcony', 'backyard', 'bbq', 'hot_tub',
      ],
      default: [],
    },
    images: {
      type: [String],
      validate: [
        { validator: (v) => v.length <= 20, message: 'Cannot have more than 20 images' },
      ],
      default: [],
    },
    bedrooms: { type: Number, required: true, min: 0, max: 50 },
    bathrooms: { type: Number, required: true, min: 0.5, max: 50 },
    maxGuests: { type: Number, required: true, min: 1, max: 100 },
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
    isAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    unavailableDates: {
      type: [Date],
      default: [],
    },
    rules: {
      type: String,
      maxlength: [1000, 'House rules cannot exceed 1000 characters'],
      default: '',
    },
    minimumStay: { type: Number, default: 1, min: 1 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtuals
propertySchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'property',
});

// Indexes for search performance
propertySchema.index({ 'location.city': 1 });
propertySchema.index({ 'location.country': 1 });
propertySchema.index({ 'price.perNight': 1 });
propertySchema.index({ 'rating.average': -1 });
propertySchema.index({ isActive: 1, isAvailable: 1 });
propertySchema.index({ host: 1 });
propertySchema.index({ amenities: 1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({
  title: 'text',
  description: 'text',
  'location.city': 'text',
  'location.country': 'text',
});

const Property = mongoose.model('Property', propertySchema);
module.exports = Property;
