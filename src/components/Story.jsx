import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Observer } from 'gsap/Observer'
import glState from '../gl/glState'
import './Story.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Observer)

const BEAT_LABELS = ['The problem', 'The middlemen', 'The solution']

export default function Story() {
  const rootRef = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      const init = contextSafe(() => {
        const mm = gsap.matchMedia()

        mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
          const beats = gsap.utils.toArray('.story__beat')
          const dots = gsap.utils.toArray('.story__rail-dot')

          // masked line splits inside each beat
          const splits = beats.map((b) =>
            SplitText.create(b.querySelectorAll('.story__statement'), {
              type: 'lines',
              mask: 'lines',
              linesClass: 'line',
            }),
          )

          /* ── beat transitions are TIME-based, decoupled from scroll, so
                content always reveals fully no matter where the scroll rests ── */
          let current = 0
          let beatTl = null

          const setDots = (i) =>
            dots.forEach((d, k) => d.classList.toggle('is-active', k === i))

          const showBeat = (next, instant = false) => {
            if (next === current && !instant) return
            const prev = beats[current]
            const nextEl = beats[next]
            const lines = splits[next].lines
            const extras = nextEl.querySelectorAll('.story__extra')
            current = next
            setDots(next)
            beatTl?.kill()

            const highlights = nextEl.querySelectorAll('.hl')

            if (instant) {
              beats.forEach((b, k) => gsap.set(b, { autoAlpha: k === next ? 1 : 0, y: 0 }))
              gsap.set(lines, { yPercent: 0 })
              if (extras.length) gsap.set(extras, { autoAlpha: 1, y: 0 })
              if (highlights.length) gsap.set(highlights, { backgroundSize: '100% 38%' })
              return
            }

            beatTl = gsap.timeline()
            if (prev !== nextEl) {
              beatTl.to(prev, { autoAlpha: 0, y: -24, duration: 0.3, ease: 'power2.in' })
              beatTl.set(prev, { y: 0 })
              // re-arm the old beat's highlights for its next visit
              const prevHl = prev.querySelectorAll('.hl')
              if (prevHl.length) beatTl.set(prevHl, { backgroundSize: '0% 38%' })
            }
            beatTl.fromTo(
              nextEl,
              { autoAlpha: 0, y: 0 },
              { autoAlpha: 1, duration: 0.35, ease: 'power1.out' },
              0.22,
            )
            beatTl.fromTo(
              lines,
              { yPercent: 125 },
              { yPercent: 0, duration: 0.85, stagger: 0.07, ease: 'power4.out' },
              0.28,
            )
            if (extras.length) {
              beatTl.fromTo(
                extras,
                { autoAlpha: 0, y: 24 },
                { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' },
                0.55,
              )
            }
            if (highlights.length) {
              beatTl.fromTo(
                highlights,
                { backgroundSize: '0% 38%' },
                {
                  backgroundSize: '100% 38%',
                  duration: 0.55,
                  stagger: 0.2,
                  ease: 'power2.out',
                },
                0.9,
              )
            }
          }

          /* ── stepped scrolling: page locks inside the pin, one gesture = one beat ── */
          const SNAPS = [0.05, 0.5, 0.95]
          const ease = (t) => 1 - Math.pow(1 - t, 3)
          let stRef = null
          let animating = false

          const glideTo = (i, dur = 0.8, cooldown = 120) => {
            if (!stRef) return
            const target = stRef.start + SNAPS[i] * (stRef.end - stRef.start)
            // already there (e.g. the hero glide landed exactly on the snap):
            // skip the corrective glide so the next gesture responds instantly
            if (Math.abs(window.scrollY - target) < 4) {
              animating = false
              return
            }
            animating = true
            window.__markAutoScroll?.(dur)
            const lenis = window.__lenis
            if (lenis) {
              lenis.scrollTo(target, {
                duration: dur,
                force: true,
                lock: true,
                easing: ease,
                onComplete: () => {
                  // short cooldown so trackpad momentum can't double-step
                  setTimeout(() => {
                    animating = false
                  }, cooldown)
                },
              })
            } else {
              window.scrollTo({ top: target, behavior: 'smooth' })
              setTimeout(() => {
                animating = false
              }, dur * 1000)
            }
          }

          const exitPin = (dir) => {
            const lenis = window.__lenis
            obs.disable()
            lenis?.start()
            if (!stRef) return
            // downward: glide all the way to the next section (the story stage
            // occupies the section's last viewport, so end+4 would strand the
            // user a full screen short of Why TMP)
            const sec = rootRef.current
            const secTop = sec.getBoundingClientRect().top + window.scrollY
            const target = dir > 0 ? secTop + sec.offsetHeight : stRef.start - 4
            // upward exit is a ~90px hop — keep it quick and unlocked so the
            // user's momentum carries straight on into the hero; downward
            // stays locked to protect the Why TMP rest point
            const dist = Math.abs(target - window.scrollY)
            const dur = dir > 0 ? 0.9 : Math.min(0.5, Math.max(0.25, dist / 1200))
            window.__markAutoScroll?.(dur)
            if (lenis) {
              lenis.scrollTo(target, {
                duration: dur,
                lock: dir > 0,
                easing: ease,
                onComplete: () => {
                  window.__autoScrollUntil = 0
                },
              })
            } else {
              window.scrollTo({ top: target, behavior: 'smooth' })
            }
          }

          const step = (dir) => {
            if (animating) return
            const next = current + dir
            if (next < 0 || next > 2) {
              exitPin(dir)
              return
            }
            glideTo(next)
            showBeat(next)
          }

          const obs = Observer.create({
            target: window,
            type: 'wheel,touch',
            tolerance: 8,
            preventDefault: false,
            onDown: () => step(1), // wheel/scroll down → next beat
            onUp: () => step(-1), // wheel/scroll up → previous beat
          })
          obs.disable()

          let engaged = false
          let engageTimer
          const engage = (self) => {
            engaged = true
            const idx = SNAPS.reduce(
              (best, s, i) =>
                Math.abs(s - self.progress) < Math.abs(SNAPS[best] - self.progress)
                  ? i
                  : best,
              0,
            )
            window.__lenis?.stop()
            obs.enable()
            // corrective glide only — short, no step cooldown
            glideTo(idx, 0.35, 0)
            showBeat(idx, idx !== current)
          }

          // beat A is on stage before the pin starts — reveal as the section
          // scrolls in. MUST run before the pin trigger is created: on a reload
          // mid-section, the pin's onToggle instantly switches to the right
          // beat and nothing may re-show beat A afterwards.
          gsap.set(beats[0], { autoAlpha: 1 })
          gsap.fromTo(
            splits[0].lines,
            { yPercent: 125 },
            {
              yPercent: 0,
              duration: 1,
              stagger: 0.09,
              ease: 'power4.out',
              scrollTrigger: { trigger: rootRef.current, start: 'top 70%' },
            },
          )
          gsap.fromTo(
            beats[0].querySelectorAll('.hl'),
            { backgroundSize: '0% 38%' },
            {
              backgroundSize: '100% 38%',
              duration: 0.55,
              stagger: 0.2,
              delay: 0.8,
              ease: 'power2.out',
              scrollTrigger: { trigger: rootRef.current, start: 'top 70%' },
            },
          )

          /* ── pin + canvas state; no scrubbed content animation ── */
          ScrollTrigger.create({
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            pin: '.story__stage',
            pinSpacing: false,
            refreshPriority: 3,
            onToggle: (self) => {
              stRef = self
              if (self.isActive) {
                // a programmatic scroll (glide/anchor jump) may be passing
                // through — poll until it finishes, then lock immediately
                if (Date.now() < (window.__autoScrollUntil || 0)) {
                  engaged = false
                  clearInterval(engageTimer)
                  engageTimer = setInterval(() => {
                    if (!stRef?.isActive || engaged) {
                      clearInterval(engageTimer)
                      return
                    }
                    if (Date.now() >= (window.__autoScrollUntil || 0)) {
                      clearInterval(engageTimer)
                      engage(stRef)
                    }
                  }, 80)
                } else {
                  engage(self)
                }
              } else {
                engaged = false
                clearInterval(engageTimer)
                obs.disable()
                window.__lenis?.start()
              }
            },
            onUpdate: (self) => {
              stRef = self
              glState.story = self.progress * 3
              if (self.isActive && !engaged && Date.now() >= (window.__autoScrollUntil || 0)) {
                engage(self)
              }
            },
            onLeave: () => {
              glState.story = 3
            },
            onLeaveBack: () => {
              glState.story = -1
            },
          })

          return () => {
            clearInterval(engageTimer)
            beatTl?.kill()
            obs.kill()
            window.__lenis?.start()
            splits.forEach((s) => s.revert())
          }
        })

        // mobile / reduced motion: static beats, simple reveals, still feed the canvas
        mm.add('(max-width: 800px), (prefers-reduced-motion: reduce)', () => {
          gsap.utils.toArray('.story__beat').forEach((beat) => {
            gsap.fromTo(
              beat,
              { autoAlpha: 0, y: 40 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: { trigger: beat, start: 'top 80%' },
              },
            )
          })
          ScrollTrigger.create({
            trigger: rootRef.current,
            start: 'top 60%',
            end: 'bottom 40%',
            onUpdate: (self) => {
              glState.story = self.progress * 3
            },
          })
        })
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
    <section ref={rootRef} id="story" className="story">
      <div className="story__stage">
        <div className="story__rail" aria-hidden="true">
          <span className="story__rail-line" />
          {BEAT_LABELS.map((label, i) => (
            <span className="story__rail-step" key={label}>
              <span className={`story__rail-dot${i === 0 ? ' is-active' : ''}`} />
              <span className="story__rail-label mono">0{i + 1}</span>
            </span>
          ))}
        </div>

        <div className="story__beats section-pad">
          {/* Beat A */}
          <article className="story__beat">
            <h2 className="story__statement">
              Blockchains are <span className="hl hl--accent">secure</span>.
              <br />
              <span className="story__line-dim">
                But they <span className="hl hl--danger">can&rsquo;t talk</span> by
                themselves.
              </span>
            </h2>
          </article>

          {/* Beat B */}
          <article className="story__beat story__beat--danger">
            <h2 className="story__statement">
              The bridges connecting blockchain data are <em>Expensive</em> and{' '}
              <em>Nowhere near as secure</em> as the chains themselves.
            </h2>
            <div className="story__stat story__extra">
              <span className="story__stat-lead">They are responsible for</span>
              <span
                className="story__counter hl hl--danger"
                aria-label="over 3 billion dollars lost to hacks"
              >
                $3B+
              </span>
              <span className="story__stat-tail">lost to hacks.</span>
            </div>
          </article>

          {/* Beat C */}
          <article className="story__beat story__beat--solution">
            <h2 className="story__statement">
              <span className="hl hl--accent">With TMP</span>, blockchains can talk
              <br />{' '}
              <span className="hl hl--accent">by themselves</span>.
            </h2>
            <p className="story__dim story__extra">
              On-chain data becomes transportable, secured by its source chain.
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}
