const userService = require('./user.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

const register = asyncHandler(async (req, res) => {
  const result = await userService.register(req.body);
  return ApiResponse.created(res, { data: result, message: 'User registered successfully' });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await userService.login(email, password);
  return ApiResponse.success(res, { data: result, message: 'Login successful' });
});

const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;
  const tokens = await userService.refreshToken(token);
  return ApiResponse.success(res, { data: tokens, message: 'Token refreshed' });
});

const logout = asyncHandler(async (req, res) => {
  await userService.logout(req.user.id);
  return ApiResponse.success(res, { message: 'Logged out successfully' });
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.user.id);
  return ApiResponse.success(res, { data: user });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await userService.getAllUsers(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return ApiResponse.success(res, { data: user });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);
  return ApiResponse.success(res, { data: user, message: 'User updated successfully' });
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  return ApiResponse.success(res, { message: 'User deleted successfully' });
});

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
