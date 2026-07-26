import { Router } from 'express'
import * as penyewaanController from './penyewaan.controller.js'
import { authenticate, authorize } from '../../middlewares/auth.js'

const router = Router()

router.get('/', authenticate, penyewaanController.getAllPenyewaan)
router.post('/', authenticate, authorize('penghuni'), penyewaanController.ajukanSewa)
router.put('/:id/konfirmasi', authenticate, authorize('pemilik'), penyewaanController.konfirmasiSewa)

export default router
