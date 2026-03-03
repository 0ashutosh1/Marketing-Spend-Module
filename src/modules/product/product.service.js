const productRepository = require('./product.repository');
const { NotFoundError } = require('../../shared/utils/AppError');
const { buildPaginationOptions } = require('../../shared/utils/queryHelpers');
const logger = require('../../shared/utils/logger');

class ProductService {
  // ─── Products ────────────────────────────

  async createProduct(data) {
    const product = await productRepository.create(data);

    // Create variants if provided inline
    if (data.variants && data.variants.length > 0) {
      for (const variant of data.variants) {
        await productRepository.createVariant({ ...variant, product: product._id });
      }
    }

    return productRepository.findById(product._id);
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) throw new NotFoundError('Product not found');
    return product;
  }

  async getAllProducts(query) {
    const { skip, limit, sort, page } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (query.sourceType) filter.sourceType = query.sourceType;
    if (query.status) filter.status = query.status;
    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { sku: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [data, total] = await Promise.all([
      productRepository.findAll(filter, { skip, limit, sort }),
      productRepository.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }

  async updateProduct(id, data) {
    const product = await productRepository.updateById(id, data);
    if (!product) throw new NotFoundError('Product not found');
    return product;
  }

  async deleteProduct(id) {
    const product = await productRepository.softDelete(id);
    if (!product) throw new NotFoundError('Product not found');
    // Soft delete variants as well
    await productRepository.deleteVariantsByProduct(id);
    return product;
  }

  // ─── Shopify Sync ────────────────────────

  async syncFromShopify(shopifyProduct) {
    try {
      const productData = {
        title: shopifyProduct.title,
        description: shopifyProduct.body_html,
        shopifyProductId: String(shopifyProduct.id),
        sourceType: 'shopify',
        vendor: shopifyProduct.vendor,
        productType: shopifyProduct.product_type,
        tags: shopifyProduct.tags ? shopifyProduct.tags.split(',').map((t) => t.trim()) : [],
        images: (shopifyProduct.images || []).map((img) => ({
          src: img.src,
          alt: img.alt,
          position: img.position,
        })),
        status: shopifyProduct.status === 'active' ? 'active' : 'draft',
        shopifyData: shopifyProduct,
      };

      // Set price from first variant
      if (shopifyProduct.variants && shopifyProduct.variants.length > 0) {
        productData.price = parseFloat(shopifyProduct.variants[0].price) || 0;
        productData.sku = shopifyProduct.variants[0].sku;
      }

      const product = await productRepository.upsertByShopifyId(
        String(shopifyProduct.id),
        productData
      );

      // Sync variants
      if (shopifyProduct.variants) {
        for (const v of shopifyProduct.variants) {
          await productRepository.upsertVariantByShopifyId(String(v.id), {
            product: product._id,
            shopifyVariantId: String(v.id),
            title: v.title,
            sku: v.sku,
            price: parseFloat(v.price) || 0,
            compareAtPrice: v.compare_at_price ? parseFloat(v.compare_at_price) : undefined,
            inventory: v.inventory_quantity || 0,
            weight: v.weight || 0,
            weightUnit: v.weight_unit || 'g',
            option1: v.option1,
            option2: v.option2,
            option3: v.option3,
            barcode: v.barcode,
          });
        }
      }

      logger.info(`Shopify product synced: ${shopifyProduct.id} - ${shopifyProduct.title}`);
      return product;
    } catch (error) {
      logger.error(`Shopify product sync failed for ${shopifyProduct.id}:`, error);
      throw error;
    }
  }

  // ─── Variants ────────────────────────────

  async createVariant(productId, data) {
    // Verify product exists
    const product = await productRepository.findById(productId);
    if (!product) throw new NotFoundError('Product not found');
    return productRepository.createVariant({ ...data, product: productId });
  }

  async getVariantsByProduct(productId) {
    return productRepository.findVariantsByProduct(productId);
  }

  async updateVariant(variantId, data) {
    const variant = await productRepository.updateVariantById(variantId, data);
    if (!variant) throw new NotFoundError('Variant not found');
    return variant;
  }

  async deleteVariant(variantId) {
    const variant = await productRepository.softDeleteVariant(variantId);
    if (!variant) throw new NotFoundError('Variant not found');
    return variant;
  }
}

module.exports = new ProductService();
