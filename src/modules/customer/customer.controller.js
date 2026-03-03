const customerService = require('./customer.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

const createCustomer = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const customer = await customerService.createCustomer(req.body);
  return ApiResponse.created(res, { data: customer, message: 'Customer created successfully' });
});

const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomerById(req.params.id);
  return ApiResponse.success(res, { data: customer });
});

const getAllCustomers = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await customerService.getAllCustomers(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.updateCustomer(req.params.id, req.body);
  return ApiResponse.success(res, { data: customer, message: 'Customer updated successfully' });
});

const deleteCustomer = asyncHandler(async (req, res) => {
  await customerService.deleteCustomer(req.params.id);
  return ApiResponse.success(res, { message: 'Customer deleted successfully' });
});

const searchCustomers = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await customerService.searchCustomers(
    req.query.q,
    req.query
  );
  return ApiResponse.paginated(res, { data, total, page, limit });
});

module.exports = { createCustomer, getCustomerById, getAllCustomers, updateCustomer, deleteCustomer, searchCustomers };
