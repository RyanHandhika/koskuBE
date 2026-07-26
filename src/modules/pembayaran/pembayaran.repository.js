import prisma from '../../lib/prisma.js'

export const findAllPembayaran = (filters) => {
  const where = {}
  if (filters.status) where.status = filters.status
  if (filters.id_user) {
    where.tagihan = { penyewaan: { id_user: filters.id_user } }
  }

  return prisma.pembayaran.findMany({
    where,
    orderBy: { tanggal_pembayaran: 'desc' },
    include: {
      tagihan: {
        include: {
          penyewaan: {
            include: {
              user: { select: { nama: true } },
              kamar: { select: { no_kamar: true } }
            }
          }
        }
      }
    }
  })
}

export const findPembayaranById = (id) =>
  prisma.pembayaran.findUnique({ where: { id_pembayaran: id } })

export const createPembayaran = (data) =>
  prisma.pembayaran.create({ data })

export const updatePembayaran = (id, data) =>
  prisma.pembayaran.update({ where: { id_pembayaran: id }, data })

export const sumPembayaranByPeriode = (periode, status) => {
  return prisma.pembayaran.findMany({
    where: {
      status,
      tagihan: { periode }
    },
    include: {
      tagihan: {
        include: {
          penyewaan: {
            include: {
              user: { select: { nama: true } },
              kamar: { select: { no_kamar: true } }
            }
          }
        }
      }
    }
  })
}

export const countPembayaranByStatus = (status) =>
  prisma.pembayaran.count({ where: { status } })
