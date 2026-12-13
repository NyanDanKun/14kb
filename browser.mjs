// node browser.mjs  •  проверка собственной сборки без запуска рабочего сервера
import { chromium } from 'playwright'
import sharp from 'sharp'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { brotliCompressSync, brotliDecompressSync, constants, gzipSync, gunzipSync } from 'node:zlib'

const root = import.meta.dirname
const file = process.argv[2] ? resolve(process.argv[2]) : resolve(root, 'index.html')
const out = resolve(root, 'checks')
const html = await readFile(file)
const br = brotliCompressSync(html, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })
const gz = gzipSync(html, { level: 6 })
const prefix = Math.min(14000, br.length)
const digest = buf => createHash('sha256').update(buf).digest('hex')
const report = {
  node: process.version, brotliVersion: process.versions.brotli, brotliQuality: 11,
  htmlBytes: html.length, brotliBytes: br.length, gzip6Bytes: gz.length,
  sha256: digest(html), brotliSha256: digest(br), gzip6Sha256: digest(gz),
  roundTrip: brotliDecompressSync(br).equals(html) && gunzipSync(gz).equals(html),
  budget: 434000, remaining: 434000 - br.length, bytesAtFirstFrame: prefix,
  method: 'Local HTTP/1.1, same-origin viewport iframe. One Brotli stream held open after 14,000 body bytes unless the whole file fits. Screenshots from Chromium compositor. Touch viewport is emulated. API status stubbed. A nonblank screenshot still needs visual review.',
  tests: []
}
await mkdir(out, { recursive: true })

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--enable-unsafe-swiftshader']
})
report.chromium = browser.version()

async function run(name, width, height, mobile) {
  const check = { name, width, height, mobile, errors: [], requests: [], external: [] }
  report.tests.push(check)
  const sent = Promise.withResolvers(), gate = Promise.withResolvers()
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname
    check.requests.push(path)
    res.setHeader('Cache-Control', 'no-store')
    if (path === '/_frame') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{display:block;width:100vw;height:100dvh;border:0}</style><body><iframe></iframe>')
    }
    if (path === '/api/status') {
      res.setHeader('Content-Type', 'application/json')
      return res.end('{"ok":true}')
    }
    if (path === '/favicon.ico' || path === '/favicon.svg') {
      res.writeHead(204)
      return res.end()
    }
    if (path !== '/') {
      res.writeHead(404)
      return res.end()
    }
    res.writeHead(200, {
      'Content-Encoding': 'br', 'Content-Length': br.length,
      'Content-Type': 'text/html; charset=utf-8'
    })
    if (prefix === br.length) return res.end(br, () => sent.resolve())
    res.write(br.subarray(0, prefix), () => sent.resolve())
    await gate.promise
    res.end(br.subarray(prefix))
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: 'block'
  })
  page.on('pageerror', err => check.errors.push(err.message.slice(0, 250)))
  page.on('console', msg => {
    if (msg.type() === 'error') check.errors.push(msg.text().slice(0, 250))
  })
  // Block any off-origin requests while keeping the measured response streaming.
  await page.route(url => /^https?:$/.test(url.protocol) && url.origin !== origin, route => {
    const url = new URL(route.request().url())
    check.external.push(url.origin + url.pathname)
    return route.abort()
  })
  const cdp = await page.context().newCDPSession(page)
  async function capture(stage) {
    const state = await page.evaluate(() => {
      const frame = document.querySelector('iframe')
      const doc = frame.contentDocument, win = frame.contentWindow
      const nav = win.performance.getEntriesByType('navigation')[0]
      return {
        url: win.location.pathname, readyState: doc.readyState, body: !!doc.body,
        heading: doc.querySelector('h1')?.textContent.trim().slice(0, 100) || null,
        viewport: [win.innerWidth, win.innerHeight],
        scrollWidth: doc.documentElement?.scrollWidth,
        overflowX: (doc.documentElement?.scrollWidth || 0) > frame.clientWidth,
        fcpMs: win.performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
        encodedBodySize: nav?.encodedBodySize, decodedBodySize: nav?.decodedBodySize
      }
    })
    const photo = await cdp.send('Page.captureScreenshot', { format: 'png' })
    const image = Buffer.from(photo.data, 'base64')
    state.image = name + '-' + stage + '.png'
    await writeFile(resolve(out, state.image), image)
    const { channels } = await sharp(image).stats()
    state.rgbDeviation = channels.slice(0, 3).map(c => Number(c.stdev.toFixed(2)))
    state.nonBlank = state.rgbDeviation.some(n => n > 0)
    return state
  }
  let timeout
  try {
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await page.goto(origin + '/_frame')
    await page.evaluate(() => { document.querySelector('iframe').src = '/' })
    await Promise.race([sent.promise, new Promise((_, reject) => {
      timeout = setTimeout(() => reject(Error('No response for the first frame')), 8000)
    })])
    const start = performance.now()
    await sleep(800)
    check.first = await capture('first')
    check.holdMs = br.length > prefix ? Math.round(performance.now() - start) : 0
    gate.resolve()
    await page.waitForFunction(() => {
      const doc = document.querySelector('iframe').contentDocument
      return doc.URL !== 'about:blank' && doc.readyState === 'complete'
    }, null, { timeout: 30000 })
    const content = page.frameLocator('iframe')
    await content.locator('.stop:nth-child(5)').waitFor({ state: 'attached', timeout: 30000 })
    await sleep(550)
    check.full = await capture('full')
    // Exercise the real control once the response is complete.
    const action = mobile ? 'tap' : 'click'
    await content.locator('.stop:nth-child(5)')[action]({ timeout: 7000 })
    const total = await content.locator('#trip').innerText()
    check.interaction = { action, total }
    if (!total.includes('434')) check.errors.push('The bus control did not change the total')
    if (br.length > prefix && check.first.readyState !== 'loading') check.errors.push('Response completed before release')
    if (!check.first.nonBlank || check.first.url !== '/') check.errors.push('First frame is blank or has not loaded')
    if (!check.full.nonBlank || check.full.overflowX) check.errors.push('Blank or overflowing page')
    if (check.full.encodedBodySize !== br.length || check.full.decodedBodySize !== html.length) check.errors.push('Browser byte count mismatch')
    if (check.requests.filter(p => p === '/').length !== 1) check.errors.push('Expected exactly one document request')
  } catch (err) {
    check.errors.push(err.message.slice(0, 300))
  } finally {
    clearTimeout(timeout)
    gate.resolve()
    server.close()
    server.closeAllConnections()
    await page.close()
  }
  console.log(name, JSON.stringify({
    first: check.first?.nonBlank, full: check.full?.nonBlank, overflow: check.full?.overflowX,
    encoded: check.full?.encodedBodySize, errors: check.errors, external: check.external
  }))
}

try {
  console.log({ html: html.length, brotli: br.length, gzip: gz.length, remaining: report.remaining, sha256: report.sha256 })
  await run('desktop', 1440, 900, false)
  await run('phone', 390, 844, true)
} finally {
  await browser.close()
  report.ok = report.roundTrip && report.remaining >= 0 && report.tests.length === 2 &&
    report.tests.every(test => test.full && !test.errors.length && !test.external.length)
  await writeFile(resolve(out, 'report.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(report.ok ? 'OK' : 'CHECK', out)
  if (!report.ok) process.exitCode = 2
}
