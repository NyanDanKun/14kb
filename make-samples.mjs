// Generate the independent verifier's reference streams, not part of the league page.
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { brotliCompressSync, constants } from 'node:zlib'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const versions = [
  ['curtain-room', 'f5603bfab1ba3b3eee141613a135b94641cc6992', process.argv[2]],
  ['14kb', '940bf65d2176efee208f18502a76f70e58ff9a5b', import.meta.dirname]
]
const hash = b => createHash('sha256').update(b).digest('hex')
const samples = {}
for (const [repo, commit, folder] of versions) {
  async function get(path) {
    if (folder) return readFileSync(resolve(folder, path))
    const response = await fetch('https://raw.githubusercontent.com/NyanDanKun/'+repo+'/'+commit+'/'+path)
    assert.ok(response.ok, 'Cannot retrieve '+path)
    return Buffer.from(await response.arrayBuffer())
  }
  const source = await get('index.html')
  const report = JSON.parse(await get('proof/report.json'))
  const buf = brotliCompressSync(source, { params:{[constants.BROTLI_PARAM_QUALITY]:11} })
  assert.equal(hash(source), report.sha256, 'Unexpected source')
  assert.equal(hash(buf), report.brotliSha256, 'Use Node 24.15.0 / Brotli 1.2.0')
  assert.ok(buf.length <= 434000)
  samples[repo] = {commit, sha256:hash(source), compressed:hash(buf)}
  writeFileSync(resolve(import.meta.dirname, 'docs', repo+'.br.bin'), buf)
  console.log(repo, buf.length)
}
writeFileSync(resolve(import.meta.dirname, 'docs/samples.json'), JSON.stringify(samples,null,2)+'\n')
