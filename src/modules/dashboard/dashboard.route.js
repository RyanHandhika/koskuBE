import { Router } from 'express'
import * as dashboardController from './dashboard.controller.js'
import { authenticate, authorize } from '../../middlewares/auth.js'

const router = Router()

router.get('/pemilik', authenticate, authorize('pemilik'), dashboardController.getDashboardPemilik)
router.get('/penghuni', authenticate, authorize('penghuni'), dashboardController.getDashboardPenghuni)
router.get('/aktivitas', authenticate, dashboardController.getAktivitas)

export default router
