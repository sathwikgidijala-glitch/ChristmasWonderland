import { useEffect, useRef, useState } from 'react'
import { useStore } from '../state/useStore'
import { sceneMedia } from '../config/sceneMedia'

export default function SceneVideo({ scene, variant = 'default' }) {
  const reducedMotion = useStore((state) => state.reducedMotion)
  const videoRef = useRef(null)
  const [videoAvailable, setVideoAvailable] = useState(false)
  const sceneConfig = sceneMedia[scene] || sceneMedia.arrival
  const media = sceneConfig.variants?.[variant] ? { ...sceneConfig, ...sceneConfig.variants[variant] } : sceneConfig

  useEffect(() => {
    setVideoAvailable(false)
    const video = videoRef.current
    if (!video || reducedMotion) return undefined

    const handleReady = () => setVideoAvailable(true)
    const handleFailure = () => setVideoAvailable(false)
    video.addEventListener('canplay', handleReady)
    video.addEventListener('error', handleFailure)
    video.load()

    return () => {
      video.pause()
      video.removeEventListener('canplay', handleReady)
      video.removeEventListener('error', handleFailure)
    }
  }, [media.video, reducedMotion, scene, variant])

  return (
    <div
      className={`scene-frame__photo scene-frame__media${videoAvailable ? ' has-video' : ''}`}
      style={{ backgroundImage: `url("${media.poster}")` }}
      aria-hidden="true"
    >
      {!reducedMotion && (
        <video
          ref={videoRef}
          className="scene-frame__video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={media.poster}
        >
          <source src={media.webm} type="video/webm" />
          <source src={media.video} type="video/mp4" />
        </video>
      )}
    </div>
  )
}
