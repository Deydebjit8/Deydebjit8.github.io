import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'

import { useStagesDone } from '../lib/stages'
import { useTheme } from '../lib/theme'

// three + react-three-fiber live in their own chunk and load only after the page is interactive.
const Scene = lazy(() => import('../scene/Scene'))

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

type GpuSupport = 'hardware' | 'software' | 'none'

/** Software renderers (SwiftShader, llvmpipe, …) draw on the CPU: a live 3D scene would stall the page there. */
const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render/i

function gpuSupport(): GpuSupport {
  try {
    const canvas = document.createElement('canvas')
    // three.js has needed WebGL 2 since r163, so a WebGL 1-only browser gets the CSS backdrop instead.
    const gl = canvas.getContext('webgl2') as WebGL2RenderingContext | null
    if (!gl) return 'none'
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return SOFTWARE_GL.test(renderer) ? 'software' : 'hardware'
  } catch {
    return 'none'
  }
}

/** Asks a worker first: starting the GPU process costs tens of milliseconds on a phone, and the main thread should not pay. */
function probeInWorker(): Promise<GpuSupport | null> {
  return new Promise((resolve) => {
    if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function') return resolve(null)
    let worker: Worker
    try {
      worker = new Worker(new URL('../lib/gpuProbe.worker.ts', import.meta.url))
    } catch {
      return resolve(null)
    }
    const done = (result: GpuSupport | null) => {
      window.clearTimeout(timer)
      worker.terminate()
      resolve(result)
    }
    const timer = window.setTimeout(() => done(null), 2500)
    worker.onmessage = (e: MessageEvent<{ ok: boolean; renderer?: string }>) =>
      done(e.data.ok ? (SOFTWARE_GL.test(e.data.renderer ?? '') ? 'software' : 'hardware') : null)
    worker.onerror = () => done(null)
    worker.postMessage(0)
  })
}

/** A worker that says "WebGL 2 is here" is believed; any other answer is double-checked on the main thread. */
async function detectGpu(): Promise<GpuSupport> {
  return (await probeInWorker()) ?? gpuSupport()
}

/**
 * Decides when (and whether) to mount the 3D scene.
 * It is skipped for data-saver mode, missing WebGL and software rendering; the CSS backdrop stays.
 * `?3d=on` forces it for testing, `?3d=off` removes it.
 */
function useSceneGate(ready: boolean): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!ready) return
    const flag = new URLSearchParams(window.location.search).get('3d')
    if (flag === 'off') return
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (flag !== 'on' && conn?.saveData) return
    let cancelled = false
    let cancelStart = () => {}
    void detectGpu().then((support) => {
      if (cancelled || support === 'none') return
      if (flag !== 'on' && support === 'software') return
      const start = () => setOn(true)
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(start, { timeout: 2000 })
        cancelStart = () => window.cancelIdleCallback(id)
      } else {
        const id = window.setTimeout(start, 900)
        cancelStart = () => window.clearTimeout(id)
      }
    })
    return () => {
      cancelled = true
      cancelStart()
    }
  }, [ready])
  return on
}

/** Fixed background: CSS ambient light first, WebGL graph on top once it is ready. */
export function Backdrop() {
  // Probing for WebGL and fetching three.js wait until every section is on the page (lib/stages.ts).
  const gate = useSceneGate(useStagesDone())
  const theme = useTheme()
  // The 3D scene is light drawn on black; on paper it would read as smudges, so the light theme keeps the CSS backdrop.
  const on = gate && theme === 'dark'
  return (
    <div aria-hidden="true" className="backdrop-fixed pointer-events-none z-0">
      <div className="backdrop-ambient absolute inset-0" />
      {on ? (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </SceneBoundary>
      ) : null}
      <div className="scene-vignette absolute inset-0" />
    </div>
  )
}
