const followupService = require('./followup.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

const createFollowup = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const followup = await followupService.createFollowup(req.body);
  return ApiResponse.created(res, { data: followup, message: 'Followup created successfully' });
});

const getFollowupById = asyncHandler(async (req, res) => {
  const followup = await followupService.getFollowupById(req.params.id);
  return ApiResponse.success(res, { data: followup });
});

const getAllFollowups = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await followupService.getAllFollowups(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const getFollowupsByCustomer = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await followupService.getFollowupsByCustomer(
    req.params.customerId,
    req.query
  );
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const updateFollowup = asyncHandler(async (req, res) => {
  const followup = await followupService.updateFollowup(req.params.id, req.body);
  return ApiResponse.success(res, { data: followup, message: 'Followup updated successfully' });
});

const deleteFollowup = asyncHandler(async (req, res) => {
  await followupService.deleteFollowup(req.params.id);
  return ApiResponse.success(res, { message: 'Followup deleted successfully' });
});

const getUpcomingFollowups = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await followupService.getUpcomingFollowups(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

module.exports = {
  createFollowup,
  getFollowupById,
  getAllFollowups,
  getFollowupsByCustomer,
  updateFollowup,
  deleteFollowup,
  getUpcomingFollowups,
};
