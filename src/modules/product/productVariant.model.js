const mongoose = require('mongoose');

const productVariantSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    shopifyVariantId: {
      type: String,
      sparse: true,
    },
    title: {
      type: String,
      required: [true, 'Variant title is required'],
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Variant price is required'],
      min: 0,
    },
    compareAtPrice: {
      type: Number,
      min: 0,
    },
    inventory: {
      type: Number,
      default: 0,
      min: 0,
    },
    weight: {
      type: Number,
      min: 0,
    },
    weightUnit: {
      type: String,
      enum: ['g', 'kg', 'lb', 'oz'],
      default: 'g',
    },
    option1: { type: String, trim: true },
    option2: { type: String, trim: true },
    option3: { type: String, trim: true },
    barcode: { type: String, trim: true },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
productVariantSchema.index({ product: 1, isDeleted: 1 });
productVariantSchema.index({ sku: 1 }, { sparse: true });

productVariantSchema.pre(/^find/, function () {
  if (!this.getQuery().includeDeleted) {
    this.where({ isDeleted: false });
  }
});

module.exports = mongoose.model('ProductVariant', productVariantSchema);
