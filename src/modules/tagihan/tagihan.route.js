import { Router } from 'express'
import * as tagihanController from './tagihan.controller.js'
import { authenticate, authorize } from '../../middlewares/auth.js'

const router = Router()

router.get('/', authenticate, tagihanController.getAllTagihan)
router.post('/generate', authenticate, authorize('pemilik'), tagihanController.generateTagihan)
router.get('/:id', authenticate, tagihanController.getTagihanById)
router.put('/:id', authenticate, authorize('pemilik'), tagihanController.updateTagihan)

export default router
