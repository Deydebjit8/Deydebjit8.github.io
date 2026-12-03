import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useMedia, usePrefersReducedMotion } from '../hooks/useMedia'
import { bindInput, pointer, scroll } from './input'
import { BEAM_FRAG, BEAM_VERT, DUST_FRAG, DUST_VERT } from './shaders'

/**
 * Where the lamp stands and what it points at while each section is on screen, one pose per section.
 * x is multiplied by the screen's aspect ratio. `k` is how bright the lamp is: full over the hero,
 * low behind text that has to be read, strong again on the closing call to action.
 */
interface Pose {
  ox: number
  oy: number
  tx: number
  ty: number
  spread: number
  k: number
}
const POSES: readonly Pose[] = [
  /* home           */ { ox: -1.25, oy: 1.4, tx: 0.58, ty: -0.05, spread: 0.36, k: 0.85 },
  /* about          */ { ox: 0.1, oy: 1.55, tx: -0.4, ty: -0.6, spread: 0.3, k: 0.4 },
  /* experience     */ { ox: -1.35, oy: 0.75, tx: 0.6, ty: -0.25, spread: 0.3, k: 0.34 },
  /* projects       */ { ox: 1.3, oy: 1.45, tx: -0.2, ty: -0.5, spread: 0.34, k: 0.42 },
  /* skills         */ { ox: -0.55, oy: 1.55, tx: 0.2, ty: -0.6, spread: 0.3, k: 0.32 },
  /* education      */ { ox: 1.25, oy: 0.95, tx: -0.4, ty: -0.3, spread: 0.3, k: 0.3 },
  /* certifications */ { ox: -1.25, oy: 1.05, tx: 0.4, ty: -0.4, spread: 0.3, k: 0.3 },
  /* contact        */ { ox: 0, oy: 1.65, tx: 0, ty: -0.45, spread: 0.46, k: 0.5 },
]

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const { lerp, damp } = THREE.MathUtils

/** The pose for a continuous section position. The lamp holds each pose, then moves on late in the section. */
function poseAt(section: number): Pose {
  const last = POSES.length - 1
  const i = Math.min(last, Math.max(0, Math.floor(section)))
  const a = POSES[i]
  const b = POSES[Math.min(last, i + 1)]
  const t = smoothstep(0.55, 1, section - i)
  return {
    ox: lerp(a.ox, b.ox, t),
    oy: lerp(a.oy, b.oy, t),
    tx: lerp(a.tx, b.tx, t),
    ty: lerp(a.ty, b.ty, t),
    spread: lerp(a.spread, b.spread, t),
    k: lerp(a.k, b.k, t),
  }
}

/** Small seeded generator: the dust is the same on every load, which keeps screenshots comparable. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Pure addition onto the page: the canvas stays transparent and only ever adds light. */
const ADD = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const

