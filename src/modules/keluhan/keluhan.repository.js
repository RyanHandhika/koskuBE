import prisma from '../../lib/prisma.js'

export const findAllKeluhan = (filters) => {
  const where = {}
  if (filters.status) where.status = filters.status
  if (filters.id_user) where.id_user = filters.id_user

  const orderBy = {}
  if (filters.sort === 'terbaru') orderBy.tanggal_keluhan = 'desc'
  if (filters.sort === 'terlama') orderBy.tanggal_keluhan = 'asc'
  orderBy.tanggal_keluhan = orderBy.tanggal_keluhan || 'desc'

  return prisma.keluhan.findMany({
    where,
    orderBy,
    include: {
      user: { select: { nama: true } },
      kamar: { select: { no_kamar: true } }
    }
  })
}

export const findKeluhanById = (id) =>
  prisma.keluhan.findUnique({ where: { id_keluhan: id } })

export const createKeluhan = (data) =>
  prisma.keluhan.create({ data })

export const updateKeluhan = (id, data) =>
  prisma.keluhan.update({ where: { id_keluhan: id }, data })

export const countKeluhanByStatus = (status) =>
  prisma.keluhan.count({ where: { status } })
