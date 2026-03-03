const { Router } = require('express');
const controller = require('./order.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const verifyShopifyWebhook = require('../product/shopifyWebhook.middleware');
const {
  createOrderSchema,
  updateOrderSchema,
  filterOrderSchema,
  addOrderItemSchema,
  updateOrderItemSchema,
} = require('./order.validation');
const { objectIdSchema, objectIdParam } = require('../../shared/validators/common');

const router = Router();

// ─── Shopify Webhook (public, HMAC-verified) ─────
router.post('/webhook/shopify', verifyShopifyWebhook, controller.shopifyOrderWebhook);

// ─── Protected Routes ─────────────────────────────
router.use(authenticate);

// Dashboard
router.get('/dashboard', authorize('order.view'), controller.getDashboard);

router
  .route('/')
  .post(authorize('order.create'), validate(createOrderSchema), controller.createOrder)
  .get(authorize('order.view'), validate(filterOrderSchema), controller.getAllOrders);

router
  .route('/:id')
  .get(authorize('order.view'), validate(objectIdSchema), controller.getOrderById)
  .put(authorize('order.edit'), validate({ ...objectIdSchema, ...updateOrderSchema }), controller.updateOrder)
  .delete(authorize('order.delete'), validate(objectIdSchema), controller.deleteOrder);

// Order Items
router
  .route('/:id/items')
  .get(authorize('order.view'), validate(objectIdSchema), controller.getOrderItems)
  .post(authorize('order.edit'), validate({ ...objectIdSchema, ...addOrderItemSchema }), controller.addOrderItem);

router
  .route('/items/:itemId')
  .put(authorize('order.edit'), validate({ ...objectIdParam('itemId'), ...updateOrderItemSchema }), controller.updateOrderItem)
  .delete(authorize('order.edit'), validate(objectIdParam('itemId')), controller.deleteOrderItem);

module.exports = router;
