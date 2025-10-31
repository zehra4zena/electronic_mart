const Joi = require('joi');

const checkoutSchema = Joi.object({
  body: Joi.object({
    userId: Joi.number().integer().positive().required()
  }).required()
});

module.exports = { checkoutSchema };
