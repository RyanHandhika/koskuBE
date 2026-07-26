import prisma from '../../lib/prisma.js'

export const findUserByEmail = (email) =>
  prisma.user.findUnique({ where: { email } })

export const findUserById = (id) =>
  prisma.user.findUnique({
    where: { id_user: id },
    select: { id_user: true, nama: true, email: true, no_hp: true, role: true }
  })

export const createUser = (data) =>
  prisma.user.create({ data })
