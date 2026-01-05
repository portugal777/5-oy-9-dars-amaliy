const Joi = require('joi');

exports.create = Joi.object({
  title: Joi.string().min(1).required(),
  description: Joi.string().allow('', null)
});

exports.update = Joi.object({
  title: Joi.string().min(1),
  description: Joi.string().allow('', null)
});