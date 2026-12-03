import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'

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

/**
 * Decides when (and whether) to mount the 3D scene.
 * It is skipped for data-saver mode, missing WebGL and software rendering; the CSS backdrop stays.
 * `?3d=on` forces it for testing, `?3d=off` removes it.
 */
function useSceneGate(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const flag = new URLSearchParams(window.location.search).get('3d')
    if (flag === 'off') return
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const support = gpuSupport()
    if (support === 'none') return
    if (flag !== 'on' && (conn?.saveData || support === 'software')) return
    const start = () => setOn(true)
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(start, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(start, 900)
    return () => window.clearTimeout(id)
  }, [])
  return on
}

/** Fixed background: CSS ambient light first, WebGL graph on top once it is ready. */
export function Backdrop() {
  const gate = useSceneGate()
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
