const Joi = require('joi');

const createCustomerSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(150).required(),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).required()
      .messages({ 'string.pattern.base': 'Mobile must be a valid 10-digit Indian number' }),
    email: Joi.string().email().lowercase().trim().optional().allow(''),
    address: Joi.object({
      street: Joi.string().trim().optional(),
      city: Joi.string().trim().optional(),
      state: Joi.string().trim().optional(),
      pincode: Joi.string().trim().optional(),
      country: Joi.string().trim().optional(),
    }).optional(),
    notes: Joi.string().max(1000).optional(),
  }),
};

const updateCustomerSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(150).optional(),
    mobile: Joi.string().pattern(/^[6-9]\d{9}$/).optional(),
    email: Joi.string().email().lowercase().trim().optional().allow(''),
    address: Joi.object({
      street: Joi.string().trim().optional(),
      city: Joi.string().trim().optional(),
      state: Joi.string().trim().optional(),
      pincode: Joi.string().trim().optional(),
      country: Joi.string().trim().optional(),
    }).optional(),
    notes: Joi.string().max(1000).optional(),
  }).min(1),
};

const searchCustomerSchema = {
  query: Joi.object({
    q: Joi.string().trim().min(2).required(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20),
  }),
};

module.exports = { createCustomerSchema, updateCustomerSchema, searchCustomerSchema };
