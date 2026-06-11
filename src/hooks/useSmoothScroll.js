import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.5, // travel further per wheel notch — sections arrive faster
    })

    lenis.on('scroll', ScrollTrigger.update)

    // call before any programmatic scroll so section magnets / glides know to
    // stand down (lenis routes USER wheel through scrollTo too, so this must
    // be explicit at our own call sites rather than a scrollTo wrapper)
    window.__markAutoScroll = (sec = 1) => {
      window.__autoScrollUntil = Date.now() + sec * 1000 + 250
    }
    window.__lenis = lenis

    const raf = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      delete window.__lenis
    }
  }, [])
}
