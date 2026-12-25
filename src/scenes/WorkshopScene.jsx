import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Gift, MessageCircle, PackageCheck } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'

const workshopNotes = [
  'Every ribbon is tied by hand. The elves are quite particular about the bows.',
  'The little wooden train is almost ready for its very first Christmas morning.',
  'Santa’s list is checked twice. The cocoa is checked at least three times.',
  'The reindeer have been practicing their take-off turns all afternoon.',
  'A fresh batch of gingerbread stars is cooling beside the brass bell.',
  'The smallest presents often carry the biggest surprises.',
]

export default function WorkshopScene() {
  const setScene = useStore((state) => state.setScene)
  const [giftCount, setGiftCount] = useState(12)
  const [noteIndex, setNoteIndex] = useState(-1)
  const [madeGift, setMadeGift] = useState(false)
  const [workshopPhase, setWorkshopPhase] = useState('idle')
  const phaseTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(phaseTimer.current), [])

  const makeGift = () => {
    setGiftCount((count) => count + 1)
    setMadeGift(true)
    setWorkshopPhase('making')
    window.clearTimeout(phaseTimer.current)
    phaseTimer.current = window.setTimeout(() => {
      setWorkshopPhase('finished')
      phaseTimer.current = window.setTimeout(() => setWorkshopPhase('idle'), 3200)
    }, 1600)
  }

  const askForNote = () => setNoteIndex((index) => (index + 1) % workshopNotes.length)

  return (
    <SceneFrame
      scene="workshop"
      eyebrow="Handmade, with a little help"
      title="Santa’s Workshop"
      description="Paper, pine and ribbon on the workbench. There’s still time to make one more present."
      videoVariant={workshopPhase}
    >
      <div className="workshop-ledger" aria-live="polite">
        <span className="workshop-ledger__count">{giftCount}</span>
        <span className="workshop-ledger__copy">gifts ready<br />for Christmas Eve</span>
        {madeGift && <PackageCheck size={19} color="#dec48c" strokeWidth={1.5} aria-label="A gift is ready" />}
      </div>
      {noteIndex >= 0 && (
        <div className="workshop-note" key={noteIndex} aria-live="polite">
          <span>“{workshopNotes[noteIndex]}”</span>
          <span className="workshop-note__index">Note {noteIndex + 1} of {workshopNotes.length}</span>
        </div>
      )}
      <div className="scene-actions">
        <button className="scene-action scene-action--primary" onClick={makeGift} disabled={workshopPhase === 'making'}>
          <Gift size={16} strokeWidth={1.5} aria-hidden="true" /> Make a gift
        </button>
        <button className="scene-action scene-action--quiet" onClick={askForNote}>
          <MessageCircle size={15} strokeWidth={1.5} aria-hidden="true" /> Hear a workshop note
        </button>
      </div>
      {madeGift && <p className="scene-kicker-line workshop-success"><PackageCheck size={14} aria-hidden="true" /> Another present is ready to go</p>}
      <div className="scene-actions workshop-links">
        <button className="scene-action scene-action--quiet" onClick={() => setScene('postoffice')}>Write a Christmas card <ArrowRight size={14} aria-hidden="true" /></button>
        <button className="scene-action scene-action--quiet" onClick={() => setScene('village')}>Back to the village</button>
      </div>
    </SceneFrame>
  )
}
