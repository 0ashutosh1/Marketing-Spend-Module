const Joi = require('joi');
const { SOURCE_TYPES } = require('../../shared/constants');

const createProductSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(1).max(300).required(),
    description: Joi.string().trim().max(5000).optional().allow(''),
    vendor: Joi.string().trim().optional(),
    productType: Joi.string().trim().optional(),
    tags: Joi.array().items(Joi.string().trim()).optional(),
    price: Joi.number().min(0).optional(),
    compareAtPrice: Joi.number().min(0).optional(),
    sku: Joi.string().trim().optional(),
    inventory: Joi.number().integer().min(0).optional(),
    weight: Joi.number().min(0).optional(),
    weightUnit: Joi.string().valid('g', 'kg', 'lb', 'oz').optional(),
    status: Joi.string().valid('active', 'draft', 'archived').default('active'),
    variants: Joi.array()
      .items(
        Joi.object({
          title: Joi.string().trim().required(),
          sku: Joi.string().trim().optional(),
          price: Joi.number().min(0).required(),
          compareAtPrice: Joi.number().min(0).optional(),
          inventory: Joi.number().integer().min(0).optional(),
          weight: Joi.number().min(0).optional(),
          weightUnit: Joi.string().valid('g', 'kg', 'lb', 'oz').optional(),
          option1: Joi.string().trim().optional(),
          option2: Joi.string().trim().optional(),
          option3: Joi.string().trim().optional(),
          barcode: Joi.string().trim().optional(),
        })
      )
      .optional(),
  }),
};

const updateProductSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(1).max(300).optional(),
    description: Joi.string().trim().max(5000).optional().allow(''),
    vendor: Joi.string().trim().optional(),
    productType: Joi.string().trim().optional(),
    tags: Joi.array().items(Joi.string().trim()).optional(),
    price: Joi.number().min(0).optional(),
    compareAtPrice: Joi.number().min(0).optional(),
    sku: Joi.string().trim().optional(),
    inventory: Joi.number().integer().min(0).optional(),
    weight: Joi.number().min(0).optional(),
    weightUnit: Joi.string().valid('g', 'kg', 'lb', 'oz').optional(),
    status: Joi.string().valid('active', 'draft', 'archived').optional(),
  }).min(1),
};

const filterProductSchema = {
  query: Joi.object({
    sourceType: Joi.string().valid(...SOURCE_TYPES).optional(),
    status: Joi.string().valid('active', 'draft', 'archived').optional(),
    search: Joi.string().trim().optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().valid('title', 'price', 'createdAt', 'inventory').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const createVariantSchema = {
  body: Joi.object({
    title: Joi.string().trim().required(),
    sku: Joi.string().trim().optional(),
    price: Joi.number().min(0).required(),
    compareAtPrice: Joi.number().min(0).optional(),
    inventory: Joi.number().integer().min(0).optional(),
    weight: Joi.number().min(0).optional(),
    weightUnit: Joi.string().valid('g', 'kg', 'lb', 'oz').optional(),
    option1: Joi.string().trim().optional(),
    option2: Joi.string().trim().optional(),
    option3: Joi.string().trim().optional(),
    barcode: Joi.string().trim().optional(),
  }),
};

const updateVariantSchema = {
  body: Joi.object({
    title: Joi.string().trim().optional(),
    sku: Joi.string().trim().optional(),
    price: Joi.number().min(0).optional(),
    compareAtPrice: Joi.number().min(0).optional(),
    inventory: Joi.number().integer().min(0).optional(),
    weight: Joi.number().min(0).optional(),
    weightUnit: Joi.string().valid('g', 'kg', 'lb', 'oz').optional(),
    option1: Joi.string().trim().optional(),
    option2: Joi.string().trim().optional(),
    option3: Joi.string().trim().optional(),
    barcode: Joi.string().trim().optional(),
  }).min(1),
};

module.exports = {
  createProductSchema,
  updateProductSchema,
  filterProductSchema,
  createVariantSchema,
  updateVariantSchema,
};
