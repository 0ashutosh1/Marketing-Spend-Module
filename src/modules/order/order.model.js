const mongoose = require('mongoose');
const { ORDER_STATUSES, PAYMENT_MODES, SOURCE_TYPES } = require('../../shared/constants');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    shopifyOrderId: {
      type: String,
      sparse: true,
      unique: true,
    },
    sourceType: {
      type: String,
      enum: SOURCE_TYPES,
      default: 'manual',
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'pending',
    },
    fulfillmentStatus: {
      type: String,
      enum: ['unfulfilled', 'partial', 'fulfilled'],
      default: 'unfulfilled',
    },
    paymentMode: {
      type: String,
      enum: PAYMENT_MODES,
      default: 'Prepaid',
    },

    // Financial fields
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: 0,
    },
    actualCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    shippingCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    marketingCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    ebitda: {
      type: Number,
      default: 0,
    },

    // Metadata
    notes: {
      type: String,
      maxlength: 2000,
    },
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: { type: String, default: 'India' },
    },
    shopifyData: {
      type: mongoose.Schema.Types.Mixed,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ paymentMode: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ isDeleted: 1, createdAt: -1 });

// Virtual: order items
orderSchema.virtual('items', {
  ref: 'OrderItem',
  localField: '_id',
  foreignField: 'order',
  justOne: false,
});

/**
 * Calculate EBITDA before save.
 * EBITDA = totalAmount - actualCost - shippingCost - discount - marketingCost
 */
orderSchema.pre('save', function () {
  this.ebitda =
    (this.totalAmount || 0) -
    (this.actualCost || 0) -
    (this.shippingCost || 0) -
    (this.discount || 0) -
    (this.marketingCost || 0);
});

// Note: EBITDA recalculation on update is handled in the service layer
// via repository.updateById() which uses save() to trigger the pre('save') hook.

orderSchema.pre(/^find/, function () {
  if (!this.getQuery().includeDeleted) {
    this.where({ isDeleted: false });
  }
});

module.exports = mongoose.model('Order', orderSchema);
