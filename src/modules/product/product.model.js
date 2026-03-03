const mongoose = require('mongoose');
const { SOURCE_TYPES } = require('../../shared/constants');

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      maxlength: 300,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    shopifyProductId: {
      type: String,
      sparse: true,
      unique: true,
    },
    sourceType: {
      type: String,
      required: true,
      enum: SOURCE_TYPES,
      default: 'manual',
    },
    vendor: {
      type: String,
      trim: true,
    },
    productType: {
      type: String,
      trim: true,
    },
    tags: [{ type: String, trim: true }],
    images: [
      {
        src: { type: String },
        alt: { type: String },
        position: { type: Number },
      },
    ],
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
      default: 'active',
    },
    price: {
      type: Number,
      min: 0,
      default: 0,
    },
    compareAtPrice: {
      type: Number,
      min: 0,
    },
    sku: {
      type: String,
      trim: true,
      sparse: true,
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    shopifyData: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
productSchema.index({ sourceType: 1, status: 1 });
productSchema.index({ title: 'text', tags: 'text' });
productSchema.index({ isDeleted: 1, createdAt: -1 });

// Virtual: variants
productSchema.virtual('variants', {
  ref: 'ProductVariant',
  localField: '_id',
  foreignField: 'product',
  justOne: false,
});

productSchema.pre(/^find/, function () {
  if (!this.getQuery().includeDeleted) {
    this.where({ isDeleted: false });
  }
});

module.exports = mongoose.model('Product', productSchema);
