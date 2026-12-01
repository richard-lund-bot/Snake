// The fixed 3D background: a procedural three.js island (World.tsx) and a camera
// that travels round it as the page scrolls. No model files are loaded.
//
// Scroll → "frame" (same convention as the original glb camera clip):
//   frame 0            hero shot of the character
//   frame 50·k         résumé entry k (k = 1…M, one per FOCUS_POINTS item)
//   last frame         projects section (island overview)
// The camera pose for each of those is a plain keyframe in `KEYS` below.
import { useRef, type MutableRefObject } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, DepthOfField, SMAA } from '@react-three/postprocessing'
import * as THREE from 'three'
import World from './World'
import { FOCUS_POINTS, FRAMES_PER_NODE } from '../data/focusPoints'
import { STATION_AZ, STATION_RING, polar } from './layout'

const POINTS = FOCUS_POINTS as readonly string[]
const M = POINTS.length // number of résumé entries / camera stops
const RESUME_FRAMES = M * FRAMES_PER_NODE
const WORKS_ENTRANCE = 50 // frames spent while the projects screen slides in
const WORKS_FRAMES = 100 // frames from the last résumé stop to the final overview
const TOTAL_FRAMES = RESUME_FRAMES + WORKS_FRAMES
const NODE_LINE = 0.3 // an entry "arrives" when its top reaches 30% of the viewport height

// ---- Camera keyframes -------------------------------------------------------
// az: degrees round the island (0 = front), dist: distance from the island centre,
// height: camera y, target: the point looked at (also the focus point),
// fov: vertical field of view, blur: depth-of-field strength.
interface Key {
  az: number
  dist: number
  height: number
  target: [number, number, number]
  fov: number
  blur: number
}
const HERO: Key = { az: 0, dist: 6.3, height: 2.45, target: [0, 2.12, 0], fov: 30, blur: 3 }
const STATION_VIEW = { azOffset: 16, dist: STATION_RING + 10.5, height: 4.8, targetY: 1.0, fov: 28, blur: 2.2 }
const WORKS: Key = { az: 360, dist: 27, height: 11, target: [0, 0.8, 0], fov: 27, blur: 0.6 }

if (STATION_AZ.length !== M) {
  // One station per résumé entry — keep layout.ts and data/focusPoints.ts in step.
  console.warn(`Scene: ${STATION_AZ.length} stations but ${M} résumé entries`)
}
const KEYS: Key[] = [
  HERO,
  ...POINTS.map((_, i): Key => {
    const az = STATION_AZ[i] ?? (360 / (M + 1)) * (i + 1)
    return {
      az: az + STATION_VIEW.azOffset,
      dist: STATION_VIEW.dist,
      height: STATION_VIEW.height,
      target: polar(az, STATION_RING, STATION_VIEW.targetY),
      fov: STATION_VIEW.fov,
      blur: STATION_VIEW.blur,
    }
  }),
  WORKS,
]

