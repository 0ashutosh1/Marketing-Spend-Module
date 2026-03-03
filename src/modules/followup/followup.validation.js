const Joi = require('joi');
const { FOLLOWUP_STATUSES } = require('../../shared/constants');

const createFollowupSchema = {
  body: Joi.object({
    customer: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required()
      .messages({ 'string.pattern.base': 'Invalid customer ID' }),
    order: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional()
      .messages({ 'string.pattern.base': 'Invalid order ID' }),
    note: Joi.string().trim().min(1).max(2000).required(),
    nextFollowupDate: Joi.date().iso().optional(),
    status: Joi.string().valid(...FOLLOWUP_STATUSES).default('pending'),
  }),
};

const updateFollowupSchema = {
  body: Joi.object({
    note: Joi.string().trim().min(1).max(2000).optional(),
    nextFollowupDate: Joi.date().iso().optional(),
    status: Joi.string().valid(...FOLLOWUP_STATUSES).optional(),
  }).min(1),
};

const filterFollowupSchema = {
  query: Joi.object({
    status: Joi.string().valid(...FOLLOWUP_STATUSES).optional(),
    customer: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
    createdBy: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional(),
    daysAhead: Joi.number().integer().min(1).max(90).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().valid('nextFollowupDate', 'createdAt', 'status').default('createdAt'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

module.exports = { createFollowupSchema, updateFollowupSchema, filterFollowupSchema };
