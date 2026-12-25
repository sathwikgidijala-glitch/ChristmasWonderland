import { useState, useEffect } from 'react'
import { useStore } from './state/useStore'
import Navigation from './components/Navigation'
import MusicPlayer from './components/MusicPlayer'
import LoadingScreen from './components/LoadingScreen'
import SceneTransition from './components/SceneTransition'
import ArrivalScene from './scenes/ArrivalScene'
import VillageScene from './scenes/VillageScene'
import SquareScene from './scenes/SquareScene'
import WorkshopScene from './scenes/WorkshopScene'
import PostOfficeScene from './scenes/PostOfficeScene'
import WishGardenScene from './scenes/WishGardenScene'
import NorthernSkyScene from './scenes/NorthernSkyScene'
import MemoryRoomScene from './scenes/MemoryRoomScene'
import { sceneMedia } from './config/sceneMedia'
import './App.css'

const sceneMap = {
  arrival: ArrivalScene,
  village: VillageScene,
  square: SquareScene,
  workshop: WorkshopScene,
  postoffice: PostOfficeScene,
  wishgarden: WishGardenScene,
  northernsky: NorthernSkyScene,
  memoryroom: MemoryRoomScene,
}

export default function App() {
  const currentScene = useStore((s) => s.currentScene)
  const setIsMobile = useStore((s) => s.setIsMobile)
  const setReducedMotion = useStore((s) => s.setReducedMotion)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // Detect mobile / reduced motion
    const check = () => {
      setIsMobile(window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent))
    }
    check()
    window.addEventListener('resize', check)

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener?.('change', onChange)

    return () => {
      window.removeEventListener('resize', check)
      mq.removeEventListener?.('change', onChange)
    }
  }, [setIsMobile, setReducedMotion])

  useEffect(() => {
    const resources = [...new Map(Object.values(sceneMedia).map((media) => [media.poster, media.poster])).values(), '/audio/we-wish-you-a-merry-christmas.mp3']
    let completed = 0
    let cancelled = false
    const markReady = () => {
      if (cancelled) return
      completed += 1
      setProgress(Math.round((completed / resources.length) * 100))
      if (completed === resources.length) setTimeout(() => !cancelled && setLoading(false), 300)
    }

    const cleanups = resources.map((src) => {
      if (src.endsWith('.mp3')) {
        const audio = new Audio()
        const fallback = setTimeout(markReady, 1800)
        audio.preload = 'metadata'
        audio.onloadedmetadata = markReady
        audio.onerror = markReady
        audio.src = src
        audio.load()
        return () => { clearTimeout(fallback); audio.onloadedmetadata = null; audio.onerror = null }
      }
      const image = new Image()
      image.onload = markReady
      image.onerror = markReady
      image.src = src
      return () => { image.onload = null; image.onerror = null }
    })

    return () => {
      cancelled = true
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [])

  const SceneComponent = sceneMap[currentScene] || ArrivalScene

  if (loading) {
    return <LoadingScreen progress={progress} />
  }

  return (
    <div className="app">
      {currentScene !== 'arrival' && <Navigation />}
      <SceneComponent />
      <SceneTransition />
      <MusicPlayer />
    </div>
  )
}
