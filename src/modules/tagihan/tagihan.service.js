import * as tagihanRepo from './tagihan.repository.js'
import prisma from '../../lib/prisma.js'

export const getAllTagihan = async (filters) => {
  const data = await tagihanRepo.findAllTagihan(filters)
  return data.map((t) => ({
    id_tagihan: t.id_tagihan,
    id_sewa: t.id_sewa,
    nama_penghuni: t.penyewaan?.user?.nama,
    no_kamar: t.penyewaan?.kamar?.no_kamar,
    periode: t.periode,
    tanggal_jatuh_tempo: t.tanggal_jatuh_tempo,
    total_tagihan: Number(t.total_tagihan),
    status: t.status
  }))
}

export const getTagihanById = async (id) => {
  const tagihan = await tagihanRepo.findTagihanById(id)
  if (!tagihan) throw { status: 404, message: 'Tagihan tidak ditemukan' }
  return {
    id_tagihan: tagihan.id_tagihan,
    id_sewa: tagihan.id_sewa,
    nama_penghuni: tagihan.penyewaan?.user?.nama,
    no_kamar: tagihan.penyewaan?.kamar?.no_kamar,
    periode: tagihan.periode,
    tanggal_jatuh_tempo: tagihan.tanggal_jatuh_tempo,
    total_tagihan: Number(tagihan.total_tagihan),
    status: tagihan.status
  }
}

export const generateTagihan = async (periode, tanggalJatuhTempo) => {
  const aktifSewa = await prisma.penyewaan.findMany({
    where: { status: 'aktif' },
    include: {
      kamar: { select: { harga_sewa: true } },
      user: { select: { nama: true } }
    }
  })

  const tagihanData = []
  for (const sewa of aktifSewa) {
    const existing = await tagihanRepo.findActiveSewaByPeriode(periode, sewa.id_sewa)
    if (!existing) {
      tagihanData.push({
        id_sewa: sewa.id_sewa,
        periode,
        tanggal_jatuh_tempo: new Date(tanggalJatuhTempo),
        total_tagihan: sewa.kamar.harga_sewa,
        status: 'belum_lunas'
      })
    }
  }

  if (tagihanData.length > 0) {
    await tagihanRepo.createManyTagihan(tagihanData)
  }

  const tagihan = await tagihanRepo.findAllTagihan({ periode })
  const totalNominal = tagihan.reduce((sum, t) => sum + Number(t.total_tagihan), 0)

  return {
    total: tagihanData.length,
    total_nominal: totalNominal,
    tagihan: tagihan.map((t) => ({
      id_tagihan: t.id_tagihan,
      id_sewa: t.id_sewa,
      nama_penghuni: t.penyewaan?.user?.nama,
      no_kamar: t.penyewaan?.kamar?.no_kamar,
      periode: t.periode,
      tanggal_jatuh_tempo: t.tanggal_jatuh_tempo,
      total_tagihan: Number(t.total_tagihan),
      status: t.status
    }))
  }
}

export const updateTagihan = async (id, data) => {
  const existing = await tagihanRepo.findTagihanById(id)
  if (!existing) throw { status: 404, message: 'Tagihan tidak ditemukan' }
  return tagihanRepo.updateTagihan(id, data)
}
