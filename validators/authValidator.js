const Joi = require('joi');

exports.register = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

exports.login = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

exports.emailOnly = Joi.object({
  email: Joi.string().email().required()
});

exports.changePassword = Joi.object({
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required()
});