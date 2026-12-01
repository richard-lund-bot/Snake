// The character in the middle of the island: a stylised low-poly figure of the site
// owner, built entirely from three.js primitives (no model file, no photo).
// Feet at y = 0, facing +z. Idle breathing; head and eyes follow the cursor
// (the eyes are the groups named `eye-*`).
//
// Brief from the owner: tall, athletic, Chris-Hemsworth-like build and jaw; light
// blond hair; narrow mouth; small nose; Moscot-style glasses in black/brown
// tortoise; grey wool half-zip with a white shirt collar showing underneath.
// Everything is a plain value in `look` — edit it to restyle the figure.
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Ball, Box, Cyl, mat } from './parts'

const look = {
  skin: '#f0c7a4',
  skinShade: '#deab88',
  hair: '#ead59c',
  brows: '#b9995c',
  stubble: false,
  stubbleColor: '#dbb590',
  glasses: true,
  eyes: '#3f74ad',
  mouth: '#a5574a',
  sweater: '#8f9399',
  sweaterRib: '#7b7f86',
  shirt: '#f7f5ef',
  zip: '#3b3e44',
  trousers: '#28303f',
  shoes: '#6d4a31',
}

const eye = { maxYaw: 0.5, maxPitch: 0.32, smooth: 0.18 }
const head = { maxYaw: 0.28, maxPitch: 0.14, smooth: 0.06 }

/** Black/brown tortoise-shell acetate, drawn once onto a small canvas. */
function useTortoise() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    g.fillStyle = '#4a2a14'
    g.fillRect(0, 0, 64, 64)
    // Deterministic blotches so the pattern is the same on every load.
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 46; i++) {
      g.fillStyle = i % 3 === 0 ? '#b0702c' : i % 3 === 1 ? '#120d0a' : '#2a160b'
      g.beginPath()
      g.ellipse(rnd() * 64, rnd() * 64, 3 + rnd() * 7, 2 + rnd() * 5, rnd() * Math.PI, 0, Math.PI * 2)
      g.fill()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(3, 1)
    tex.colorSpace = THREE.SRGBColorSpace
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.28, metalness: 0.05 })
  }, [])
}

/** Smooth body of revolution from a [radius, y] silhouette (bottom → top). */
function lathe(profile: [number, number][], segments = 28, phiStart = 0, phiLength = Math.PI * 2) {
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)))
  const pts = curve.getPoints(profile.length * 4).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y))
  const g = new THREE.LatheGeometry(pts, segments, phiStart, phiLength)
  g.computeVertexNormals()
  return g
}

// Head silhouette: chin → jaw → cheekbones → temples → crown. One shape, so no seams.
const HEAD_PROFILE: [number, number][] = [
  [0, -0.46],
  [0.15, -0.45],
  [0.26, -0.4],
  [0.325, -0.3],
  [0.362, -0.17],
  [0.385, -0.02],
  [0.4, 0.1],
  [0.4, 0.2],
  [0.37, 0.31],
  [0.29, 0.39],
  [0.16, 0.44],
  [0, 0.45],
]
/** A shell hugging the head silhouette above `yMin` — used for hair that fits the skull. */
function headShell(yMin: number, grow: number, phiStart = 0, phiLength = Math.PI * 2) {
  const curve = new THREE.SplineCurve(HEAD_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)))
  const pts = curve
    .getPoints(80)
    .filter((p) => p.y >= yMin)
    .map((p) => new THREE.Vector2(Math.max(0, p.x) + grow, p.y + (p.y > 0.3 ? grow : 0)))
  const g = new THREE.LatheGeometry(pts, 20, phiStart, phiLength)
  g.computeVertexNormals()
  return g
}

// Half-zip torso: waist → chest → shoulders → base of the neck.
const TORSO_PROFILE: [number, number][] = [
  [0.4, 1.27],
  [0.43, 1.45],
  [0.5, 1.68],
  [0.555, 1.84],
  [0.56, 1.93],
  [0.5, 2.0],
  [0.36, 2.045],
  [0.24, 2.07],
]

