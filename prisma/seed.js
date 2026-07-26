import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Clearing existing data...')

  await prisma.aktivitas.deleteMany()
  await prisma.pembayaran.deleteMany()
  await prisma.tagihan.deleteMany()
  await prisma.keluhan.deleteMany()
  await prisma.penyewaan.deleteMany()
  await prisma.kamar.deleteMany()
  await prisma.user.deleteMany()

  console.log('Seeding database...')

  const hash = await bcrypt.hash('admin123', 12)

  // ── Users ──
  const pemilik = await prisma.user.create({
    data: { nama: 'Budi Pemilik', email: 'budi@kosku.id', password: hash, no_hp: '0812-3456-7890', role: 'pemilik' }
  })
  const andi = await prisma.user.create({
    data: { nama: 'Andi Wijaya', email: 'andi@email.com', password: hash, no_hp: '0812-3456-7891', role: 'penghuni' }
  })
  const citra = await prisma.user.create({
    data: { nama: 'Citra Dewi', email: 'citra@email.com', password: hash, no_hp: '0812-3456-7892', role: 'penghuni' }
  })
  console.log('  ✓ Users created')

  // ── Kamar ──
  const kamarData = [
    { no_kamar: 'A1', harga_sewa: 600000, kapasitas: 1, status: 'tersedia', fasilitas: 'AC, Kasur, Lemari' },
    { no_kamar: 'A2', harga_sewa: 600000, kapasitas: 1, status: 'terisi', fasilitas: 'AC, Kasur, Lemari' },
    { no_kamar: 'B1', harga_sewa: 750000, kapasitas: 2, status: 'tersedia', fasilitas: 'AC, Kasur, Lemari, Meja' },
    { no_kamar: 'B2', harga_sewa: 750000, kapasitas: 2, status: 'terisi', fasilitas: 'AC, Kasur, Lemari, Meja' },
    { no_kamar: 'C1', harga_sewa: 500000, kapasitas: 1, status: 'maintenance', fasilitas: 'Kasur, Lemari' },
    { no_kamar: 'C2', harga_sewa: 500000, kapasitas: 1, status: 'tersedia', fasilitas: 'Kasur, Lemari' },
  ]
  const kamarList = []
  for (const k of kamarData) {
    const kamar = await prisma.kamar.create({ data: k })
    kamarList.push(kamar)
  }
  console.log('  ✓ Kamar created')

  // ── Penyewaan ──
  const sewa1 = await prisma.penyewaan.create({
    data: {
      id_user: andi.id_user, id_kamar: kamarList[1].id_kamar,
      tanggal_masuk: new Date('2026-03-01'), tanggal_selesai: new Date('2026-08-31'),
      durasi: 6, status: 'aktif', catatan: null
    }
  })
  const sewa2 = await prisma.penyewaan.create({
    data: {
      id_user: andi.id_user, id_kamar: kamarList[2].id_kamar,
      tanggal_masuk: new Date('2026-04-15'), tanggal_selesai: null,
      durasi: 6, status: 'menunggu', catatan: 'Butuh tambahan meja'
    }
  })
  const sewa3 = await prisma.penyewaan.create({
    data: {
      id_user: citra.id_user, id_kamar: kamarList[3].id_kamar,
      tanggal_masuk: new Date('2026-01-01'), tanggal_selesai: new Date('2026-06-30'),
      durasi: 6, status: 'aktif', catatan: null
    }
  })
  console.log('  ✓ Penyewaan created')

  // ── Tagihan ──
  const tagihanData = [
    { id_sewa: sewa1.id_sewa, periode: 'April 2026', tanggal_jatuh_tempo: new Date('2026-04-30'), total_tagihan: 600000, status: 'belum_lunas' },
    { id_sewa: sewa1.id_sewa, periode: 'Maret 2026', tanggal_jatuh_tempo: new Date('2026-03-31'), total_tagihan: 600000, status: 'lunas' },
    { id_sewa: sewa3.id_sewa, periode: 'April 2026', tanggal_jatuh_tempo: new Date('2026-04-30'), total_tagihan: 750000, status: 'lunas' },
    { id_sewa: sewa3.id_sewa, periode: 'Maret 2026', tanggal_jatuh_tempo: new Date('2026-03-31'), total_tagihan: 750000, status: 'terlambat' },
    { id_sewa: sewa2.id_sewa, periode: 'Maret 2026', tanggal_jatuh_tempo: new Date('2026-03-31'), total_tagihan: 750000, status: 'terlambat' },
  ]
  const tagihanList = []
  for (const t of tagihanData) {
    const tagihan = await prisma.tagihan.create({ data: t })
    tagihanList.push(tagihan)
  }
  console.log('  ✓ Tagihan created')

  // ── Pembayaran ──
  await prisma.pembayaran.create({
    data: {
      id_tagihan: tagihanList[1].id_tagihan, tanggal_pembayaran: new Date('2026-03-05'),
      metode_pembayaran: 'transfer', jumlah_bayar: 600000, status: 'terverifikasi', bukti_bayar: null
    }
  })
  await prisma.pembayaran.create({
    data: {
      id_tagihan: tagihanList[2].id_tagihan, tanggal_pembayaran: new Date('2026-04-05'),
      metode_pembayaran: 'transfer', jumlah_bayar: 750000, status: 'terverifikasi', bukti_bayar: null
    }
  })
  await prisma.pembayaran.create({
    data: {
      id_tagihan: tagihanList[0].id_tagihan, tanggal_pembayaran: new Date('2026-04-20'),
      metode_pembayaran: 'qris', jumlah_bayar: 600000, status: 'menunggu_verifikasi', bukti_bayar: null
    }
  })
  console.log('  ✓ Pembayaran created')

  // ── Keluhan ──
  await prisma.keluhan.create({
    data: {
      id_user: andi.id_user, id_kamar: kamarList[1].id_kamar,
      isi_keluhan: 'AC bocor dan tidak dingin sejak 3 hari lalu',
      status: 'diproses', tanggapan: 'Teknisi akan datang besok.'
    }
  })
  await prisma.keluhan.create({
    data: {
      id_user: andi.id_user, id_kamar: kamarList[1].id_kamar,
      isi_keluhan: 'Lampu kamar mati',
      status: 'selesai', tanggapan: 'Sudah diganti lampu baru.'
    }
  })
  await prisma.keluhan.create({
    data: {
      id_user: citra.id_user, id_kamar: kamarList[3].id_kamar,
      isi_keluhan: 'Pintu kamar sulit ditutup',
      status: 'baru', tanggapan: null
    }
  })
  console.log('  ✓ Keluhan created')

  // ── Aktivitas ──
  await prisma.aktivitas.createMany({
    data: [
      { id_user: andi.id_user, tipe: 'penyewaan', deskripsi: 'Andi Wijaya mengajukan sewa Kamar B1', status: 'Menunggu', waktu: new Date('2026-04-10T08:00:00Z') },
      { id_user: andi.id_user, tipe: 'pembayaran', deskripsi: 'Andi Wijaya melakukan pembayaran April 2026', status: 'Menunggu Verifikasi', waktu: new Date('2026-04-20T10:00:00Z') },
      { tipe: 'tagihan', deskripsi: 'Tagihan April 2026 digenerate otomatis', status: 'Berhasil', waktu: new Date('2026-04-01T00:00:00Z') },
      { id_user: andi.id_user, tipe: 'keluhan', deskripsi: 'Andi Wijaya melaporkan AC bocor', status: 'Diproses', waktu: new Date('2026-04-10T14:00:00Z') },
    ]
  })
  console.log('  ✓ Aktivitas created')

  console.log('\n✅ Seed completed!')
  console.log('   Login credentials:')
  console.log('   Pemilik  → budi@kosku.id / admin123')
  console.log('   Penghuni → andi@email.com / admin123')
  console.log('   Penghuni → citra@email.com / admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
