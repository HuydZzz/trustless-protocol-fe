import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { USECASES } from '../content'
import './Usecases.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const ICONS = [
  '/usecases/oracle.png',
  '/usecases/cex-deposit-handler.png',
  '/usecases/cross-chain-bridge.png',
  '/usecases/x402-confirmation-layer.png',
  '/usecases/trustless-ui.png',
  '/usecases/payment-app-handler.png',
  '/usecases/on-chain-did.png',
  // temporary art reuse — drop "On-chain Institutional Data.png" into Image/
  // and it gets its own sparkle icon
  '/usecases/cex-deposit-handler.png',
]

export default function Usecases() {
  const rootRef = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      const cards = gsap.utils.toArray('.uc__card')

      // rest point: hand-scrolling into the section magnetizes to its top
      if (
        window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)')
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
                onComplete: () => {
                  window.__autoScrollUntil = 0
                },
              })
            } else {
              window.scrollTo({ top: target, behavior: 'smooth' })
            }
          },
        })
      }

      // header + icons reveal once as the section arrives; cards run on their own
      gsap.fromTo(
        '.uc__header',
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: rootRef.current, start: 'top 78%' },
        },
      )
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top 70%',
        once: true,
        onEnter: () => {
          gsap.fromTo(
            '.uc-icon',
            { autoAlpha: 0, scale: 0.5 },
            { autoAlpha: 1, scale: 1, duration: 0.8, stagger: 0.05, ease: 'back.out(1.6)' },
          )
        },
      })

      // CAD crosshair hover overlay
      const fine = window.matchMedia('(pointer: fine)').matches
      if (fine) {
        cards.forEach((card) => {
          const xLine = card.querySelector('.uc__cross-x')
          const yLine = card.querySelector('.uc__cross-y')
          const readout = card.querySelector('.uc__cross-readout')
          const onMove = contextSafe((e) => {
            const r = card.getBoundingClientRect()
            const x = e.clientX - r.left
            const y = e.clientY - r.top
            gsap.to(xLine, { x, duration: 0.15, ease: 'power2.out' })
            gsap.to(yLine, { y, duration: 0.15, ease: 'power2.out' })
            gsap.to(readout, {
              x: Math.min(x + 14, r.width - 92),
              y: Math.max(y - 26, 8),
              duration: 0.15,
              ease: 'power2.out',
            })
            readout.textContent = `X: ${Math.round(x)} / Y: ${Math.round(y)}`
          })
          card.addEventListener('mousemove', onMove)
          return () => card.removeEventListener('mousemove', onMove)
        })
      }
    },
    { scope: rootRef },
  )

  const renderCards = (hidden) =>
    USECASES.cards.map((c, i) => (
      <article className="uc__card" key={c.title} aria-hidden={hidden || undefined}>
        <span
          className="uc-icon"
          style={{ maskImage: `url(${ICONS[i]})`, WebkitMaskImage: `url(${ICONS[i]})` }}
          aria-hidden="true"
        />
        <div className="uc__card-bottom">
          <h3 className="uc__card-title">{c.title}</h3>
          <p className="uc__card-detail">{c.detail}</p>
        </div>
        <span className="uc__cross-x" aria-hidden="true" />
        <span className="uc__cross-y" aria-hidden="true" />
        <span className="uc__cross-readout mono" aria-hidden="true" />
      </article>
    ))

  return (
    <section ref={rootRef} id="usecases" className="uc">
      <div className="uc__stage">
        <header className="uc__header section-pad">
          <h2 className="uc__title">{USECASES.sub}</h2>
          <h2 className="uc__note">{USECASES.note}</h2>
        </header>

        {/* cards run on their own — hover to pause and read */}
        <div className="uc__viewport">
          <div className="uc__track">
            <div className="uc__set">{renderCards(false)}</div>
            <div className="uc__set">{renderCards(true)}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
