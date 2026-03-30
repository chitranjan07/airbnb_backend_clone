/**
 * Standardised API response helper.
 * All responses follow { success, message, data, meta } shape.
 */

const sendSuccess = (res, { message = 'Success', data = null, meta = null, statusCode = 200 } = {}) => {
  const payload = { success: true, message };
  if (data !== null) payload.data = data;
  if (meta !== null) payload.meta = meta;
  return res.status(statusCode).json(payload);
};

const sendError = (res, { message = 'An error occurred', statusCode = 500, errors = null } = {}) => {
  const payload = { success: false, message };
  if (errors) payload.errors = errors;
  return res.status(statusCode).json(payload);
};

const sendCreated = (res, { message = 'Created successfully', data = null } = {}) =>
  sendSuccess(res, { message, data, statusCode: 201 });

const sendPaginated = (res, { data, page, limit, total, message = 'Success' }) => {
  const totalPages = Math.ceil(total / limit);
  return sendSuccess(res, {
    message,
    data,
    meta: { page: +page, limit: +limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
  });
};

module.exports = { sendSuccess, sendError, sendCreated, sendPaginated };
