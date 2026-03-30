const propertyService = require('../services/property.service');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorHandler');

const listProperties = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, ...filters } = req.query;
  const { properties, total } = await propertyService.listProperties({ page, limit, ...filters });
  sendPaginated(res, { data: properties, page, limit, total, message: 'Properties retrieved' });
});

const getProperty = asyncHandler(async (req, res) => {
  const property = await propertyService.getPropertyById(req.params.propertyId);
  sendSuccess(res, { data: property });
});

const createProperty = asyncHandler(async (req, res) => {
  const property = await propertyService.createProperty(req.user._id, req.body);
  sendCreated(res, { message: 'Property created successfully', data: property });
});

const updateProperty = asyncHandler(async (req, res) => {
  const property = await propertyService.updateProperty(
    req.params.propertyId,
    req.user._id,
    req.body
  );
  sendSuccess(res, { message: 'Property updated', data: property });
});

const deleteProperty = asyncHandler(async (req, res) => {
  await propertyService.deleteProperty(req.params.propertyId, req.user._id, req.user.role);
  sendSuccess(res, { message: 'Property deleted successfully' });
});

const uploadPropertyImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, message: 'No images uploaded' });
  }
  const filenames = req.files.map((f) => f.filename);
  const property = await propertyService.addImagesToProperty(
    req.params.propertyId,
    req.user._id,
    filenames
  );
  sendSuccess(res, { message: 'Images uploaded', data: property });
});

const checkAvailability = asyncHandler(async (req, res) => {
  const { checkIn, checkOut } = req.query;
  const result = await propertyService.checkAvailability(
    req.params.propertyId,
    checkIn,
    checkOut
  );
  sendSuccess(res, { data: result });
});

module.exports = {
  listProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  uploadPropertyImages,
  checkAvailability,
};
