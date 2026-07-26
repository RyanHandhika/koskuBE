import * as kamarService from './kamar.service.js'
import { createKamarSchema } from '../../validations/kamar.validation.js'

export const getAllKamar = async (req, res, next) => {
  try {
    const result = await kamarService.getAllKamar(req.query)
    res.json({ status: 'success', ...result })
  } catch (err) {
    next(err)
  }
}

export const getKamarById = async (req, res, next) => {
  try {
    const kamar = await kamarService.getKamarById(req.params.id)
    res.json({ status: 'success', data: kamar })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const createKamar = async (req, res, next) => {
  try {
    const { error, value } = createKamarSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const kamar = await kamarService.createKamar(value)
    res.status(201).json({ status: 'success', data: kamar })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const updateKamar = async (req, res, next) => {
  try {
    const { error, value } = createKamarSchema.validate(req.body)
    if (error) return res.status(400).json({ status: 'error', message: error.details[0].message })
    const kamar = await kamarService.updateKamar(req.params.id, value)
    res.json({ status: 'success', data: kamar })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}

export const deleteKamar = async (req, res, next) => {
  try {
    await kamarService.deleteKamar(req.params.id)
    res.json({ status: 'success', message: 'Kamar berhasil dihapus' })
  } catch (err) {
    if (err.status) return res.status(err.status).json({ status: 'error', message: err.message })
    next(err)
  }
}
