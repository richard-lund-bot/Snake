// The diorama: a small floating island with a football pitch in the middle (where
// the character stands), a ring road with a delivery truck, and one "station" per
// résumé entry. Everything is built from primitives in parts.tsx.
//
// Stations are authored in local space with +z pointing away from the island centre
// (towards the camera when it visits them) and the ground at y = 0.
import { useRef, type MutableRefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Character from './Character'
import { Ball, Box, Cone, Cyl, mat } from './parts'
import { ISLAND_RADIUS, ROAD_RING, STATION_AZ, STATION_RING, facingOut, polar } from './layout'

const col = {
  grass: '#7fb26a',
  grassDark: '#6fa35d',
  pitchA: '#69a857',
  pitchB: '#76b563',
  line: '#f4f1ea',
  earth: '#8b6f55',
  rock: '#6f5c4b',
  road: '#4c525b',
  wood: '#a9794a',
  cardboard: '#c99c66',
  tape: '#e9dcc0',
  steel: '#aeb4bd',
  glass: '#bfe3f2',
}

// ---------- Island, pitch, road ----------

function Island() {
  return (
    <group>
      <Cyl s={[ISLAND_RADIUS, ISLAND_RADIUS - 0.5, 0.7]} p={[0, -0.35, 0]} c={col.grass} seg={40} />
      <Cyl s={[ISLAND_RADIUS - 0.5, ISLAND_RADIUS - 2.4, 1.3]} p={[0, -1.35, 0]} c={col.earth} seg={22} />
      <Cyl s={[ISLAND_RADIUS - 2.4, 2.2, 3.4]} p={[0, -3.7, 0]} c={col.rock} seg={11} />
      {/* Ring road with dashed centre line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={mat(col.road)} receiveShadow>
        <ringGeometry args={[ROAD_RING - 0.62, ROAD_RING + 0.62, 72]} />
      </mesh>
      {Array.from({ length: 36 }, (_, i) => (
        <Box
          key={i}
          s={[0.09, 0.012, 0.62]}
          p={polar(i * 10, ROAD_RING, 0.02)}
          r={[0, THREE.MathUtils.degToRad(i * 10 + 90), 0]}
          c="#e8dfc6"
          shadow={false}
        />
      ))}
    </group>
  )
}

function Pitch() {
  const L = 7 // length (x)
  const W = 4.8 // width (z)
  const stripes = 7
  const line = (s: [number, number, number], p: [number, number, number]) => (
    <Box s={s} p={p} c={col.line} shadow={false} />
  )
  const goal = (side: 1 | -1) => (
    <group position={[side * (L / 2), 0, 0]}>
      <Cyl s={[0.035, 0.035, 0.8]} p={[0, 0.4, -0.75]} c="#ffffff" seg={6} />
      <Cyl s={[0.035, 0.035, 0.8]} p={[0, 0.4, 0.75]} c="#ffffff" seg={6} />
      <Cyl s={[0.035, 0.035, 1.5]} p={[0, 0.8, 0]} r={[Math.PI / 2, 0, 0]} c="#ffffff" seg={6} />
      <mesh position={[side * 0.25, 0.4, 0]}>
        <boxGeometry args={[0.5, 0.8, 1.5]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.35} />
      </mesh>
    </group>
  )
  return (
    <group>
      {Array.from({ length: stripes }, (_, i) => (
        <Box
          key={i}
          s={[L / stripes, 0.03, W]}
          p={[-L / 2 + (i + 0.5) * (L / stripes), 0.015, 0]}
          c={i % 2 ? col.pitchA : col.pitchB}
        />
      ))}
      {line([L, 0.012, 0.05], [0, 0.036, W / 2])}
      {line([L, 0.012, 0.05], [0, 0.036, -W / 2])}
      {line([0.05, 0.012, W], [L / 2, 0.036, 0])}
      {line([0.05, 0.012, W], [-L / 2, 0.036, 0])}
      {line([0.05, 0.012, W], [0, 0.036, 0])}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.037, 0]} material={mat(col.line)}>
        <ringGeometry args={[0.92, 0.97, 40]} />
      </mesh>
      {goal(1)}
      {goal(-1)}
    </group>
  )
}

// ---------- Small props ----------

function Tree({ p, h = 1 }: { p: [number, number, number]; h?: number }) {
  return (
    <group position={p} scale={h}>
      <Cyl s={[0.09, 0.12, 0.5]} p={[0, 0.25, 0]} c="#7a5a3c" seg={6} />
      <Cone s={[0.55, 0.9]} p={[0, 0.9, 0]} c="#4f8f58" />
      <Cone s={[0.42, 0.75]} p={[0, 1.4, 0]} c="#5a9d62" />
    </group>
  )
}

function Parcel({ p, s = 0.4, r = 0 }: { p: [number, number, number]; s?: number; r?: number }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box s={[s, s * 0.8, s]} p={[0, s * 0.4, 0]} c={col.cardboard} />
      <Box s={[s * 0.16, s * 0.81, s * 1.01]} p={[0, s * 0.4, 0]} c={col.tape} shadow={false} />
    </group>
  )
}

function Pallet({ p, r = 0, children }: { p: [number, number, number]; r?: number; children?: ReactNode }) {
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box s={[0.9, 0.05, 0.9]} p={[0, 0.115, 0]} c={col.wood} />
      <Box s={[0.9, 0.09, 0.1]} p={[0, 0.045, -0.36]} c={col.wood} />
      <Box s={[0.9, 0.09, 0.1]} p={[0, 0.045, 0]} c={col.wood} />
      <Box s={[0.9, 0.09, 0.1]} p={[0, 0.045, 0.36]} c={col.wood} />
      <group position={[0, 0.14, 0]}>{children}</group>
    </group>
  )
}

function Cloud({ p, s = 1 }: { p: [number, number, number]; s?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = p[1] + Math.sin(clock.elapsedTime * 0.4 + p[0]) * 0.15
  })
  return (
    <group position={p} scale={s} ref={ref}>
      <Ball s={0.8} c="#ffffff" seg={8} shadow={false} />
      <Ball s={0.6} p={[0.8, -0.1, 0.1]} c="#ffffff" seg={8} shadow={false} />
      <Ball s={0.55} p={[-0.75, -0.12, -0.1]} c="#ffffff" seg={8} shadow={false} />
      <Ball s={0.5} p={[0.2, 0.35, -0.2]} c="#ffffff" seg={8} shadow={false} />
    </group>
  )
}

// ---------- The truck that follows the scroll round the ring road ----------

function Truck({ azRef }: { azRef: MutableRefObject<number> }) {
  const ref = useRef<THREE.Group>(null)
  const wheels = useRef<THREE.Group>(null)
  const last = useRef(azRef.current)
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const az = azRef.current
    const [x, , z] = polar(az, ROAD_RING)
    g.position.set(x, 0, z)
    // Heading: tangent to the ring, driving clockwise (increasing azimuth).
    g.rotation.y = THREE.MathUtils.degToRad(az + 90)
    if (wheels.current) {
      const travelled = THREE.MathUtils.degToRad(az - last.current) * ROAD_RING
      for (const w of wheels.current.children) w.rotation.x += travelled / 0.2
    }
    last.current = az
  })
  const wheel = (x: number, z: number) => (
    <group position={[x, 0.2, z]} key={`${x},${z}`}>
      <Cyl s={[0.2, 0.2, 0.14]} r={[0, 0, Math.PI / 2]} c="#22252b" seg={10} />
    </group>
  )
  return (
    <group ref={ref}>
      {/* Local +z is the direction of travel */}
      <Box s={[0.92, 0.95, 1.7]} p={[0, 0.88, -0.35]} c="#f4f1ea" />
      <Box s={[0.93, 0.16, 1.71]} p={[0, 0.72, -0.35]} c="#e2573f" shadow={false} />
      <Box s={[0.86, 0.72, 0.62]} p={[0, 0.72, 0.86]} c="#e2573f" />
      <Box s={[0.8, 0.3, 0.05]} p={[0, 0.86, 1.18]} c={col.glass} shadow={false} />
      <Box s={[0.9, 0.12, 2.5]} p={[0, 0.34, 0.05]} c="#3a3f47" />
      <Box s={[0.14, 0.08, 0.04]} p={[-0.3, 0.5, 1.18]} c="#fff3c4" emissive={1.6} shadow={false} />
      <Box s={[0.14, 0.08, 0.04]} p={[0.3, 0.5, 1.18]} c="#fff3c4" emissive={1.6} shadow={false} />
      <group ref={wheels}>
        {wheel(-0.47, 0.8)}
        {wheel(0.47, 0.8)}
        {wheel(-0.47, -0.8)}
        {wheel(0.47, -0.8)}
      </group>
    </group>
  )
}

// ---------- Stations (one per résumé entry) ----------

/** 1 · DB Schenker: freight terminal with loading docks, pallets and a forklift. */
function Terminal() {
  return (
    <group>
      <Box s={[3.4, 1.5, 1.9]} p={[0, 0.75, -0.5]} c="#dfe3e8" />
      <Box s={[3.6, 0.14, 2.1]} p={[0, 1.57, -0.5]} c="#3f6f8f" />
      <Box s={[3.42, 0.24, 0.04]} p={[0, 1.3, 0.46]} c="#3f6f8f" shadow={false} />
      {[-1.1, 0, 1.1].map((x) => (
        <group key={x} position={[x, 0, 0.46]}>
          <Box s={[0.74, 0.9, 0.05]} p={[0, 0.5, 0]} c="#5b6875" shadow={false} />
          {[0.25, 0.5, 0.75].map((y) => (
            <Box key={y} s={[0.74, 0.02, 0.06]} p={[0, y, 0]} c="#4a5560" shadow={false} />
          ))}
          <Box s={[0.9, 0.1, 0.16]} p={[0, 0.05, 0.08]} c="#f2c230" />
        </group>
      ))}
      <Pallet p={[1.25, 0, 1.25]} r={0.2}>
        <Parcel p={[-0.2, 0, -0.2]} />
        <Parcel p={[0.22, 0, -0.18]} />
        <Parcel p={[0, 0, 0.24]} r={0.3} />
        <Parcel p={[0, 0.33, 0]} s={0.36} r={0.5} />
      </Pallet>
      <Pallet p={[0.15, 0, 1.45]} r={-0.15}>
        <Parcel p={[0, 0, 0]} s={0.6} />
      </Pallet>
      {/* Forklift */}
      <group position={[-1.25, 0, 1.3]} rotation={[0, 0.5, 0]}>
        <Box s={[0.5, 0.36, 0.8]} p={[0, 0.3, 0]} c="#f08a2c" />
        <Box s={[0.5, 0.5, 0.06]} p={[0, 0.72, -0.34]} c="#f08a2c" />
        <Box s={[0.5, 0.05, 0.6]} p={[0, 0.98, -0.07]} c="#3a3f47" />
        <Box s={[0.06, 0.95, 0.06]} p={[-0.2, 0.55, 0.42]} c="#3a3f47" />
        <Box s={[0.06, 0.95, 0.06]} p={[0.2, 0.55, 0.42]} c="#3a3f47" />
        <Box s={[0.08, 0.04, 0.5]} p={[-0.15, 0.14, 0.7]} c={col.steel} />
        <Box s={[0.08, 0.04, 0.5]} p={[0.15, 0.14, 0.7]} c={col.steel} />
        {[-0.27, 0.27].map((x) =>
          [-0.25, 0.25].map((z) => (
            <Cyl key={`${x}${z}`} s={[0.13, 0.13, 0.1]} p={[x, 0.13, z]} r={[0, 0, Math.PI / 2]} c="#22252b" seg={8} />
          ))
        )}
      </group>
    </group>
  )
}

/** 2 · Bachelor with the Norwegian FA: a stand at Ullevål, a goal and the flag. */
function Stadium() {
  const crowd = ['#d8343f', '#f4f1ea', '#27477d', '#d8343f', '#f4f1ea']
  return (
    <group>
      {[0, 1, 2, 3].map((row) => (
        <group key={row}>
          <Box s={[3.4, 0.3 + row * 0.3, 0.42]} p={[0, (0.3 + row * 0.3) / 2, -0.2 - row * 0.42]} c="#cfd4da" />
          {Array.from({ length: 9 }, (_, i) => (
            <Ball
              key={i}
              s={0.105}
              p={[-1.44 + i * 0.36 + (row % 2) * 0.1, 0.42 + row * 0.3, -0.2 - row * 0.42]}
              c={crowd[(i + row * 2) % crowd.length]}
              seg={7}
            />
          ))}
        </group>
      ))}
      <Box s={[3.6, 0.1, 1.1]} p={[0, 2.05, -1.25]} r={[0.22, 0, 0]} c="#27477d" />
      <Box s={[0.08, 2.0, 0.08]} p={[-1.7, 1.0, -1.72]} c={col.steel} />
      <Box s={[0.08, 2.0, 0.08]} p={[1.7, 1.0, -1.72]} c={col.steel} />
      {/* Pitch strip + goal */}
      <Box s={[3.4, 0.03, 1.4]} p={[0, 0.015, 0.95]} c={col.pitchB} />
      <Box s={[3.4, 0.012, 0.05]} p={[0, 0.036, 0.3]} c={col.line} shadow={false} />
      <group position={[1.15, 0, 1.0]} rotation={[0, -0.5, 0]}>
        <Cyl s={[0.03, 0.03, 0.62]} p={[-0.55, 0.31, 0]} c="#ffffff" seg={6} />
        <Cyl s={[0.03, 0.03, 0.62]} p={[0.55, 0.31, 0]} c="#ffffff" seg={6} />
        <Cyl s={[0.03, 0.03, 1.1]} p={[0, 0.62, 0]} r={[0, 0, Math.PI / 2]} c="#ffffff" seg={6} />
        <mesh position={[0, 0.31, -0.2]}>
          <boxGeometry args={[1.1, 0.62, 0.4]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.4} />
        </mesh>
      </group>
      <Ball s={0.13} p={[0.2, 0.16, 1.1]} c="#f7f5ef" seg={10} smooth />
      {/* Norwegian flag */}
      <group position={[-1.45, 0, 1.2]}>
        <Cyl s={[0.03, 0.04, 2.3]} p={[0, 1.15, 0]} c={col.steel} seg={6} />
        <group position={[0.47, 1.95, 0]}>
          <Box s={[0.9, 0.62, 0.03]} c="#ba0c2f" />
          <Box s={[0.9, 0.2, 0.034]} c="#ffffff" shadow={false} />
          <Box s={[0.2, 0.62, 0.034]} p={[-0.17, 0, 0]} c="#ffffff" shadow={false} />
          <Box s={[0.9, 0.1, 0.038]} c="#00205b" shadow={false} />
          <Box s={[0.1, 0.62, 0.038]} p={[-0.17, 0, 0]} c="#00205b" shadow={false} />
        </group>
      </group>
    </group>
  )
}

/** 3 · Master thesis on e-commerce: a giant laptop with a web shop, parcels and a cap. */
function WebShop() {
  const tiles = ['#f2b84b', '#6fb7d6', '#e2573f', '#7fc08a', '#b08fd6', '#f4f1ea']
  return (
    <group>
      <Box s={[2.4, 0.1, 1.5]} p={[0, 0.3, 0.2]} c="#c9ced6" />
      <Box s={[2.0, 0.02, 0.8]} p={[0, 0.36, 0.05]} c="#8d949e" shadow={false} />
      <Box s={[0.7, 0.02, 0.36]} p={[0, 0.36, 0.7]} c="#a7adb6" shadow={false} />
      <Box s={[2.5, 0.25, 1.6]} p={[0, 0.125, 0.2]} c="#aab0b9" />
      <group position={[0, 0.35, -0.55]} rotation={[-0.22, 0, 0]}>
        <Box s={[2.4, 1.55, 0.08]} p={[0, 0.78, 0]} c="#c9ced6" />
        <Box s={[2.2, 1.35, 0.02]} p={[0, 0.8, 0.045]} c="#f7fbff" emissive={0.55} shadow={false} />
        <Box s={[2.2, 0.2, 0.024]} p={[0, 1.38, 0.047]} c="#23467a" emissive={0.4} shadow={false} />
        {tiles.map((c, i) => (
          <group key={i} position={[-0.72 + (i % 3) * 0.72, 0.98 - Math.floor(i / 3) * 0.56, 0.05]}>
            <Box s={[0.56, 0.42, 0.02]} c="#ffffff" emissive={0.5} shadow={false} />
            <Box s={[0.3, 0.2, 0.03]} p={[0, 0.06, 0]} c={c} emissive={0.5} shadow={false} />
            <Box s={[0.4, 0.05, 0.03]} p={[0, -0.14, 0]} c="#3fa66a" emissive={0.5} shadow={false} />
          </group>
        ))}
      </group>
      <Parcel p={[1.7, 0, 0.9]} s={0.62} r={0.3} />
      <Parcel p={[1.55, 0.5, 0.92]} s={0.42} r={-0.2} />
      <Parcel p={[-1.75, 0, 0.75]} s={0.5} r={-0.4} />
      <Parcel p={[-1.35, 0, 1.4]} s={0.36} r={0.6} />
      {/* Graduation cap on the parcel stack */}
      <group position={[1.55, 0.86, 0.92]} rotation={[0.1, 0.5, 0.06]}>
        <Cyl s={[0.2, 0.22, 0.16]} p={[0, 0.08, 0]} c="#1f232b" seg={10} />
        <Box s={[0.62, 0.035, 0.62]} p={[0, 0.18, 0]} c="#1f232b" />
        <Box s={[0.03, 0.26, 0.03]} p={[0.27, 0.06, 0.27]} c="#f2c230" shadow={false} />
      </group>
    </group>
  )
}

/** 4 · Innomotics: an industrial motor on a skid, containers, a crane and a rising KPI chart. */
function MotorYard() {
  return (
    <group>
      {/* Electric motor (axis along x) */}
      <group position={[-0.35, 0, 0.7]}>
        <Box s={[1.9, 0.12, 1.1]} p={[0, 0.06, 0]} c={col.wood} />
        <Box s={[0.2, 0.2, 1.0]} p={[-0.45, 0.22, 0]} c="#25586b" />
        <Box s={[0.2, 0.2, 1.0]} p={[0.35, 0.22, 0]} c="#25586b" />
        <Cyl s={[0.5, 0.5, 1.3]} p={[-0.05, 0.78, 0]} r={[0, 0, Math.PI / 2]} c="#2c7a8c" seg={14} />
        {[-0.55, -0.35, -0.15, 0.05, 0.25, 0.45].map((x) => (
          <Cyl key={x} s={[0.55, 0.55, 0.05]} p={[x, 0.78, 0]} r={[0, 0, Math.PI / 2]} c="#25687a" seg={14} />
        ))}
        <Cyl s={[0.44, 0.5, 0.16]} p={[0.68, 0.78, 0]} r={[0, 0, -Math.PI / 2]} c="#25586b" seg={14} />
        <Cyl s={[0.1, 0.1, 0.46]} p={[0.98, 0.78, 0]} r={[0, 0, Math.PI / 2]} c={col.steel} metal={0.8} seg={10} />
        <Box s={[0.4, 0.22, 0.4]} p={[-0.1, 1.38, 0]} c="#25586b" />
      </group>
      {/* Containers */}
      <group position={[0.2, 0, -0.75]}>
        <Box s={[2.6, 0.95, 1.0]} p={[0, 0.475, 0]} c="#c8553d" />
        <Box s={[2.6, 0.95, 1.0]} p={[0.25, 1.43, 0]} c="#3d6fa8" />
        {Array.from({ length: 9 }, (_, i) => (
          <group key={i}>
            <Box s={[0.05, 0.85, 0.03]} p={[-1.1 + i * 0.275, 0.475, 0.51]} c="#b04a35" shadow={false} />
            <Box s={[0.05, 0.85, 0.03]} p={[-0.85 + i * 0.275, 1.43, 0.51]} c="#355f92" shadow={false} />
          </group>
        ))}
      </group>
      {/* Gantry crane over the motor */}
      <group position={[-0.35, 0, 0.7]}>
        <Box s={[0.1, 2.5, 0.1]} p={[-1.25, 1.25, 0]} c="#f2c230" />
        <Box s={[0.1, 2.5, 0.1]} p={[1.35, 1.25, 0]} c="#f2c230" />
        <Box s={[2.9, 0.14, 0.16]} p={[0.05, 2.5, 0]} c="#f2c230" />
        <Box s={[0.24, 0.16, 0.24]} p={[0, 2.38, 0]} c="#3a3f47" />
        <Cyl s={[0.015, 0.015, 0.66]} p={[0, 1.97, 0]} c="#22252b" seg={4} />
        <Box s={[0.12, 0.12, 0.12]} p={[0, 1.6, 0]} c="#3a3f47" />
      </group>
      {/* KPI chart: bars rising left to right */}
      <group position={[1.6, 0, 1.0]} rotation={[0, -0.35, 0]}>
        <Box s={[1.2, 0.06, 0.4]} p={[0, 0.03, 0]} c="#3a3f47" />
        {[0.35, 0.6, 0.9, 1.3].map((h, i) => (
          <Box key={i} s={[0.2, h, 0.2]} p={[-0.42 + i * 0.28, 0.06 + h / 2, 0]} c={i === 3 ? '#3fa66a' : '#8fd0a3'} emissive={0.25} />
        ))}
      </group>
    </group>
  )
}

/** 5 · Volunteering: the football clubhouse with its accounts, and the housing co-op. */
function Clubhouse() {
  return (
    <group>
      {/* Clubhouse */}
      <group position={[-0.95, 0, 0]}>
        <Box s={[1.9, 1.05, 1.4]} p={[0, 0.525, -0.3]} c="#c8553d" />
        <mesh position={[0, 1.4, -0.3]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.76]} material={mat('#3a3f47')} castShadow>
          <coneGeometry args={[1.5, 0.75, 4]} />
        </mesh>
        <Box s={[0.42, 0.72, 0.05]} p={[-0.45, 0.36, 0.41]} c="#f4f1ea" shadow={false} />
        <Box s={[0.6, 0.42, 0.05]} p={[0.4, 0.62, 0.41]} c={col.glass} emissive={0.35} shadow={false} />
        <Box s={[1.92, 0.12, 0.04]} p={[0, 1.0, 0.41]} c="#f4f1ea" shadow={false} />
      </group>
      {/* Housing co-op block */}
      <group position={[1.15, 0, -0.45]}>
        <Box s={[1.4, 2.7, 1.3]} p={[0, 1.35, 0]} c="#e8dcc8" />
        <Box s={[1.5, 0.12, 1.4]} p={[0, 2.76, 0]} c="#8a6f55" />
        {[0, 1, 2, 3].map((row) =>
          [-0.4, 0, 0.4].map((x) => (
            <Box
              key={`${row}${x}`}
              s={[0.24, 0.32, 0.04]}
              p={[x, 0.55 + row * 0.58, 0.66]}
              c={(row + Math.round(x * 5)) % 3 === 0 ? '#ffe7a3' : col.glass}
              emissive={(row + Math.round(x * 5)) % 3 === 0 ? 0.9 : 0.25}
              shadow={false}
            />
          ))
        )}
      </group>
      {/* The club's accounts: coin stacks and a ledger */}
      <group position={[-0.2, 0, 1.15]}>
        {[
          [0, 5],
          [0.3, 3],
          [-0.28, 7],
          [0.12, 4],
        ].map(([x, n], i) => (
          <group key={i} position={[x, 0, i === 3 ? 0.28 : 0]}>
            {Array.from({ length: n }, (_, j) => (
              <Cyl key={j} s={[0.13, 0.13, 0.05]} p={[0, 0.03 + j * 0.06, 0]} c="#f2c230" metal={0.6} seg={12} />
            ))}
          </group>
        ))}
        <Box s={[0.5, 0.07, 0.36]} p={[0.85, 0.035, 0.1]} r={[0, 0.3, 0]} c="#23467a" />
        <Box s={[0.44, 0.02, 0.3]} p={[0.85, 0.08, 0.1]} r={[0, 0.3, 0]} c="#f7f5ef" shadow={false} />
      </group>
      <Ball s={0.14} p={[-1.6, 0.14, 0.9]} c="#f7f5ef" seg={10} smooth />
    </group>
  )
}

