import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Stars } from '@react-three/drei'
import * as THREE from 'three'

const foliageGeometry = new THREE.IcosahedronGeometry(1, 1)
const foliageMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.96 })
const branchGeometry = new THREE.CylinderGeometry(0.025, 0.105, 1, 6)
const branchMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.98 })
const snowClusterGeometry = new THREE.SphereGeometry(1, 10, 8)
const snowClusterMaterial = new THREE.MeshStandardMaterial({ color: '#e0e8e9', roughness: 0.98 })
const instanceHelper = new THREE.Object3D()
const upAxis = new THREE.Vector3(0, 1, 0)

function seededRandom(seed) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let next = value
    next = Math.imul(next ^ (next >>> 15), next | 1)
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61)
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

function makeCanvasTexture(paint, repeat = [1, 1], seed = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  paint(context, seededRandom(seed))
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(...repeat)
  texture.anisotropy = 4
  return texture
}

function createVillageTextures() {
  const timber = makeCanvasTexture((context, random) => {
    context.fillStyle = '#59402f'
    context.fillRect(0, 0, 512, 512)
    for (let row = 0; row < 16; row += 1) {
      const y = row * 32
      const shade = Math.floor(62 + random() * 27)
      context.fillStyle = `rgb(${shade + 22}, ${shade + 2}, ${shade - 12})`
      context.fillRect(0, y + 1, 512, 30)
      context.strokeStyle = 'rgba(20, 13, 9, 0.55)'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(0, y + 31)
      context.lineTo(512, y + 31)
      context.stroke()
      context.strokeStyle = 'rgba(235, 203, 164, 0.09)'
      context.lineWidth = 1
      for (let grain = 0; grain < 10; grain += 1) {
        const x = random() * 480
        const width = 12 + random() * 130
        const offset = 4 + random() * 22
        context.beginPath()
        context.moveTo(x, y + offset)
        context.bezierCurveTo(x + width * 0.25, y + offset - 2, x + width * 0.7, y + offset + 2, x + width, y + offset - 1)
        context.stroke()
      }
      if (row % 3 === 1) {
        const knotX = 48 + random() * 410
        const knotY = y + 15
        context.strokeStyle = 'rgba(32, 20, 12, 0.46)'
        context.beginPath()
        context.ellipse(knotX, knotY, 8 + random() * 4, 3.5, 0, 0, Math.PI * 2)
        context.stroke()
      }
    }
  }, [1.2, 1.2], 14)

  const shingles = makeCanvasTexture((context, random) => {
    context.fillStyle = '#293239'
    context.fillRect(0, 0, 512, 512)
    for (let row = 0; row < 16; row += 1) {
      const offset = row % 2 ? -30 : 0
      const y = row * 32
      for (let column = -1; column < 9; column += 1) {
        const x = column * 64 + offset
        const value = Math.floor(40 + random() * 20)
        context.fillStyle = `rgb(${value}, ${value + 8}, ${value + 13})`
        context.fillRect(x + 2, y + 2, 60, 28)
        context.strokeStyle = 'rgba(10, 16, 20, 0.7)'
        context.lineWidth = 2
        context.strokeRect(x + 2, y + 2, 60, 28)
        context.strokeStyle = 'rgba(210, 218, 218, 0.08)'
        context.lineWidth = 1
        context.beginPath()
        context.moveTo(x + 6, y + 5)
        context.lineTo(x + 57, y + 5)
        context.stroke()
      }
    }
  }, [1.5, 1.5], 22)

  const stone = makeCanvasTexture((context, random) => {
    context.fillStyle = '#4e5b60'
    context.fillRect(0, 0, 512, 512)
    for (let row = -1; row < 12; row += 1) {
      const offset = row % 2 ? -30 : 0
      for (let column = -1; column < 10; column += 1) {
        const x = column * 58 + offset
        const y = row * 46
        const shade = Math.floor(76 + random() * 28)
        context.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 10})`
        context.fillRect(x + 3, y + 3, 53, 39)
        context.strokeStyle = 'rgba(23, 31, 34, 0.7)'
        context.lineWidth = 3
        context.strokeRect(x + 3, y + 3, 53, 39)
        context.strokeStyle = 'rgba(228, 230, 225, 0.12)'
        context.lineWidth = 1
        context.beginPath()
        context.moveTo(x + 7, y + 6)
        context.lineTo(x + 45, y + 6)
        context.stroke()
      }
    }
  }, [7, 15], 37)

  const snow = makeCanvasTexture((context, random) => {
    context.fillStyle = '#dce5e7'
    context.fillRect(0, 0, 512, 512)
    for (let index = 0; index < 4200; index += 1) {
      const shade = random() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(91,112,120,0.08)'
      context.fillStyle = shade
      const size = 0.5 + random() * 2
      context.fillRect(random() * 512, random() * 512, size, size)
    }
  }, [5, 5], 51)

  return { timber, shingles, stone, snow }
}

function terrainHeight(x, z) {
  return Math.sin(x * 0.11 + z * 0.08) * 0.16 + Math.cos(z * 0.15 - x * 0.03) * 0.12
}

function Terrain({ texture }) {
  const geometry = useMemo(() => {
    const mesh = new THREE.PlaneGeometry(120, 108, 72, 68)
    const points = mesh.attributes.position
    for (let index = 0; index < points.count; index += 1) {
      const x = points.getX(index)
      const z = -points.getY(index)
      points.setZ(index, terrainHeight(x, z))
    }
    mesh.computeVertexNormals()
    return mesh
  }, [])

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial map={texture} color="#e2e8e8" roughness={0.98} bumpMap={texture} bumpScale={0.035} />
    </mesh>
  )
}

function makeTopShape(points) {
  const shape = new THREE.Shape()
  shape.moveTo(points[0][0], -points[0][1])
  for (let index = 1; index < points.length; index += 1) {
    shape.lineTo(points[index][0], -points[index][1])
  }
  shape.closePath()
  return new THREE.ShapeGeometry(shape, 10)
}

function VillageRoad({ textures }) {
  const road = useMemo(() => makeTopShape([
    [-3.8, 31], [3.8, 31], [3.45, 20], [3.05, 10], [4.0, 3], [4.35, -3],
    [3.2, -10], [3.45, -20], [3.9, -31], [-3.9, -31], [-3.55, -20],
    [-3.2, -10], [-4.25, -3], [-4.0, 3], [-3.05, 10], [-3.3, 20],
  ]), [])
  const plaza = useMemo(() => new THREE.CircleGeometry(7.7, 64), [])

  return (
    <>
      <mesh geometry={road} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
        <meshStandardMaterial map={textures.stone} color="#aab4b5" roughness={0.88} bumpMap={textures.stone} bumpScale={0.1} />
      </mesh>
      <mesh geometry={plaza} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, -13]} receiveShadow>
        <meshStandardMaterial map={textures.stone} color="#bac2c1" roughness={0.92} bumpMap={textures.stone} bumpScale={0.08} />
      </mesh>
    </>
  )
}

function MountainRange() {
  const rear = useMemo(() => makeTopShape([
    [-72, -2], [-72, -12], [-58, -16], [-46, -25], [-34, -18], [-22, -30],
    [-10, -20], [2, -29], [17, -18], [31, -28], [45, -19], [59, -25], [72, -16], [72, -2],
  ]), [])
  const front = useMemo(() => makeTopShape([
    [-72, -1], [-72, -21], [-57, -26], [-42, -33], [-28, -23], [-13, -34],
    [2, -27], [17, -35], [32, -25], [46, -33], [60, -24], [72, -28], [72, -1],
  ]), [])

  return (
    <>
      <mesh geometry={rear} position={[0, -1.7, -55]}>
        <meshBasicMaterial color="#1c2b36" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={front} position={[0, -1.7, -51]}>
        <meshBasicMaterial color="#162530" side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}

function Snowfall({ isMobile, reducedMotion }) {
  const points = useRef(null)
  const count = reducedMotion ? 70 : isMobile ? 210 : 620
  const { positions, speeds } = useMemo(() => {
    const random = seededRandom(4001)
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (random() - 0.5) * 72
      positions[index * 3 + 1] = 0.2 + random() * 18
      positions[index * 3 + 2] = (random() - 0.5) * 64
      speeds[index] = 0.65 + random() * 0.8
    }
    return { positions, speeds }
  }, [count])

  useFrame((_, delta) => {
    if (!points.current || reducedMotion) return
    const attribute = points.current.geometry.attributes.position
    for (let index = 0; index < count; index += 1) {
      const vertical = index * 3 + 1
      attribute.array[vertical] -= speeds[index] * Math.min(delta, 0.05)
      if (attribute.array[vertical] < -0.2) {
        attribute.array[vertical] = 18
        attribute.array[index * 3] += Math.sin(index * 0.73) * 0.35
      }
    }
    attribute.needsUpdate = true
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#edf3f2" size={0.075} sizeAttenuation transparent opacity={0.68} depthWrite={false} />
    </points>
  )
}

function createTreeData(height, baseRadius, levels, seed) {
  const random = seededRandom(seed)
  const branches = []
  const leaves = []
  const snow = []
  const greens = ['#102a22', '#17362a', '#1d4030', '#284936']
  const rows = Math.max(5, levels)

  for (let layer = 0; layer < rows; layer += 1) {
    const t = layer / (rows - 1)
    const y = 0.72 + t * (height - 1.12)
    const ringRadius = baseRadius * Math.pow(1 - t, 0.91) * (0.92 + random() * 0.12)
    const branchCount = layer < 2 ? 7 : 8

    for (let branch = 0; branch < branchCount; branch += 1) {
      const angle = (branch / branchCount) * Math.PI * 2 + layer * 0.43 + random() * 0.12
      const reach = ringRadius * (0.74 + random() * 0.22)
      const end = new THREE.Vector3(Math.cos(angle) * reach, y - 0.2 - random() * 0.22, Math.sin(angle) * reach)
      const root = new THREE.Vector3(0, y, 0)
      const direction = end.clone().sub(root)
      const middle = root.clone().addScaledVector(direction, 0.58)
      const quaternion = new THREE.Quaternion().setFromUnitVectors(upAxis, direction.clone().normalize())
      branches.push({
        position: middle.toArray(),
        quaternion: quaternion.toArray(),
        scale: [1, direction.length(), 1],
      })

      const clusterSize = Math.max(0.22, baseRadius * (0.17 - t * 0.05))
      for (const amount of [0.54, 0.98]) {
        const center = end.clone().multiplyScalar(amount)
        center.y += (random() - 0.5) * clusterSize * 0.36
        const scale = clusterSize * (0.84 + random() * 0.44)
        leaves.push({
          position: center.toArray(),
          scale: [scale * 1.5, scale * 0.82, scale * 1.32],
          rotation: [random() * 0.25, angle + random() * 0.4, random() * 0.22],
          color: greens[Math.floor(random() * greens.length)],
        })
        if (amount > 0.9 && random() > 0.5) {
          snow.push({
            position: [center.x * 1.025, center.y + scale * 0.36, center.z * 1.025],
            scale: [scale * 0.92, scale * 0.16, scale * 0.72],
            rotation: [random() * 0.12, angle, random() * 0.1],
          })
        }
      }
    }
  }

  return { branches, leaves, snow }
}

function setInstances(mesh, instances, withColor = false) {
  if (!mesh) return
  for (let index = 0; index < instances.length; index += 1) {
    const instance = instances[index]
    instanceHelper.position.fromArray(instance.position)
    instanceHelper.scale.fromArray(instance.scale)
    if (instance.quaternion) instanceHelper.quaternion.fromArray(instance.quaternion)
    else instanceHelper.rotation.set(...(instance.rotation || [0, 0, 0]))
    instanceHelper.updateMatrix()
    mesh.setMatrixAt(index, instanceHelper.matrix)
    if (withColor && instance.color) mesh.setColorAt(index, new THREE.Color(instance.color))
  }
  mesh.instanceMatrix.needsUpdate = true
  if (withColor && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}

function makeTreeLights(height, baseRadius, seed) {
  const random = seededRandom(seed + 99)
  const lights = []
  const ornaments = []
  const lightColors = ['#f1c67b', '#f7dfa8', '#b65a4f']
  for (let index = 0; index < 42; index += 1) {
    const t = 0.13 + (index / 42) * 0.76
    const angle = index * 2.38
    const radius = baseRadius * (1 - t) * 0.78
    lights.push({
      position: [Math.cos(angle) * radius, 0.9 + t * (height - 1.2), Math.sin(angle) * radius],
      color: lightColors[index % lightColors.length],
    })
  }
  for (let index = 0; index < 21; index += 1) {
    const t = 0.19 + random() * 0.66
    const angle = random() * Math.PI * 2
    const radius = baseRadius * (1 - t) * 0.83
    ornaments.push({
      position: [Math.cos(angle) * radius, 0.85 + t * (height - 1.05), Math.sin(angle) * radius],
      color: index % 3 === 0 ? '#b14f48' : index % 3 === 1 ? '#c5a15c' : '#d8ded4',
      size: 0.095 + random() * 0.045,
    })
  }
  return { lights, ornaments }
}

function FirTree({
  position,
  height = 8,
  baseRadius = 2.5,
  seed = 1,
  textures,
  festive = false,
  lit = false,
  reducedMotion = false,
  interactive = false,
  onSelect,
  label,
}) {
  const branchesRef = useRef(null)
  const leavesRef = useRef(null)
  const snowRef = useRef(null)
  const [hovered, setHovered] = useState(false)
  const levels = height > 10 ? 9 : 7
  const data = useMemo(() => createTreeData(height, baseRadius, levels, seed), [baseRadius, height, levels, seed])
  const decorations = useMemo(() => makeTreeLights(height, baseRadius, seed), [baseRadius, height, seed])
  const location = useMemo(() => [position[0], terrainHeight(position[0], position[2]), position[2]], [position])
  const frontPoint = useMemo(() => [0, height + 0.9, 0], [height])

  useEffect(() => {
    setInstances(branchesRef.current, data.branches)
    setInstances(leavesRef.current, data.leaves, true)
    setInstances(snowRef.current, data.snow)
  }, [data])

  useEffect(() => () => {
    if (interactive) document.body.style.cursor = 'auto'
  }, [interactive])

  const handleEnter = (event) => {
    if (!interactive) return
    event.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }
  const handleLeave = (event) => {
    if (!interactive) return
    event.stopPropagation()
    setHovered(false)
    document.body.style.cursor = 'auto'
  }
  const handleClick = (event) => {
    if (!interactive || !onSelect) return
    event.stopPropagation()
    onSelect()
  }

  return (
    <group
      position={location}
      scale={hovered ? 1.018 : 1}
      onPointerOver={handleEnter}
      onPointerOut={handleLeave}
      onClick={handleClick}
    >
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.38, height, 10]} />
        <meshStandardMaterial color="#443729" map={textures.timber} roughness={0.98} />
      </mesh>
      <instancedMesh
        ref={branchesRef}
        args={[branchGeometry, branchMaterial, data.branches.length]}
        castShadow
        receiveShadow
        dispose={null}
      />
      <instancedMesh
        ref={leavesRef}
        args={[foliageGeometry, foliageMaterial, data.leaves.length]}
        castShadow
        receiveShadow
        dispose={null}
      />
      <instancedMesh
        ref={snowRef}
        args={[snowClusterGeometry, snowClusterMaterial, data.snow.length]}
        castShadow
        receiveShadow
        dispose={null}
      />

      {festive && decorations.lights.map((light, index) => (
        <mesh key={`light-${index}`} position={light.position}>
          <sphereGeometry args={[0.073, 10, 8]} />
          <meshStandardMaterial
            color={light.color}
            roughness={0.28}
            metalness={0.18}
            emissive={light.color}
            emissiveIntensity={lit ? 2.1 : 0.12}
          />
        </mesh>
      ))}
      {festive && decorations.ornaments.map((ornament, index) => (
        <mesh key={`ornament-${index}`} position={ornament.position}>
          <sphereGeometry args={[ornament.size, 14, 10]} />
          <meshStandardMaterial color={ornament.color} roughness={0.28} metalness={0.34} />
        </mesh>
      ))}
      {festive && (
        <>
          <mesh position={[0, height + 0.12, 0]} castShadow>
            <octahedronGeometry args={[0.31, 0]} />
            <meshStandardMaterial color="#e8c77e" metalness={0.56} roughness={0.23} emissive="#d28a3d" emissiveIntensity={lit ? 2.2 : 0.2} />
          </mesh>
          <pointLight position={[0, height * 0.58, 0]} color="#ffbf70" intensity={lit ? 11 : 0.25} distance={height * 2.35} decay={2} />
        </>
      )}
      {interactive && hovered && label && (
        <Html position={frontPoint} center distanceFactor={12} style={{ pointerEvents: 'none' }}>
          <span className="village-landmark-label">{label}</span>
        </Html>
      )}
    </group>
  )
}

function Window({ position, size = [1.02, 1.28] }) {
  const [width, height] = size
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[width + 0.24, height + 0.24, 0.16]} />
        <meshStandardMaterial color="#493426" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <boxGeometry args={[width, height, 0.055]} />
        <meshStandardMaterial color="#eab86f" emissive="#d98a37" emissiveIntensity={1.08} roughness={0.36} />
      </mesh>
      <mesh position={[0, 0, 0.128]}>
        <boxGeometry args={[0.055, height, 0.04]} />
        <meshStandardMaterial color="#38291e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.13]}>
        <boxGeometry args={[width, 0.055, 0.04]} />
        <meshStandardMaterial color="#38291e" roughness={0.8} />
      </mesh>
      <mesh position={[0, height / 2 + 0.14, 0.02]}>
        <boxGeometry args={[width + 0.44, 0.14, 0.24]} />
        <meshStandardMaterial color="#4a3426" roughness={0.86} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.14, 0.02]}>
        <boxGeometry args={[width + 0.44, 0.14, 0.24]} />
        <meshStandardMaterial color="#4a3426" roughness={0.86} />
      </mesh>
    </group>
  )
}

function createGable(width, height) {
  const shape = new THREE.Shape()
  shape.moveTo(-width / 2, 0)
  shape.lineTo(width / 2, 0)
  shape.lineTo(0, height)
  shape.closePath()
  return new THREE.ShapeGeometry(shape)
}

function ChimneySmoke({ position, reducedMotion }) {
  const puffs = useRef([])
  const bases = useMemo(() => [0, 0.28, 0.56, 0.84], [])

  useFrame((state) => {
    if (reducedMotion) return
    for (let index = 0; index < puffs.current.length; index += 1) {
      const puff = puffs.current[index]
      if (!puff) continue
      const phase = (state.clock.elapsedTime * 0.17 + bases[index]) % 1
      puff.position.set(
        position[0] + Math.sin(state.clock.elapsedTime * 0.34 + index) * (0.08 + phase * 0.2),
        position[1] + phase * 2.2,
        position[2] + Math.cos(index * 0.8) * phase * 0.12,
      )
      puff.scale.setScalar(0.16 + phase * 0.28)
      puff.material.opacity = 0.18 * (1 - phase)
    }
  })

  return (
    <group>
      {bases.map((phase, index) => (
        <mesh key={phase} ref={(node) => { puffs.current[index] = node }} position={[position[0], position[1] + phase * 1.8, position[2]]}>
          <sphereGeometry args={[0.34, 10, 8]} />
          <meshBasicMaterial color="#dce2e2" transparent opacity={reducedMotion ? 0.035 : 0.1} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function GiftStack({ position }) {
  return (
    <group position={position}>
      <mesh position={[-0.34, 0.34, 0]} castShadow>
        <boxGeometry args={[0.64, 0.62, 0.58]} />
        <meshStandardMaterial color="#713d38" roughness={0.72} />
      </mesh>
      <mesh position={[-0.34, 0.34, 0.3]}>
        <boxGeometry args={[0.08, 0.62, 0.025]} />
        <meshStandardMaterial color="#c5a36b" roughness={0.62} />
      </mesh>
      <mesh position={[0.29, 0.25, 0.02]} castShadow>
        <boxGeometry args={[0.58, 0.44, 0.52]} />
        <meshStandardMaterial color="#355148" roughness={0.78} />
      </mesh>
      <mesh position={[0.29, 0.25, 0.29]}>
        <boxGeometry args={[0.07, 0.44, 0.02]} />
        <meshStandardMaterial color="#d7c28d" roughness={0.55} />
      </mesh>
    </group>
  )
}

function Mailbox({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.68, 0]} castShadow>
        <boxGeometry args={[0.58, 0.84, 0.43]} />
        <meshStandardMaterial color="#773a35" roughness={0.68} metalness={0.12} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[0.67, 0.12, 0.5]} />
        <meshStandardMaterial color="#50352c" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.72, 0.225]}>
        <boxGeometry args={[0.32, 0.07, 0.018]} />
        <meshStandardMaterial color="#241f1b" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.11, 0.22, 8]} />
        <meshStandardMaterial color="#4e392b" roughness={0.92} />
      </mesh>
    </group>
  )
}

function AlpineHouse({
  position,
  rotation = 0,
  width = 6.3,
  depth = 5.25,
  wallHeight = 3.18,
  roofHeight = 2.0,
  tint = '#d7c2aa',
  textures,
  interactive = false,
  label,
  role,
  onSelect,
  reducedMotion,
}) {
  const [hovered, setHovered] = useState(false)
  const foundationHeight = 0.42
  const wallTop = foundationHeight + wallHeight
  const front = depth / 2 + 0.12
  const slope = Math.atan2(roofHeight, width / 2)
  const roofLength = Math.hypot(width / 2, roofHeight) + 0.36
  const gable = useMemo(() => createGable(width, roofHeight), [roofHeight, width])
  const groundPosition = useMemo(() => [position[0], terrainHeight(position[0], position[2]), position[2]], [position])

  useEffect(() => () => {
    if (interactive) document.body.style.cursor = 'auto'
  }, [interactive])

  const setPointer = (value, event) => {
    if (!interactive) return
    event.stopPropagation()
    setHovered(value)
    document.body.style.cursor = value ? 'pointer' : 'auto'
  }
  const handleClick = (event) => {
    if (!interactive || !onSelect) return
    event.stopPropagation()
    onSelect()
  }

  return (
    <group
      position={groundPosition}
      rotation={[0, rotation, 0]}
      scale={hovered ? 1.012 : 1}
      onPointerOver={(event) => setPointer(true, event)}
      onPointerOut={(event) => setPointer(false, event)}
      onClick={handleClick}
    >
      <mesh position={[0, foundationHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.36, foundationHeight, depth + 0.34]} />
        <meshStandardMaterial map={textures.stone} color="#b8b7ad" roughness={0.94} bumpMap={textures.stone} bumpScale={0.08} />
      </mesh>
      <mesh position={[0, foundationHeight + wallHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, wallHeight, depth]} />
        <meshStandardMaterial map={textures.timber} color={tint} roughness={0.9} bumpMap={textures.timber} bumpScale={0.035} />
      </mesh>

      <mesh geometry={gable} position={[0, wallTop, depth / 2 + 0.06]} castShadow>
        <meshStandardMaterial map={textures.timber} color={tint} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={gable} position={[0, wallTop, -depth / 2 - 0.06]} rotation={[0, Math.PI, 0]} castShadow>
        <meshStandardMaterial map={textures.timber} color={tint} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={`roof-${side}`}>
          <mesh
            position={[side * width / 4, wallTop + roofHeight / 2, 0]}
            rotation={[0, 0, side < 0 ? slope : -slope]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[roofLength, 0.27, depth + 0.92]} />
            <meshStandardMaterial map={textures.shingles} color="#d7d7d0" roughness={0.92} bumpMap={textures.shingles} bumpScale={0.075} />
          </mesh>
          <mesh position={[side * width / 2, wallTop + 0.015, 0]} castShadow>
            <boxGeometry args={[0.28, 0.18, depth + 1.08]} />
            <meshStandardMaterial map={textures.snow} color="#e6eceb" roughness={0.97} />
          </mesh>
          {[-0.36, 0.34].map((depthOffset, index) => {
            const x = side * (width * (0.18 + index * 0.13))
            const y = wallTop + roofHeight - Math.abs(x) * (roofHeight / (width / 2)) + 0.11
            return (
              <mesh key={`drift-${side}-${index}`} position={[x, y, depthOffset * depth]} rotation={[0, 0, side < 0 ? slope : -slope]} castShadow>
                <sphereGeometry args={[0.72, 12, 8]} />
                <meshStandardMaterial map={textures.snow} color="#e8eeee" roughness={0.98} />
                <primitive object={new THREE.Mesh()} dispose={null} attach="none" />
              </mesh>
            )
          })}
        </group>
      ))}

      <mesh position={[0, wallTop + roofHeight + 0.06, 0]} castShadow>
        <boxGeometry args={[0.28, 0.16, depth + 0.94]} />
        <meshStandardMaterial color="#e1e8e7" roughness={0.96} />
      </mesh>

      {Array.from({ length: 7 }, (_, index) => (
        <mesh key={`front-log-${index}`} position={[0, foundationHeight + 0.42 + index * 0.42, front + 0.04]} castShadow>
          <boxGeometry args={[width + 0.1, 0.055, 0.09]} />
          <meshStandardMaterial color={index % 2 ? '#493426' : '#63472f'} roughness={0.96} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={`corner-${side}`} position={[side * (width / 2 - 0.08), foundationHeight + wallHeight / 2, front + 0.05]} castShadow>
          <boxGeometry args={[0.18, wallHeight, 0.18]} />
          <meshStandardMaterial color="#493426" roughness={0.92} />
        </mesh>
      ))}

      <Window position={[-width * 0.28, foundationHeight + 2.05, front + 0.09]} size={[0.96, 1.16]} />
      <Window position={[width * 0.28, foundationHeight + 2.05, front + 0.09]} size={[0.96, 1.16]} />
      <Window position={[0, wallTop + 0.74, front + 0.1]} size={[0.66, 0.82]} />

      <mesh position={[0, foundationHeight + 1.05, front + 0.13]} castShadow>
        <boxGeometry args={[0.92, 2.05, 0.15]} />
        <meshStandardMaterial map={textures.timber} color="#765337" roughness={0.82} />
      </mesh>
      <mesh position={[0.34, foundationHeight + 1.02, front + 0.23]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color="#c6a46a" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, foundationHeight + 1.82, front + 0.24]} rotation={[0, 0, 0.22]}>
        <torusGeometry args={[0.34, 0.07, 8, 28]} />
        <meshStandardMaterial color="#244436" roughness={0.84} />
      </mesh>
      <mesh position={[-0.22, foundationHeight + 2.03, front + 0.29]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color="#a94d42" roughness={0.45} />
      </mesh>

      <mesh position={[0, 0.27, front + 0.7]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.18, 1.42]} />
        <meshStandardMaterial map={textures.timber} color="#c5a884" roughness={0.9} />
      </mesh>
      {[-1.05, 1.05].map((side) => (
        <mesh key={`porch-post-${side}`} position={[side, foundationHeight + 0.82, front + 1.16]} castShadow>
          <boxGeometry args={[0.13, 1.58, 0.13]} />
          <meshStandardMaterial map={textures.timber} color="#c1a07c" roughness={0.88} />
        </mesh>
      ))}
      <mesh position={[0, 0.22, front + 1.57]} castShadow>
        <boxGeometry args={[1.42, 0.2, 0.54]} />
        <meshStandardMaterial map={textures.stone} color="#c0c4bf" roughness={0.94} />
      </mesh>

      <mesh position={[width * 0.24, wallTop + 1.95, -depth * 0.2]} castShadow>
        <boxGeometry args={[0.72, 1.95, 0.74]} />
        <meshStandardMaterial map={textures.stone} color="#888982" roughness={0.95} bumpMap={textures.stone} bumpScale={0.055} />
      </mesh>
      <mesh position={[width * 0.24, wallTop + 2.94, -depth * 0.2]} castShadow>
        <boxGeometry args={[0.94, 0.18, 0.92]} />
        <meshStandardMaterial map={textures.snow} color="#e3e9e8" roughness={0.95} />
      </mesh>
      <ChimneySmoke position={[width * 0.24, wallTop + 3.02, -depth * 0.2]} reducedMotion={reducedMotion} />

      {role === 'postoffice' && <Mailbox position={[width / 2 + 0.4, 0, front - 0.25]} />}
      {role === 'workshop' && <GiftStack position={[-width / 2 - 0.25, 0, front + 0.4]} />}

      {interactive && (
        <>
          <mesh position={[0, wallTop + 0.45, front + 0.14]}>
            <boxGeometry args={[1.65, 0.46, 0.12]} />
            <meshStandardMaterial color="#886b43" metalness={0.2} roughness={0.68} />
          </mesh>
          {hovered && label && (
            <Html position={[0, wallTop + roofHeight + 0.5, front]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
              <span className="village-landmark-label">{label}</span>
            </Html>
          )}
          <pointLight position={[0, foundationHeight + 2.1, front + 1.2]} color="#edaa61" intensity={1.6} distance={9} decay={2} />
        </>
      )}
    </group>
  )
}

function StreetLantern({ position, bright = false }) {
  const ground = terrainHeight(position[0], position[2])
  return (
    <group position={[position[0], ground, position[2]]}>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.35, 0.32, 8]} />
        <meshStandardMaterial map={undefined} color="#59605b" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.42, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.085, 2.52, 8]} />
        <meshStandardMaterial color="#343b39" metalness={0.56} roughness={0.56} />
      </mesh>
      <mesh position={[0, 2.75, 0]} castShadow>
        <boxGeometry args={[0.4, 0.5, 0.4]} />
        <meshStandardMaterial color="#262d2c" metalness={0.52} roughness={0.54} />
      </mesh>
      <mesh position={[0, 2.77, 0]}>
        <boxGeometry args={[0.24, 0.32, 0.24]} />
        <meshStandardMaterial color="#f1bc77" emissive="#da8f48" emissiveIntensity={1.55} roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.04, 0]} castShadow>
        <coneGeometry args={[0.34, 0.24, 4]} />
        <meshStandardMaterial color="#303634" metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[0, 3.18, 0]} castShadow>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial color="#d9c29a" metalness={0.42} roughness={0.48} />
      </mesh>
      {bright && <pointLight position={[0, 2.76, 0]} color="#ffbd79" intensity={2.1} distance={10} decay={2} />}
    </group>
  )
}

function FrozenCreek() {
  const water = useMemo(() => makeTopShape([
    [15.1, 12], [18.4, 12], [18.3, 7], [17.5, 3], [18.1, -1], [17.1, -6],
    [17.8, -12], [14.6, -12], [15.2, -7], [14.4, -2], [15.1, 3], [14.7, 7],
  ]), [])
  const bank = useMemo(() => makeTopShape([
    [14.55, 12], [18.9, 12], [18.8, 7], [18.0, 3], [18.6, -1], [17.6, -6],
    [18.3, -12], [14.1, -12], [14.7, -7], [13.9, -2], [14.6, 3], [14.2, 7],
  ]), [])

  return (
    <>
      <mesh geometry={bank} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#c9d3d4" roughness={0.92} />
      </mesh>
      <mesh geometry={water} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]} receiveShadow>
        <meshPhysicalMaterial color="#a9c5cb" roughness={0.2} metalness={0.12} clearcoat={0.92} clearcoatRoughness={0.18} transparent opacity={0.93} />
      </mesh>
      <mesh position={[16.15, 0.16, 0]} rotation={[0, 0.12, 0]}>
        <boxGeometry args={[2.0, 0.016, 16]} />
        <meshBasicMaterial color="#eaf2f1" transparent opacity={0.22} />
      </mesh>
    </>
  )
}

function WoodenBridge({ textures }) {
  const position = [16.1, terrainHeight(16.1, 0) + 0.74, 0]
  return (
    <group position={position}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 0.34, 2.05]} />
        <meshStandardMaterial map={textures.timber} color="#c4a37d" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[5.72, 0.08, 2.1]} />
        <meshStandardMaterial map={textures.snow} color="#e4e9e8" roughness={0.96} />
      </mesh>
      {[-0.84, 0.84].map((z) => (
        <group key={z} position={[0, 0.62, z]}>
          {[-2.35, -1.18, 0, 1.18, 2.35].map((x) => (
            <mesh key={x} position={[x, -0.05, 0]} castShadow>
              <boxGeometry args={[0.14, 1.05, 0.14]} />
              <meshStandardMaterial map={textures.timber} color="#76563a" roughness={0.88} />
            </mesh>
          ))}
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[5.1, 0.18, 0.18]} />
            <meshStandardMaterial map={textures.timber} color="#624732" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.57, 0]}>
            <boxGeometry args={[5.2, 0.07, 0.2]} />
            <meshStandardMaterial map={textures.snow} color="#e2e8e8" roughness={0.96} />
          </mesh>
        </group>
      ))}
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.26, 1.1, 8]} />
          <meshStandardMaterial map={textures.stone} color="#9ca4a2" roughness={0.96} />
        </mesh>
      ))}
    </group>
  )
}

function SnowDrifts() {
  const drifts = [
    [-5.7, 0.28, 7.5, 3.3, 0.34, 1.7],
    [5.9, 0.24, 8.2, 3.1, 0.34, 1.8],
    [-15.1, 0.2, -3.4, 3.6, 0.42, 2.2],
    [15.4, 0.24, -16.8, 3.7, 0.44, 2.4],
    [-18.2, 0.28, -26.3, 4.8, 0.56, 2.8],
    [19.4, 0.23, 18.5, 4.3, 0.42, 2.8],
  ]
  return (
    <group>
      {drifts.map(([x, y, z, sx, sy, sz], index) => (
        <mesh key={index} position={[x, y + terrainHeight(x, z), z]} scale={[sx, sy, sz]} receiveShadow>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color={index % 2 ? '#e2e9e9' : '#dce5e7'} roughness={0.99} />
        </mesh>
      ))}
    </group>
  )
}

export default function VillageWorld({ treeLit, setScene }) {
  const isMobile = useMemo(() => window.matchMedia('(max-width: 767px)').matches, [])
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const textures = useMemo(createVillageTextures, [])

  useEffect(() => () => {
    Object.values(textures).forEach((texture) => texture.dispose())
  }, [textures])

  const trees = [
    { position: [-19, 0, 16], height: 9.4, radius: 3.5, seed: 11 },
    { position: [-23, 0, 4], height: 11.2, radius: 4.1, seed: 19 },
    { position: [-19, 0, -11], height: 10, radius: 3.7, seed: 29 },
    { position: [-22, 0, -27], height: 12.6, radius: 4.4, seed: 31 },
    { position: [22, 0, 18], height: 10.4, radius: 3.8, seed: 41 },
    { position: [23, 0, 7], height: 12.2, radius: 4.3, seed: 47 },
    { position: [22, 0, -13], height: 10.8, radius: 4.0, seed: 53 },
    { position: [23, 0, -28], height: 12.8, radius: 4.5, seed: 61 },
    { position: [-14, 0, -23], height: 8.3, radius: 3.1, seed: 71 },
    { position: [15, 0, -25], height: 8.5, radius: 3.0, seed: 83 },
  ]

  return (
    <group>
      <MountainRange />
      <Terrain texture={textures.snow} />
      <VillageRoad textures={textures} />
      <FrozenCreek />
      <WoodenBridge textures={textures} />
      <SnowDrifts />

      <AlpineHouse
        position={[-8.7, 0, -3.5]}
        width={6.8}
        depth={5.8}
        tint="#d0b99e"
        textures={textures}
        role="postoffice"
        label="Christmas Post Office"
        interactive
        onSelect={() => setScene('postoffice')}
        reducedMotion={reducedMotion}
      />
      <AlpineHouse
        position={[8.5, 0, -4.8]}
        width={7.4}
        depth={6.2}
        wallHeight={3.5}
        roofHeight={2.2}
        tint="#c7a887"
        textures={textures}
        role="workshop"
        label="Santa’s Workshop"
        interactive
        onSelect={() => setScene('workshop')}
        reducedMotion={reducedMotion}
      />
      <AlpineHouse position={[-10.6, 0, -18.4]} width={5.9} depth={4.9} tint="#c1ad98" textures={textures} reducedMotion={reducedMotion} />
      <AlpineHouse position={[10.6, 0, -18.9]} width={6.2} depth={5.1} tint="#d1bca4" textures={textures} reducedMotion={reducedMotion} />
      <AlpineHouse position={[-10.4, 0, 8.3]} width={5.2} depth={4.7} wallHeight={2.9} roofHeight={1.85} tint="#c9b39a" textures={textures} reducedMotion={reducedMotion} />

      <FirTree
        position={[0, 0, -13]}
        height={13.6}
        baseRadius={4.75}
        seed={103}
        textures={textures}
        festive
        lit={treeLit}
        reducedMotion={reducedMotion}
        interactive
        onSelect={() => setScene('square')}
        label="The village Christmas tree"
      />
      {trees.map((tree) => (
        <FirTree
          key={tree.seed}
          position={tree.position}
          height={tree.height}
          baseRadius={tree.radius}
          seed={tree.seed}
          textures={textures}
          reducedMotion={reducedMotion}
        />
      ))}

      <StreetLantern position={[-4.8, 0, 11]} bright />
      <StreetLantern position={[4.8, 0, 8]} />
      <StreetLantern position={[-4.8, 0, -2]} />
      <StreetLantern position={[4.6, 0, -20]} bright />
      <StreetLantern position={[-4.5, 0, -23]} />

      <Stars radius={92} depth={48} count={isMobile ? 420 : 860} factor={1.8} saturation={0} fade speed={reducedMotion ? 0 : 0.045} />
      <Snowfall isMobile={isMobile} reducedMotion={reducedMotion} />
    </group>
  )
}
