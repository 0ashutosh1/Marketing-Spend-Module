const { Router } = require('express');
const controller = require('./product.controller');
const authenticate = require('../../shared/middleware/authenticate');
const authorize = require('../../shared/middleware/authorize');
const validate = require('../../shared/middleware/validate');
const verifyShopifyWebhook = require('./shopifyWebhook.middleware');
const {
  createProductSchema,
  updateProductSchema,
  filterProductSchema,
  createVariantSchema,
  updateVariantSchema,
} = require('./product.validation');
const { objectIdSchema, objectIdParam } = require('../../shared/validators/common');

const router = Router();

// ─── Shopify Webhook (public, HMAC-verified) ─────
router.post('/webhook/shopify', verifyShopifyWebhook, controller.shopifyWebhook);

// ─── Protected Routes ─────────────────────────────
router.use(authenticate);

router
  .route('/')
  .post(authorize('product.create'), validate(createProductSchema), controller.createProduct)
  .get(authorize('product.view'), validate(filterProductSchema), controller.getAllProducts);

router
  .route('/:id')
  .get(authorize('product.view'), validate(objectIdSchema), controller.getProductById)
  .put(authorize('product.edit'), validate({ ...objectIdSchema, ...updateProductSchema }), controller.updateProduct)
  .delete(authorize('product.delete'), validate(objectIdSchema), controller.deleteProduct);

// ─── Variant Routes ───────────────────────────────
router
  .route('/:productId/variants')
  .post(authorize('product.edit'), validate({ ...objectIdParam('productId'), ...createVariantSchema }), controller.createVariant)
  .get(authorize('product.view'), validate(objectIdParam('productId')), controller.getVariantsByProduct);

router
  .route('/variants/:variantId')
  .put(authorize('product.edit'), validate({ ...objectIdParam('variantId'), ...updateVariantSchema }), controller.updateVariant)
  .delete(authorize('product.edit'), validate(objectIdParam('variantId')), controller.deleteVariant);

module.exports = router;