const STATIONS = [Terminal, Stadium, WebShop, MotorYard, Clubhouse]

// ---------- World ----------

export default function World({ truckAzRef }: { truckAzRef: MutableRefObject<number> }) {
  return (
    <group>
      <Island />
      <Pitch />
      <Character />
      <Truck azRef={truckAzRef} />

      {STATION_AZ.map((az, i) => {
        const Station = STATIONS[i]
        if (!Station) return null
        return (
          <group key={i} position={polar(az, STATION_RING)} rotation={[0, facingOut(az), 0]}>
            <Station />
          </group>
        )
      })}

      {/* Trees in the gaps between stations */}
      {[86, 149, 211, 274, 337, 22].map((az, i) => (
        <group key={az}>
          <Tree p={polar(az, 7.3 + (i % 2) * 0.5)} h={1 + (i % 3) * 0.15} />
          <Tree p={polar(az + 5, 5.9)} h={0.8} />
        </group>
      ))}
      {[30, 100, 165, 228, 290, 350].map((az) => (
        <Tree key={az} p={polar(az, ISLAND_RADIUS - 0.55)} h={0.7} />
      ))}

      <Cloud p={[-9, 7.5, -12]} s={1.5} />
      <Cloud p={[11, 9, -8]} s={1.2} />
      <Cloud p={[-14, 6, 6]} s={1.1} />
      <Cloud p={[13, 5.5, 9]} s={0.9} />
      <Cloud p={[2, 10.5, -16]} s={1.7} />
    </group>
  )
}
