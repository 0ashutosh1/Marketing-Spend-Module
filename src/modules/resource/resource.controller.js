const resourceService = require('./resource.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

const createResource = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const resource = await resourceService.createResource(req.body);
  return ApiResponse.created(res, { data: resource, message: 'Resource created successfully' });
});

const getResourceById = asyncHandler(async (req, res) => {
  const resource = await resourceService.getResourceById(req.params.id);
  return ApiResponse.success(res, { data: resource });
});

const getAllResources = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await resourceService.getAllResources(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const updateResource = asyncHandler(async (req, res) => {
  const resource = await resourceService.updateResource(req.params.id, req.body);
  return ApiResponse.success(res, { data: resource, message: 'Resource updated successfully' });
});

const deleteResource = asyncHandler(async (req, res) => {
  await resourceService.deleteResource(req.params.id);
  return ApiResponse.success(res, { message: 'Resource deleted successfully' });
});

const getAllPermissions = asyncHandler(async (_req, res) => {
  const permissions = await resourceService.getAllPermissions();
  return ApiResponse.success(res, { data: permissions });
});

module.exports = { createResource, getResourceById, getAllResources, updateResource, deleteResource, getAllPermissions };
