import * as penyewaanRepo from './penyewaan.repository.js'
import * as kamarRepo from '../kamar/kamar.repository.js'

export const getAllPenyewaan = async (filters) => {
  const data = await penyewaanRepo.findAllPenyewaan(filters)
  const mapped = data.map((s) => ({
    id_sewa: s.id_sewa,
    id_user: s.id_user,
    id_kamar: s.id_kamar,
    nama_penghuni: s.user?.nama,
    no_kamar: s.kamar?.no_kamar,
    tanggal_masuk: s.tanggal_masuk,
    tanggal_selesai: s.tanggal_selesai,
    durasi: s.durasi,
    status: s.status,
    created_at: s.created_at
  }))
  return mapped
}

export const ajukanSewa = async (data, id_user) => {
  const kamar = await kamarRepo.findKamarById(data.id_kamar)
  if (!kamar) throw { status: 404, message: 'Kamar tidak ditemukan' }

  if (kamar.status !== 'tersedia') {
    throw { status: 400, message: 'Kamar tidak tersedia' }
  }

  const active = await penyewaanRepo.findActiveSewaByUserAndKamar(id_user, data.id_kamar)
  if (active) {
    throw { status: 400, message: 'Anda sudah memiliki pengajuan sewa aktif di kamar ini' }
  }

  const tanggalMasuk = new Date(data.tanggal_masuk)
  const tanggalSelesai = new Date(tanggalMasuk)
  tanggalSelesai.setMonth(tanggalSelesai.getMonth() + data.durasi)

  return penyewaanRepo.createPenyewaan({
    id_user,
    id_kamar: data.id_kamar,
    tanggal_masuk: tanggalMasuk,
    tanggal_selesai: tanggalSelesai,
    durasi: data.durasi,
    catatan: data.catatan || null,
    status: 'menunggu'
  })
}

export const konfirmasiSewa = async (id, aksi, alasan) => {
  const sewa = await penyewaanRepo.findPenyewaanById(id)
  if (!sewa) throw { status: 404, message: 'Penyewaan tidak ditemukan' }

  if (aksi === 'setujui') {
    await penyewaanRepo.updatePenyewaan(id, { status: 'aktif', alasan: alasan || null })
    await kamarRepo.updateKamar(sewa.id_kamar, { status: 'terisi' })
  } else {
    await penyewaanRepo.updatePenyewaan(id, { status: 'ditolak', alasan: alasan || null })
  }

  return penyewaanRepo.findPenyewaanById(id)
}
