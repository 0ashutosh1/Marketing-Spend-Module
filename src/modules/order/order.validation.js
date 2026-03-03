const Joi = require('joi');
const { ORDER_STATUSES, PAYMENT_MODES, SOURCE_TYPES } = require('../../shared/constants');

const orderItemSchema = Joi.object({
  product: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
  variant: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
  title: Joi.string().trim().required(),
  sku: Joi.string().trim().optional(),
  quantity: Joi.number().integer().min(1).required(),
  unitPrice: Joi.number().min(0).required(),
  discount: Joi.number().min(0).optional().default(0),
});

const createOrderSchema = {
  body: Joi.object({
    customer: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
      .messages({ 'string.pattern.base': 'Invalid customer ID' }),
    status: Joi.string().valid(...ORDER_STATUSES).default('pending'),
    paymentMode: Joi.string().valid(...PAYMENT_MODES).default('Prepaid'),
    totalAmount: Joi.number().min(0).required(),
    actualCost: Joi.number().min(0).default(0),
    shippingCost: Joi.number().min(0).default(0),
    discount: Joi.number().min(0).default(0),
    marketingCost: Joi.number().min(0).default(0),
    notes: Joi.string().max(2000).optional(),
    shippingAddress: Joi.object({
      street: Joi.string().optional(),
      city: Joi.string().optional(),
      state: Joi.string().optional(),
      pincode: Joi.string().optional(),
      country: Joi.string().optional(),
    }).optional(),
    items: Joi.array().items(orderItemSchema).optional(),
  }),
};

const updateOrderSchema = {
  body: Joi.object({
    status: Joi.string().valid(...ORDER_STATUSES).optional(),
    fulfillmentStatus: Joi.string().valid('unfulfilled', 'partial', 'fulfilled').optional(),
    paymentMode: Joi.string().valid(...PAYMENT_MODES).optional(),
    totalAmount: Joi.number().min(0).optional(),
    actualCost: Joi.number().min(0).optional(),
    shippingCost: Joi.number().min(0).optional(),
    discount: Joi.number().min(0).optional(),
    marketingCost: Joi.number().min(0).optional(),
    notes: Joi.string().max(2000).optional(),
    shippingAddress: Joi.object({
      street: Joi.string().optional(),
      city: Joi.string().optional(),
      state: Joi.string().optional(),
      pincode: Joi.string().optional(),
      country: Joi.string().optional(),
    }).optional(),
  }).min(1),
};

const filterOrderSchema = {
  query: Joi.object({
    status: Joi.string().valid(...ORDER_STATUSES).optional(),
    paymentMode: Joi.string().valid(...PAYMENT_MODES).optional(),
    customer: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
    sourceType: Joi.string().valid(...SOURCE_TYPES).optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().valid('createdAt', 'totalAmount', 'ebitda', 'orderNumber').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const addOrderItemSchema = {
  body: orderItemSchema,
};

const updateOrderItemSchema = {
  body: Joi.object({
    title: Joi.string().trim().optional(),
    sku: Joi.string().trim().optional(),
    quantity: Joi.number().integer().min(1).optional(),
    unitPrice: Joi.number().min(0).optional(),
    discount: Joi.number().min(0).optional(),
  }).min(1),
};

module.exports = { createOrderSchema, updateOrderSchema, filterOrderSchema, addOrderItemSchema, updateOrderItemSchema };
