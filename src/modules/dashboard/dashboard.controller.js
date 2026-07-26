import * as dashboardService from './dashboard.service.js'

export const getDashboardPemilik = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboardPemilik()
    res.json({ status: 'success', data })
  } catch (err) {
    next(err)
  }
}

export const getDashboardPenghuni = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboardPenghuni(req.user.id_user)
    res.json({ status: 'success', data })
  } catch (err) {
    next(err)
  }
}

export const getAktivitas = async (req, res, next) => {
  try {
    const data = await dashboardService.getAktivitas(req.query.limit)
    res.json({ status: 'success', data })
  } catch (err) {
    next(err)
  }
}
