import * as dashRepo from './dashboard.repository.js'

export const getDashboardPemilik = async () => {
  const [totalKamar, kamarTerisi, kamarKosong, penyewaanBaru, tagihanBelumLunas, totalTagihanBelumLunas, pembayaranMenunggu] =
    await Promise.all([
      dashRepo.countTotalKamar(),
      dashRepo.countKamarByStatus('terisi'),
      dashRepo.countKamarByStatus('tersedia'),
      dashRepo.countPenyewaanByStatus('menunggu'),
      dashRepo.countTagihanByStatus('belum_lunas'),
      dashRepo.sumTagihanByStatus('belum_lunas'),
      dashRepo.countPembayaranByStatus('menunggu_verifikasi')
    ])

  return {
    total_kamar: totalKamar,
    kamar_terisi: kamarTerisi,
    kamar_kosong: kamarKosong,
    penyewaan_baru: penyewaanBaru,
    tagihan_belum_lunas: tagihanBelumLunas,
    total_tagihan_belum_lunas: Number(totalTagihanBelumLunas._sum.total_tagihan || 0),
    pembayaran_menunggu: pembayaranMenunggu
  }
}

export const getDashboardPenghuni = async (id_user) => {
  const [penyewaanAktif, tagihanTertunda, totalTagihanTertunda, keluhanBerjalan] = await Promise.all([
    dashRepo.findActiveSewaByUser(id_user),
    dashRepo.countTagihanByStatus('belum_lunas'),
    dashRepo.sumTagihanByStatus('belum_lunas'),
    dashRepo.countKeluhanByStatus('diproses')
  ])

  return {
    kamar_saat_ini: penyewaanAktif?.kamar?.no_kamar
      ? `${penyewaanAktif.kamar.no_kamar}`
      : null,
    status_kamar: penyewaanAktif?.kamar?.status || '-',
    sejak: penyewaanAktif?.tanggal_masuk || null,
    tagihan_tertunda: tagihanTertunda,
    total_tagihan_tertunda: Number(totalTagihanTertunda._sum.total_tagihan || 0),
    penyewaan_aktif: penyewaanAktif ? 1 : 0,
    keluhan_berjalan: keluhanBerjalan
  }
}

export const getAktivitas = async (limit) => {
  return dashRepo.findAllAktivitas(parseInt(limit) || 10)
}
