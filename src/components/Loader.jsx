import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import './Loader.css'

gsap.registerPlugin(ScrambleTextPlugin)

const CHARS = '01ABCDEF#/<>+'

export default function Loader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem('tmp-loaded'))
  const rootRef = useRef(null)
  const lineRef = useRef(null)

  useEffect(() => {
    if (!show) {
      window.__tmpLoaderDone = true
      window.dispatchEvent(new Event('tmp:loader-done'))
      return
    }
    sessionStorage.setItem('tmp-loaded', '1')
    const tl = gsap.timeline({
      onComplete: () => {
        window.__tmpLoaderDone = true
        window.dispatchEvent(new Event('tmp:loader-done'))
        setShow(false)
      },
    })
    tl.to(lineRef.current, {
      duration: 0.55,
      scrambleText: { text: 'ESTABLISHING SECURE CHANNEL…', chars: CHARS, speed: 1.2 },
      ease: 'none',
    })
      .to(lineRef.current, {
        duration: 0.45,
        scrambleText: { text: 'CHANNEL VERIFIED ●', chars: CHARS, speed: 1.2 },
        ease: 'none',
        delay: 0.15,
      })
      .to(rootRef.current, {
        yPercent: -100,
        duration: 0.7,
        ease: 'power4.inOut',
        delay: 0.2,
      })
    return () => tl.kill()
  }, [show])

  if (!show) return null
  return (
    <div ref={rootRef} className="loader" aria-hidden="true">
      <p ref={lineRef} className="loader__line mono">
        &nbsp;
      </p>
    </div>
  )
}
