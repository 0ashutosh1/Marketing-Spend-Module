const Joi = require('joi');

const createRoleSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    description: Joi.string().trim().max(200).optional(),
    permissions: Joi.array().items(Joi.string().trim()).min(1).required(),
  }),
};

const updateRoleSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(50).optional(),
    description: Joi.string().trim().max(200).optional(),
    permissions: Joi.array().items(Joi.string().trim()).optional(),
    isActive: Joi.boolean().optional(),
  }).min(1),
};

module.exports = { createRoleSchema, updateRoleSchema };
