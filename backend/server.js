import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { connectDB } from './config/db.js'
import contactRoutes from './routes/contactRoutes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 5000
const isProd = process.env.NODE_ENV === 'production'

/* ---------- middleware ---------- */
app.set('trust proxy', 1)
app.use(helmet({ contentSecurityPolicy: false }))
app.use(
  cors({
    origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
  }),
)
app.use(express.json({ limit: '20kb' }))

/* ---------- api ---------- */
app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }))
app.use('/api/contact', contactRoutes)
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }))

/* ---------- serve the React build in production ---------- */
if (isProd) {
  const dist = path.join(__dirname, '../frontend/dist')
  app.use(express.static(dist))
  app.get('/{*splat}', (req, res) => res.sendFile(path.join(dist, 'index.html')))
}

/* ---------- errors ---------- */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ message: isProd ? 'Server error' : err.message })
})

await connectDB()
app.listen(PORT, () => console.log(`🚀 API ready on http://localhost:${PORT}`))
