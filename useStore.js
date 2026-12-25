import { create } from 'zustand'

export const useStore = create((set, get) => ({
  currentScene: 'arrival',
  previousScene: null,
  isTransitioning: false,
  isMusicPlaying: false,
  musicVolume: 0.45,
  ambientVolume: 0.25,
  treeLit: false,
  isMobile: false,
  reducedMotion: false,

  setScene: (scene) => {
    const { currentScene, isTransitioning } = get()
    if (scene === currentScene || isTransitioning) return
    set({ previousScene: currentScene, isTransitioning: true })
    setTimeout(() => {
      set({ currentScene: scene, isTransitioning: false })
    }, 480)
  },

  setMusicPlaying: (playing) => set({ isMusicPlaying: playing }),
  setMusicVolume: (volume) => set({ musicVolume: volume }),
  setAmbientVolume: (volume) => set({ ambientVolume: volume }),
  setTreeLit: (lit) => set({ treeLit: lit }),
  setIsMobile: (v) => set({ isMobile: v }),
  setReducedMotion: (v) => set({ reducedMotion: v }),
}))
