const { BadRequestError } = require('../utils/AppError');

/**
 * Request validation middleware factory using Joi.
 * @param {Object} schema - Joi schema with optional body, query, params keys
 */
const validate = (schema) => {
  return (req, _res, next) => {
    const errors = [];

    ['body', 'query', 'params'].forEach((key) => {
      if (schema[key]) {
        const { error, value } = schema[key].validate(req[key], {
          abortEarly: false,
          stripUnknown: true,
          convert: true,
        });

        if (error) {
          error.details.forEach((detail) => {
            errors.push({
              field: detail.path.join('.'),
              message: detail.message.replace(/"/g, ''),
            });
          });
        } else {
          req[key] = value; // Replace with sanitized values
        }
      }
    });

    if (errors.length > 0) {
      throw new BadRequestError(`Validation failed: ${errors.map((e) => e.message).join('; ')}`);
    }

    next();
  };
};

module.exports = validate;
