const Joi = require('joi');

const paginationSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().optional(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

const objectIdSchema = {
  params: Joi.object({
    id: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required()
      .messages({ 'string.pattern.base': 'Invalid ID format' }),
  }),
};

/**
 * Factory: creates a params validation schema for a custom param name.
 * e.g. objectIdParam('productId') → { params: Joi.object({ productId: ... }) }
 */
const objectIdParam = (paramName) => ({
  params: Joi.object({
    [paramName]: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required()
      .messages({ 'string.pattern.base': `Invalid ${paramName} format` }),
  }),
});

const dateRangeSchema = {
  query: Joi.object({
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional(),
  }),
};

module.exports = { paginationSchema, objectIdSchema, objectIdParam, dateRangeSchema };
