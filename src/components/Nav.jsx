import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import './Nav.css'

gsap.registerPlugin(useGSAP, ScrambleTextPlugin)

const LINKS = [
  { label: 'Protocol', href: '#story' },
  { label: 'Why TMP', href: '#why-tmp' },
  { label: 'Use cases', href: '#usecases' },
]

export default function Nav() {
  const rootRef = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      gsap.fromTo(
        rootRef.current,
        { yPercent: -100 },
        { yPercent: 0, duration: 0.9, ease: 'power3.out', delay: 0.2 },
      )
      const links = rootRef.current.querySelectorAll('[data-scramble]')
      links.forEach((el) => {
        const original = el.textContent
        const onEnter = contextSafe(() => {
          gsap.to(el, {
            duration: 0.5,
            scrambleText: { text: original, chars: '01/<>#', speed: 1.4 },
            ease: 'none',
          })
        })
        el.addEventListener('mouseenter', onEnter)
      })
    },
    { scope: rootRef },
  )

  const goTo = (e, href) => {
    e.preventDefault()
    const lenis = window.__lenis
    window.__markAutoScroll?.(1.6)
    if (lenis) lenis.scrollTo(href, { duration: 1.6 })
    else document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header ref={rootRef} className="nav">
      <a href="#top" className="nav__logo" onClick={(e) => goTo(e, '#hero')}>
        trust<span className="slash">/</span>less
      </a>
      <nav className="nav__links">
        {LINKS.map((l) => (
          <a key={l.label} href={l.href} data-scramble onClick={(e) => goTo(e, l.href)}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="nav__right">
        <button className="btn btn--solid nav__cta" onClick={(e) => goTo(e, '#contact')}>
          Contact
        </button>
      </div>
    </header>
  )
}
