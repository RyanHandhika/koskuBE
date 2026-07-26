import * as keluhanRepo from './keluhan.repository.js'

export const getAllKeluhan = async (filters) => {
  const data = await keluhanRepo.findAllKeluhan(filters)
  return data.map((k) => ({
    id_keluhan: k.id_keluhan,
    id_user: k.id_user,
    id_kamar: k.id_kamar,
    nama_penghuni: k.user?.nama,
    no_kamar: k.kamar?.no_kamar,
    isi_keluhan: k.isi_keluhan,
    tanggal_keluhan: k.tanggal_keluhan,
    status: k.status,
    tanggapan: k.tanggapan
  }))
}

export const createKeluhan = async (data, id_user) => {
  return keluhanRepo.createKeluhan({
    id_user,
    id_kamar: data.id_kamar,
    isi_keluhan: data.isi_keluhan,
    status: 'baru'
  })
}

export const tanggapiKeluhan = async (id, tanggapan, status) => {
  const keluhan = await keluhanRepo.findKeluhanById(id)
  if (!keluhan) throw { status: 404, message: 'Keluhan tidak ditemukan' }
  return keluhanRepo.updateKeluhan(id, { tanggapan, status })
}
