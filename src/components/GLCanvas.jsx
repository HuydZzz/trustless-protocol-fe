import { useEffect, useRef } from 'react'
import HandshakeScene from '../gl/HandshakeScene'
import glState from '../gl/glState'

export default function GLCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    glState.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new HandshakeScene(canvasRef.current)
    scene.start()
    return () => scene.dispose()
  }, [])

  return <canvas ref={canvasRef} className="gl-canvas" aria-hidden="true" />
}
