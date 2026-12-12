// Lighthouse budget (part of npm run check). Serves dist/ and fails when a score falls below its budget.
// A runner is noisier than a laptop, so a form factor passes when any of up to three runs meets its budget.
// Needs Chrome: set CHROME_PATH, or have Google Chrome installed (GitHub's ubuntu runners do).
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { base, serveDist } from './serve-dist.mjs'

// Scores out of 100. The site scores 100 on all four today; the budget leaves room for noise, not for regressions.
const BUDGET = {
  mobile: { performance: 90, accessibility: 95, 'best-practices': 95, seo: 95 },
  desktop: { performance: 95, accessibility: 95, 'best-practices': 95, seo: 95 },
}
const ATTEMPTS = 3

// Not spawnSync: the page is served from this process, so its event loop has to keep running while Lighthouse loads it.
function runLighthouse(args) {
  return new Promise((done) => {
    const child = spawn(process.execPath, args, { stdio: ['ignore', 'ignore', 'pipe'] })
    let stderr = ''
    child.stderr.on('data', (chunk) => {
      stderr = (stderr + chunk).slice(-2000)
    })
    const timer = setTimeout(() => child.kill('SIGKILL'), 180_000)
    child.on('error', (error) => {
      clearTimeout(timer)
      done({ status: 1, stderr: String(error) })
    })
    child.on('close', (status) => {
      clearTimeout(timer)
      done({ status: status ?? 1, stderr })
    })
  })
}

const lighthouse = join(process.cwd(), 'node_modules/lighthouse/cli/index.js')
const scratch = mkdtempSync(join(tmpdir(), 'lighthouse-'))
const server = await serveDist('dist')
let failed = false

try {
  for (const [form, budget] of Object.entries(BUDGET)) {
    console.log(`== Lighthouse ${form}`)
    let passed = false
    for (let attempt = 1; attempt <= ATTEMPTS && !passed; attempt++) {
      const out = join(scratch, `${form}-${attempt}.json`)
      const run = await runLighthouse([
        lighthouse,
        `${server.origin}${base}`,
        '--output=json',
        `--output-path=${out}`,
        '--quiet',
        '--only-categories=performance,accessibility,best-practices,seo',
        '--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage',
        ...(form === 'desktop' ? ['--preset=desktop'] : []),
      ])
      if (run.status !== 0) {
        const tail = run.stderr.trim().split('\n').slice(-2).join(' | ')
        console.log(`  run ${attempt}: Lighthouse did not finish (${tail})`)
        continue
      }
      const { categories } = JSON.parse(readFileSync(out, 'utf8'))
      const scores = Object.fromEntries(Object.keys(budget).map((id) => [id, Math.round((categories[id]?.score ?? 0) * 100)]))
      const misses = Object.entries(budget).filter(([id, min]) => scores[id] < min).map(([id, min]) => `${id} ${scores[id]} < ${min}`)
      console.log(`  run ${attempt}: ${Object.entries(scores).map(([id, s]) => `${id} ${s}`).join(', ')}${misses.length ? `   <-- ${misses.join('; ')}` : ''}`)
      passed = misses.length === 0
    }
    if (!passed) failed = true
  }
} finally {
  await server.close()
  rmSync(scratch, { recursive: true, force: true })
}

console.log(failed ? 'Lighthouse budget: FAIL' : 'Lighthouse budget: ok')
process.exit(failed ? 1 : 0)
