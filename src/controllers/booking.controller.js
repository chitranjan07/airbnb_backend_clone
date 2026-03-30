const bookingService = require('../services/booking.service');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user._id, req.body);
  sendCreated(res, { message: 'Booking created successfully', data: booking });
});

const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(
    req.params.bookingId,
    req.user._id,
    req.user.role
  );
  sendSuccess(res, { data: booking });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const { page, limit, status, sortBy } = req.query;
  const { bookings, total } = await bookingService.getGuestBookings(req.user._id, {
    page, limit, status, sortBy,
  });
  sendPaginated(res, { data: bookings, page: page || 1, limit: limit || 10, total });
});

const getHostBookings = asyncHandler(async (req, res) => {
  const { page, limit, status, sortBy } = req.query;
  const { bookings, total } = await bookingService.getHostBookings(req.user._id, {
    page, limit, status, sortBy,
  });
  sendPaginated(res, { data: bookings, page: page || 1, limit: limit || 10, total });
});

const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateBookingStatus(
    req.params.bookingId,
    req.user._id,
    req.user.role,
    req.body
  );
  sendSuccess(res, { message: `Booking ${booking.status}`, data: booking });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(
    req.params.bookingId,
    req.user._id,
    req.body.reason
  );
  sendSuccess(res, { message: 'Booking cancelled', data: booking });
});

module.exports = {
  createBooking,
  getBooking,
  getMyBookings,
  getHostBookings,
  updateBookingStatus,
  cancelBooking,
};
