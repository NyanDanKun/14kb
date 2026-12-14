// Run from a clone or unzipped release. Node 24, no third-party dependencies.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'

const html = readFileSync(resolve(import.meta.dirname, 'index.html'))
const sha = createHash('sha256').update(html).digest('hex')
const compressed = brotliCompressSync(html, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } })
const prefix = 14000, limit = 200000
console.log('Node', process.version, 'Brotli', process.versions.brotli)
console.log('HTML', html.length, 'B / Brotli 11', compressed.length, 'B / remaining', limit - compressed.length, 'B')
console.log('SHA-256', sha)
assert.equal(sha, '73b204498bba9da453461ebb7b21d5d4ef3250dcd6f476f5e7006c2e070297c7', 'index.html differs from the reference release')
assert.ok(brotliDecompressSync(compressed).equals(html), 'Lossy round trip')
assert.ok(compressed.length <= limit, 'Budget exceeded')
const first = brotliDecompressSync(compressed.subarray(0, prefix), { finishFlush: constants.BROTLI_OPERATION_FLUSH })
assert.ok(first.includes('end-hero') && first.equals(html.subarray(0, first.length)), 'Incomplete first frame')
console.log('First frame markup present in the first', prefix, 'bytes.')
assert.equal(compressed.length, 194131, 'Unexpected size. Compare using Node 24.15.0 and Brotli 1.2.0.')
if (process.argv.includes('--build')) {
  const rebuilt = readFileSync(resolve(import.meta.dirname, 'dist/index.html'))
  assert.ok(rebuilt.equals(html), 'Build differs from the reference index.html')
  console.log('Build matches index.html byte for byte.')
}
if (process.argv.includes('--preview')) startPreview()
else console.log('OK. Run node verify.mjs --preview to inspect the first 14,000 bytes.')

function startPreview() {
  // Each visitor gets an independent gate on the SAME precompressed response.
  const gates = new Map()
  const server = createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    if (req.headers.host !== '127.0.0.1:' + server.address().port) {
      res.writeHead(403).end()
      return
    }
    if (req.url === '/' && req.method === 'GET') {
      const id = crypto.randomUUID()
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'})
      res.end('<!doctype html><html lang="ru"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>14KB · Проверка первого кадра</title><style>*{box-sizing:border-box}body{margin:0;height:100dvh;display:flex;flex-direction:column;font:16px system-ui;background:#172039;color:white}' +
        'header{padding:10px 4%;display:flex;align-items:center;gap:12px;flex-wrap:wrap}button{padding:9px 14px;background:#ffd24a;color:#141f3a;font-weight:bold;border:0;border-radius:6px;cursor:pointer}a{color:white}iframe{width:100%;flex:1;border:none}</style>' +
        '<header><span id="label">Отправлено 14 000 из ' + compressed.length + ' байт</span><button id="next">Догрузить</button><a href="/">Повторить</a></header>' +
        '<iframe title="Демо" src="/frame/' + id + '"></iframe>' +
        '<script>const btn=document.getElementById("next");btn.onclick=async()=>{btn.disabled=true;const r=await fetch("/resume/' + id + '",{method:"POST"});document.getElementById("label").textContent=r.ok?"Передано всё · ' +
        compressed.length + ' байт":"Повторите проверку";btn.hidden=true}</script></html>')
      return
    }
    const match = /^\/(frame|resume)\/([a-f0-9-]{36})$/.exec(req.url)
    if (!match) return res.writeHead(404).end()
    const [, action, id] = match
    if (action === 'frame' && req.method === 'GET' && !gates.has(id)) {
      gates.set(id, res)
      res.on('close', () => gates.delete(id))
      res.writeHead(200, {
        'Content-Type':'text/html; charset=utf-8', 'Content-Encoding':'br', 'Content-Length': compressed.length
      })
      res.write(compressed.subarray(0, prefix))
      return
    }
    if (action === 'resume' && req.method === 'POST' && gates.has(id)) {
      gates.get(id).end(compressed.subarray(prefix))
      gates.delete(id)
      return res.writeHead(204).end()
    }
    res.writeHead(404).end()
  })
  server.listen(0, '127.0.0.1', () => {
    console.log('http://127.0.0.1:' + server.address().port + '/   (Ctrl+C to stop)')
  })
}
