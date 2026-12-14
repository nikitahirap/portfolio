import { useRef } from 'react'
import { gsap, useGSAP } from '../../lib/gsap'
import { site } from '../../config/site'
import './Program.css'

/** "The Program" — the section the hero TV zooms into. Placeholder project list. */
export default function Program() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('.js-prog-head', {
        yPercent: 60,
        autoAlpha: 0,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
      gsap.utils.toArray('.js-card').forEach((card, i) => {
        gsap.from(card, {
          y: 80,
          rotate: i % 2 ? 3 : -3,
          autoAlpha: 0,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: card, start: 'top 88%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section className="program" id="program" ref={root}>
      <header className="program__head js-prog-head">
        <p className="program__kicker">Tonight on</p>
        <h2 className="program__title">THE PROGRAM</h2>
      </header>

      <div className="program__grid">
        {site.projects.map((p) => (
          <a className="card js-card" key={p.title} href={p.href}>
            <div className="card__screen">
              <img src={p.image} alt="" loading="lazy" />
              <span className="card__ch">{p.channel}</span>
            </div>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
            <ul>
              {p.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </a>
        ))}
      </div>
    </section>
  )
}
