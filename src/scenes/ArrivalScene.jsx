import { ArrowRight } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'

export default function ArrivalScene() {
  const setScene = useStore((state) => state.setScene)

  return (
    <SceneFrame
      scene="arrival"
      videoVariant="idle"
      eyebrow="A winter village · Christmas Eve"
      title="A little Christmas magic."
      description="Follow the lanterns through the snow. The village is waiting just beyond the trees."
    >
      <div className="scene-actions">
        <button className="scene-action scene-action--primary" onClick={() => setScene('village')}>
          Enter Wonderland <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
      <p className="arrival-footnote">Take a breath. You’re right on time.</p>
      <p className="arrival-credit">Welcome to the little world of Christmas magic, crafted by <strong>Sai Charan Sathwik</strong></p>
    </SceneFrame>
  )
}
