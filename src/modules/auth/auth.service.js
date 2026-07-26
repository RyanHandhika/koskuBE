import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import * as authRepo from './auth.repository.js'

export const register = async (data) => {
  const existing = await authRepo.findUserByEmail(data.email)
  if (existing) {
    throw { status: 409, message: 'Email sudah terdaftar' }
  }

  const hashedPassword = await bcrypt.hash(data.password, 12)
  const user = await authRepo.createUser({
    nama: data.nama,
    email: data.email,
    password: hashedPassword,
    no_hp: data.no_hp,
    role: data.role || 'penghuni'
  })

  const token = jwt.sign(
    { id_user: user.id_user, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )

  return {
    user: {
      id_user: user.id_user,
      nama: user.nama,
      email: user.email,
      no_hp: user.no_hp,
      role: user.role
    },
    token
  }
}

export const login = async (data) => {
  const user = await authRepo.findUserByEmail(data.email)
  if (!user) {
    throw { status: 401, message: 'Email atau password salah' }
  }

  const valid = await bcrypt.compare(data.password, user.password)
  if (!valid) {
    throw { status: 401, message: 'Email atau password salah' }
  }

  const token = jwt.sign(
    { id_user: user.id_user, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )

  return {
    user: {
      id_user: user.id_user,
      nama: user.nama,
      email: user.email,
      no_hp: user.no_hp,
      role: user.role
    },
    token
  }
}

export const getMe = async (id_user) => {
  const user = await authRepo.findUserById(id_user)
  if (!user) {
    throw { status: 404, message: 'User tidak ditemukan' }
  }
  return user
}
