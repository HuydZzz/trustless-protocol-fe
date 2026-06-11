import { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import glState from '../gl/glState'
import './Footer.css'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const COLUMNS = [
  {
    title: 'Protocol',
    links: [
      { label: 'The story', href: '#story' },
      { label: 'Why TMP', href: '#why-tmp' },
      { label: 'Use cases', href: '#usecases' },
    ],
  },
  {
    title: 'Socials',
    links: [
      { label: 'X / Twitter', href: '#' },
      { label: 'Telegram', href: '#' },
    ],
  },
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Footer() {
  const rootRef = useRef(null)
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const valid = EMAIL_RE.test(email)
  const sent = status === 'sent'

  useGSAP(
    (context, contextSafe) => {
      const init = contextSafe(() => {
        // feed the green noise flood on the shared canvas
        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top 85%',
          end: 'bottom bottom',
          scrub: true,
          refreshPriority: 6,
          onUpdate: (self) => {
            // ease-in so the flood stays subtle until the footer truly owns the viewport
            glState.footerProgress = self.progress * self.progress
          },
        })

        const split = SplitText.create('.footer__headline', {
          type: 'lines',
          mask: 'lines',
          linesClass: 'line',
        })
        gsap.fromTo(
          split.lines,
          { yPercent: 125 },
          {
            yPercent: 0,
            duration: 1.1,
            stagger: 0.1,
            ease: 'power4.out',
            scrollTrigger: { trigger: rootRef.current, start: 'top 65%' },
          },
        )
        gsap.fromTo(
          '.footer__form, .footer__col',
          { autoAlpha: 0, y: 36 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: rootRef.current, start: 'top 55%' },
          },
        )
        gsap.fromTo(
          '.footer__wordmark',
          { yPercent: 32 },
          {
            yPercent: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.footer__wordmark-wrap',
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.5,
            },
          },
        )
        return () => split.revert()
      })

      if (document.fonts && document.fonts.status !== 'loaded') {
        document.fonts.ready.then(init)
      } else {
        init()
      }
    },
    { scope: rootRef },
  )

  const submit = async (e) => {
    e.preventDefault()
    if (!valid || status === 'sending') return
    const honeypot = e.target.elements.company?.value || ''
    if (honeypot) return
    setStatus('sending')
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_email: email,
          to_email: import.meta.env.VITE_RECIPIENT_EMAIL,
          reply_to: email,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      )
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <footer ref={rootRef} id="contact" className="footer section-pad">
      <div className="footer__top">
        <h2 className="footer__headline">
          Start building trust<span className="slash">/</span>less.
        </h2>

        {sent ? (
          <p className="footer__sent mono">
            <span className="dot dot--pulse" /> Channel open — we&rsquo;ll be in touch
          </p>
        ) : (
          <form className="footer__form" onSubmit={submit} noValidate>
            <span className="footer__paren" aria-hidden="true">
              (
            </span>
            <input
              type="email"
              className="footer__input"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
            />
            {/* honeypot — hidden from humans, bots fill it in */}
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }}
            />
            <span className="footer__paren" aria-hidden="true">
              )
            </span>
            <button
              type="submit"
              className="btn btn--solid footer__submit"
              disabled={!valid || status === 'sending'}
            >
              {status === 'sending' ? 'Sending…' : 'Continue'}
            </button>
          </form>
        )}
        {status === 'error' && (
          <p className="footer__error mono">Something went wrong — please try again</p>
        )}
      </div>

      <div className="footer__cols">
        <div className="footer__col footer__col--meta">
          <p className="mono footer__verified">
            <span className="dot dot--pulse" /> All channels verified
          </p>
          <p className="mono footer__copy">© 2026 Trustless Messaging Protocol</p>
        </div>
        {COLUMNS.map((col) => (
          <div className="footer__col" key={col.title}>
            <p className="footer__col-title">{col.title}</p>
            <ul className="footer__links">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={
                      l.href.startsWith('#') && l.href !== '#'
                        ? (e) => {
                            e.preventDefault()
                            window.__markAutoScroll?.(1.6)
                            window.__lenis?.scrollTo(l.href, { duration: 1.6 })
                          }
                        : undefined
                    }
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="footer__wordmark-wrap" aria-hidden="true">
        <p className="footer__wordmark">
          trust<span className="slash">/</span>less
        </p>
      </div>
    </footer>
  )
}
