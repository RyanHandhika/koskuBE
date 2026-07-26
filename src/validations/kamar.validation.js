import Joi from 'joi'

export const createKamarSchema = Joi.object({
  no_kamar: Joi.string().max(10).required(),
  harga_sewa: Joi.number().positive().required(),
  kapasitas: Joi.number().integer().min(1).required(),
  status: Joi.string().valid('tersedia', 'terisi', 'maintenance').required(),
  fasilitas: Joi.string().allow('', null)
})
