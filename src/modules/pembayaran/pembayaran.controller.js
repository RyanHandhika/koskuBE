import * as pembayaranService from './pembayaran.service.js'
import { bayarTagihanSchema, verifikasiPembayaranSchema } from '../../validations/pembayaran.validation.js'

export const getAllPembayaran = async (req, res, next) => {
  try {
    const filters = { ...req.query }
    if (req.user.role === 'penghuni') filters.id_user = req.user.id_user
    const data = await pembayaranService.getAllPembayaran(filters)
    res.json({ status: 'success', data })
  } catch (err) {
    next(err)
  }
}

export const bayarTagihan = async (req, res, next) => {
  try {
    const body = {
      id_tagihan: req.body.id_tagihan,
      metode_pembayaran: req.body.metode_pembayaran,
      jumlah_bayar: req.body.jumlah_bayar ? parseFloat(req.body.jumlah_bayar) : undefined
    }
    const { error, value } = bayarTagihanSchema.validate(body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const pembayaran = await pembayaranService.bayarTagihan(value, req.file, req.user.id_user)
    res.status(201).json({ status: 'success', data: pembayaran })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const verifikasiPembayaran = async (req, res, next) => {
  try {
    const { error, value } = verifikasiPembayaranSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const pembayaran = await pembayaranService.verifikasiPembayaran(req.params.id, value.aksi, value.alasan)
    res.json({ status: 'success', data: pembayaran })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const getLaporan = async (req, res, next) => {
  try {
    const laporan = await pembayaranService.getLaporan(req.query.periode)
    res.json(laporan)
  } catch (err) {
    next(err)
  }
}

export const exportPembayaran = async (req, res, next) => {
  try {
    const format = req.query.format || 'csv'
    const { buffer, contentType, ext } = await pembayaranService.exportPembayaran(req.query.periode, format)
    res.setHeader('Content-Type', contentType)
    res.setHeader('Content-Disposition', `attachment; filename=pembayaran.${ext}`)
    res.send(buffer)
  } catch (err) {
    next(err)
  }
}
