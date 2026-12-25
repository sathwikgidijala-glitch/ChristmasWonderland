import { useState } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'

const initialWishes = [
  { text: 'Peace and health for everyone I love', position: 'wish-tree-note--one' },
  { text: 'A white Christmas with family', position: 'wish-tree-note--two' },
  { text: 'Joy and kindness in the new year', position: 'wish-tree-note--three' },
  { text: 'A little more magic for everyone', position: 'wish-tree-note--four' },
]

const exampleWishes = initialWishes.slice(0, 3).map(({ text }) => text)

function WishTreeNotes({ wishes }) {
  return (
    <div className="wish-tree-notes" aria-label="Wishes hanging on the Christmas tree">
      {wishes.map((wish, index) => (
        <div className={`wish-tree-note ${wish.position || 'wish-tree-note--new'}`} key={`${wish.text}-${index}`}>
          <span className="wish-tree-note__string" />
          <span className="wish-tree-note__paper">
            <span className="wish-tree-note__text">{wish.text}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

export default function WishGardenScene() {
  const setScene = useStore((state) => state.setScene)
  const [wish, setWish] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [hungWishes, setHungWishes] = useState(initialWishes)

  const submitWish = () => {
    const trimmedWish = wish.trim()
    if (!trimmedWish) return
    setHungWishes((current) => [
      ...current,
      { text: trimmedWish, position: 'wish-tree-note--new' },
    ])
    setSubmitted(true)
    window.setTimeout(() => {
      setWish('')
      setSubmitted(false)
    }, 3000)
  }

  return (
    <SceneFrame
      scene="wishgarden"
      videoVariant={submitted ? 'wish-hanging' : 'idle'}
      eyebrow="A quiet place for what matters"
      title="Leave a wish in the snow."
      description="Choose your own words, or borrow a little inspiration, and hang a wish among the winter lights."
      decoration={<WishTreeNotes wishes={hungWishes} />}
    >
      {!submitted ? (
        <div className="wish-form">
          <input
            type="text"
            className="scene-input wish-input"
            placeholder="Write a Christmas wish…"
            value={wish}
            onChange={(event) => setWish(event.target.value)}
            maxLength={120}
            onKeyDown={(event) => event.key === 'Enter' && submitWish()}
            aria-label="Write your Christmas wish"
          />
          <button className="scene-action scene-action--primary" onClick={submitWish} disabled={!wish.trim()}>
            <Sparkles size={15} strokeWidth={1.6} aria-hidden="true" /> Hang your wish
          </button>
        </div>
      ) : (
        <p className="scene-note" role="status">Your wish is now hanging among the lights. May it find its way.</p>
      )}
      <p className="scene-kicker-line">A few wishes already in the garden</p>
      <div className="example-wishes">
        {exampleWishes.map((example) => (
          <button
            className="example-wish example-wish--button"
            key={example}
            onClick={() => { setWish(example); setSubmitted(false) }}
            aria-label={`Use example wish: ${example}`}
          >
            “{example}”
          </button>
        ))}
      </div>
      <div className="scene-actions">
        <button className="scene-action scene-action--quiet" onClick={() => setScene('village')}>Back to the village</button>
        <button className="scene-action scene-action--quiet" onClick={() => setScene('northernsky')}>Look to the northern sky <ArrowRight size={14} aria-hidden="true" /></button>
      </div>
    </SceneFrame>
  )
}
