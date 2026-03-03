const productService = require('./product.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const ApiResponse = require('../../shared/utils/ApiResponse');

// ─── Products ────────────────────────────

const createProduct = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  req.body.sourceType = 'manual';
  const product = await productService.createProduct(req.body);
  return ApiResponse.created(res, { data: product, message: 'Product created successfully' });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  return ApiResponse.success(res, { data: product });
});

const getAllProducts = asyncHandler(async (req, res) => {
  const { data, total, page, limit } = await productService.getAllProducts(req.query);
  return ApiResponse.paginated(res, { data, total, page, limit });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  return ApiResponse.success(res, { data: product, message: 'Product updated successfully' });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  return ApiResponse.success(res, { message: 'Product deleted successfully' });
});

// ─── Variants ────────────────────────────

const createVariant = asyncHandler(async (req, res) => {
  const variant = await productService.createVariant(req.params.productId, req.body);
  return ApiResponse.created(res, { data: variant, message: 'Variant created successfully' });
});

const getVariantsByProduct = asyncHandler(async (req, res) => {
  const variants = await productService.getVariantsByProduct(req.params.productId);
  return ApiResponse.success(res, { data: variants });
});

const updateVariant = asyncHandler(async (req, res) => {
  const variant = await productService.updateVariant(req.params.variantId, req.body);
  return ApiResponse.success(res, { data: variant, message: 'Variant updated successfully' });
});

const deleteVariant = asyncHandler(async (req, res) => {
  await productService.deleteVariant(req.params.variantId);
  return ApiResponse.success(res, { message: 'Variant deleted successfully' });
});

// ─── Shopify Webhook ─────────────────────

const shopifyWebhook = asyncHandler(async (req, res) => {
  const shopifyProduct = req.body;
  await productService.syncFromShopify(shopifyProduct);
  return ApiResponse.success(res, { message: 'Product synced from Shopify' });
});

module.exports = {
  createProduct,
  getProductById,
  getAllProducts,
  updateProduct,
  deleteProduct,
  createVariant,
  getVariantsByProduct,
  updateVariant,
  deleteVariant,
  shopifyWebhook,
};
