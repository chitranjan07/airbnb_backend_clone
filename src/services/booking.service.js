const Booking = require('../models/Booking');
const Property = require('../models/Property');
const { NotFoundError, ForbiddenError, ConflictError, AppError } = require('../utils/errors');

// ── Helpers ───────────────────────────────────────────────────────────────────

const calcNights = (checkIn, checkOut) =>
  Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));

const calcPricing = (property, nights) => {
  const perNight = property.price.perNight;
  const cleaningFee = property.price.cleaningFee || 0;
  const serviceFee = property.price.serviceFee || 0;
  const subtotal = perNight * nights;
  const total = subtotal + cleaningFee + serviceFee;
  return { perNight, nights, cleaningFee, serviceFee, total };
};

const checkOverlap = async (propertyId, checkIn, checkOut, excludeBookingId = null) => {
  const filter = {
    property: propertyId,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) },
  };
  if (excludeBookingId) filter._id = { $ne: excludeBookingId };

  const overlap = await Booking.findOne(filter);
  return !!overlap;
};

// ── Service Methods ───────────────────────────────────────────────────────────

const createBooking = async (guestId, { propertyId, checkIn, checkOut, guests, specialRequests }) => {
  const property = await Property.findById(propertyId).populate('host');
  if (!property || !property.isActive) throw new NotFoundError('Property');
  if (!property.isAvailable) throw new AppError('Property is not available for booking', 400);

  // Guest cannot book their own property
  if (property.host._id.toString() === guestId.toString()) {
    throw new ForbiddenError('You cannot book your own property');
  }

  // Validate guest count
  const totalGuests = guests.adults + (guests.children || 0);
  if (totalGuests > property.maxGuests) {
    throw new AppError(`Property allows a maximum of ${property.maxGuests} guests`, 400);
  }

  // Minimum stay
  const nights = calcNights(checkIn, checkOut);
  if (nights < property.minimumStay) {
    throw new AppError(`Minimum stay is ${property.minimumStay} night(s)`, 400);
  }

  // Double-booking prevention
  const hasOverlap = await checkOverlap(propertyId, checkIn, checkOut);
  if (hasOverlap) throw new ConflictError('Property is already booked for these dates');

  const pricing = calcPricing(property, nights);

  const booking = await Booking.create({
    property: propertyId,
    guest: guestId,
    host: property.host._id,
    checkIn,
    checkOut,
    guests,
    pricing,
    specialRequests,
    status: 'pending',
  });

  return booking.populate([
    { path: 'property', select: 'title images location price' },
    { path: 'host', select: 'name avatar email' },
  ]);
};

const getBookingById = async (bookingId, userId, userRole) => {
  const booking = await Booking.findById(bookingId)
    .populate('property', 'title images location price rules')
    .populate('guest', 'name avatar email phone')
    .populate('host', 'name avatar email phone');

  if (!booking) throw new NotFoundError('Booking');

  const isGuest = booking.guest._id.toString() === userId.toString();
  const isHost = booking.host._id.toString() === userId.toString();
  const isAdmin = userRole === 'admin';

  if (!isGuest && !isHost && !isAdmin) {
    throw new ForbiddenError('You do not have access to this booking');
  }

  return booking;
};

const getGuestBookings = async (guestId, { page = 1, limit = 10, status, sortBy = 'newest' }) => {
  const filter = { guest: guestId };
  if (status) filter.status = status;

  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, checkIn: { checkIn: 1 } };
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('property', 'title images location price rating')
      .populate('host', 'name avatar')
      .sort(sortMap[sortBy] || sortMap.newest)
      .skip(skip)
      .limit(+limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return { bookings, total };
};

const getHostBookings = async (hostId, { page = 1, limit = 10, status, sortBy = 'newest' }) => {
  const filter = { host: hostId };
  if (status) filter.status = status;

  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, checkIn: { checkIn: 1 } };
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('property', 'title images location')
      .populate('guest', 'name avatar email')
      .sort(sortMap[sortBy] || sortMap.newest)
      .skip(skip)
      .limit(+limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  return { bookings, total };
};

const updateBookingStatus = async (bookingId, actorId, userRole, { status, cancellationReason }) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking');

  const isGuest = booking.guest.toString() === actorId.toString();
  const isHost = booking.host.toString() === actorId.toString();
  const isAdmin = userRole === 'admin';

  // Hosts can confirm or reject; guests or hosts can cancel; admins can do anything
  if (status === 'confirmed' || status === 'rejected') {
    if (!isHost && !isAdmin) throw new ForbiddenError('Only the host can confirm or reject bookings');
  }
  if (status === 'cancelled') {
    if (!isGuest && !isHost && !isAdmin) throw new ForbiddenError('Not authorised to cancel');
  }

  // Status transition guard
  const allowedTransitions = {
    pending: ['confirmed', 'rejected', 'cancelled'],
    confirmed: ['cancelled', 'completed'],
    cancelled: [],
    rejected: [],
    completed: [],
  };
  if (!allowedTransitions[booking.status]?.includes(status)) {
    throw new AppError(`Cannot transition booking from '${booking.status}' to '${status}'`, 400);
  }

  booking.status = status;
  if (status === 'cancelled' || status === 'rejected') {
    booking.cancellationReason = cancellationReason || null;
    booking.cancelledAt = new Date();
    booking.cancelledBy = actorId;
  }

  await booking.save();
  return booking;
};

const cancelBooking = async (bookingId, guestId, reason) => {
  return updateBookingStatus(bookingId, guestId, 'user', {
    status: 'cancelled',
    cancellationReason: reason,
  });
};

module.exports = {
  createBooking,
  getBookingById,
  getGuestBookings,
  getHostBookings,
  updateBookingStatus,
  cancelBooking,
};
