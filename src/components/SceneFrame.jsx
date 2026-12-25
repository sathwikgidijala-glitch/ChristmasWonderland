import { useMemo } from 'react'
import { Star } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneVideo from './SceneVideo'
import './SceneFrame.css'

function Snowfall({ reducedMotion }) {
  const flakes = useMemo(() => {
    const count = reducedMotion ? 8 : 42
    return Array.from({ length: count }, (_, index) => ({
      id: index,
      left: `${(index * 37.7 + Math.random() * 15) % 100}%`,
      size: `${2 + Math.random() * 4}px`,
      duration: `${12 + Math.random() * 17}s`,
      delay: `${-Math.random() * 24}s`,
      drift: `${-50 + Math.random() * 100}px`,
      opacity: 0.22 + Math.random() * 0.54,
    }))
  }, [reducedMotion])

  return (
    <div className={`scene-frame__snow${reducedMotion ? ' is-reduced' : ''}`} aria-hidden="true">
      {flakes.map((flake) => (
        <span
          className="snowflake"
          key={flake.id}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            '--snow-drift': flake.drift,
            '--snow-opacity': flake.opacity,
          }}
        />
      ))}
    </div>
  )
}

export default function SceneFrame({
  scene,
  eyebrow,
  title,
  description,
  children,
  decoration,
  videoVariant = 'default',
  className = '',
}) {
  const reducedMotion = useStore((state) => state.reducedMotion)
  const sceneId = `scene-title-${scene}`

  return (
    <main
      className={`scene-frame scene-frame--${scene}${reducedMotion ? ' is-reduced' : ''}${className ? ` ${className}` : ''}`}
      data-scene={scene}
      aria-labelledby={sceneId}
    >
      <SceneVideo scene={scene} variant={videoVariant} />
      <div className="scene-frame__grade" aria-hidden="true" />
      <div className="scene-frame__grain" aria-hidden="true" />
      {scene === 'northernsky' && <div className="scene-frame__aurora" aria-hidden="true" />}
      <Snowfall reducedMotion={reducedMotion} />
      {decoration}

      {scene === 'arrival' && (
        <div className="arrival-wordmark" aria-label="Christmas Wonderland">
          <span className="arrival-wordmark__mark"><Star size={16} strokeWidth={1.3} /></span>
          <span>CHRISTMAS WONDERLAND</span>
        </div>
      )}

      <section className="scene-content">
        <div className="scene-heading-group">
          {eyebrow && <p className="scene-eyebrow">{eyebrow}</p>}
          <h1 className="scene-heading" id={sceneId}>{title}</h1>
          {description && <p className="scene-description">{description}</p>}
        </div>
        {children}
      </section>
    </main>
  )
}
