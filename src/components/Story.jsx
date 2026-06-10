import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import glState from '../gl/glState'
import './Story.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const INCIDENTS = [
  { name: 'Ronin Bridge', loss: '$624M' },
  { name: 'Poly Network', loss: '$611M' },
  { name: 'BNB Bridge', loss: '$570M' },
  { name: 'Wormhole', loss: '$326M' },
]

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

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: rootRef.current,
              start: 'top top',
              end: 'bottom bottom',
              pin: '.story__stage',
              pinSpacing: false,
              scrub: 0.4,
              refreshPriority: 3,
              onUpdate: (self) => {
                glState.story = self.progress * 3
                const active = Math.min(2, Math.floor(self.progress * 3))
                dots.forEach((d, i) => d.classList.toggle('is-active', i === active))
              },
              onLeave: () => {
                glState.story = 3
              },
              onLeaveBack: () => {
                glState.story = -1
              },
            },
          })

          const show = (i, at, hold) => {
            const beat = beats[i]
            const lines = splits[i].lines
            if (at !== null) {
              tl.fromTo(
                beat,
                { autoAlpha: 0 },
                { autoAlpha: 1, duration: 0.06, ease: 'power1.in' },
                at,
              )
              tl.fromTo(
                lines,
                { yPercent: 125 },
                { yPercent: 0, duration: 0.1, stagger: 0.018, ease: 'power2.out' },
                at,
              )
              const extras = beat.querySelectorAll('.story__extra')
              if (extras.length) {
                tl.fromTo(
                  extras,
                  { autoAlpha: 0, y: 30 },
                  { autoAlpha: 1, y: 0, duration: 0.08, stagger: 0.015, ease: 'power2.out' },
                  at + 0.04,
                )
              }
            }
            if (hold !== null) {
              tl.to(beat, { autoAlpha: 0, y: -40, duration: 0.05, ease: 'power1.out' }, hold)
            }
          }

          // beat A is on stage before the pin starts — its reveal is a normal
          // (non-scrubbed) tween as the section scrolls in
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

          // beat windows on a 0..1 timeline (×3 = beat index)
          show(0, null, 0.29)
          show(1, 0.35, 0.62)
          show(2, 0.68, null)

          return () => splits.forEach((s) => s.revert())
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
              Blockchains are secure.
              <br />
              But they can&rsquo;t talk by themselves.
            </h2>
          </article>

          {/* Beat B */}
          <article className="story__beat story__beat--danger">
            <h2 className="story__statement">
              The middleware infrastructures (a.k.a bridges, oracles,&hellip;) that
              help connect to blockchains are <em>Expensive</em> and{' '}
              <em>No Where Near As Secure</em> as the blockchains they connect to.
            </h2>
            <div className="story__stat story__extra">
              <span className="story__counter" aria-label="3 billion dollars">
                $3B
              </span>
              <span className="story__stat-caption mono">
                They are responsible for $3B hacked
              </span>
            </div>
            <ul className="story__incidents story__extra" aria-label="Bridge exploits">
              {INCIDENTS.map((inc) => (
                <li key={inc.name} className="mono">
                  <span className="story__incident-dot" />
                  {inc.name} <span className="story__incident-loss">{inc.loss}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Beat C */}
          <article className="story__beat story__beat--solution">
            <h2 className="story__statement">
              Trustless Messaging Protocol is the solution. With Trustless Messaging
              Protocol, blockchains can talk{' '}
              <span className="story__accent">by themselves</span>. Your on-chain
              data will be transportable, secured by its own source blockchain.
            </h2>
          </article>
        </div>
      </div>
    </section>
  )
}
