import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { COMPARISON } from '../content'
import {
  DiagramSecurityTMP,
  DiagramSecurityExisting,
  DiagramCostTMP,
  DiagramCostExisting,
  DiagramUsecasesTMP,
  DiagramUsecasesExisting,
} from './diagrams'
import './WhyTMP.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin)

const DIAGRAMS = [
  [DiagramSecurityExisting, DiagramSecurityTMP],
  [DiagramCostExisting, DiagramCostTMP],
  [DiagramUsecasesExisting, DiagramUsecasesTMP],
]

export default function WhyTMP() {
  const rootRef = useRef(null)

  useGSAP(
    () => {
      const rows = gsap.utils.toArray('.audit__row')
      const counterEl = rootRef.current.querySelector('.audit__counter')
      let lastActive = -1

      // replayed every time a row becomes active
      const activateRow = (i) => {
        if (i === lastActive) return
        lastActive = i
        counterEl.textContent = `0${i + 1}`
        const row = rows[i]
        const paths = row.querySelectorAll('.diagram path, .diagram line, .diagram rect, .diagram circle')
        gsap.fromTo(
          paths,
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.1, stagger: 0.04, ease: 'power2.inOut', overwrite: 'auto' },
        )
        const verdict = row.querySelector('.audit__verdict--tmp')
        gsap.to(verdict, {
          duration: 0.8,
          scrambleText: { text: verdict.dataset.text, chars: '01/<>#', speed: 1 },
          ease: 'none',
          overwrite: 'auto',
        })
        gsap.fromTo(
          row.querySelector('.audit__strike'),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.7, ease: 'power3.inOut', delay: 0.3, overwrite: 'auto' },
        )
      }

      const mm = gsap.matchMedia()

      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        lastActive = -1
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            pin: '.audit__stage',
            pinSpacing: false,
            scrub: 0.4,
            refreshPriority: 4,
            onUpdate: (self) => {
              const i = self.progress < 0.33 ? 0 : self.progress < 0.67 ? 1 : 2
              activateRow(i)
            },
          },
        })

        // row 0 is on stage before the pin starts; the rest hand over cleanly
        // (exit fully completes before the next row enters — no ghosting)
        gsap.set(rows[0], { autoAlpha: 1 })
        const windows = [
          { enter: null, exit: 0.3 },
          { enter: 0.345, exit: 0.645 },
          { enter: 0.69, exit: null },
        ]
        rows.forEach((row, i) => {
          const w = windows[i]
          if (w.enter !== null) {
            tl.fromTo(
              row,
              { autoAlpha: 0, y: 60 },
              { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power2.out' },
              w.enter,
            )
          }
          if (w.exit !== null) {
            tl.to(row, { autoAlpha: 0, y: -60, duration: 0.04, ease: 'power1.in' }, w.exit)
          }
        })

        // header + spine draw in once; first diagrams draw as the bench arrives
        gsap.fromTo(
          '.audit__spine',
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 1.2,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: rootRef.current, start: 'top 70%' },
          },
        )
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top 75%',
          onEnter: () => activateRow(0),
        })
      })

      mm.add('(max-width: 900px), (prefers-reduced-motion: reduce)', () => {
        lastActive = -2
        rows.forEach((row, i) => {
          gsap.fromTo(
            row,
            { autoAlpha: 0, y: 40 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 78%',
                onEnter: () => activateRow(i),
              },
            },
          )
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="why-tmp" className="audit">
      <div className="audit__stage section-pad">
        <header className="audit__header">
          <h2 className="audit__title">{COMPARISON.heading}</h2>
          <p className="audit__counter-wrap mono">
            <span className="audit__counter">01</span>
            <span className="slash">/</span>03
          </p>
        </header>

        <div className="audit__cols mono" aria-hidden="true">
          <span className="audit__col-label audit__col-label--tmp">
            TMP <span className="dot dot--pulse" />
          </span>
          <span className="audit__col-label">Existing solution</span>
        </div>

        <div className="audit__rows">
          <span className="audit__spine" aria-hidden="true" />
          {COMPARISON.rows.map((row, i) => {
            const [ExistingDiagram, TmpDiagram] = DIAGRAMS[i]
            return (
              <article className="audit__row" key={row.label}>
                <h3 className="audit__criterion">
                  <span className="mono audit__criterion-idx">0{i + 1}</span>
                  {row.label}
                </h3>
                <div className="audit__cells">
                  <div className="audit__cell audit__cell--tmp">
                    <TmpDiagram />
                    <p
                      className="audit__verdict audit__verdict--tmp mono"
                      data-text={row.tmp.verdict}
                    >
                      {row.tmp.verdict}
                    </p>
                    <p className="audit__detail">{row.tmp.detail}</p>
                  </div>
                  <div className="audit__cell audit__cell--existing">
                    <ExistingDiagram />
                    <p className="audit__verdict mono">
                      <span className="audit__strike" aria-hidden="true" />
                      {row.existing.verdict}
                    </p>
                    <p className="audit__detail">{row.existing.detail}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
