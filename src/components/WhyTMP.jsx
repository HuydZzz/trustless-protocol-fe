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
              { autoAlpha: 0, y: 36 },
              { autoAlpha: 1, y: 0, duration: 0.9, delay: i * 0.06, ease: 'power3.out' },
            )
            const strokes = row.querySelectorAll('.diagram [stroke]:not(.d-solid):not(.d-dash)')
            gsap.fromTo(
              strokes,
              { strokeDasharray: 1, strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 1, stagger: 0.05, ease: 'power2.inOut' },
            )
            const dashes = row.querySelectorAll('.diagram .d-dash')
            if (dashes.length) {
              gsap.fromTo(dashes, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, delay: 0.3 })
            }
            const solids = row.querySelectorAll('.diagram .d-solid')
            gsap.fromTo(
              solids,
              { autoAlpha: 0, scale: 0.4, transformOrigin: '50% 50%' },
              {
                autoAlpha: 1,
                scale: 1,
                duration: 0.7,
                delay: 0.35,
                stagger: 0.05,
                ease: 'back.out(1.7)',
              },
            )
            const verdict = row.querySelector('.audit__verdict--tmp')
            gsap.to(verdict, {
              duration: 0.8,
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

        {COMPARISON.rows.map((row, i) => {
          const [ExistingDiagram, TmpDiagram] = DIAGRAMS[i]
          return (
            <div className="audit__row" key={row.label}>
              <h3 className="audit__criterion">{row.label}</h3>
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
                <p className="audit__verdict mono">{row.existing.verdict}</p>
                <p className="audit__detail">{row.existing.detail}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
