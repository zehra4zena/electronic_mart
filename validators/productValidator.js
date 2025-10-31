const Joi = require('joi');

const productCreateSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(1).max(255).required(),
    description: Joi.string().allow('', null),
    price: Joi.number().positive().precision(2).required(),
    stock: Joi.number().integer().min(0).required()
  }).required()
});

const productUpdateSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(1).max(255),
    description: Joi.string().allow('', null),
    price: Joi.number().positive().precision(2),
    stock: Joi.number().integer().min(0)
  }).required()
});

module.exports = { productCreateSchema, productUpdateSchema };
