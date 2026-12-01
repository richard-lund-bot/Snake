// Small building blocks for the low-poly diorama: cached flat-shaded materials
// and one-line box / cylinder / sphere / cone meshes.
import type { ReactNode } from 'react'
import * as THREE from 'three'

type V3 = [number, number, number]

const cache = new Map<string, THREE.MeshStandardMaterial>()

/** Shared material per colour (+ optional emissive glow). */
export function mat(color: string, opts: { emissive?: number; smooth?: boolean; metal?: number } = {}) {
  const key = `${color}|${opts.emissive ?? 0}|${opts.smooth ? 1 : 0}|${opts.metal ?? 0}`
  let m = cache.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.metal ? 0.35 : 0.82,
      metalness: opts.metal ?? 0,
      flatShading: !opts.smooth,
    })
    if (opts.emissive) {
      m.emissive = new THREE.Color(color)
      m.emissiveIntensity = opts.emissive
    }
    cache.set(key, m)
  }
  return m
}

interface PartProps {
  /** position */
  p?: V3
  /** rotation (radians) */
  r?: V3
  /** colour */
  c: string
  emissive?: number
  smooth?: boolean
  metal?: number
  shadow?: boolean
  name?: string
  children?: ReactNode
}

function common({ p, r, c, emissive, smooth, metal, shadow = true, name }: PartProps) {
  return {
    position: p,
    rotation: r,
    name,
    castShadow: shadow,
    receiveShadow: shadow,
    material: mat(c, { emissive, smooth, metal }),
  }
}

/** Box: s = [width, height, depth]. */
export function Box({ s, children, ...rest }: PartProps & { s: V3 }) {
  return (
    <mesh {...common(rest)}>
      <boxGeometry args={s} />
      {children}
    </mesh>
  )
}

/** Cylinder: s = [radiusTop, radiusBottom, height], seg = radial segments. */
export function Cyl({ s, seg = 12, children, ...rest }: PartProps & { s: V3; seg?: number }) {
  return (
    <mesh {...common(rest)}>
      <cylinderGeometry args={[s[0], s[1], s[2], seg]} />
      {children}
    </mesh>
  )
}

/** Sphere: s = radius; scale squashes it. */
export function Ball({
  s,
  scale,
  seg = 14,
  children,
  ...rest
}: PartProps & { s: number; scale?: V3; seg?: number }) {
  return (
    <mesh {...common(rest)} scale={scale}>
      <sphereGeometry args={[s, seg, Math.max(6, Math.round(seg * 0.7))]} />
      {children}
    </mesh>
  )
}

/** Cone: s = [radius, height]. */
export function Cone({ s, seg = 7, ...rest }: PartProps & { s: [number, number]; seg?: number }) {
  return (
    <mesh {...common(rest)}>
      <coneGeometry args={[s[0], s[1], seg]} />
    </mesh>
  )
}
