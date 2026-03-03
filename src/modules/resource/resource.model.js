const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Resource name is required'],
      unique: true,
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    module: {
      type: String,
      required: [true, 'Module name is required'],
      trim: true,
      enum: ['marketing', 'product', 'order', 'customer', 'followup', 'user', 'role', 'resource'],
    },
    actions: [
      {
        type: String,
        trim: true,
        enum: ['create', 'view', 'edit', 'delete', 'export', 'import'],
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes (name and slug uniqueness handled via `unique: true` in schema)
resourceSchema.index({ module: 1 });
resourceSchema.index({ isDeleted: 1, isActive: 1 });

resourceSchema.pre(/^find/, function () {
  if (!this.getQuery().includeDeleted) {
    this.where({ isDeleted: false });
  }
});

/**
 * Generate permission strings for this resource.
 * e.g. resource "Order" with actions [create, view] → ["order.create", "order.view"]
 */
resourceSchema.methods.getPermissions = function () {
  return this.actions.map((action) => `${this.module}.${action}`);
};

module.exports = mongoose.model('Resource', resourceSchema);
