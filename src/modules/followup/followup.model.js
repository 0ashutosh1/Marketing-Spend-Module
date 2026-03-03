const mongoose = require('mongoose');
const { FOLLOWUP_STATUSES } = require('../../shared/constants');

const followupSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer is required'],
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      index: true,
    },
    note: {
      type: String,
      required: [true, 'Followup note is required'],
      trim: true,
      maxlength: 2000,
    },
    nextFollowupDate: {
      type: Date,
      index: true,
    },
    status: {
      type: String,
      enum: FOLLOWUP_STATUSES,
      default: 'pending',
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

// Indexes
followupSchema.index({ customer: 1, createdAt: -1 });
followupSchema.index({ nextFollowupDate: 1, status: 1 });
followupSchema.index({ createdBy: 1, createdAt: -1 });
followupSchema.index({ isDeleted: 1, nextFollowupDate: 1 });

followupSchema.pre(/^find/, function () {
  if (!this.getQuery().includeDeleted) {
    this.where({ isDeleted: false });
  }
});

module.exports = mongoose.model('Followup', followupSchema);
