// A small static server for dist/, shared by the checks (npm run check).
// It gzips text the way GitHub Pages does, so transfer sizes, and with them Lighthouse's timings, match the live site.
// The site URL baked into the build (canonical link, Open Graph tags, sitemap) is swapped for the local address,
// so the checks judge the page as it will look at its real address.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
}
/** Where the site is served: "/" for <owner>.github.io, "/<repo>/" for a project site (the deploy workflow sets VITE_BASE). */
export const base = `/${(process.env.VITE_BASE || '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')

const REWRITE = new Set(['.html', '.json', '.webmanifest', '.xml', '.txt'])
const GZIP = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.xml', '.txt', '.svg'])

/** Serves `dir` on 127.0.0.1. `port` 0 picks a free one. Resolves to { origin, close }. */
export function serveDist(dir = 'dist', { port = 0, siteUrl = process.env.VITE_SITE_URL || 'https://deydebjit8.github.io' } = {}) {
  const root = resolve(dir)
  const cache = new Map()
  let origin = ''

  const load = (file, ext) => {
    let entry = cache.get(file)
    if (!entry) {
      let body = readFileSync(file)
      if (REWRITE.has(ext)) body = Buffer.from(body.toString('utf8').replaceAll(siteUrl, origin + base.replace(/\/$/, '')))
      entry = { body, gzip: GZIP.has(ext) ? gzipSync(body, { level: 9 }) : null }
      cache.set(file, entry)
    }
    return entry
  }

  const server = createServer((req, res) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
    } catch {
      res.writeHead(400).end()
      return
    }
    // Like GitHub Pages, nothing is served outside the base path.
    pathname = pathname.startsWith(base) ? `/${pathname.slice(base.length)}` : '/outside-the-base-path'
    let file = resolve(root, normalize(pathname).replace(/^[/\\]+/, ''))
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end()
      return
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
    let status = 200
    if (!existsSync(file)) {
      // GitHub Pages answers a missing page with the site's own 404.html.
      status = 404
      file = join(root, '404.html')
      if (!existsSync(file)) {
        res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found')
        return
      }
    }
    const ext = extname(file).toLowerCase()
    const { body, gzip } = load(file, ext)
    const headers = { 'content-type': TYPES[ext] ?? 'application/octet-stream', 'cache-control': 'public, max-age=600' }
    if (gzip && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''))) {
      res.writeHead(status, { ...headers, 'content-encoding': 'gzip', 'content-length': gzip.length, vary: 'Accept-Encoding' })
      res.end(gzip)
    } else {
      res.writeHead(status, { ...headers, 'content-length': body.length })
      res.end(body)
    }
  })

  return new Promise((done, fail) => {
    server.once('error', fail)
    server.listen(port, '127.0.0.1', () => {
      origin = `http://127.0.0.1:${server.address().port}`
      done({ origin, close: () => new Promise((closed) => server.close(() => closed())) })
    })
  })
}
