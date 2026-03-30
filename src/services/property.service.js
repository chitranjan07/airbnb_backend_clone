const Property = require('../models/Property');
const Booking = require('../models/Booking');
const { NotFoundError, ForbiddenError } = require('../utils/errors');

// ── Helpers ───────────────────────────────────────────────────────────────────

const buildSearchFilter = (query) => {
  const filter = { isActive: true, isAvailable: true };

  if (query.city) filter['location.city'] = { $regex: query.city, $options: 'i' };
  if (query.country) filter['location.country'] = { $regex: query.country, $options: 'i' };
  if (query.propertyType) filter.propertyType = query.propertyType;
  if (query.bedrooms) filter.bedrooms = { $gte: parseInt(query.bedrooms) };
  if (query.maxGuests) filter.maxGuests = { $gte: parseInt(query.maxGuests) };

  if (query.minPrice || query.maxPrice) {
    filter['price.perNight'] = {};
    if (query.minPrice) filter['price.perNight'].$gte = +query.minPrice;
    if (query.maxPrice) filter['price.perNight'].$lte = +query.maxPrice;
  }

  if (query.minRating) filter['rating.average'] = { $gte: +query.minRating };

  if (query.amenities) {
    const amenityList = Array.isArray(query.amenities) ? query.amenities : [query.amenities];
    filter.amenities = { $all: amenityList };
  }

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  return filter;
};

const buildSortOption = (sortBy) => {
  const sorts = {
    price_asc: { 'price.perNight': 1 },
    price_desc: { 'price.perNight': -1 },
    rating_desc: { 'rating.average': -1 },
    newest: { createdAt: -1 },
  };
  return sorts[sortBy] || sorts.newest;
};

// ── Service Methods ───────────────────────────────────────────────────────────

const listProperties = async (query) => {
  const { page = 1, limit = 12, sortBy = 'newest', checkIn, checkOut } = query;
  const skip = (page - 1) * limit;

  let filter = buildSearchFilter(query);

  // Exclude properties with overlapping bookings
  if (checkIn && checkOut) {
    const overlappingBookings = await Booking.distinct('property', {
      status: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: new Date(checkOut) },
      checkOut: { $gt: new Date(checkIn) },
    });
    filter._id = { $nin: overlappingBookings };
  }

  const sort = buildSortOption(sortBy);

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('host', 'name avatar')
      .sort(sort)
      .skip(skip)
      .limit(+limit)
      .lean(),
    Property.countDocuments(filter),
  ]);

  return { properties, total };
};

const getPropertyById = async (propertyId) => {
  const property = await Property.findOne({ _id: propertyId, isActive: true })
    .populate('host', 'name avatar bio createdAt')
    .lean();
  if (!property) throw new NotFoundError('Property');
  return property;
};

const createProperty = async (hostId, data) => {
  const property = await Property.create({ ...data, host: hostId });
  return property;
};

const updateProperty = async (propertyId, hostId, updates) => {
  const property = await Property.findById(propertyId);
  if (!property) throw new NotFoundError('Property');
  if (property.host.toString() !== hostId.toString()) {
    throw new ForbiddenError('You are not the owner of this property');
  }

  Object.assign(property, updates);
  await property.save();
  return property;
};

const deleteProperty = async (propertyId, hostId, userRole) => {
  const property = await Property.findById(propertyId);
  if (!property) throw new NotFoundError('Property');
  if (property.host.toString() !== hostId.toString() && userRole !== 'admin') {
    throw new ForbiddenError('You are not the owner of this property');
  }

  // Soft delete
  property.isActive = false;
  await property.save();
};

const addImagesToProperty = async (propertyId, hostId, filenames) => {
  const property = await Property.findById(propertyId);
  if (!property) throw new NotFoundError('Property');
  if (property.host.toString() !== hostId.toString()) {
    throw new ForbiddenError('You are not the owner of this property');
  }

  const newImages = filenames.map((f) => `/uploads/${f}`);
  property.images.push(...newImages);
  await property.save();
  return property;
};

const checkAvailability = async (propertyId, checkIn, checkOut) => {
  const property = await Property.findById(propertyId);
  if (!property || !property.isActive) throw new NotFoundError('Property');

  const overlap = await Booking.findOne({
    property: propertyId,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  });

  return { available: !overlap, property };
};

module.exports = {
  listProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  addImagesToProperty,
  checkAvailability,
};
