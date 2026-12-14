import { Router } from 'express'
import { createContact, listContacts } from '../controllers/contactController.js'

const router = Router()

// tiny in-memory rate limit: 5 messages / 10 min / IP
const hits = new Map()
function rateLimit(req, res, next) {
  const now = Date.now()
  const windowMs = 10 * 60 * 1000
  const list = (hits.get(req.ip) || []).filter((t) => now - t < windowMs)
  if (list.length >= 5) return res.status(429).json({ message: 'Too many messages — try again in a few minutes.' })
  list.push(now)
  hits.set(req.ip, list)
  next()
}

router.post('/', rateLimit, createContact)
router.get('/', listContacts)

export default router
