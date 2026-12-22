// Post-build smoke test (part of npm run check). Serves dist/ and opens it in real Chrome, then fails on what a visitor
// would notice: script errors, missing sections, sideways scrolling, broken downloads, accessibility violations.
// Needs Chrome: set CHROME_PATH, or have Google Chrome installed (GitHub's ubuntu runners do).
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { base, serveDist } from './serve-dist.mjs'

const SECTIONS = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'certifications', 'contact']
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
const DESKTOP = { viewport: { width: 1440, height: 900 } }
const RUNS = [
  { name: 'phone, dark theme', theme: 'dark', device: PHONE },
  { name: 'phone, light theme', theme: 'light', device: PHONE },
  { name: 'desktop, dark theme', theme: 'dark', device: DESKTOP, interact: true },
  { name: 'desktop, light theme', theme: 'light', device: DESKTOP },
]
const FILES = [
  ['/Debjit_Dey_Resume.pdf', 'application/pdf'],
  ['/robots.txt', 'text/plain'],
  ['/sitemap.xml', 'xml'],
  ['/site.webmanifest', 'json'],
  ['/og-image.jpg', 'image/jpeg'],
  ['/favicon.svg', 'image/svg+xml'],
  ['/apple-touch-icon.png', 'image/png'],
]

const axeSource = readFileSync(join(process.cwd(), 'node_modules/axe-core/axe.min.js'), 'utf8')
const failures = []

function check(where, ok, what) {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}`)
  if (!ok) failures.push(`${where}: ${what}`)
}

async function checkFiles(origin) {
  console.log('== files')
  for (const [path, type] of FILES) {
    const res = await fetch(origin + base + path.slice(1))
    const body = Buffer.from(await res.arrayBuffer())
    const kind = res.headers.get('content-type') ?? ''
    const text = /text|xml|json/.test(kind) ? body.toString('utf8') : ''
    const good =
      res.ok && kind.includes(type) && body.length > 0 && !text.includes('__SITE_URL__') &&
      (type !== 'application/pdf' || body.subarray(0, 4).toString() === '%PDF')
    check('files', good, `${path}: ${res.status} ${kind}, ${body.length} bytes`)
  }
  const html = readFileSync('dist/index.html', 'utf8')
  const left = html.match(/%VITE_[A-Z_]+%|%BASE_URL%|__SITE_URL__/g)
  check('files', !left, `index.html has no unfilled placeholders${left ? ` (${[...new Set(left)].join(', ')})` : ''}`)

  // The page is prerendered (scripts/prerender.mjs): what a crawler or a text-only reader gets without running any
  // script must already hold the whole page, not an empty #root.
  const absent = [...SECTIONS.map((id) => `id="${id}"`), '<h1', '<footer'].filter((piece) => !html.includes(piece))
  const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ')
  check('files', absent.length === 0 && text.length > 6000, `index.html holds the prerendered page without running scripts (${text.length} characters of text${absent.length ? `, missing ${absent.join(', ')}` : ''})`)
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length
  check('files', h1s === 1, `index.html has exactly one <h1> (${h1s})`)
}

async function checkRun(browser, origin, { name, theme, device, interact }) {
  console.log(`== ${name}`)
  const context = await browser.newContext(device)
  await context.addInitScript((t) => {
    try {
      localStorage.setItem('theme', t)
    } catch {
      /* storage blocked: the default theme is used */
    }
  }, theme)
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`console ${m.type()}: ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`script error: ${e.message}`))
  page.on('requestfailed', (r) => problems.push(`request failed: ${r.url()}`))
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`HTTP ${r.status()} ${r.url()}`)
  })

  await page.goto(`${origin}${base}?3d=off`, { waitUntil: 'load' })
  // The sections mount one after another once the first paint is done; the footer is the last of them.
  await page.waitForSelector('footer', { timeout: 20_000 })

  const info = await page.evaluate((ids) => {
    const root = document.documentElement
    return {
      heading: document.querySelector('h1')?.textContent?.trim() ?? '',
      missing: ids.filter((id) => !document.getElementById(id)),
      landmarks: !!document.querySelector('main#main') && !!document.querySelector('nav[aria-label="Primary"]'),
      overflow: root.scrollWidth - root.clientWidth,
      theme: root.dataset.theme,
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      lang: root.lang,
    }
  }, SECTIONS)
  check(name, /Debjit/.test(info.heading), `main heading reads "${info.heading}"`)
  check(name, info.missing.length === 0, `all ${SECTIONS.length} sections are there${info.missing.length ? ` (missing: ${info.missing.join(', ')})` : ''}`)
  check(name, info.landmarks, 'main and primary navigation landmarks exist')
  check(name, info.overflow <= 0, `no sideways scrolling (${info.overflow}px)`)
  check(name, info.theme === theme, `theme is ${info.theme}`)
  check(name, !!info.title && info.description.length > 50 && info.lang === 'en', 'title, description and language are set')

  // Walk down the page so the scroll-in animations have run, then back up, as the accessibility scan expects.
  await page.waitForTimeout(1500)
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(60)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(900)
  await page.evaluate(axeSource)
  const violations = await page.evaluate(async (tags) => {
    const result = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] })
    return result.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`)
  }, AXE_TAGS)
  check(name, violations.length === 0, violations.length ? `accessibility: ${violations.join('; ')}` : 'no accessibility violations (axe, WCAG 2.2 AA)')

  if (interact) {
    await page.locator('nav[aria-label="Primary"] a[href="#projects"]:visible').first().click()
    const landed = await page
      .waitForFunction(() => location.hash === '#projects' && Math.abs(document.getElementById('projects').getBoundingClientRect().top - 80) < 40, null, { timeout: 8000 })
      .then(() => true, () => false)
    check(name, landed, 'the Projects link in the navigation scrolls to the Projects section')
    const other = theme === 'dark' ? 'light' : 'dark'
    await page.locator('button[aria-label^="Switch to"]:visible').first().click()
    check(name, (await page.evaluate(() => document.documentElement.dataset.theme)) === other, `the theme button switches to ${other}`)
  }

  const unique = [...new Set(problems)]
  check(name, unique.length === 0, unique.length ? `console and network: ${unique.slice(0, 5).join('; ')}` : 'no console messages, script errors or failed requests')
  await context.close()
}

const server = await serveDist('dist')
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' })
try {
  await checkFiles(server.origin)
  for (const run of RUNS) await checkRun(browser, server.origin, run)
} finally {
  await browser.close()
  await server.close()
}

console.log(failures.length ? `Smoke test: ${failures.length} FAIL\n - ${failures.join('\n - ')}` : 'Smoke test: ok')
process.exit(failures.length ? 1 : 0)
