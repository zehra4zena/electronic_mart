const Joi = require('joi');

const addToCartSchema = Joi.object({
  body: Joi.object({
    userId: Joi.number().integer().positive().required(),
    productId: Joi.number().integer().positive().required(),
    quantity: Joi.number().integer().min(1).required()
  }).required()
});

const updateCartItemSchema = Joi.object({
  body: Joi.object({
    quantity: Joi.number().integer().min(1).required()
  }).required(),
  params: Joi.object({
    id: Joi.number().integer().positive().required()
  }).required()
});

module.exports = { addToCartSchema, updateCartItemSchema };
