import * as kamarRepo from './kamar.repository.js'

export const getAllKamar = async (filters) => {
  const data = await kamarRepo.findAllKamar(filters)
  const total = await kamarRepo.countKamar(filters)
  const page = parseInt(filters.page) || 1
  const limit = parseInt(filters.limit) || 20
  return {
    data,
    pagination: { page, limit, total }
  }
}

export const getKamarById = async (id) => {
  const kamar = await kamarRepo.findKamarById(id)
  if (!kamar) throw { status: 404, message: 'Kamar tidak ditemukan' }
  return kamar
}

export const createKamar = async (data) => {
  return kamarRepo.createKamar({
    no_kamar: data.no_kamar,
    harga_sewa: data.harga_sewa,
    kapasitas: data.kapasitas,
    status: data.status,
    fasilitas: data.fasilitas || null
  })
}

export const updateKamar = async (id, data) => {
  const existing = await kamarRepo.findKamarById(id)
  if (!existing) throw { status: 404, message: 'Kamar tidak ditemukan' }
  return kamarRepo.updateKamar(id, data)
}

export const deleteKamar = async (id) => {
  const existing = await kamarRepo.findKamarById(id)
  if (!existing) throw { status: 404, message: 'Kamar tidak ditemukan' }
  return kamarRepo.deleteKamar(id)
}
