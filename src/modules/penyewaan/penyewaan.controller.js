import * as penyewaanService from './penyewaan.service.js'
import { ajukanSewaSchema, konfirmasiSewaSchema } from '../../validations/penyewaan.validation.js'

export const getAllPenyewaan = async (req, res, next) => {
  try {
    const filters = { ...req.query }
    if (req.user.role === 'penghuni') filters.id_user = req.user.id_user
    const data = await penyewaanService.getAllPenyewaan(filters)
    res.json({ status: 'success', data })
  } catch (err) {
    next(err)
  }
}

export const ajukanSewa = async (req, res, next) => {
  try {
    const { error, value } = ajukanSewaSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const sewa = await penyewaanService.ajukanSewa(value, req.user.id_user)
    res.status(201).json({ status: 'success', data: sewa })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const konfirmasiSewa = async (req, res, next) => {
  try {
    const { error, value } = konfirmasiSewaSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const sewa = await penyewaanService.konfirmasiSewa(req.params.id, value.aksi, value.alasan)
    res.json({ status: 'success', data: sewa })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}
