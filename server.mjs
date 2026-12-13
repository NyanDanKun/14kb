// Node.js 24.15.0. Run locally with "npm start".
// Set LEAGUE_DATA to a persistent private directory outside the web root.
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join, resolve, relative, isAbsolute, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { brotliCompress, gzip, constants } from 'node:zlib'

const quality = { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }
const brotli = promisify(brotliCompress)
const zip = promisify(gzip)
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const pages = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'],
  ['/room.html', 'room.html'], ['/favicon.svg', 'favicon.svg']
])
const budget = 434_000
const maxUpload = 6_000_000

class RequestError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
function reject(status, message) {
  throw new RequestError(status, message)
}
function json(res, status, body) {
  const bytes = Buffer.from(JSON.stringify(body))
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': bytes.length, 'Cache-Control': 'no-store'
  })
  res.end(res.req.method === 'HEAD' ? undefined : bytes)
}

// Cache one set of representations per allowed file. Never use a request path as a filename.
function staticFiles(dir) {
  const cache = new Map()
  return async name => {
    const file = join(dir, name)
    const info = await stat(file)
    const key = [info.ino, info.mtimeMs, info.ctimeMs, info.size].join(':')
    const previous = cache.get(name)
    if (previous?.key === key) return previous.ready
    const ready = readFile(file).then(async identity => {
      const [br, gzip] = await Promise.all([brotli(identity, quality), zip(identity)])
      return { identity, br, gzip, hash: sha(identity) }
    })
    cache.set(name, {key, ready})
    try { return await ready }
    catch (err) {
      if (cache.get(name)?.ready === ready) cache.delete(name)
      throw err
    }
  }
}

function encoding(header = '') {
  const accepted = new Map()
  for (const token of header.toLowerCase().split(',')) {
    const [name, q] = token.trim().split(/\s*;\s*q\s*=\s*/)
    accepted.set(name, q === undefined ? 1 : Number(q))
  }
  const score = key => accepted.get(key) ?? accepted.get('*') ?? 0
  const codecs = ['br', 'gzip'].sort((a, b) => score(b) - score(a))
  const best = score(codecs[0])
  if (best > 0 && best >= (accepted.get('identity') ?? 0)) return codecs[0]
  if ((accepted.get('identity') ?? accepted.get('*')) === 0) reject(406, 'Нет подходящей кодировки.')
  return 'identity'
}

function serve(res, name, files) {
  const {headers, method} = res.req
  const codec = encoding(headers['accept-encoding'])
  const bytes = files[codec]
  const etag = '"' + files.hash + '-' + codec + '"'
  res.setHeader('Vary', 'Accept-Encoding')
  res.setHeader('ETag', etag)
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, no-transform')
  if (headers['if-none-match'] === etag) {
    res.writeHead(304)
    return res.end()
  }
  if (codec !== 'identity') res.setHeader('Content-Encoding', codec)
  res.writeHead(200, {
    'Content-Type': name.endsWith('.svg') ? 'image/svg+xml' : 'text/html; charset=utf-8',
    'Content-Length': bytes.length
  })
  res.end(method === 'HEAD' ? undefined : bytes)
}

async function readBody(req, limit) {
  const tooLarge = limit === maxUpload ? 'Файл больше 6 МБ.' : 'Заявка слишком большая.'
  if (Number(req.headers['content-length']) > limit) reject(413, tooLarge)
  let size = 0
  const chunks = []
  for await (const chunk of req.iterator({destroyOnReturn: false})) {
    size += chunk.length
    if (size > limit) reject(413, tooLarge)
    chunks.push(chunk)
  }
  if (!size) reject(400, 'Нечего отправлять. Проверьте содержимое.')
  return Buffer.concat(chunks, size)
}

function projectURL(value, source) {
  const message = source
    ? 'Откройте index.html на GitHub, нажмите Y и вставьте ссылку на файл в конкретном коммите.'
    : 'Укажите ссылку на демо вида https://имя.github.io/проект/.'
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!/^https:\/\//i.test(raw) || raw.length > 2048 || /[\s<>"\\\p{Cc}]/u.test(raw)) reject(400, message)
  let url, parts
  try {
    url = new URL(raw)
    parts = url.pathname.slice(1).split('/').map(decodeURIComponent)
  } catch { reject(400, message) }
  if (url.username || url.password || url.port || url.href.length > 2048) reject(400, message)
  if (!source) {
    if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.github\.io$/.test(url.hostname)) reject(400, message)
    return url.href
  }
  const [owner, repo, type, commit, ...path] = parts
  if (url.hostname !== 'github.com' || type !== 'blob'
      || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(owner)
      || !/^[a-z0-9._-]{1,100}$/i.test(repo)
      || !/^[a-f0-9]{40}$/i.test(commit) || path.at(-1) !== 'index.html'
      || path.some(p => !p || /[<>/\\\p{Cc}]/u.test(p))) reject(400, message)
  // Remove line anchors and viewing preferences. Keep the path's case inside the repository.
  return 'https://github.com/' + [owner, repo, type, commit].join('/').toLowerCase()
    + '/' + path.map(encodeURIComponent).join('/')
}

