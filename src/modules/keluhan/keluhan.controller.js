import * as keluhanService from './keluhan.service.js'
import { createKeluhanSchema, tanggapiKeluhanSchema } from '../../validations/keluhan.validation.js'

export const getAllKeluhan = async (req, res, next) => {
  try {
    const filters = { ...req.query }
    if (req.user.role === 'penghuni') filters.id_user = req.user.id_user
    const data = await keluhanService.getAllKeluhan(filters)
    res.json({ status: 'success', data })
  } catch (err) {
    next(err)
  }
}

export const createKeluhan = async (req, res, next) => {
  try {
    const { error, value } = createKeluhanSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const keluhan = await keluhanService.createKeluhan(value, req.user.id_user)
    res.status(201).json({ status: 'success', data: keluhan })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const tanggapiKeluhan = async (req, res, next) => {
  try {
    const { error, value } = tanggapiKeluhanSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const keluhan = await keluhanService.tanggapiKeluhan(req.params.id, value.tanggapan, value.status)
    res.json({ status: 'success', data: keluhan })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}
