import { Router } from 'express'
import authRoutes from '../modules/auth/auth.route.js'
import kamarRoutes from '../modules/kamar/kamar.route.js'
import penyewaanRoutes from '../modules/penyewaan/penyewaan.route.js'
import tagihanRoutes from '../modules/tagihan/tagihan.route.js'
import pembayaranRoutes from '../modules/pembayaran/pembayaran.route.js'
import keluhanRoutes from '../modules/keluhan/keluhan.route.js'
import dashboardRoutes from '../modules/dashboard/dashboard.route.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/kamar', kamarRoutes)
router.use('/penyewaan', penyewaanRoutes)
router.use('/tagihan', tagihanRoutes)
router.use('/pembayaran', pembayaranRoutes)
router.use('/keluhan', keluhanRoutes)
router.use('/dashboard', dashboardRoutes)

export default router
