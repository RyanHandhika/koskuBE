import prisma from '../../lib/prisma.js'

export const countTotalKamar = () => prisma.kamar.count()
export const countKamarByStatus = (status) => prisma.kamar.count({ where: { status } })
export const countPenyewaanByStatus = (status) => prisma.penyewaan.count({ where: { status } })
export const countTagihanByStatus = (status) => prisma.tagihan.count({ where: { status } })
export const sumTagihanByStatus = (status) =>
  prisma.tagihan.aggregate({ where: { status }, _sum: { total_tagihan: true } })
export const countPembayaranByStatus = (status) => prisma.pembayaran.count({ where: { status } })
export const countKeluhanByStatus = (status) => prisma.keluhan.count({ where: { status } })

export const findActiveSewaByUser = (id_user) =>
  prisma.penyewaan.findFirst({
    where: { id_user, status: 'aktif' },
    include: { kamar: { select: { status: true } } }
  })

export const findAllAktivitas = (limit = 10) =>
  prisma.aktivitas.findMany({
    orderBy: { waktu: 'desc' },
    take: limit
  })

export const createAktivitas = (data) =>
  prisma.aktivitas.create({ data })
