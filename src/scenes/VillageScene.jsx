import { ArrowUpRight, Mail, TreePine, Gift, Sparkles } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'

const destinations = [
  { id: 'square', label: 'The village tree', detail: 'Light the square', Icon: TreePine },
  { id: 'workshop', label: 'Santa’s workshop', detail: 'Make a little gift', Icon: Gift },
  { id: 'postoffice', label: 'Christmas Post Office', detail: 'Send a greeting', Icon: Mail },
]

export default function VillageScene() {
  const setScene = useStore((state) => state.setScene)
  const treeLit = useStore((state) => state.treeLit)

  return (
    <SceneFrame
      scene="village"
      eyebrow="Take the lantern-lit lane"
      title="Christmas Village"
      description="A quiet walk through fresh snow. Choose a doorway and see what’s happening inside."
    >
      <div className="scene-kicker-line"><Sparkles size={14} strokeWidth={1.5} aria-hidden="true" /> {treeLit ? 'The square is glowing tonight' : 'Follow the lights through the village'}</div>
      <div className="scene-actions scene-actions--stacked">
        {destinations.map(({ id, label, detail, Icon }) => (
          <button className="scene-action scene-action--quiet" key={id} onClick={() => setScene(id)}>
            <span className="destination-label"><Icon size={16} strokeWidth={1.5} aria-hidden="true" /><span>{label}<small>{detail}</small></span></span>
            <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ))}
      </div>
    </SceneFrame>
  )
}
