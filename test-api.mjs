// Run with node --test test-api.mjs. No production writes or external network requests.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises'
import { request } from 'node:http'
import { join, dirname, basename, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createHash } from 'node:crypto'
import { brotliCompressSync, gunzipSync } from 'node:zlib'
import { createLeagueServer } from './server.mjs'

const project = {
  title: 'Первая сцена',
  author: 'Автор',
  gesture: 'Потяните за ручку',
  demo: 'https://Example.github.io/sample/',
  source: 'https://github.com/Example/Sample/blob/' + 'a'.repeat(40) + '/web/index.html'
}
const binary = {'content-type':'application/octet-stream'}
const json = {'content-type':'application/json'}

test('League server', async t => {
  const base = resolve(tmpdir())
  const dir = await mkdtemp(join(base, 'league-test-'))
  t.after(async () => {
    assert.equal(dirname(dir), base)
    assert.ok(basename(dir).startsWith('league-test-'))
    await rm(dir, {recursive:true, force:true})
  })
  const publicDir = join(dir, 'public')
  const dataDir = join(dir, 'private')
  await mkdir(publicDir)
  const index = Buffer.from('<!doctype html><h1>Лига 14 КБ</h1>' + 'тест'.repeat(2000))
  await writeFile(join(publicDir, 'index.html'), index)
  await writeFile(join(publicDir, 'room.html'), '<h1>Room</h1>')
  await writeFile(join(publicDir, 'favicon.svg'), '<svg/>')
  await writeFile(join(publicDir, 'hidden.txt'), 'private')
  assert.throws(() => createLeagueServer({publicDir, dataDir:join(publicDir, 'data')}))

  // Port 0 asks the OS for an unused port.
  const server = createLeagueServer({publicDir, dataDir})
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise(resolve => server.close(resolve)))
  const url = 'http://127.0.0.1:' + server.address().port
  function get(path, headers = {}, method = 'GET') {
    return new Promise((resolve, reject) => {
      request(url + path, {method, headers}, res => {
        const chunks = []
        res.on('error', reject)
        res.on('data', chunk => chunks.push(chunk))
        res.on('end', () => resolve({status:res.statusCode, headers:res.headers, data:Buffer.concat(chunks)}))
      }).on('error', reject).end()
    })
  }
  async function post(path, body, headers, expected) {
    const res = await fetch(url + path, {method:'POST', headers, body})
    const result = await res.json()
    assert.equal(res.status, expected, JSON.stringify(result))
    if (expected >= 400) assert.ok(result.error)
    return result
  }
  const submit = (overrides, code) => post('/api/submit', JSON.stringify({...project, ...overrides}), json, code)

  await t.test('GET, HEAD, exact Brotli bytes, gzip, cache and whitelist', async () => {
    const status = await get('/api/status')
    assert.deepEqual(JSON.parse(status.data), {ok:true})
    assert.deepEqual((await get('/')).data, index)
    const br = await get('/index.html?x=1', {'accept-encoding':'gzip, br'})
    assert.deepEqual(br.data, brotliCompressSync(index))
    assert.equal(br.headers['content-encoding'], 'br')
    assert.equal(br.headers.vary, 'Accept-Encoding')
    const cached = await get('/', {'accept-encoding':'br', 'if-none-match':br.headers.etag})
    assert.equal(cached.status, 304)
    const head = await get('/', {'accept-encoding':'br'}, 'HEAD')
    assert.equal(head.data.length, 0)
    assert.equal(Number(head.headers['content-length']), br.data.length)
    const gz = await get('/', {'accept-encoding':'br;q=0, gzip'})
    assert.deepEqual(gunzipSync(gz.data), index)
    assert.equal((await get('/', {'accept-encoding':'*;q=0'})).status, 406)
    assert.equal((await get('/favicon.svg')).headers['content-type'], 'image/svg+xml')
    assert.equal((await get('/room.html')).status, 200)
    for (const path of ['/hidden.txt', '/server.mjs', '/private/a.json', '/data/']) {
      assert.equal((await get(path)).status, 404)
    }
    await writeFile(join(publicDir, 'index.html'), 'updated')
    assert.equal((await get('/')).data.toString(), 'updated')
  })

  await t.test('measure counts exact source bytes, rejects empty/oversized payloads and never persists input', async () => {
    const measured = await post('/api/measure', index, binary, 200)
    const size = brotliCompressSync(index).length
    assert.deepEqual(measured, {
      raw:index.length, bytes:size, remaining:434000-size, sha256:createHash('sha256').update(index).digest('hex')
    })
    await post('/api/measure', '', binary, 400)
    await post('/api/measure', 'test', json, 415)
    await post('/api/measure', Buffer.alloc(6_000_001), binary, 413)
    await assert.rejects(readdir(dataDir), {code:'ENOENT'})
    assert.equal((await get('/api/measure')).status, 405)
  })

  await t.test('JSON validation, persistent moderation only, duplicate and rate limits', async () => {
    await post('/api/submit', '{', json, 400)
    await submit({demo:'https://example.github.io.evil.invalid/sample/'}, 400)
    await submit({source:project.source.replace('a'.repeat(40), 'main')}, 400)
    await submit({title:'<b>no</b>'}, 400)
    await submit({author:' '}, 400)
    const {id} = await submit({extra:'discard'}, 201)
    assert.match(id, /^[a-f0-9]{16}$/)
    await submit({source:project.source + '#L1'}, 409)
    assert.deepEqual(await readdir(dataDir), [id + '.json'])
    const record = JSON.parse(await readFile(join(dataDir, id + '.json')))
    assert.equal(record.demo, project.demo.toLowerCase())
    assert.equal(record.source, project.source.toLowerCase())
    assert.equal(record.title, project.title)
    assert.equal(record.extra, undefined)
    assert.equal((await get('/private/' + id + '.json')).status, 404)
    await submit({gesture:' '}, 400)
    await submit({}, 429)
  })
})
