import prisma from '../../lib/prisma.js'

export const findAllTagihan = (filters) => {
  const where = {}
  if (filters.status) where.status = filters.status
  if (filters.id_user) {
    where.penyewaan = { id_user: filters.id_user }
  }

  const orderBy = {}
  if (filters.sort === 'terbaru') orderBy.tanggal_jatuh_tempo = 'desc'
  if (filters.sort === 'terlama') orderBy.tanggal_jatuh_tempo = 'asc'
  orderBy.tanggal_jatuh_tempo = orderBy.tanggal_jatuh_tempo || 'desc'

  return prisma.tagihan.findMany({
    where,
    orderBy,
    include: {
      penyewaan: {
        include: {
          user: { select: { nama: true } },
          kamar: { select: { no_kamar: true } }
        }
      }
    }
  })
}

export const findTagihanById = (id) =>
  prisma.tagihan.findUnique({
    where: { id_tagihan: id },
    include: {
      penyewaan: {
        include: {
          user: { select: { nama: true } },
          kamar: { select: { no_kamar: true } }
        }
      }
    }
  })

export const findActiveSewaByPeriode = (periode, id_sewa) =>
  prisma.tagihan.findFirst({
    where: { periode, id_sewa }
  })

export const createTagihan = (data) =>
  prisma.tagihan.create({ data })

export const createManyTagihan = (data) =>
  prisma.tagihan.createMany({ data })

export const updateTagihan = (id, data) =>
  prisma.tagihan.update({ where: { id_tagihan: id }, data })

export const countTagihanByStatus = (status) =>
  prisma.tagihan.count({ where: { status } })

export const sumTagihanByStatus = (status) =>
  prisma.tagihan.aggregate({
    where: { status },
    _sum: { total_tagihan: true }
  })
