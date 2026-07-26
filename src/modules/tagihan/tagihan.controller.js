import * as tagihanService from './tagihan.service.js'
import { generateTagihanSchema, updateTagihanSchema } from '../../validations/tagihan.validation.js'

export const getAllTagihan = async (req, res, next) => {
  try {
    const filters = { ...req.query }
    if (req.user.role === 'penghuni') filters.id_user = req.user.id_user
    const data = await tagihanService.getAllTagihan(filters)
    res.json({ status: 'success', data })
  } catch (err) {
    next(err)
  }
}

export const generateTagihan = async (req, res, next) => {
  try {
    const { error, value } = generateTagihanSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const result = await tagihanService.generateTagihan(value.periode, value.tanggal_jatuh_tempo)
    res.status(201).json({ status: 'success', data: result })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const getTagihanById = async (req, res, next) => {
  try {
    const tagihan = await tagihanService.getTagihanById(req.params.id)
    res.json({ status: 'success', data: tagihan })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const updateTagihan = async (req, res, next) => {
  try {
    const { error, value } = updateTagihanSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const tagihan = await tagihanService.updateTagihan(req.params.id, value)
    res.json({ status: 'success', data: tagihan })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}
