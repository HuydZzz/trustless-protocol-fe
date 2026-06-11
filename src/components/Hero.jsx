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
            '.hero__aside',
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

        // one downward gesture in the hero glides straight to the story
        if (window.matchMedia('(min-width: 801px) and (prefers-reduced-motion: no-preference)').matches) {
          let gliding = false
          ScrollTrigger.create({
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            onLeave: () => {
              gliding = false
            },
            onEnterBack: () => {
              gliding = false
            },
            onUpdate: (self) => {
              if (!self.isActive || gliding || self.direction <= 0) return
              if (self.progress < 0.03 || self.progress >= 1) return
              // never hijack programmatic scrolls (anchor links, glides)
              if (Date.now() < (window.__autoScrollUntil || 0)) return
              const story = document.querySelector('#story')
              if (!story) return
              gliding = true
              window.__markAutoScroll?.(0.9)
              // land on the story's first beat snap point (5% into the pin)
              // so the stepped navigation engages immediately
              const storyTop = story.getBoundingClientRect().top + window.scrollY
              const target =
                storyTop + Math.max(0, story.offsetHeight - window.innerHeight) * 0.05
              const lenis = window.__lenis
              if (lenis) {
                lenis.scrollTo(target, {
                  duration: 0.9,
                  lock: true,
                  easing: (t) => 1 - Math.pow(1 - t, 3),
                  onComplete: () => {
                    gliding = false
                    // glide done — clear the auto flag so the story engages
                    // immediately instead of waiting out the safety buffer
                    window.__autoScrollUntil = 0
                  },
                })
              } else {
                window.scrollTo({ top: target, behavior: 'smooth' })
                setTimeout(() => {
                  gliding = false
                }, 900)
              }
            },
          })
        }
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
          <h1 className="hero__title" aria-label="Trustless Messaging Protocol (TMP)">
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
            <span className="hero__line hero__line--acronym">
              <span className="hero__word hero__word--acronym mono">[TMP]</span>
            </span>
          </h1>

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
