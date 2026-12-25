import { useEffect, useRef } from 'react'
import { useStore } from '../state/useStore'
import gsap from 'gsap'
import './SceneTransition.css'

export default function SceneTransition() {
  const overlayRef = useRef(null)
  const isTransitioning = useStore((s) => s.isTransitioning)

  useEffect(() => {
    const el = overlayRef.current
    if (!el) return

    if (isTransitioning) {
      gsap.killTweensOf(el)
      gsap.fromTo(
        el,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.in' }
      )
    } else {
      gsap.killTweensOf(el)
      gsap.to(el, { opacity: 0, duration: 0.35, ease: 'power2.out', delay: 0.05 })
    }
  }, [isTransitioning])

  return <div ref={overlayRef} className="scene-transition" />
}
