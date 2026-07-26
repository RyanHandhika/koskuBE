import Joi from 'joi'

export const ajukanSewaSchema = Joi.object({
  id_kamar: Joi.string().uuid().required(),
  tanggal_masuk: Joi.date().required(),
  durasi: Joi.number().integer().valid(3, 6, 12).required(),
  catatan: Joi.string().allow('', null)
})

export const konfirmasiSewaSchema = Joi.object({
  aksi: Joi.string().valid('setujui', 'tolak').required(),
  alasan: Joi.string().allow('', null)
})
