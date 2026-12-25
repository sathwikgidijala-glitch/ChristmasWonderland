import { useState } from 'react'
import { ArrowRight, Moon, Sparkles } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'

function SleighFlight({ flight }) {
  if (!flight) return null
  return (
    <div className="sky-sleigh is-visible" key={flight} aria-hidden="true">
      <svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg" role="presentation">
        <defs>
          <linearGradient id="sleighBody" x1="0" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor="#b94c35" />
            <stop offset="0.48" stopColor="#6d211e" />
            <stop offset="1" stopColor="#2b1015" />
          </linearGradient>
          <linearGradient id="sleighTrim" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffe8a8" />
            <stop offset="0.5" stopColor="#c7984b" />
            <stop offset="1" stopColor="#75512d" />
          </linearGradient>
          <linearGradient id="reindeerCoat" x1="0" y1="0" x2="0.7" y2="1">
            <stop stopColor="#9b6d51" />
            <stop offset="1" stopColor="#39262a" />
          </linearGradient>
          <radialGradient id="lantern" cx="50%" cy="50%">
            <stop stopColor="#fff9cf" />
            <stop offset="0.35" stopColor="#ffd77b" stopOpacity=".95" />
            <stop offset="1" stopColor="#d66d35" stopOpacity="0" />
          </radialGradient>
          <filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter id="shadow" x="-30%" y="-30%" width="160%" height="180%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#02080d" floodOpacity=".7" />
          </filter>
        </defs>

        <g opacity=".34" filter="url(#softGlow)" fill="none" stroke="#d9f4e5" strokeLinecap="round">
          <path d="M16 107c45-12 67-4 100 5s61 12 91 1" strokeWidth="3" />
          <path d="M20 119c39-7 62-2 92 5" strokeWidth="1.5" />
        </g>

        <g filter="url(#shadow)">
          <g fill="url(#reindeerCoat)" stroke="#2b1b21" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M70 63c8-9 18-11 26-5l7 8 11 2-3 5-14-1-8 13-8-1 2-13-9-4Z" />
            <path d="M110 66c7-8 16-9 23-4l7 7 10 2-3 5-13-1-8 13-8-1 2-13-8-4Z" />
            <path d="M149 69c7-8 15-8 22-3l7 7 10 2-3 5-13-1-7 12-8-1 2-12-8-4Z" />
          </g>
          <g fill="none" stroke="#a98757" strokeWidth="1.7" strokeLinecap="round" opacity=".9">
            <path d="M84 78l-3 21M97 78l3 20M124 80l-2 20M136 78l3 20M163 81l-2 19M174 79l3 19" />
            <path d="M74 56l-7-9m11 7-1-12m7 13 7-9m26 13-6-10m11 9v-12m7 14 7-8m25 15-5-9m11 9 1-11m6 13 7-8" />
          </g>
          <g fill="#f1d19a">
            <circle cx="93" cy="67" r="1.8" /><circle cx="132" cy="69" r="1.8" /><circle cx="170" cy="71" r="1.8" />
          </g>

          <path d="M65 69c36 2 74 1 112-2" fill="none" stroke="#e7c679" strokeWidth="1.4" opacity=".75" />
          <path d="M178 68c18 0 28 6 39 16" fill="none" stroke="#e7c679" strokeWidth="1.3" opacity=".75" />

          <path d="M187 83c8-8 18-12 29-9 13 3 20 14 31 17l-7 18h-53c-8-5-10-15 0-26Z" fill="url(#sleighBody)" stroke="#2d1118" strokeWidth="2" />
          <path d="M185 85c19 5 37 5 56 0" fill="none" stroke="url(#sleighTrim)" strokeWidth="4" strokeLinecap="round" />
          <path d="M182 108c24 7 49 6 70-1" fill="none" stroke="url(#sleighTrim)" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M183 111c19 16 52 19 77 2" fill="none" stroke="#d4ac65" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M205 80c1-11 5-19 14-24 7 4 11 11 12 23" fill="#72251f" stroke="#321319" strokeWidth="2" />
          <path d="M206 77c8 3 17 3 26 0" fill="none" stroke="#f0cf84" strokeWidth="2" />
          <path d="M223 58c-3-6-1-11 4-15 3 5 3 10 0 15" fill="#bb4935" stroke="#42191b" strokeWidth="1.5" />
          <path d="M239 96h14" stroke="#f7dda0" strokeWidth="2" strokeLinecap="round" />
          <circle cx="250" cy="101" r="14" fill="url(#lantern)" opacity=".8" filter="url(#softGlow)" />
          <circle cx="250" cy="101" r="3.2" fill="#fff3be" />
          <path d="M249 108c-7 7-15 11-26 13" fill="none" stroke="#d4ac65" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  )
}

export default function NorthernSkyScene() {
  const setScene = useStore((state) => state.setScene)
  const [flight, setFlight] = useState(0)

  return (
    <SceneFrame
      scene="northernsky"
      eyebrow="Above the sleeping village"
      title="Look a little closer."
      description="Let the aurora drift overhead. Somewhere between the stars and the fir trees, a familiar sleigh is passing by."
      decoration={<SleighFlight flight={flight} />}
    >
      {flight > 0 && <p className="sleigh-status" role="status">There—just above the mountain line. Merry Christmas.</p>}
      <div className="scene-actions">
        <button className="scene-action scene-action--primary" onClick={() => setFlight((count) => count + 1)}>
          <Sparkles size={15} strokeWidth={1.5} aria-hidden="true" /> Call Santa’s sleigh
        </button>
        <button className="scene-action scene-action--quiet" onClick={() => setScene('memoryroom')}>
          <Moon size={15} aria-hidden="true" /> Visit the memory room
        </button>
      </div>
      <div className="scene-actions">
        <button className="scene-action scene-action--quiet" onClick={() => setScene('village')}>Back to the village <ArrowRight size={14} aria-hidden="true" /></button>
      </div>
    </SceneFrame>
  )
}
