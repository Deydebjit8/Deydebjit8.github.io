// Runs after `vite build` and `vite build --ssr`. Renders the page once and writes the markup into dist/index.html,
// so the first HTML already holds the real content (search crawlers, link readers and no-JS fetchers see it) and
// the browser can paint the hero before any script has run. The app then attaches to it with hydrateRoot.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const page = resolve('dist', 'index.html')
const ssrDir = resolve('dist-ssr')
const marker = '<div id="root"></div>'

const html = readFileSync(page, 'utf8')
if (!html.includes(marker)) throw new Error(`prerender: ${marker} not found in dist/index.html`)

const { render } = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href)
// React puts a preload hint for the hero image ahead of the markup. index.html already carries the same hint in <head>.
const app = render().replace(/^(?:<link rel="preload"[^>]*\/>)+/, '')

// A page that came out empty or half-drawn must fail the build, not ship.
for (const needle of ['id="hero-title"', 'id="about"', 'id="experience"', 'id="projects"', 'id="skills"', 'id="education"', 'id="contact"', '<footer']) {
  if (!app.includes(needle)) throw new Error(`prerender: the rendered page has no ${needle}`)
}

writeFileSync(page, html.replace(marker, () => `<div id="root">${app}</div>`))
rmSync(ssrDir, { recursive: true, force: true })
console.log(`prerender: wrote ${(app.length / 1024).toFixed(1)} KB of markup into dist/index.html`)
process.exit(0)
