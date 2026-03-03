const Joi = require('joi');
const { objectIdSchema } = require('../../shared/validators/common');
const { RESOURCE_MODULES } = require('../../shared/constants');

const createResourceSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    description: Joi.string().trim().max(500).allow(''),
    module: Joi.string().valid(...(RESOURCE_MODULES || [
      'users', 'roles', 'resources', 'customers', 'marketing',
      'products', 'orders', 'followups', 'dashboard', 'settings'
    ])).required(),
    actions: Joi.array().items(
      Joi.string().valid('create', 'view', 'edit', 'delete', 'export', 'import')
    ).min(1).required(),
    isActive: Joi.boolean()
  }).options({ stripUnknown: true })
};

const updateResourceSchema = {
  params: objectIdSchema.params,
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100),
    description: Joi.string().trim().max(500).allow(''),
    module: Joi.string().valid(...(RESOURCE_MODULES || [
      'users', 'roles', 'resources', 'customers', 'marketing',
      'products', 'orders', 'followups', 'dashboard', 'settings'
    ])),
    actions: Joi.array().items(
      Joi.string().valid('create', 'view', 'edit', 'delete', 'export', 'import')
    ).min(1),
    isActive: Joi.boolean()
  }).min(1).options({ stripUnknown: true })
};

const getResourceByIdSchema = {
  params: objectIdSchema.params
};

const deleteResourceSchema = {
  params: objectIdSchema.params
};

const getAllResourcesSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().optional(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
    module: Joi.string().valid(...(RESOURCE_MODULES || [
      'users', 'roles', 'resources', 'customers', 'marketing',
      'products', 'orders', 'followups', 'dashboard', 'settings'
    ])),
    isActive: Joi.boolean(),
    search: Joi.string().trim().max(100)
  })
};

module.exports = {
  createResourceSchema,
  updateResourceSchema,
  getResourceByIdSchema,
  deleteResourceSchema,
  getAllResourcesSchema
};
