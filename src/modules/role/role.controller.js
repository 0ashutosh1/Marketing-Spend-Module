const roleService = require('./role.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

const createRole = asyncHandler(async (req, res) => {
  const role = await roleService.createRole(req.body);
  return ApiResponse.created(res, { data: role, message: 'Role created successfully' });
});

const getRoleById = asyncHandler(async (req, res) => {
  const role = await roleService.getRoleById(req.params.id);
  return ApiResponse.success(res, { data: role });
});

const getAllRoles = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await roleService.getAllRoles(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const updateRole = asyncHandler(async (req, res) => {
  const role = await roleService.updateRole(req.params.id, req.body);
  return ApiResponse.success(res, { data: role, message: 'Role updated successfully' });
});

const deleteRole = asyncHandler(async (req, res) => {
  await roleService.deleteRole(req.params.id);
  return ApiResponse.success(res, { message: 'Role deleted successfully' });
});

module.exports = { createRole, getRoleById, getAllRoles, updateRole, deleteRole };
