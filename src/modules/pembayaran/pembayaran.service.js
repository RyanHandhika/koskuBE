import * as pembayaranRepo from './pembayaran.repository.js'
import * as tagihanRepo from '../tagihan/tagihan.repository.js'
import supabase from '../../lib/supabase.js'
import crypto from 'crypto'

export const getAllPembayaran = async (filters) => {
  const data = await pembayaranRepo.findAllPembayaran(filters)
  return data.map((p) => ({
    id_pembayaran: p.id_pembayaran,
    id_tagihan: p.id_tagihan,
    nama_penghuni: p.tagihan?.penyewaan?.user?.nama,
    periode_tagihan: p.tagihan?.periode,
    tanggal_pembayaran: p.tanggal_pembayaran,
    metode_pembayaran: p.metode_pembayaran,
    jumlah_bayar: Number(p.jumlah_bayar),
    status: p.status,
    bukti_bayar: p.bukti_bayar
  }))
}

export const bayarTagihan = async (data, file, id_user) => {
  const tagihan = await tagihanRepo.findTagihanById(data.id_tagihan)
  if (!tagihan) throw { status: 404, message: 'Tagihan tidak ditemukan' }

  if (tagihan.penyewaan?.id_user !== id_user) {
    throw { status: 403, message: 'Anda tidak memiliki akses ke tagihan ini' }
  }

  if (tagihan.status === 'lunas') {
    throw { status: 400, message: 'Tagihan sudah lunas' }
  }

  let buktiUrl = null
  if (file) {
    const ext = file.originalname.split('.').pop()
    const fileName = `bukti-${data.id_tagihan}-${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage
      .from('bukti-bayar')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      })
    if (error) throw { status: 500, message: 'Gagal upload bukti bayar: ' + error.message }
    const { data: urlData } = supabase.storage.from('bukti-bayar').getPublicUrl(fileName)
    buktiUrl = urlData.publicUrl
  }

  return pembayaranRepo.createPembayaran({
    id_tagihan: data.id_tagihan,
    metode_pembayaran: data.metode_pembayaran,
    jumlah_bayar: data.jumlah_bayar,
    bukti_bayar: buktiUrl,
    status: 'menunggu_verifikasi'
  })
}

export const verifikasiPembayaran = async (id, aksi, alasan) => {
  const pembayaran = await pembayaranRepo.findPembayaranById(id)
  if (!pembayaran) throw { status: 404, message: 'Pembayaran tidak ditemukan' }

  if (pembayaran.status !== 'menunggu_verifikasi') {
    throw { status: 400, message: 'Pembayaran sudah diverifikasi' }
  }

  if (aksi === 'verifikasi') {
    await pembayaranRepo.updatePembayaran(id, { status: 'terverifikasi' })
    await tagihanRepo.updateTagihan(pembayaran.id_tagihan, { status: 'lunas' })
  } else {
    await pembayaranRepo.updatePembayaran(id, { status: 'ditolak' })
  }

  return pembayaranRepo.findPembayaranById(id)
}

export const getLaporan = async (periode) => {
  const filter = {}
  if (periode) filter.periode = periode

  const data = await pembayaranRepo.findAllPembayaran({ status: 'terverifikasi' })
  const filtered = periode
    ? data.filter((p) => p.tagihan?.periode === periode)
    : data

  const totalBulanIni = filtered.reduce((sum, p) => sum + Number(p.jumlah_bayar), 0)
  const totalSemua = data.reduce((sum, p) => sum + Number(p.jumlah_bayar), 0)

  return {
    total_pendapatan_bulan_ini: totalBulanIni,
    total_transaksi_bulan_ini: filtered.length,
    total_pendapatan_semua: totalSemua,
    data: filtered.map((p) => ({
      id_pembayaran: p.id_pembayaran,
      id_tagihan: p.id_tagihan,
      nama_penghuni: p.tagihan?.penyewaan?.user?.nama,
      periode_tagihan: p.tagihan?.periode,
      tanggal_pembayaran: p.tanggal_pembayaran,
      metode_pembayaran: p.metode_pembayaran,
      jumlah_bayar: Number(p.jumlah_bayar),
      status: p.status,
      bukti_bayar: p.bukti_bayar
    }))
  }
}

export const exportPembayaran = async (periode, format) => {
  const data = await pembayaranRepo.findAllPembayaran({ status: 'terverifikasi' })
  const filtered = periode
    ? data.filter((p) => p.tagihan?.periode === periode)
    : data

  const rows = filtered.map((p) => ({
    'Tanggal': p.tanggal_pembayaran,
    'Penghuni': p.tagihan?.penyewaan?.user?.nama,
    'Kamar': p.tagihan?.penyewaan?.kamar?.no_kamar,
    'Periode': p.tagihan?.periode,
    'Metode': p.metode_pembayaran,
    'Jumlah': Number(p.jumlah_bayar),
    'Status': p.status
  }))

  if (format === 'xlsx') {
    const ExcelJS = (await import('exceljs')).default
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Pembayaran')
    sheet.columns = Object.keys(rows[0] || {}).map((key) => ({ header: key, key }))
    rows.forEach((row) => sheet.addRow(row))
    const buffer = await workbook.xlsx.writeBuffer()
    return { buffer, contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ext: 'xlsx' }
  }

  const csvHeader = Object.keys(rows[0] || []).join(',')
  const csvRows = rows.map((row) => Object.values(row).join(','))
  const csv = [csvHeader, ...csvRows].join('\n')
  return { buffer: Buffer.from(csv, 'utf-8'), contentType: 'text/csv', ext: 'csv' }
}
