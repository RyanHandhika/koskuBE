import Joi from 'joi'

export const createKeluhanSchema = Joi.object({
  id_kamar: Joi.string().uuid().required(),
  isi_keluhan: Joi.string().required()
})

export const tanggapiKeluhanSchema = Joi.object({
  tanggapan: Joi.string().required(),
  status: Joi.string().valid('baru', 'diproses', 'selesai').required()
})
