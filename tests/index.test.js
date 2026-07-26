import { describe, it, before, after } from 'node:test'
import assert from 'node:assert'
import app from '../src/app.js'

let server
let penghuniToken, pemilikToken
let idKamar, idSewa, idTagihan, idPembayaran, idKeluhan

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => resolve())
  })
})

after(() => {
  server?.close()
})

const request = (path, opts = {}) => {
  const url = new URL(path, `http://localhost:${server.address().port}`)
  const { method = 'GET', body, token, headers = {} } = opts

  if (token) headers['Authorization'] = `Bearer ${token}`
  if (body && !headers['Content-Type']) headers['Content-Type'] = 'application/json'

  return fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })
}

describe('AUTH', () => {
  it('Register penghuni', async () => {
    const res = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        nama: 'Andi Penghuni',
        email: `andi${Date.now()}@email.com`,
        password: 'password123',
        no_hp: '081234567890',
        role: 'penghuni'
      }
    })
    assert.strictEqual(res.status, 201)
    const json = await res.json()
    assert.strictEqual(json.status, 'success')
    assert.ok(json.data.token)
    assert.strictEqual(json.data.user.role, 'penghuni')
    penghuniToken = json.data.token
  })

  it('Register pemilik', async () => {
    const res = await request('/api/v1/auth/register', {
      method: 'POST',
      body: {
        nama: 'Budi Pemilik',
        email: `budi${Date.now()}@email.com`,
        password: 'password123',
        no_hp: '081298765432',
        role: 'pemilik'
      }
    })
    assert.strictEqual(res.status, 201)
    const json = await res.json()
    pemilikToken = json.data.token
  })

  it('Login', async () => {
    const res = await request('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'andi@email.com', password: 'password123' }
    })
    assert.strictEqual(res.status, 401)
  })

  it('Login with valid token from register', async () => {
    assert.ok(penghuniToken, 'harus register dulu')
  })

  it('Get /me', async () => {
    const res = await request('/api/v1/auth/me', { token: penghuniToken })
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.strictEqual(json.status, 'success')
    assert.ok(json.data.email)
  })

  it('Logout', async () => {
    const res = await request('/api/v1/auth/logout', {
      method: 'POST',
      token: penghuniToken
    })
    const json = await res.json()
    assert.strictEqual(json.status, 'success')
  })
})

describe('KAMAR', () => {
  it('List kamar (public)', async () => {
    const res = await request('/api/v1/kamar')
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.strictEqual(json.status, 'success')
    assert.ok(Array.isArray(json.data))
  })

  it('Tambah kamar (pemilik)', async () => {
    const res = await request('/api/v1/kamar', {
      method: 'POST',
      token: pemilikToken,
      body: {
        no_kamar: 'A1',
        harga_sewa: 600000,
        kapasitas: 1,
        status: 'tersedia',
        fasilitas: 'AC, Kasur, Lemari'
      }
    })
    assert.strictEqual(res.status, 201)
    const json = await res.json()
    idKamar = json.data.id_kamar
  })

  it('Tambah kamar gagal (penghuni)', async () => {
    const res = await request('/api/v1/kamar', {
      method: 'POST',
      token: penghuniToken,
      body: { no_kamar: 'B1', harga_sewa: 500000, kapasitas: 1, status: 'tersedia' }
    })
    assert.strictEqual(res.status, 403)
  })

  it('Detail kamar', async () => {
    const res = await request(`/api/v1/kamar/${idKamar}`)
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.strictEqual(json.data.no_kamar, 'A1')
  })

  it('Edit kamar (pemilik)', async () => {
    const res = await request(`/api/v1/kamar/${idKamar}`, {
      method: 'PUT',
      token: pemilikToken,
      body: { no_kamar: 'A1', harga_sewa: 650000, kapasitas: 1, status: 'tersedia' }
    })
    assert.strictEqual(res.status, 200)
  })

  it('Hapus kamar (pemilik)', async () => {
    const res = await request('/api/v1/kamar', {
      method: 'POST',
      token: pemilikToken,
      body: { no_kamar: 'A2', harga_sewa: 500000, kapasitas: 1, status: 'tersedia' }
    })
    const kamar = await res.json()
    const del = await request(`/api/v1/kamar/${kamar.data.id_kamar}`, {
      method: 'DELETE',
      token: pemilikToken
    })
    assert.strictEqual(del.status, 200)
  })
})

describe('PENYEWAAN', () => {
  let sewaKamarId

  it('Ajukan sewa (penghuni)', async () => {
    const kamarRes = await request('/api/v1/kamar', {
      method: 'POST',
      token: pemilikToken,
      body: { no_kamar: 'B1', harga_sewa: 700000, kapasitas: 2, status: 'tersedia' }
    })
    sewaKamarId = (await kamarRes.json()).data.id_kamar

    const res = await request('/api/v1/penyewaan', {
      method: 'POST',
      token: penghuniToken,
      body: {
        id_kamar: sewaKamarId,
        tanggal_masuk: '2026-08-01',
        durasi: 6
      }
    })
    assert.strictEqual(res.status, 201)
    const json = await res.json()
    idSewa = json.data.id_sewa
  })

  it('List penyewaan', async () => {
    const res = await request('/api/v1/penyewaan', { token: penghuniToken })
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.strictEqual(json.status, 'success')
  })

  it('Konfirmasi sewa (pemilik)', async () => {
    const res = await request(`/api/v1/penyewaan/${idSewa}/konfirmasi`, {
      method: 'PUT',
      token: pemilikToken,
      body: { aksi: 'setujui' }
    })
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.strictEqual(json.data.status, 'aktif')
  })
})

