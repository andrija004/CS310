const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().allow("").max(100),
  username: Joi.string().allow("").max(50),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
  password: Joi.string().min(6).max(100).required(),
});

const updateProfileSchema = Joi.object({
  name: Joi.string().allow("").max(100),
  username: Joi.string().allow("").max(50),
  avatar: Joi.string().allow("").max(500),
});

const createEventSchema = Joi.object({
  title: Joi.string().min(1).max(150).required(),
  description: Joi.string().allow("").max(2000),
  movieTitle: Joi.string().min(1).max(150).required(),
  genre: Joi.string().allow("").max(50),
  eventDate: Joi.string().required(),
  eventTime: Joi.string().required(),
  location: Joi.string().min(1).max(200).required(),
  maxGuests: Joi.number().integer().min(1).max(500).required(),
  imageUrl: Joi.string().allow("").max(1000),
});

const updateEventSchema = Joi.object({
  title: Joi.string().min(1).max(150),
  description: Joi.string().allow("").max(2000),
  movieTitle: Joi.string().min(1).max(150),
  genre: Joi.string().allow("").max(50),
  eventDate: Joi.string(),
  eventTime: Joi.string(),
  location: Joi.string().min(1).max(200),
  maxGuests: Joi.number().integer().min(1).max(500),
  imageUrl: Joi.string().allow("").max(1000),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  createEventSchema,
  updateEventSchema,
};