function Football({ position }: { position: [number, number, number] }) {
  // White ball with dark patches at the 12 icosahedron vertices.
  const spots = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0)
    const pos = g.getAttribute('position')
    const seen = new Set<string>()
    const up = new THREE.Vector3(0, 1, 0)
    const out: { v: THREE.Vector3; q: THREE.Quaternion }[] = []
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i)
      const k = v
        .toArray()
        .map((n) => n.toFixed(2))
        .join(',')
      if (!seen.has(k)) {
        seen.add(k)
        out.push({ v, q: new THREE.Quaternion().setFromUnitVectors(up, v) })
      }
    }
    g.dispose()
    return out
  }, [])
  const ref = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.25
  })
  const R = 0.21
  return (
    <group position={position} ref={ref}>
      <Ball s={R} c="#f7f5ef" seg={18} smooth />
      {spots.map(({ v, q }, i) => (
        <mesh
          key={i}
          position={[v.x * R * 0.93, v.y * R * 0.93, v.z * R * 0.93]}
          quaternion={q}
          material={mat('#20232a')}
        >
          <cylinderGeometry args={[0.075, 0.075, 0.04, 5]} />
        </mesh>
      ))}
    </group>
  )
}

function Glasses() {
  const tortoise = useTortoise()
  if (!look.glasses) return null
  return (
    <group position={[0, 0.03, 0.425]}>
      {/* Chunky round-ish acetate rims with a keyhole bridge */}
      {[-0.148, 0.148].map((x) => (
        <mesh key={x} position={[x, 0, 0]} scale={[1.08, 0.95, 1]} material={tortoise}>
          <torusGeometry args={[0.092, 0.019, 8, 22]} />
        </mesh>
      ))}
      <mesh position={[0, 0.03, 0.004]} rotation={[0, 0, Math.PI]} material={tortoise}>
        <torusGeometry args={[0.05, 0.015, 6, 10, Math.PI]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.262, 0.035, -0.006]} material={tortoise}>
            <boxGeometry args={[0.05, 0.04, 0.035]} />
          </mesh>
          <mesh position={[side * 0.325, 0.035, -0.2]} rotation={[0, side * 0.26, 0]} material={tortoise}>
            <boxGeometry args={[0.02, 0.03, 0.42]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function Character() {
  const root = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const eyeL = useRef<THREE.Group>(null)
  const eyeR = useRef<THREE.Group>(null)
  const armL = useRef<THREE.Group>(null)
  const armR = useRef<THREE.Group>(null)
  const get = useThree((s) => s.get)

  // Cursor in normalised device coordinates (-1…1). Touch devices keep the eyes centred.
  const mouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (window.matchMedia?.('(pointer: coarse)').matches) return
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  // Open stand-up collar of the half-zip (a cylinder wall with a gap at the front).
  const collarMat = useMemo(() => {
    const m = mat(look.sweater).clone()
    m.side = THREE.DoubleSide
    return m
  }, [])

  const geo = useMemo(
    () => ({
      // Start the revolution at the back (phi = π) so the shading seam is hidden by the hair.
      head: lathe(HEAD_PROFILE, 32, Math.PI),
      // Stubble: the jaw part of the same silhouette, a hair's breadth larger, front and sides only.
      // (LatheGeometry phi = 0 points to +z, the front.)
      stubble: lathe(
        HEAD_PROFILE.filter(([, y]) => y <= -0.2).map(([x, y]) => [x * 1.012, y * 1.004] as [number, number]),
        24,
        -Math.PI * 0.62,
        Math.PI * 1.24
      ),
      torso: lathe(TORSO_PROFILE, 30, Math.PI),
      // Hair: the crown down to the hairline, plus the sides and back down to the ears
      // (phi = 0 is the front, so the side shell skips ±65° around the face).
      hairTop: headShell(0.25, 0.035),
      hairSides: headShell(-0.06, 0.03, 1.13, Math.PI * 2 - 2.26),
    }),
    []
  )

  const tmp = useRef(new THREE.Vector3())
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (root.current) root.current.position.y = Math.sin(t * 1.6) * 0.012
    if (armL.current) armL.current.rotation.x = Math.sin(t * 1.6) * 0.045
    if (armR.current) armR.current.rotation.x = -Math.sin(t * 1.6) * 0.045

    // Where is the head on screen? Look from there towards the cursor.
    const h = headRef.current
    if (!h) return
    const camera = get().camera
    h.getWorldPosition(tmp.current).project(camera)
    const dx = THREE.MathUtils.clamp(mouse.current.x - tmp.current.x, -1, 1)
    const dy = THREE.MathUtils.clamp(mouse.current.y - tmp.current.y, -1, 1)

    h.rotation.y += (dx * head.maxYaw - h.rotation.y) * head.smooth
    h.rotation.x += (-dy * head.maxPitch - h.rotation.x) * head.smooth
    for (const e of [eyeL.current, eyeR.current]) {
      if (!e) continue
      e.rotation.y += (dx * eye.maxYaw - e.rotation.y) * eye.smooth
      e.rotation.x += (-dy * eye.maxPitch - e.rotation.x) * eye.smooth
    }
  })

  const arm = (side: 1 | -1, ref: RefObject<THREE.Group>) => (
    <group position={[side * 0.56, 1.92, 0]} rotation={[0, 0, side * 0.11]} ref={ref}>
      <Ball s={0.185} p={[0, 0, 0]} c={look.sweater} seg={14} smooth />
      <Cyl s={[0.17, 0.145, 0.46]} p={[0, -0.23, 0]} c={look.sweater} seg={12} smooth />
      <Cyl s={[0.142, 0.118, 0.4]} p={[0, -0.63, 0]} c={look.sweater} seg={12} smooth />
      <Cyl s={[0.12, 0.12, 0.07]} p={[0, -0.85, 0]} c={look.sweaterRib} seg={12} />
      <Ball s={0.105} p={[0, -0.96, 0]} c={look.skin} smooth />
    </group>
  )

  const leg = (side: 1 | -1) => (
    <group position={[side * 0.19, 0, 0]}>
      <Box s={[0.25, 0.14, 0.46]} p={[0, 0.07, 0.07]} c={look.shoes} />
      <Box s={[0.26, 0.04, 0.47]} p={[0, 0.02, 0.07]} c="#efe9dc" />
      <Cyl s={[0.165, 0.135, 0.92]} p={[0, 0.6, 0]} c={look.trousers} seg={12} smooth />
    </group>
  )

  const eyeball = (side: 1 | -1, ref: RefObject<THREE.Group>) => (
    <>
      <group position={[side * 0.15, 0.03, 0.348]} name={side < 0 ? 'eye-l' : 'eye-r'} ref={ref}>
        <Ball s={0.052} scale={[1.25, 0.8, 0.7]} c="#ffffff" smooth shadow={false} />
        <Ball s={0.03} p={[0, 0, 0.026]} scale={[1, 1, 0.5]} c={look.eyes} smooth shadow={false} />
        <Ball s={0.013} p={[0, 0, 0.038]} scale={[1, 1, 0.5]} c="#141414" smooth shadow={false} />
      </group>
      {/* Upper eyelid, so the eyes look relaxed rather than staring */}
      <Box s={[0.135, 0.03, 0.05]} p={[side * 0.15, 0.072, 0.365]} c={look.skinShade} shadow={false} />
    </>
  )

  return (
    <group ref={root}>
      {leg(-1)}
      {leg(1)}

      {/* Hips + half-zip: broad shoulders tapering to the waist */}
      <Cyl s={[0.37, 0.35, 0.24]} p={[0, 1.1, 0]} c={look.trousers} seg={14} smooth />
      <Cyl s={[0.395, 0.395, 0.09]} p={[0, 1.24, 0]} c={look.sweaterRib} seg={16} />
      <mesh geometry={geo.torso} scale={[1, 1, 0.74]} material={mat(look.sweater, { smooth: true })} castShadow receiveShadow />
      {arm(-1, armL)}
      {arm(1, armR)}

      {/* White shirt: a band above the sweater collar, a strip in the open zip, two collar points */}
      <Cyl s={[0.165, 0.2, 0.3]} p={[0, 2.15, 0]} c={look.shirt} seg={14} smooth />
      <Box s={[0.14, 0.08, 0.03]} p={[-0.08, 2.24, 0.165]} r={[-0.3, 0.3, 0.6]} c={look.shirt} />
      <Box s={[0.14, 0.08, 0.03]} p={[0.08, 2.24, 0.165]} r={[-0.3, -0.3, -0.6]} c={look.shirt} />
      <mesh position={[0, 2.1, 0]} material={collarMat} castShadow>
        <cylinderGeometry args={[0.215, 0.27, 0.22, 16, 1, true, 0.5, Math.PI * 2 - 1.0]} />
      </mesh>
      {/* Zip: from the collar down to mid-chest, with a metal pull */}
      <Box s={[0.03, 0.34, 0.02]} p={[0, 1.83, 0.432]} r={[-0.14, 0, 0]} c={look.zip} shadow={false} />
      <Box s={[0.045, 0.07, 0.028]} p={[0, 1.64, 0.412]} r={[-0.14, 0, 0]} c="#c3c6cc" metal={0.7} shadow={false} />

      {/* Neck + head */}
      <Cyl s={[0.13, 0.15, 0.3]} p={[0, 2.3, 0]} c={look.skinShade} seg={12} smooth />
      <group position={[0, 2.7, 0]} ref={headRef}>
        <mesh geometry={geo.head} scale={[1, 1, 0.97]} material={mat(look.skin, { smooth: true })} castShadow receiveShadow />
        {look.stubble && (
          <mesh geometry={geo.stubble} scale={[1, 1, 0.97]} material={mat(look.stubbleColor, { smooth: true })} />
        )}
        <Ball s={0.08} scale={[0.55, 1.2, 0.9]} p={[-0.395, -0.02, -0.03]} c={look.skinShade} smooth />
        <Ball s={0.08} scale={[0.55, 1.2, 0.9]} p={[0.395, -0.02, -0.03]} c={look.skinShade} smooth />

        {/* Hair: a cap tilted back so the hairline sits high on the forehead and low at the nape,
            with longer chunky strands on top combed up and back */}
        <mesh geometry={geo.hairTop} scale={[1, 1, 0.97]} material={mat(look.hair)} castShadow />
        <mesh geometry={geo.hairSides} scale={[1, 1, 0.97]} material={mat(look.hair)} castShadow />
        {[-0.25, -0.125, 0, 0.125, 0.25].map((x, i) => (
          <Ball
            key={x}
            s={0.11}
            scale={[1.1, 0.9 - Math.abs(x) * 0.9, 3.1 - Math.abs(x) * 2.2]}
            p={[x + 0.015, 0.45 - Math.abs(x) * 0.3, 0.02]}
            r={[-0.2, x * 0.5 + (i % 2 ? 0.05 : -0.03), x * -1]}
            c={look.hair}
            seg={8}
          />
        ))}
        {/* Front lift */}
        <Ball s={0.125} scale={[2.3, 0.85, 0.95]} p={[0.02, 0.41, 0.3]} r={[0.6, 0, 0.07]} c={look.hair} seg={8} />

        {eyeball(-1, eyeL)}
        {eyeball(1, eyeR)}
        <Box s={[0.14, 0.032, 0.05]} p={[-0.15, 0.162, 0.392]} r={[0, 0, -0.07]} c={look.brows} shadow={false} />
        <Box s={[0.14, 0.032, 0.05]} p={[0.15, 0.162, 0.392]} r={[0, 0, 0.07]} c={look.brows} shadow={false} />
        {/* Small nose, narrow mouth */}
        <Ball s={0.04} scale={[0.8, 1.5, 1]} p={[0, -0.1, 0.378]} c={look.skinShade} smooth shadow={false} />
        <mesh position={[0, -0.08, 0.338]} rotation={[-0.12, 0, Math.PI * 1.5 - 0.38]} material={mat(look.mouth)}>
          <torusGeometry args={[0.17, 0.016, 6, 10, 0.76]} />
        </mesh>
        <Glasses />
      </group>

      <Football position={[0.72, 0.21, 0.45]} />
    </group>
  )
}
