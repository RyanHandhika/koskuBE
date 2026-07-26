import { Router } from 'express'
import * as keluhanController from './keluhan.controller.js'
import { authenticate, authorize } from '../../middlewares/auth.js'

const router = Router()

router.get('/', authenticate, keluhanController.getAllKeluhan)
router.post('/', authenticate, authorize('penghuni'), keluhanController.createKeluhan)
router.put('/:id/tanggapan', authenticate, authorize('pemilik'), keluhanController.tanggapiKeluhan)

export default router
