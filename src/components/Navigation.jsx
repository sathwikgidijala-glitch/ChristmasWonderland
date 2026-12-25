import { useStore } from '../state/useStore'
import './Navigation.css'

const scenes = [
  { id: 'arrival', label: 'Arrival' },
  { id: 'village', label: 'Village' },
  { id: 'square', label: 'Square' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'postoffice', label: 'Post Office' },
  { id: 'wishgarden', label: 'Wish Garden' },
  { id: 'northernsky', label: 'Northern Sky' },
  { id: 'memoryroom', label: 'Memory Room' },
]

export default function Navigation() {
  const { currentScene, setScene } = useStore()

  return (
    <nav className="nav">
      <div className="nav-logo">Christmas Wonderland</div>
      <ul className="nav-list">
        {scenes.map((s) => (
          <li key={s.id}>
            <button
              className={`nav-btn ${currentScene === s.id ? 'active' : ''}`}
              onClick={() => setScene(s.id)}
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
