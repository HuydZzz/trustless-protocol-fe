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
]

export default function Usecases() {
  const rootRef = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      const track = rootRef.current.querySelector('.uc__track')
      const cards = gsap.utils.toArray('.uc__card')
      const counterEl = rootRef.current.querySelector('.uc__counter')
      const barEl = rootRef.current.querySelector('.uc__bar-fill')
      let lastActive = -1

      const setActive = (i) => {
        if (i === lastActive) return
        lastActive = i
        counterEl.textContent = `0${i + 1}`
      }
      setActive(0)

      const drawCard = (card) => {
        const icon = card.querySelector('.uc-icon')
        gsap.fromTo(
          icon,
          { autoAlpha: 0, scale: 0.5, rotate: -8 },
          { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.8, ease: 'back.out(1.6)', overwrite: 'auto' },
        )
      }

      const mm = gsap.matchMedia()

      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        const getDistance = () => track.scrollWidth - window.innerWidth

        // rest point: hand-scrolling into the section magnetizes to its top,
        // where the horizontal rail pin engages immediately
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
              })
            } else {
              window.scrollTo({ top: target, behavior: 'smooth' })
            }
          },
        })

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: () => `+=${getDistance() * 0.85}`,
            pin: '.uc__stage',
            scrub: 0.5,
            invalidateOnRefresh: true,
            refreshPriority: 5,
            onUpdate: (self) => {
              setActive(Math.min(6, Math.floor(self.progress * 7)))
              gsap.set(barEl, { scaleX: self.progress })
            },
          },
        })

        // each card's border + icon draws in as it enters the viewport horizontally
        cards.forEach((card) => {
          ScrollTrigger.create({
            trigger: card,
            containerAnimation: tween,
            start: 'left 90%',
            once: false,
            onEnter: () => drawCard(card),
          })
        })
      })

      mm.add('(max-width: 900px), (prefers-reduced-motion: reduce)', () => {
        cards.forEach((card) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 85%',
            onEnter: () => drawCard(card),
          })
        })
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top 70%',
        })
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

  return (
    <section ref={rootRef} id="usecases" className="uc">
      <div className="uc__stage">
        <header className="uc__header section-pad">
          <h2 className="uc__title">{USECASES.sub}</h2>
          <h2 className="uc__note">{USECASES.note}</h2>
        </header>

        <div className="uc__viewport">
          <div className="uc__track">
            {USECASES.cards.map((c, i) => {
              return (
                <article className="uc__card" key={c.title}>
                  <div className="uc__card-top mono">
                    <span>UC/0{i + 1}</span>
                    <span className="uc__card-tag">Generic data integration</span>
                  </div>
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
              )
            })}
          </div>
        </div>

        <footer className="uc__progress section-pad">
          <span className="uc__bar">
            <span className="uc__bar-fill" />
          </span>
          <span className="uc__count mono">
            <span className="uc__counter">01</span>
            <span className="slash">/</span>07
          </span>
        </footer>
      </div>
    </section>
  )
}
