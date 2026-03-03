const Product = require('./product.model');
const ProductVariant = require('./productVariant.model');

class ProductRepository {
  // ─── Products ────────────────────────────
  async create(data) {
    return Product.create(data);
  }

  async findById(id) {
    return Product.findById(id).populate('variants').lean();
  }

  async findByShopifyId(shopifyProductId) {
    return Product.findOne({ shopifyProductId }).lean();
  }

  async findAll(filter = {}, { skip, limit, sort } = {}, projection = '') {
    return Product.find(filter)
      .select(projection)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async countDocuments(filter = {}) {
    return Product.countDocuments(filter);
  }

  async updateById(id, data) {
    return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  async upsertByShopifyId(shopifyProductId, data) {
    return Product.findOneAndUpdate(
      { shopifyProductId },
      { $set: data },
      { new: true, upsert: true, runValidators: true }
    ).lean();
  }

  async softDelete(id) {
    return Product.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  // ─── Variants ────────────────────────────
  async createVariant(data) {
    return ProductVariant.create(data);
  }

  async findVariantById(id) {
    return ProductVariant.findById(id).populate('product', 'title').lean();
  }

  async findVariantsByProduct(productId) {
    return ProductVariant.find({ product: productId, isDeleted: false }).lean();
  }

  async updateVariantById(id, data) {
    return ProductVariant.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  async softDeleteVariant(id) {
    return ProductVariant.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  }

  async upsertVariantByShopifyId(shopifyVariantId, data) {
    return ProductVariant.findOneAndUpdate(
      { shopifyVariantId },
      { $set: data },
      { new: true, upsert: true, runValidators: true }
    ).lean();
  }

  async deleteVariantsByProduct(productId) {
    return ProductVariant.updateMany(
      { product: productId },
      { isDeleted: true }
    );
  }
}

module.exports = new ProductRepository();
