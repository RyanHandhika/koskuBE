import prisma from '../../lib/prisma.js'

export const findAllPenyewaan = (filters) => {
  const where = {}
  if (filters.status) where.status = filters.status
  if (filters.id_user) where.id_user = filters.id_user

  const orderBy = {}
  if (filters.sort === 'terbaru') orderBy.created_at = 'desc'
  if (filters.sort === 'terlama') orderBy.created_at = 'asc'

  return prisma.penyewaan.findMany({
    where,
    orderBy,
    include: {
      user: { select: { nama: true } },
      kamar: { select: { no_kamar: true } }
    }
  })
}

export const findPenyewaanById = (id) =>
  prisma.penyewaan.findUnique({
    where: { id_sewa: id },
    include: {
      user: { select: { nama: true } },
      kamar: { select: { no_kamar: true } }
    }
  })

export const createPenyewaan = (data) =>
  prisma.penyewaan.create({ data })

export const updatePenyewaan = (id, data) =>
  prisma.penyewaan.update({ where: { id_sewa: id }, data })

export const findActiveSewaByUserAndKamar = (id_user, id_kamar) =>
  prisma.penyewaan.findFirst({
    where: { id_user, id_kamar, status: { in: ['menunggu', 'aktif'] } }
  })

export const findActiveSewaByKamar = (id_kamar) =>
  prisma.penyewaan.findFirst({
    where: { id_kamar, status: { in: ['menunggu', 'aktif'] } }
  })
