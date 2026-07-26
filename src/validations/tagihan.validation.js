import Joi from 'joi'

export const generateTagihanSchema = Joi.object({
  periode: Joi.string().pattern(/^\d{4}-\d{2}$/).required(),
  tanggal_jatuh_tempo: Joi.date().required()
})

export const updateTagihanSchema = Joi.object({
  total_tagihan: Joi.number().positive(),
  tanggal_jatuh_tempo: Joi.date(),
  status: Joi.string().valid('belum_lunas', 'lunas', 'terlambat')
})
