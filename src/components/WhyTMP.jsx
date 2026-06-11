import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { COMPARISON } from '../content'
import { AUDIT_ART } from './auditArt'
import './WhyTMP.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin)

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

      // rest point: entering the section downward magnetizes the page to its top
      if (
        window.matchMedia('(min-width: 801px) and (prefers-reduced-motion: no-preference)')
          .matches
      ) {
        let magnetized = false
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top 75%',
          end: 'bottom 25%',
          onLeave: () => {
            magnetized = false
          },
          onLeaveBack: () => {
            magnetized = false
          },
          onUpdate: (self) => {
            if (magnetized || !self.isActive) return
            if (self.direction <= 0 || self.progress > 0.35) return
            // ignore programmatic scrolls (anchor jumps, glides) passing through
            if (Date.now() < (window.__autoScrollUntil || 0)) return
            magnetized = true
            window.__markAutoScroll?.(0.8)
            const target = rootRef.current.getBoundingClientRect().top + window.scrollY
            const lenis = window.__lenis
            if (lenis) {
              lenis.scrollTo(target, {
                duration: 0.8,
                lock: true,
                easing: (t) => 1 - Math.pow(1 - t, 3),
              })
            } else {
              window.scrollTo({ top: target, behavior: 'smooth' })
            }
          },
        })
      }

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

        {COMPARISON.rows.map((row) => (
          <div className="audit__row" key={row.label}>
            <h3 className="audit__criterion">{row.label}</h3>
            <div className="audit__cell audit__cell--tmp">
              <div className="audit__cell-text">
                <p className="audit__verdict audit__verdict--tmp" data-text={row.tmp.verdict}>
                  {row.tmp.verdict}
                </p>
                <p className="audit__detail">{row.tmp.detail}</p>
              </div>
              <span className="audit__cell-art">{AUDIT_ART[row.label]?.tmp}</span>
            </div>
            <div className="audit__cell audit__cell--existing">
              <div className="audit__cell-text">
                <p className="audit__verdict">{row.existing.verdict}</p>
                <p className="audit__detail">{row.existing.detail}</p>
              </div>
              <span className="audit__cell-art">{AUDIT_ART[row.label]?.existing}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