function Lamp({ count, reduced, mobile }: { count: number; reduced: boolean; mobile: boolean }) {
  const gfx = useMemo(() => {
    // These holders are shared by both materials, so beam and dust always agree about where the light is.
    const shared = {
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uOrigin: { value: new THREE.Vector2(-1.2, 1.3) },
      uAim: { value: new THREE.Vector2(0.8, -0.6) },
      uCos: { value: Math.cos(0.36) },
    }

    const beamGeo = new THREE.PlaneGeometry(2, 2)
    const beamMat = new THREE.ShaderMaterial({
      uniforms: { ...shared, uIntensity: { value: 1 }, uColor: { value: new THREE.Vector3(0.62, 0.72, 1) } },
      vertexShader: BEAM_VERT,
      fragmentShader: BEAM_FRAG,
      ...ADD,
    })

    const rand = rng(11)
    const base = new Float32Array(count * 2)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      base[i * 2] = (rand() * 2 - 1) * 1.15
      base[i * 2 + 1] = (rand() * 2 - 1) * 1.2
      seed[i * 4] = rand()
      seed[i * 4 + 1] = 0.25 + rand() * 0.75
      seed[i * 4 + 2] = rand()
      seed[i * 4 + 3] = Math.pow(rand(), 1.4)
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    dustGeo.setAttribute('aBase', new THREE.BufferAttribute(base, 2))
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        ...shared,
        uScroll: { value: 0 },
        uPx: { value: 1 },
        uShow: { value: 1 },
        uBokeh: { value: mobile ? 0.55 : 1 },
        uPointer: { value: new THREE.Vector2() },
        uColor: { value: new THREE.Vector3(0.84, 0.89, 1) },
      },
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      ...ADD,
    })
    return { shared, beamGeo, beamMat, dustGeo, dustMat }
  }, [count, mobile])

  useEffect(
    () => () => {
      gfx.beamGeo.dispose()
      gfx.beamMat.dispose()
      gfx.dustGeo.dispose()
      gfx.dustMat.dispose()
    },
    [gfx],
  )

  const section = useRef(0)
  const look = useRef({ x: 0, y: 0 })
  const perf = useRef({ t: 0, n: 0, frame: 0, stage: 0 })

  useFrame((state, dt) => {
    const { shared, beamMat, dustMat, dustGeo } = gfx
    const aspect = state.size.width / Math.max(1, state.size.height)

    // Quality watchdog: skip the warm-up frames (shader compile, first paint), then judge in windows of 90 frames.
    const p = perf.current
    p.frame++
    if (p.frame > 20 && p.stage < 2) {
      p.t += dt
      p.n++
      if (p.n >= 90) {
        const avg = p.t / p.n
        p.t = 0
        p.n = 0
        if (p.stage === 0 && avg > 1 / 28) {
          state.setDpr(1)
          dustGeo.setDrawRange(0, Math.floor(count * 0.6))
          p.stage = 1
        } else if (p.stage === 1 && avg > 1 / 18) {
          state.setFrameloop('demand')
          p.stage = 2
        }
      }
    }

    // Reduced motion draws one still frame at the hero pose, a little dimmer.
    section.current = damp(section.current, reduced ? 0 : scroll.section, 3.2, dt)
    look.current.x = damp(look.current.x, mobile || reduced ? 0 : pointer.x, 2.4, dt)
    look.current.y = damp(look.current.y, mobile || reduced ? 0 : pointer.y, 2.4, dt)

    const pose = poseAt(section.current)
    const k = reduced ? pose.k * 0.7 : pose.k
    const ox = pose.ox * aspect + look.current.x * 0.07
    const oy = pose.oy + look.current.y * 0.05
    const dx = pose.tx * aspect - ox
    const dy = pose.ty - oy
    const len = Math.hypot(dx, dy) || 1

    shared.uOrigin.value.set(ox, oy)
    shared.uAim.value.set(dx / len, dy / len)
    shared.uCos.value = Math.cos(pose.spread)
    shared.uAspect.value = aspect
    shared.uTime.value = reduced ? 12 : state.clock.elapsedTime

    beamMat.uniforms.uIntensity.value = k
    const du = dustMat.uniforms
    du.uShow.value = 0.55 + k * 0.55
    du.uPx.value = state.viewport.dpr
    du.uScroll.value = damp(du.uScroll.value as number, reduced ? 0 : (scroll.y / Math.max(1, state.size.height)) * 0.5, 3, dt)
    ;(du.uPointer.value as THREE.Vector2).set(look.current.x, look.current.y)
  })

  return (
    <>
      <mesh geometry={gfx.beamGeo} material={gfx.beamMat} frustumCulled={false} renderOrder={0} />
      <points geometry={gfx.dustGeo} material={gfx.dustMat} frustumCulled={false} renderOrder={1} />
    </>
  )
}

export default function Scene() {
  const mobile = useMedia('(max-width: 767px)')
  const reduced = usePrefersReducedMotion()

  useEffect(() => bindInput(), [])

  return (
    <div className="scene-fade absolute inset-0">
      <Canvas
        flat
        dpr={[1, mobile ? 1 : 1.25]}
        frameloop={reduced ? 'demand' : 'always'}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 5] }}
        style={{ pointerEvents: 'none' }}
      >
        <Lamp count={mobile ? 260 : 620} reduced={reduced} mobile={mobile} />
      </Canvas>
    </div>
  )
}
