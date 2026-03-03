const Joi = require('joi');
const { PLATFORMS } = require('../../shared/constants');

const createMarketingSchema = {
  body: Joi.object({
    platform: Joi.string().valid(...PLATFORMS).required(),
    amount: Joi.number().min(0).precision(2).required(),
    date: Joi.date().iso().required(),
    description: Joi.string().trim().max(500).optional(),
    campaignName: Joi.string().trim().max(200).optional(),
  }),
};

const updateMarketingSchema = {
  body: Joi.object({
    platform: Joi.string().valid(...PLATFORMS).optional(),
    amount: Joi.number().min(0).precision(2).optional(),
    date: Joi.date().iso().optional(),
    description: Joi.string().trim().max(500).optional(),
    campaignName: Joi.string().trim().max(200).optional(),
  }).min(1),
};

const filterMarketingSchema = {
  query: Joi.object({
    platform: Joi.string().valid(...PLATFORMS).optional(),
    startDate: Joi.date().iso().optional(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().valid('date', 'amount', 'platform', 'createdAt').default('date'),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),
};

module.exports = { createMarketingSchema, updateMarketingSchema, filterMarketingSchema };
