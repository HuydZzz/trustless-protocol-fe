import { useEffect } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import useSmoothScroll from './hooks/useSmoothScroll'
import GLCanvas from './components/GLCanvas'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Hero from './components/Hero'
import ProofTicker from './components/ProofTicker'
import Story from './components/Story'
import WhyTMP from './components/WhyTMP'
import Usecases from './components/Usecases'
import Footer from './components/Footer'

export default function App() {
  useSmoothScroll()

  useEffect(() => {
    // re-measure pins once fonts and layout have settled
    const refresh = () => ScrollTrigger.refresh()
    if (document.fonts) document.fonts.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <>
      <GLCanvas />
      <Loader />
      <Nav />
      <main className="site">
        <Hero />
        <ProofTicker />
        <Story />
        <WhyTMP />
        <Usecases />
        <Footer />
      </main>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
