import * as authService from './auth.service.js'
import { registerSchema, loginSchema } from '../../validations/auth.validation.js'

export const register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ status: 'error', message: error.details[0].message })
    }
    const result = await authService.register(value)
    res.status(201).json({ status: 'success', data: result })
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ status: 'error', message: err.message })
    }
    next(err)
  }
}

export const login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body)
    if (error) {
      return res.status(400).json({ status: 'error', message: error.details[0].message })
    }
    const result = await authService.login(value)
    res.json({ status: 'success', data: result })
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ status: 'error', message: err.message })
    }
    next(err)
  }
}

export const logout = async (req, res) => {
  res.json({ status: 'success', message: 'Logout berhasil' })
}

export const me = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.id_user)
    res.json({ status: 'success', data: user })
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ status: 'error', message: err.message })
    }
    next(err)
  }
}
