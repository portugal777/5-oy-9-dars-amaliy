const Joi = require('joi');

exports.create = Joi.object({
  model: Joi.string().required(),
  brand: Joi.string().allow('', null),
  year: Joi.number().integer().min(1900).max(new Date().getFullYear()),
  price: Joi.number().min(0),
  category: Joi.string().required()
});

exports.update = Joi.object({
  model: Joi.string(),
  brand: Joi.string().allow('', null),
  year: Joi.number().integer().min(1900).max(new Date().getFullYear()),
  price: Joi.number().min(0),
  category: Joi.string()
});