import Joi from 'joi'

export const registerSchema = Joi.object({
  nama: Joi.string().max(100).required(),
  email: Joi.string().email().max(100).required(),
  password: Joi.string().min(8).max(255).required(),
  no_hp: Joi.string().max(20).required(),
  role: Joi.string().valid('penghuni', 'pemilik').default('penghuni')
})

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
})
