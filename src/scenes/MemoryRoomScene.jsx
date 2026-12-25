import { useState } from 'react'
import { BookHeart, Heart, Plus, RotateCcw } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'
import './MemoryRoomScene.css'

const starterMemories = [
  {
    text: 'The first snow arrived just before supper, and everyone ran to the window at once.',
    detail: 'A winter evening · 24 December',
  },
  {
    text: 'Grandma’s cinnamon biscuits, still warm from the oven, disappeared before the carols ended.',
    detail: 'A kitchen full of laughter · Christmas past',
  },
  {
    text: 'A quiet walk home beneath the village lights, with mittened hands held all the way.',
    detail: 'The long way home · Under the stars',
  },
]

export default function MemoryRoomScene() {
  const setScene = useStore((state) => state.setScene)
  const [memory, setMemory] = useState('')
  const [memories, setMemories] = useState(starterMemories)
  const [saved, setSaved] = useState(false)

  const saveMemory = () => {
    const trimmedMemory = memory.trim()
    if (!trimmedMemory) return
    setMemories((current) => [
      { text: trimmedMemory, detail: 'A memory to keep · Christmas Wonderland' },
      ...current,
    ])
    setMemory('')
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2600)
  }

  return (
    <SceneFrame
      scene="memoryroom"
      eyebrow="A warm place to end the evening"
      title="Take the glow with you."
      description="Some moments deserve a place by the fire. Keep a memory here, or leave one for someone to find on a quiet winter night."
    >
      <section className="memory-shelf" aria-labelledby="memory-shelf-title">
        <div className="memory-shelf__heading">
          <BookHeart size={17} strokeWidth={1.5} aria-hidden="true" />
          <div>
            <p className="memory-shelf__eyebrow">The memory shelf</p>
            <h2 id="memory-shelf-title">Little moments worth keeping</h2>
          </div>
        </div>
        <div className="memory-cards">
          {memories.map((item, index) => (
            <article className={`memory-card${index === 0 && memories.length > starterMemories.length ? ' memory-card--new' : ''}`} key={`${item.text}-${index}`}>
              <span className="memory-card__pin" aria-hidden="true" />
              <p className="memory-card__text">{item.text}</p>
              <p className="memory-card__detail">{item.detail}</p>
            </article>
          ))}
        </div>
        <div className="memory-add">
          <label htmlFor="memory-input">Add a memory</label>
          <div className="memory-add__row">
            <textarea
              id="memory-input"
              className="scene-textarea"
              value={memory}
              onChange={(event) => setMemory(event.target.value)}
              placeholder="A moment you would like to remember…"
              maxLength={180}
              rows={2}
            />
            <button className="scene-action scene-action--primary memory-add__button" onClick={saveMemory} disabled={!memory.trim()}>
              <Plus size={15} strokeWidth={1.7} aria-hidden="true" /> Keep it
            </button>
          </div>
          <p className="memory-add__status" role="status">{saved ? 'Your memory has a place by the fire.' : 'Write a few words and add them to the shelf.'}</p>
        </div>
      </section>
      <div className="scene-actions">
        <button className="scene-action scene-action--primary" onClick={() => setScene('village')}>
          <Heart size={15} strokeWidth={1.5} aria-hidden="true" /> Explore the village again
        </button>
        <button className="scene-action scene-action--quiet" onClick={() => setScene('arrival')}>
          <RotateCcw size={14} aria-hidden="true" /> Start over
        </button>
      </div>
      <p className="memory-signoff">Merry Christmas, from our little village to yours.</p>
      <p className="memory-credit">An experience crafted with imagination by <strong>Sai Charan Sathwik.</strong></p>
    </SceneFrame>
  )
}
