import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { ACESFilmicToneMapping, SRGBColorSpace, Vector3 } from 'three'
import { useStore } from '../state/useStore'
import './WorldCanvas.css'

function CameraArrival({ start, end, target, reducedMotion, onComplete }) {
  const camera = useThree((state) => state.camera)
  const elapsed = useRef(0)
  const settled = useRef(false)
  const startVector = useMemo(() => new Vector3(...start), [start])
  const endVector = useMemo(() => new Vector3(...end), [end])
  const targetVector = useMemo(() => new Vector3(...target), [target])

  useEffect(() => {
    elapsed.current = 0
    settled.current = reducedMotion
    if (reducedMotion) {
      camera.position.copy(endVector)
      camera.lookAt(targetVector)
      onComplete()
      return
    }
    camera.position.copy(startVector)
    camera.lookAt(targetVector)
  }, [camera, endVector, onComplete, reducedMotion, startVector, targetVector])

  useFrame((_, delta) => {
    if (settled.current || reducedMotion) return
    elapsed.current += Math.min(delta, 0.08)
    const progress = Math.min(elapsed.current / 2.6, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    camera.position.lerpVectors(startVector, endVector, eased)
    camera.lookAt(targetVector)
    if (progress >= 1) {
      settled.current = true
      onComplete()
    }
  })

  return null
}

function WorldLighting({ isMobile }) {
  const shadowMapSize = isMobile ? 768 : 2048

  return (
    <>
      <ambientLight color="#aabccc" intensity={0.32} />
      <hemisphereLight args={['#c7d7e8', '#263333', 0.72]} />
      <directionalLight
        color="#c7d7eb"
        position={[-24, 30, 16]}
        intensity={2.1}
        castShadow={!isMobile}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={0.5}
        shadow-camera-far={110}
        shadow-bias={-0.00016}
        shadow-normalBias={0.035}
        shadow-radius={isMobile ? 2 : 4}
      />
      <directionalLight color="#e4ad77" position={[15, 9, -20]} intensity={0.34} />
      <pointLight color="#d18d54" position={[0, 7, -10]} intensity={3.8} distance={30} decay={2} />
    </>
  )
}

export default function WorldCanvas({
  children,
  className = '',
  label = 'Interactive three-dimensional Christmas village',
  cameraStart = [0, 17, 38],
  cameraEnd = [0, 8.2, 24],
  cameraTarget = [0, 2.1, -7],
  fov = 48,
  skyColor = '#111c29',
  fogColor = '#111b25',
  fogNear = 28,
  fogFar = 78,
  fallback,
}) {
  const isMobile = useStore((state) => state.isMobile)
  const reducedMotion = useStore((state) => state.reducedMotion)
  const [cameraReady, setCameraReady] = useState(reducedMotion)
  const markCameraReady = useCallback(() => setCameraReady(true), [])
  const start = useMemo(() => cameraStart, [cameraStart])
  const end = useMemo(() => cameraEnd, [cameraEnd])
  const target = useMemo(() => cameraTarget, [cameraTarget])
  const camera = useMemo(() => ({
    position: reducedMotion ? end : start,
    fov: isMobile ? Math.min(fov + 8, 60) : fov,
    near: 0.1,
    far: 180,
  }), [end, fov, isMobile, reducedMotion, start])

  useEffect(() => {
    if (reducedMotion) setCameraReady(true)
  }, [reducedMotion])

  return (
    <div className={`world-canvas ${className}`}>
      <Canvas
        className="world-canvas__renderer"
        camera={camera}
        dpr={isMobile ? 1 : [1, 1.55]}
        shadows={!isMobile}
        gl={{
          antialias: !isMobile,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = SRGBColorSpace
          gl.toneMapping = ACESFilmicToneMapping
          gl.toneMappingExposure = 1.12
        }}
        fallback={fallback}
        role="img"
        aria-label={label}
      >
        <color attach="background" args={[skyColor]} />
        <fog attach="fog" args={[fogColor, fogNear, fogFar]} />
        <WorldLighting isMobile={isMobile} />
        <Suspense fallback={null}>{children}</Suspense>
        <CameraArrival
          start={start}
          end={end}
          target={target}
          reducedMotion={reducedMotion}
          onComplete={markCameraReady}
        />
        <OrbitControls
          makeDefault
          enabled={cameraReady}
          target={target}
          enableDamping
          dampingFactor={0.075}
          enablePan={false}
          enableZoom={!isMobile}
          minDistance={isMobile ? 14 : 11}
          maxDistance={isMobile ? 33 : 31}
          minPolarAngle={Math.PI * 0.19}
          maxPolarAngle={Math.PI * 0.47}
          rotateSpeed={isMobile ? 0.46 : 0.52}
          zoomSpeed={0.58}
        />
      </Canvas>
    </div>
  )
}
