import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { COMPARISON } from '../content'
import './WhyTMP.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin)

const ICONS = [
  ['/audit/security-tmp.png', '/audit/security-existing.png'],
  ['/audit/cost-tmp.png', '/audit/cost-existing.png'],
  ['/audit/usecases-tmp.png', '/audit/usecases-existing.png'],
]

export default function WhyTMP() {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      gsap.fromTo(
        '.audit__header, .audit__cols',
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 78%' },
        },
      )

      gsap.utils.toArray('.audit__row').forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.fromTo(
              row,
              { autoAlpha: 0, y: 32 },
              { autoAlpha: 1, y: 0, duration: 0.9, delay: i * 0.06, ease: 'power3.out' },
            )
            const verdict = row.querySelector('.audit__verdict--tmp')
            gsap.to(verdict, {
              duration: 0.9,
              delay: 0.25,
              scrambleText: { text: verdict.dataset.text, chars: '01/<>#', speed: 1 },
              ease: 'none',
            })
            gsap.fromTo(
              row.querySelectorAll('.audit__icon'),
              { autoAlpha: 0, scale: 0.5 },
              { autoAlpha: 1, scale: 1, duration: 0.8, delay: 0.2, stagger: 0.1, ease: 'back.out(1.6)' },
            )
          },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="why-tmp" className="audit section-pad">
      <header className="audit__header">
        <h2 className="audit__title">{COMPARISON.heading}</h2>
      </header>

      <div className="audit__table">
        <div className="audit__cols mono" aria-hidden="true">
          <span />
          <span className="audit__col-label audit__col-label--tmp">
            Trustless Messaging Protocol <span className="dot dot--pulse" />
          </span>
          <span className="audit__col-label">Existing solution</span>
        </div>

        {COMPARISON.rows.map((row, i) => (
          <div className="audit__row" key={row.label}>
            <h3 className="audit__criterion">{row.label}</h3>
            <div className="audit__cell audit__cell--tmp">
              <img className="audit__icon" src={ICONS[i][0]} alt="" loading="lazy" />
              <div className="audit__text">
                <p className="audit__verdict audit__verdict--tmp" data-text={row.tmp.verdict}>
                  {row.tmp.verdict}
                </p>
                <p className="audit__detail">{row.tmp.detail}</p>
              </div>
            </div>
            <div className="audit__cell audit__cell--existing">
              <img className="audit__icon" src={ICONS[i][1]} alt="" loading="lazy" />
              <div className="audit__text">
                <p className="audit__verdict">{row.existing.verdict}</p>
                <p className="audit__detail">{row.existing.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
