import { Router } from 'express'
import * as kamarController from './kamar.controller.js'
import { authenticate, authorize } from '../../middlewares/auth.js'

const router = Router()

router.get('/', kamarController.getAllKamar)
router.get('/:id', kamarController.getKamarById)
router.post('/', authenticate, authorize('pemilik'), kamarController.createKamar)
router.put('/:id', authenticate, authorize('pemilik'), kamarController.updateKamar)
router.delete('/:id', authenticate, authorize('pemilik'), kamarController.deleteKamar)

export default router
