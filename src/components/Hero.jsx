import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import glState from '../gl/glState'
import { HERO } from '../content'
import './Hero.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

export default function Hero() {
  const rootRef = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      const init = contextSafe(() => {
        const lines = gsap.utils.toArray('.hero__title .hero__word')

        // intro — masked line rise, staggered
        const intro = gsap.timeline({ paused: true })
        intro
          .fromTo(
            lines,
            { yPercent: 125 },
            { yPercent: 0, duration: 1.1, stagger: 0.09, ease: 'power4.out' },
          )
          .fromTo(
            '.hero__note, .hero__aside',
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' },
            0.35,
          )
          .fromTo(
            '.hero__rail-line',
            { scaleX: 0 },
            { scaleX: 1, duration: 1.1, ease: 'power3.inOut' },
            0.4,
          )
          .fromTo(
            '.hero__rail-content',
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.8 },
            0.8,
          )

        if (window.__tmpLoaderDone) intro.play(0)
        else window.addEventListener('tmp:loader-done', () => intro.play(0), { once: true })

        // exit — lines disperse in alternating directions while the scene dims
        gsap.timeline({
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom 25%',
            scrub: 0.3,
            refreshPriority: 1,
            onUpdate: (self) => {
              glState.heroProgress = self.progress
            },
          },
        })
          .to(lines, {
            xPercent: (i) => (i % 2 === 0 ? -14 : 14),
            ease: 'none',
          })
          .to('.hero__inner', { autoAlpha: 0.15, ease: 'none' }, 0)
      })

      if (document.fonts && document.fonts.status !== 'loaded') {
        document.fonts.ready.then(init)
      } else {
        init()
      }
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="hero" className="hero section-pad">
      <div className="hero__inner">
        <div className="hero__main">
          <div className="hero__left">
            <h1 className="hero__title" aria-label="Trustless Messaging Protocol">
              <span className="hero__line">
                <span className="hero__word">
                  Trust<span className="slash">/</span>less
                </span>
              </span>
              <span className="hero__line">
                <span className="hero__word">Messaging</span>
              </span>
              <span className="hero__line">
                <span className="hero__word">Protocol</span>
              </span>
            </h1>
            <p className="hero__note mono">{HERO.note}</p>
          </div>

          <aside className="hero__aside">
            <p className="hero__tagline">{HERO.tagline}.</p>
            <p className="hero__powered mono">
              <span className="dot dot--pulse" /> {HERO.poweredBy}
            </p>
          </aside>
        </div>

        <div className="hero__rail">
          <span className="hero__rail-line draw-line" />
          <div className="hero__rail-content">
            <span className="hero__scroll mono">
              Scroll <span className="hero__scroll-bar" />
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
