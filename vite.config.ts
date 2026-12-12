import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Fills the __SITE_URL__ placeholder in sitemap.xml / robots.txt / 404.html after the build. */
function siteUrlPlugin(siteUrl: string): Plugin {
  return {
    name: 'site-url',
    apply: 'build',
    closeBundle() {
      for (const file of ['sitemap.xml', 'robots.txt', '404.html']) {
        const path = resolve('dist', file)
        if (existsSync(path)) {
          writeFileSync(path, readFileSync(path, 'utf8').replaceAll('__SITE_URL__', siteUrl))
        }
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || 'https://deydebjit8.github.io').replace(/\/$/, '')
  return {
    // "/" for a user site (<user>.github.io); the deploy workflow sets VITE_BASE=/<repo>/ for project sites.
    base: env.VITE_BASE || '/',
    plugins: [react(), tailwindcss(), siteUrlPlugin(siteUrl)],
    // The footer's first render must match the prerendered HTML, which carries the year of the build (see Footer.tsx).
    define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
    },
  }
})
