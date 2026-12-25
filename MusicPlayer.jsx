import { useRef, useEffect, useCallback } from 'react'
import { useStore } from '../state/useStore'
import { Volume2, VolumeX, Play, Pause, Wind } from 'lucide-react'
import './MusicPlayer.css'

// Simple procedural ambient using Web Audio API
function createAmbientEngine(ctx) {
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // Soft wind noise
  const bufferSize = 2 * ctx.sampleRate
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.015
  }
  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuffer
  noise.loop = true
  const noiseFilter = ctx.createBiquadFilter()
  noiseFilter.type = 'lowpass'
  noiseFilter.frequency.value = 400
  const noiseGain = ctx.createGain()
  noiseGain.gain.value = 0.35
  noise.connect(noiseFilter)
  noiseFilter.connect(noiseGain)
  noiseGain.connect(master)

  // Gentle chime oscillator (occasional)
  let chimeTimer = null
  const playChime = () => {
    if (ctx.state !== 'running') return
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = 880 + Math.random() * 440
    g.gain.setValueAtTime(0, ctx.currentTime)
    g.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.05)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8)
    osc.connect(g)
    g.connect(master)
    osc.start()
    osc.stop(ctx.currentTime + 2)
    chimeTimer = setTimeout(playChime, 4000 + Math.random() * 8000)
  }

  return {
    start() {
      noise.start()
      playChime()
    },
    setVolume(v) {
      master.gain.setTargetAtTime(v, ctx.currentTime, 0.1)
    },
    stop() {
      if (chimeTimer) clearTimeout(chimeTimer)
      try { noise.stop() } catch (_) {}
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.15)
    },
  }
}

export default function MusicPlayer() {
  const audioRef = useRef(null)
  const ambientRef = useRef(null)
  const audioCtxRef = useRef(null)
  const { isMusicPlaying, musicVolume, ambientVolume, setMusicPlaying, setMusicVolume, setAmbientVolume } = useStore()

  const ensureAmbient = useCallback(() => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (!Ctx) return null
      audioCtxRef.current = new Ctx()
      ambientRef.current = createAmbientEngine(audioCtxRef.current)
      ambientRef.current.start()
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume()
    }
    return ambientRef.current
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = musicVolume
    if (isMusicPlaying) {
      audio.play().catch(() => setMusicPlaying(false))
      const amb = ensureAmbient()
      if (amb) amb.setVolume(ambientVolume)
    } else {
      audio.pause()
      if (ambientRef.current) ambientRef.current.setVolume(0)
    }
  }, [isMusicPlaying, musicVolume, ambientVolume, setMusicPlaying, ensureAmbient])

  useEffect(() => {
    return () => {
      if (ambientRef.current) ambientRef.current.stop()
      if (audioCtxRef.current) audioCtxRef.current.close()
    }
  }, [])

  const togglePlay = () => {
    if (!isMusicPlaying) ensureAmbient()
    setMusicPlaying(!isMusicPlaying)
  }

  const toggleMute = () => {
    if (musicVolume > 0) setMusicVolume(0)
    else setMusicVolume(0.45)
  }

  return (
    <div className="music-player">
      <audio
        ref={audioRef}
        src="/audio/we-wish-you-a-merry-christmas.mp3"
        loop
        preload="auto"
      />
      <span className="music-caption" aria-live="polite">{isMusicPlaying ? 'Now playing' : 'Soundtrack'}</span>
      <button className="music-btn" onClick={togglePlay} title={isMusicPlaying ? 'Pause music' : 'Play music'} aria-label={isMusicPlaying ? 'Pause Christmas music' : 'Play Christmas music'}>
        {isMusicPlaying ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <button className="music-btn" onClick={toggleMute} title={musicVolume > 0 ? 'Mute' : 'Unmute'} aria-label={musicVolume > 0 ? 'Mute Christmas music' : 'Unmute Christmas music'}>
        {musicVolume > 0 ? <Volume2 size={16} /> : <VolumeX size={16} />}
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={musicVolume}
        onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
        className="volume-slider"
        title="Music volume"
        aria-label="Music volume"
      />
      <span className="ambient-label" title="Ambient wind & chimes">
        <Wind size={14} />
      </span>
      <input
        type="range"
        min="0"
        max="0.5"
        step="0.01"
        value={ambientVolume}
        onChange={(e) => {
          const v = parseFloat(e.target.value)
          setAmbientVolume(v)
          if (ambientRef.current && isMusicPlaying) ambientRef.current.setVolume(v)
        }}
        className="volume-slider ambient"
        title="Ambient volume"
        aria-label="Ambient wind and chime volume"
      />
    </div>
  )
}
