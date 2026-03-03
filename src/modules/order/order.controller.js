const orderService = require('./order.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

// ─── Orders ──────────────────────────────

const createOrder = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  req.body.sourceType = 'manual';
  const order = await orderService.createOrder(req.body);
  return ApiResponse.created(res, { data: order, message: 'Order created successfully' });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  return ApiResponse.success(res, { data: order });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await orderService.getAllOrders(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const updateOrder = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrder(req.params.id, req.body);
  return ApiResponse.success(res, { data: order, message: 'Order updated successfully' });
});

const deleteOrder = asyncHandler(async (req, res) => {
  await orderService.deleteOrder(req.params.id);
  return ApiResponse.success(res, { message: 'Order deleted successfully' });
});

// ─── Dashboard ───────────────────────────

const getDashboard = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const dashboard = await orderService.getDashboard(startDate, endDate);
  return ApiResponse.success(res, { data: dashboard });
});

// ─── Shopify Webhook ─────────────────────

const shopifyOrderWebhook = asyncHandler(async (req, res) => {
  const order = await orderService.syncFromShopify(req.body);
  if (!order) {
    return ApiResponse.success(res, { message: 'Order skipped (not fulfilled)' });
  }
  return ApiResponse.success(res, { message: 'Order synced from Shopify' });
});

// ─── Order Items ─────────────────────────

const getOrderItems = asyncHandler(async (req, res) => {
  const items = await orderService.getOrderItems(req.params.id);
  return ApiResponse.success(res, { data: items });
});

const addOrderItem = asyncHandler(async (req, res) => {
  const item = await orderService.addOrderItem(req.params.id, req.body);
  return ApiResponse.created(res, { data: item, message: 'Order item added' });
});

const updateOrderItem = asyncHandler(async (req, res) => {
  const item = await orderService.updateOrderItem(req.params.itemId, req.body);
  return ApiResponse.success(res, { data: item, message: 'Order item updated' });
});

const deleteOrderItem = asyncHandler(async (req, res) => {
  await orderService.deleteOrderItem(req.params.itemId);
  return ApiResponse.success(res, { message: 'Order item deleted' });
});

module.exports = {
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrder,
  deleteOrder,
  getDashboard,
  shopifyOrderWebhook,
  getOrderItems,
  addOrderItem,
  updateOrderItem,
  deleteOrderItem,
};
