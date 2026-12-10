// Runs in a Web Worker. Opens a throwaway WebGL 2 context and reports what renders it, so that the main thread
// never pays for starting the GPU process just to find out whether the 3D backdrop is worth loading.
const scope = self as unknown as { onmessage: (() => void) | null; postMessage: (message: unknown) => void }

scope.onmessage = () => {
  try {
    const gl = new OffscreenCanvas(1, 1).getContext('webgl2') as WebGL2RenderingContext | null
    if (!gl) {
      scope.postMessage({ ok: false })
      return
    }
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    scope.postMessage({ ok: true, renderer })
  } catch {
    scope.postMessage({ ok: false })
  }
}