// Vertical gradient sky (a big inside-out sphere around the camera).
function GradientBackground() {
  const top = '#1b3a57'
  const bottom = '#7fb0c4'
  const steep = 1.5
  const uniforms = useRef({
    uTop: { value: new THREE.Color(top) },
    uBottom: { value: new THREE.Color(bottom) },
    uSteep: { value: steep },
  })
  return (
    <mesh scale={200}>
      <sphereGeometry args={[1, 32, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        uniforms={uniforms.current}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uBottom;
          uniform float uSteep;
          varying vec3 vDir;
          void main() {
            float t = clamp(vDir.y * uSteep * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(uBottom, uTop, t), 1.0);
          }
        `}
      />
    </mesh>
  )
}

function Lights() {
  const c = {
    hemiSky: '#dcecff',
    hemiGround: '#5a6b4f',
    hemiIntensity: 1.25,
    keyColor: '#ffe2c4',
    keyIntensity: 2.6,
    keyPos: [9, 14, 8] as [number, number, number],
    fillColor: '#9fc6ff',
    fillIntensity: 0.9,
    fillPos: [-8, 6, -6] as [number, number, number],
  }
  return (
    <>
      <hemisphereLight args={[c.hemiSky, c.hemiGround, c.hemiIntensity]} />
      <directionalLight
        position={c.keyPos}
        intensity={c.keyIntensity}
        color={c.keyColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-15, 15, 15, -15, 1, 50]} />
      </directionalLight>
      <directionalLight position={c.fillPos} intensity={c.fillIntensity} color={c.fillColor} />
    </>
  )
}

// Scroll-driven camera. Writes the focus point, current frame, blur and truck position
// into refs that the post-processing and the world read.
function Rig({
  focusRef,
  blurRef,
  truckAzRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  blurRef: MutableRefObject<number>
  truckAzRef: MutableRefObject<number>
}) {
  const cam = {
    damping: 0.1, // scroll smoothing (smaller = snappier)
    dwell: 0.35, // share of each scroll segment where the camera rests at a stop
    parallax: 2.5, // degrees of mouse parallax round the focus point
    parallaxEase: 0.1,
    desktopShiftX: 0.18, // slide the subject left of centre while the timeline text is on the right
    mobileShiftY: 0.27, // on phones, lift the subject above the text cards instead
    mobilePullback: 1.7,
  }

  const get = useThree((s) => s.get)
  const mouse = useRef({ x: 0, y: 0 })
  const smouse = useRef({ x: 0, y: 0 })
  const isMobile = useRef(
    typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches === true || window.innerWidth <= 640)
  )
  const bound = useRef(false)
  const anchorEls = useRef<(Element | null)[] | null>(null)
  const galleryEl = useRef<HTMLElement | null>(null)
  const frameSmooth = useRef(0)
  const offset = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3())
  const paraEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const paraQuat = useRef(new THREE.Quaternion())

  useFrame((_, dt) => {
    if (!bound.current) {
      bound.current = true
      window.addEventListener('mousemove', (e) => {
        mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
        mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
      })
      window.addEventListener('resize', () => {
        isMobile.current =
          window.matchMedia?.('(pointer: coarse)').matches === true || window.innerWidth <= 640
      })
    }
    const a = 1 - Math.pow(cam.damping, dt)

    // 1) Which résumé entry are we at? Continuous index s: -1 at the top, 0 at entry 1 … M-1.
    if (!anchorEls.current || anchorEls.current.some((el) => !el)) {
      anchorEls.current = POINTS.map((n) => document.querySelector(`[data-point="${n}"]`))
    }
    const els = anchorEls.current
    const d = THREE.MathUtils.clamp(cam.dwell, 0, 0.49)
    const dwell = (t: number) => {
      if (d <= 0) return t
      if (t < d) return 0
      if (t > 1 - d) return 1
      return THREE.MathUtils.smoothstep((t - d) / (1 - 2 * d), 0, 1)
    }
    let sTarget = THREE.MathUtils.clamp(frameSmooth.current / FRAMES_PER_NODE - 1, -1, M - 1)
    if (els.length === M && els.every(Boolean)) {
      const refLine = window.scrollY + window.innerHeight * NODE_LINE
      const tops = els.map((el) => el!.getBoundingClientRect().top + window.scrollY)
      if (refLine <= tops[0]) {
        const heroScroll = Math.max(1, tops[0] - window.innerHeight * NODE_LINE)
        sTarget = -1 + dwell(THREE.MathUtils.clamp(window.scrollY / heroScroll, 0, 1))
      } else if (refLine >= tops[M - 1]) {
        sTarget = M - 1
      } else {
        for (let i = 0; i < M - 1; i++) {
          if (refLine <= tops[i + 1]) {
            const t = (refLine - tops[i]) / Math.max(1, tops[i + 1] - tops[i])
            sTarget = i + dwell(t)
            break
          }
        }
      }
    }

    // 2) Target frame: résumé part, then the projects section (slide-in + first horizontal pan).
    let frameTarget = THREE.MathUtils.clamp((sTarget + 1) * FRAMES_PER_NODE, 0, RESUME_FRAMES)
    if (!galleryEl.current) galleryEl.current = document.querySelector('.wk-gallery')
    if (galleryEl.current) {
      const ih = window.innerHeight
      const rectTop = galleryEl.current.getBoundingClientRect().top
      const range = Math.max(0, galleryEl.current.offsetHeight - ih)
      if (rectTop < ih) {
        const entranceEnd = RESUME_FRAMES + WORKS_ENTRANCE
        if (rectTop > 0) {
          const pA = THREE.MathUtils.clamp(1 - rectTop / ih, 0, 1)
          frameTarget = RESUME_FRAMES + (entranceEnd - RESUME_FRAMES) * pA
        } else {
          const scrolled = THREE.MathUtils.clamp(-rectTop, 0, range)
          const pB = THREE.MathUtils.clamp(scrolled / window.innerWidth, 0, 1)
          frameTarget = entranceEnd + (TOTAL_FRAMES - entranceEnd) * pB
        }
      }
    }
    const smoothOff = THREE.MathUtils.smoothstep(frameTarget, RESUME_FRAMES, RESUME_FRAMES + WORKS_ENTRANCE)
    frameSmooth.current += (frameTarget - frameSmooth.current) * THREE.MathUtils.lerp(a, 1, smoothOff)
    const frame = frameSmooth.current

    // 3) Interpolate between the two neighbouring camera keyframes.
    const u =
      frame <= RESUME_FRAMES
        ? frame / FRAMES_PER_NODE
        : M + (frame - RESUME_FRAMES) / (TOTAL_FRAMES - RESUME_FRAMES)
    const i = Math.min(Math.floor(u), KEYS.length - 2)
    const f = THREE.MathUtils.clamp(u - i, 0, 1)
    const k0 = KEYS[i]
    const k1 = KEYS[i + 1]
    const lerp = THREE.MathUtils.lerp
    const az = THREE.MathUtils.degToRad(lerp(k0.az, k1.az, f))
    const dist = lerp(k0.dist, k1.dist, f)
    const height = lerp(k0.height, k1.height, f)
    const fov = lerp(k0.fov, k1.fov, f)
    target.current.set(
      lerp(k0.target[0], k1.target[0], f),
      lerp(k0.target[1], k1.target[1], f),
      lerp(k0.target[2], k1.target[2], f)
    )
    focusRef.current.copy(target.current)
    blurRef.current = lerp(k0.blur, k1.blur, f)

    // The truck drives round the ring road: parked just before each station, ahead of the camera.
    const truckStops = [STATION_AZ[0] - 40, ...STATION_AZ.map((s) => s - 13), STATION_AZ[M - 1] + 30]
    truckAzRef.current = lerp(truckStops[i], truckStops[i + 1], f)

    // 4) Place the camera, with a little mouse parallax orbiting the focus point.
    const camera = get().camera as THREE.PerspectiveCamera
    const me = 1 - Math.pow(cam.parallaxEase, dt)
    smouse.current.x += (mouse.current.x - smouse.current.x) * me
    smouse.current.y += (mouse.current.y - smouse.current.y) * me
    const ax = THREE.MathUtils.degToRad(cam.parallax)
    paraEuler.current.set(-smouse.current.y * ax * 0.5, -smouse.current.x * ax, 0)
    paraQuat.current.setFromEuler(paraEuler.current)
    offset.current
      .set(Math.sin(az) * dist, height, Math.cos(az) * dist)
      .sub(target.current)
      .applyQuaternion(paraQuat.current)
    camera.position.copy(target.current).add(offset.current)
    camera.lookAt(target.current)

    // 5) Slide the picture so the subject clears the text (lens shift — no perspective change).
    //    On phones the text cards fill the lower screen, so also pull back and lift the subject.
    const size = get().size
    const s = THREE.MathUtils.clamp(frame / FRAMES_PER_NODE - 1, -1, M - 1)
    const w = THREE.MathUtils.smoothstep(s, -0.8, 0)
    if (isMobile.current) {
      camera.position.sub(target.current).multiplyScalar(THREE.MathUtils.lerp(1.15, cam.mobilePullback, w)).add(target.current)
    }
    const shiftX = isMobile.current ? 0 : cam.desktopShiftX * w
    const shiftY = isMobile.current ? cam.mobileShiftY * w : 0
    camera.fov = fov
    camera.setViewOffset(size.width, size.height, shiftX * size.width, shiftY * size.height, size.width, size.height)
  })

  return null
}

// Post-processing: DepthOfField → Bloom → SMAA. The focus follows the camera target,
// which gives the island a miniature, tilt-shift feel.
function Post({
  focusRef,
  blurRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  blurRef: MutableRefObject<number>
}) {
  const post = { bloomIntensity: 0.35, bloomThreshold: 0.9, focusRange: 5 }
  const dofRef = useRef<any>(null)
  useFrame(() => {
    const e = dofRef.current
    if (!e) return
    if (e.target) e.target.copy(focusRef.current)
    e.bokehScale = blurRef.current
  })
  return (
    <EffectComposer multisampling={0} stencilBuffer={false} depthBuffer>
      <DepthOfField ref={dofRef} target={[0, 1.9, 0]} worldFocusRange={post.focusRange} bokehScale={3} height={480} />
      <Bloom mipmapBlur intensity={post.bloomIntensity} luminanceThreshold={post.bloomThreshold} luminanceSmoothing={0.3} />
      <SMAA />
    </EffectComposer>
  )
}

export default function Scene() {
  const focusRef = useRef(new THREE.Vector3(0, 1.9, 0))
  const blurRef = useRef(3)
  const truckAzRef = useRef(STATION_AZ[0] - 40)
  return (
    <>
      <GradientBackground />
      <Lights />
      <World truckAzRef={truckAzRef} />
      <Rig focusRef={focusRef} blurRef={blurRef} truckAzRef={truckAzRef} />
      <Post focusRef={focusRef} blurRef={blurRef} />
    </>
  )
}
