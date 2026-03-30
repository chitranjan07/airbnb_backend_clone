const { ValidationError } = require('../utils/errors');

/**
 * Returns a middleware that validates req.body against a Joi schema.
 * @param {import('joi').ObjectSchema} schema
 * @param {'body'|'query'|'params'} target
 */
const validate = (schema, target = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message.replace(/"/g, ''),
      }));
      return next(new ValidationError('Validation failed', errors));
    }

    req[target] = value; // replace with sanitised value
    next();
  };
};

module.exports = { validate };
