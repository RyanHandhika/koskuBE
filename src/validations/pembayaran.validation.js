import Joi from 'joi'

export const bayarTagihanSchema = Joi.object({
  id_tagihan: Joi.string().uuid().required(),
  metode_pembayaran: Joi.string().valid('transfer', 'tunai', 'qris').required(),
  jumlah_bayar: Joi.number().positive().required()
})

export const verifikasiPembayaranSchema = Joi.object({
  aksi: Joi.string().valid('verifikasi', 'tolak').required(),
  alasan: Joi.string().allow('', null)
})
