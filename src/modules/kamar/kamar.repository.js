import prisma from '../../lib/prisma.js'

export const findAllKamar = (filters) => {
  const where = {}
  if (filters.status) where.status = filters.status
  if (filters.search) where.no_kamar = { contains: filters.search, mode: 'insensitive' }

  const orderBy = {}
  if (filters.sort === 'harga_asc') orderBy.harga_sewa = 'asc'
  if (filters.sort === 'harga_desc') orderBy.harga_sewa = 'desc'

  const page = parseInt(filters.page) || 1
  const limit = parseInt(filters.limit) || 20
  const skip = (page - 1) * limit

  return prisma.kamar.findMany({ where, orderBy, skip, take: limit })
}

export const countKamar = (filters) => {
  const where = {}
  if (filters.status) where.status = filters.status
  if (filters.search) where.no_kamar = { contains: filters.search, mode: 'insensitive' }
  return prisma.kamar.count({ where })
}

export const findKamarById = (id) =>
  prisma.kamar.findUnique({ where: { id_kamar: id } })

export const createKamar = (data) =>
  prisma.kamar.create({ data })

export const updateKamar = (id, data) =>
  prisma.kamar.update({ where: { id_kamar: id }, data })

export const deleteKamar = (id) =>
  prisma.kamar.delete({ where: { id_kamar: id } })
