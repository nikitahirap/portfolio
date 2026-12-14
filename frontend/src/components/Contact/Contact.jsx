import { useState } from 'react'
import { sendContact } from '../../lib/api'
import { site } from '../../config/site'
import './Contact.css'

const EMPTY = { name: '', email: '', message: '' }

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState({ type: 'idle', text: '' })

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setStatus({ type: 'loading', text: 'Tuning in…' })
    try {
      const res = await sendContact(form)
      setForm(EMPTY)
      setStatus({ type: 'ok', text: res.message || 'Message received — talk soon!' })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    }
  }

  return (
    <section className="contact" id="contact">
      <div className="contact__inner">
        <h2 className="contact__title">
          Stay <em>tuned</em>
        </h2>
        <p className="contact__sub">Got a project, a role or just a hello? Send a signal.</p>

        <form className="contact__form" onSubmit={submit} noValidate>
          <label>
            <span>Name</span>
            <input name="name" value={form.name} onChange={update} required maxLength={80} autoComplete="name" />
          </label>
          <label>
            <span>Email</span>
            <input name="email" type="email" value={form.email} onChange={update} required autoComplete="email" />
          </label>
          <label className="contact__full">
            <span>Message</span>
            <textarea name="message" rows="5" value={form.message} onChange={update} required maxLength={2000} />
          </label>
          <div className="contact__actions contact__full">
            <button type="submit" className="ui__btn contact__send" disabled={status.type === 'loading'}>
              {status.type === 'loading' ? 'SENDING…' : 'SEND SIGNAL'}
            </button>
            {status.text && (
              <p className={`contact__status is-${status.type}`} role="status">
                {status.text}
              </p>
            )}
          </div>
        </form>
      </div>

      <footer className="contact__foot">
        <span>{site.version}</span>
        <span>{site.year}</span>
      </footer>
    </section>
  )
}
