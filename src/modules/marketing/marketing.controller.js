const marketingService = require('./marketing.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

const createEntry = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const entry = await marketingService.createEntry(req.body);
  return ApiResponse.created(res, { data: entry, message: 'Marketing spend entry created' });
});

const getEntryById = asyncHandler(async (req, res) => {
  const entry = await marketingService.getEntryById(req.params.id);
  return ApiResponse.success(res, { data: entry });
});

const getAllEntries = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await marketingService.getAllEntries(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const updateEntry = asyncHandler(async (req, res) => {
  const entry = await marketingService.updateEntry(req.params.id, req.body);
  return ApiResponse.success(res, { data: entry, message: 'Marketing spend entry updated' });
});

const deleteEntry = asyncHandler(async (req, res) => {
  await marketingService.deleteEntry(req.params.id);
  return ApiResponse.success(res, { message: 'Marketing spend entry deleted' });
});

const getSpendByPlatform = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const data = await marketingService.getSpendByPlatform(startDate, endDate);
  return ApiResponse.success(res, { data });
});

module.exports = { createEntry, getEntryById, getAllEntries, updateEntry, deleteEntry, getSpendByPlatform };
