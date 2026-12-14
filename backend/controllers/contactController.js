import nodemailer from 'nodemailer'
import Contact from '../models/Contact.js'
import { isDBReady } from '../config/db.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

let transporter = null
function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null
  transporter ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  })
  return transporter
}

// POST /api/contact
export async function createContact(req, res, next) {
  try {
    const name = String(req.body?.name ?? '').trim()
    const email = String(req.body?.email ?? '').trim()
    const message = String(req.body?.message ?? '').trim()

    if (!name || !email || !message) return res.status(400).json({ message: 'Please fill in every field.' })
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'That email does not look right.' })
    if (name.length > 80 || message.length > 2000)
      return res.status(400).json({ message: 'Message is too long.' })

    let saved = null
    if (isDBReady()) saved = await Contact.create({ name, email, message, ip: req.ip })

    const mailer = getTransporter()
    if (mailer) {
      await mailer.sendMail({
        from: `"Portfolio" <${process.env.SMTP_USER}>`,
        to: process.env.CONTACT_TO || process.env.SMTP_USER,
        replyTo: email,
        subject: `📺 New message from ${name}`,
        text: `${name} <${email}>\n\n${message}`,
        html: `<p><b>${escape(name)}</b> &lt;${escape(email)}&gt;</p><p>${escape(message).replace(/\n/g, '<br>')}</p>`,
      })
    }

    if (!saved && !mailer) console.log('📨 Contact (no DB / SMTP configured):', { name, email, message })

    res.status(201).json({ message: 'Message received — talk soon!', id: saved?._id })
  } catch (err) {
    next(err)
  }
}

// GET /api/contact   (protected by ADMIN_KEY header: x-admin-key)
export async function listContacts(req, res, next) {
  try {
    if (!process.env.ADMIN_KEY || req.get('x-admin-key') !== process.env.ADMIN_KEY)
      return res.status(401).json({ message: 'Unauthorized' })
    if (!isDBReady()) return res.status(503).json({ message: 'Database not connected' })
    const items = await Contact.find().sort({ createdAt: -1 }).limit(200)
    res.json(items)
  } catch (err) {
    next(err)
  }
}