function submission(bytes) {
  let obj
  try { obj = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes)) }
  catch { reject(400, 'Проверьте формат заявки.') }
  function field(key, label, max) {
    const value = typeof obj?.[key] === 'string' ? obj[key].trim() : ''
    if (!value || value.length > max || /[<>\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(value.replace(/[\n\r\t]/g, ''))) {
      reject(400, 'Поле «' + label + '» должно содержать от 1 до ' + max + ' символов без HTML.')
    }
    return value.replace(/\s+/g, ' ')
  }
  return {
    title: field('title', 'Название', 100),
    author: field('author', 'Автор', 80),
    gesture: field('gesture', 'Что сделать', 300),
    demo: projectURL(obj.demo, false),
    source: projectURL(obj.source, true)
  }
}

export function createLeagueServer({
  publicDir = join(import.meta.dirname, 'dist'),
  dataDir = process.env.LEAGUE_DATA || join(import.meta.dirname, 'data')
} = {}) {
  const publicPath = resolve(publicDir)
  const privatePath = resolve(dataDir)
  const sub = relative(publicPath, privatePath)
  if (!isAbsolute(sub) && sub !== '..' && !sub.startsWith('..' + sep)) {
    throw new Error('LEAGUE_DATA должен указывать на папку вне public.')
  }
  const assets = staticFiles(publicPath)
  const clients = new Map()
  let compressing = 0
  const server = createServer({requestTimeout: 60_000, headersTimeout: 15_000}, async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    try {
      const path = req.url.split('?')[0]
      const page = pages.get(path)
      if (page || path === '/api/status') {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.setHeader('Allow', 'GET, HEAD')
          reject(405, 'Используйте GET или HEAD.')
        }
        if (!page) return json(res, 200, {ok:true})
        return serve(res, page, await assets(page))
      }
      const measure = path === '/api/measure'
      if (!measure && path !== '/api/submit') reject(404, 'Страница не найдена.')
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST')
        reject(405, 'Используйте POST.')
      }
      const site = req.headers['sec-fetch-site']
      if (site && site !== 'same-origin') reject(403, 'Откройте форму на сайте лиги.')
      const type = req.headers['content-type']?.split(';')[0].trim().toLowerCase()
      if (type !== (measure ? 'application/octet-stream' : 'application/json')
          || !['identity', undefined].includes(req.headers['content-encoding'])) {
        reject(415, measure ? 'Передайте исходный HTML без сжатия.' : 'Передайте заявку в формате JSON.')
      }
      const key = req.socket.remoteAddress
      const now = Date.now()
      if (!clients.has(key) && clients.size >= 8192) reject(429, 'Много запросов. Попробуйте через минуту.')
      const counter = clients.get(key) ?? {measure:0, submit:0, until:now + 60_000}
      if (counter.until <= now) Object.assign(counter, {measure:0, submit:0, until:now + 60_000})
      clients.set(key, counter)
      if (measure ? ++counter.measure > 20 : ++counter.submit > 8) {
        res.setHeader('Retry-After', String(Math.ceil((counter.until - now) / 1000)))
        reject(429, 'Слишком много запросов. Попробуйте через минуту.')
      }
      if (measure) {
        if (compressing >= 2) {
          res.setHeader('Retry-After', '5')
          reject(503, 'Обе проверки заняты. Попробуйте через несколько секунд.')
        }
        compressing++
        try {
          const bytes = await readBody(req, maxUpload)
          const compressed = await brotli(bytes, quality)
          return json(res, 200, {
            raw: bytes.length, bytes: compressed.length,
            remaining: budget - compressed.length, sha256: sha(bytes)
          })
        } finally { compressing-- }
      }
      const project = submission(await readBody(req, 16_384))
      const id = sha(project.source).slice(0,16)
      await mkdir(privatePath, {recursive:true, mode:0o700})
      const record = {id, receivedAt:new Date().toISOString(), ...project}
      try {
        await writeFile(join(privatePath, id + '.json'), JSON.stringify(record, null, 2) + '\n',
          {flag:'wx', mode:0o600, flush:true})
      } catch (err) {
        if (err.code === 'EEXIST') reject(409, 'Эта версия уже отправлена на модерацию.')
        throw err
      }
      return json(res, 201, {id})
    } catch (err) {
      if (res.destroyed || res.headersSent) return
      // Drain rejected bodies without buffering. Closing mid-upload may hide the 413 response.
      if (!req.complete) req.resume()
      if (err instanceof RequestError) return json(res, err.status, {error:err.message})
      if (err.code === 'ENOENT' && req.method !== 'POST') return json(res, 404, {error:'Страница не найдена.'})
      console.error('League API error', err.code || err.name)
      json(res, 500, {error:'Сервер не смог обработать запрос. Повторите позже.'})
    }
  })
  const cleanup = setInterval(() => {
    const now = Date.now()
    for (const [key, client] of clients) if (client.until <= now) clients.delete(key)
  }, 60_000).unref()
  server.on('close', () => clearInterval(cleanup))
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const host = '127.0.0.1'
  const port = Number(process.env.PORT ?? '14142')
  const server = createLeagueServer()
  server.listen(port, host, () => console.log('Local 14KB preview on http://' + host + ':' + server.address().port))
}
