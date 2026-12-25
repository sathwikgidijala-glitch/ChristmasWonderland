import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Sparkles, TreePine } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'

export default function SquareScene() {
  const { treeLit, setTreeLit, setScene } = useStore()
  const [ceremony, setCeremony] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const lightTree = () => {
    if (treeLit || ceremony) return
    setCeremony(true)
    timerRef.current = setTimeout(() => {
      setTreeLit(true)
      setCeremony(false)
    }, 1050)
  }

  return (
    <SceneFrame
      scene="square"
      className={treeLit ? 'tree-is-lit' : ''}
      videoVariant={treeLit ? 'lit' : 'idle'}
      eyebrow="The heart of the village"
      title="Make the moment glow."
      description="The square is quiet, the candles are waiting. Give the village tree its Christmas light."
    >
      <p className="scene-note" aria-live="polite">
        {ceremony ? 'A little hush before the lights come on…' : treeLit ? 'The whole village is glowing. Keep this moment.' : 'One small gesture, and the whole square will shine.'}
      </p>
      <div className="scene-actions">
        <button className="scene-action scene-action--primary" onClick={lightTree} disabled={treeLit || ceremony}>
          <Sparkles size={16} strokeWidth={1.6} aria-hidden="true" />
          {ceremony ? 'Lighting the tree…' : treeLit ? 'The tree is lit' : 'Light the tree'}
        </button>
        <button className="scene-action scene-action--quiet" onClick={() => setScene('village')}>
          <ArrowLeft size={15} aria-hidden="true" /> Back to the village
        </button>
      </div>
      {treeLit && <div className="scene-kicker-line tree-state"><TreePine size={14} aria-hidden="true" /> Christmas lights are glowing</div>}
    </SceneFrame>
  )
}
