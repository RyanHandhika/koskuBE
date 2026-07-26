import { Router } from 'express'
import * as pembayaranController from './pembayaran.controller.js'
import { authenticate, authorize } from '../../middlewares/auth.js'
import { uploadBukti } from '../../middlewares/upload.js'

const router = Router()

router.get('/', authenticate, pembayaranController.getAllPembayaran)
router.post('/', authenticate, authorize('penghuni'), uploadBukti, pembayaranController.bayarTagihan)
router.put('/:id/verifikasi', authenticate, authorize('pemilik'), pembayaranController.verifikasiPembayaran)
router.get('/laporan', authenticate, authorize('pemilik'), pembayaranController.getLaporan)
router.get('/export', authenticate, authorize('pemilik'), pembayaranController.exportPembayaran)

export default router
