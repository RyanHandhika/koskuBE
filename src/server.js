import app from './app.js'

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`KosKu API running on http://localhost:${PORT}/api/v1`)
})
