// World layout shared by the camera rig (Scene.tsx) and the diorama (World.tsx).
//
// The world is a small round island. The character stands on a football pitch in
// the middle; the résumé stops ("stations") sit on a ring around it. Angles are
// azimuths in degrees, measured clockwise from +z (the side facing the hero camera).
import * as THREE from 'three'

/** Radius of the ring the stations stand on. */
export const STATION_RING = 7
/** Radius of the ring road the truck drives on. */
export const ROAD_RING = 9.6
/** Island radius. */
export const ISLAND_RADIUS = 11.4

/** One azimuth per résumé entry, in entry order (see data/focusPoints.ts). */
export const STATION_AZ = [55, 117.5, 180, 242.5, 305] as const

/** Polar → world position on the island plane. */
export function polar(azDeg: number, radius: number, y = 0): [number, number, number] {
  const a = THREE.MathUtils.degToRad(azDeg)
  return [Math.sin(a) * radius, y, Math.cos(a) * radius]
}

/** Y-rotation that turns a group's local +z to face outwards from the island centre. */
export function facingOut(azDeg: number): number {
  return THREE.MathUtils.degToRad(azDeg)
}
