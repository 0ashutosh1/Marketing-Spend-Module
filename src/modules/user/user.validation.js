const Joi = require('joi');

const registerSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().min(8).max(128).required(),
    role: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required()
      .messages({ 'string.pattern.base': 'Invalid role ID' }),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().required(),
  }),
};

const refreshTokenSchema = {
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
};

const updateUserSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).optional(),
    email: Joi.string().email().lowercase().trim().optional(),
    role: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .optional(),
    isActive: Joi.boolean().optional(),
  }).min(1),
};

module.exports = { registerSchema, loginSchema, refreshTokenSchema, updateUserSchema };
