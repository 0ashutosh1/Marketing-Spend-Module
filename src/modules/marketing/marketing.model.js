const mongoose = require('mongoose');
const { PLATFORMS } = require('../../shared/constants');

const marketingSpendSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: [true, 'Platform is required'],
      enum: {
        values: PLATFORMS,
        message: 'Platform must be one of: ' + PLATFORMS.join(', '),
      },
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    campaignName: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for fast filtering
marketingSpendSchema.index({ date: -1, platform: 1 });
marketingSpendSchema.index({ platform: 1, date: -1 });
marketingSpendSchema.index({ createdBy: 1, date: -1 });
marketingSpendSchema.index({ isDeleted: 1, date: -1 });

// Exclude soft-deleted
marketingSpendSchema.pre(/^find/, function () {
  if (!this.getQuery().includeDeleted) {
    this.where({ isDeleted: false });
  }
});

module.exports = mongoose.model('MarketingSpend', marketingSpendSchema);