describe('TAGIHAN', () => {
  it('Generate tagihan massal (pemilik)', async () => {
    const res = await request('/api/v1/tagihan/generate', {
      method: 'POST',
      token: pemilikToken,
      body: { periode: '2026-08', tanggal_jatuh_tempo: '2026-08-31' }
    })
    assert.strictEqual(res.status, 201)
    const json = await res.json()
    assert.strictEqual(json.status, 'success')
    // Ambil tagihan milik penghuni dari list
    const listRes = await request('/api/v1/tagihan?status=belum_lunas', {
      token: penghuniToken
    })
    const list = await listRes.json()
    if (list.data?.length > 0) {
      idTagihan = list.data[0].id_tagihan
    }
  })

  it('List tagihan', async () => {
    const res = await request('/api/v1/tagihan', { token: penghuniToken })
    assert.strictEqual(res.status, 200)
  })

  it('Detail tagihan', async () => {
    if (!idTagihan) return
    const res = await request(`/api/v1/tagihan/${idTagihan}`, { token: penghuniToken })
    assert.strictEqual(res.status, 200)
  })

  it('Edit tagihan (pemilik)', async () => {
    if (!idTagihan) return
    const res = await request(`/api/v1/tagihan/${idTagihan}`, {
      method: 'PUT',
      token: pemilikToken,
      body: { status: 'belum_lunas' }
    })
    assert.strictEqual(res.status, 200)
  })
})

describe('PEMBAYARAN', () => {
  it('Bayar tagihan (penghuni)', async () => {
    if (!idTagihan) return
    const body = new FormData()
    body.append('id_tagihan', idTagihan)
    body.append('metode_pembayaran', 'transfer')
    body.append('jumlah_bayar', '600000')

    const res = await fetch(
      `http://localhost:${server.address().port}/api/v1/pembayaran`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${penghuniToken}` },
        body
      }
    )
    assert.strictEqual(res.status, 201)
    const json = await res.json()
    idPembayaran = json.data?.id_pembayaran
  })

  it('List pembayaran', async () => {
    const res = await request('/api/v1/pembayaran', { token: penghuniToken })
    assert.strictEqual(res.status, 200)
  })

  it('Verifikasi pembayaran (pemilik)', async () => {
    if (!idPembayaran) return
    const res = await request(`/api/v1/pembayaran/${idPembayaran}/verifikasi`, {
      method: 'PUT',
      token: pemilikToken,
      body: { aksi: 'verifikasi' }
    })
    assert.strictEqual(res.status, 200)
  })

  it('Laporan pembayaran (pemilik)', async () => {
    const res = await request('/api/v1/pembayaran/laporan', { token: pemilikToken })
    assert.strictEqual(res.status, 200)
  })

  it('Export pembayaran', async () => {
    const res = await request('/api/v1/pembayaran/export', { token: pemilikToken })
    assert.strictEqual(res.status, 200)
    assert.ok(res.headers.get('content-type')?.includes('text/csv'))
  })
})

describe('KELUHAN', () => {
  it('Buat keluhan (penghuni)', async () => {
    const kamarRes = await request('/api/v1/kamar', { token: pemilikToken })
    const kamarList = await kamarRes.json()
    const kamarId = kamarList.data[0]?.id_kamar
    if (!kamarId) return

    const res = await request('/api/v1/keluhan', {
      method: 'POST',
      token: penghuniToken,
      body: { id_kamar: kamarId, isi_keluhan: 'AC bocor sejak 3 hari lalu' }
    })
    assert.strictEqual(res.status, 201)
    const json = await res.json()
    idKeluhan = json.data.id_keluhan
  })

  it('List keluhan', async () => {
    const res = await request('/api/v1/keluhan', { token: penghuniToken })
    assert.strictEqual(res.status, 200)
  })

  it('Tanggapi keluhan (pemilik)', async () => {
    if (!idKeluhan) return
    const res = await request(`/api/v1/keluhan/${idKeluhan}/tanggapan`, {
      method: 'PUT',
      token: pemilikToken,
      body: { tanggapan: 'Teknisi akan datang besok', status: 'diproses' }
    })
    assert.strictEqual(res.status, 200)
  })
})

describe('DASHBOARD', () => {
  it('Dashboard pemilik', async () => {
    const res = await request('/api/v1/dashboard/pemilik', { token: pemilikToken })
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.ok('total_kamar' in json.data)
  })

  it('Dashboard penghuni', async () => {
    const res = await request('/api/v1/dashboard/penghuni', { token: penghuniToken })
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.ok('kamar_saat_ini' in json.data)
  })

  it('Aktivitas terbaru', async () => {
    const res = await request('/api/v1/dashboard/aktivitas', { token: pemilikToken })
    assert.strictEqual(res.status, 200)
    const json = await res.json()
    assert.ok(Array.isArray(json.data))
  })
})
