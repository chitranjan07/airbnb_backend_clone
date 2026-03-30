const Joi = require('joi');

const locationSchema = Joi.object({
  address: Joi.string().trim().required(),
  city: Joi.string().trim().required(),
  state: Joi.string().trim().allow('', null),
  country: Joi.string().trim().required(),
  zipCode: Joi.string().trim().allow('', null),
  coordinates: Joi.object({
    lat: Joi.number().min(-90).max(90),
    lng: Joi.number().min(-180).max(180),
  }).optional(),
});

const priceSchema = Joi.object({
  perNight: Joi.number().min(1).required(),
  cleaningFee: Joi.number().min(0).default(0),
  serviceFee: Joi.number().min(0).default(0),
});

const amenitiesList = [
  'wifi','parking','pool','gym','kitchen','washer','dryer','ac','heating',
  'tv','workspace','pet_friendly','smoking_allowed','elevator','doorman',
  'balcony','backyard','bbq','hot_tub',
];

const propertyTypeList = ['apartment','house','villa','condo','cabin','studio','room','other'];

const createPropertySchema = Joi.object({
  title: Joi.string().min(5).max(150).trim().required(),
  description: Joi.string().min(20).max(5000).required(),
  propertyType: Joi.string().valid(...propertyTypeList).required(),
  location: locationSchema.required(),
  price: priceSchema.required(),
  amenities: Joi.array().items(Joi.string().valid(...amenitiesList)).default([]),
  images: Joi.array().items(Joi.string().uri()).max(20).default([]),
  bedrooms: Joi.number().integer().min(0).max(50).required(),
  bathrooms: Joi.number().min(0.5).max(50).required(),
  maxGuests: Joi.number().integer().min(1).max(100).required(),
  rules: Joi.string().max(1000).allow('', null).default(''),
  minimumStay: Joi.number().integer().min(1).default(1),
});

const updatePropertySchema = createPropertySchema.fork(
  ['title', 'description', 'propertyType', 'location', 'price', 'bedrooms', 'bathrooms', 'maxGuests'],
  (schema) => schema.optional()
);

const propertyQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(12),
  city: Joi.string().trim().allow('', null),
  country: Joi.string().trim().allow('', null),
  minPrice: Joi.number().min(0),
  maxPrice: Joi.number().min(0),
  minRating: Joi.number().min(0).max(5),
  amenities: Joi.alternatives().try(
    Joi.array().items(Joi.string().valid(...amenitiesList)),
    Joi.string().valid(...amenitiesList)
  ),
  propertyType: Joi.string().valid(...propertyTypeList),
  bedrooms: Joi.number().integer().min(0),
  maxGuests: Joi.number().integer().min(1),
  checkIn: Joi.date().iso(),
  checkOut: Joi.date().iso().greater(Joi.ref('checkIn')),
  sortBy: Joi.string().valid('price_asc','price_desc','rating_desc','newest').default('newest'),
  search: Joi.string().trim().max(200).allow('', null),
});

module.exports = { createPropertySchema, updatePropertySchema, propertyQuerySchema };
