import {brotliCompressSync,constants} from 'node:zlib'
import {basename} from 'node:path'

// A module belongs to its main function, even when it also draws a few
// objects from another group. The order matches the walkthrough.
const groups=[
  ['Обложка города',''],
  ['Интерфейс города','assembly'],
  ['Рельеф, вода и улицы','canopy district foothills fountain headwaters hillside metro pavement protocols quay ridge river shore square streets'],
  ['Здания','banks civic dispatch downtown facade gallery hall lookout mill oldtown outskirts plant post ranking station suburb uptown'],
  ['Транспорт','bus fleet network ride scooters signals traffic'],
  ['Прогулка и игры','arcade-model basketball chase cookie-model crumbs doors game-hud hunt look main swarm visits walk walker'],
  ['Графика и свет','lighting model render sky weather']
]
const groupOf=new Map(groups.flatMap(([,files],i)=>files.split(' ').filter(Boolean).map(name=>[name,i])))
const br=text=>brotliCompressSync(text,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}).length
// While the displayed count settles, only the outer page usually changes.
const cache=new Map()
function size(key,text){
  const old=cache.get(key)
  if(old?.text===text)return old.bytes
  const bytes=br(text)
  cache.set(key,{text,bytes})
  return bytes
}

export function measure(html,simulation,meta,photo,preview,compressed){
  const total=compressed?.length??br(html)
  const files=groups.map(()=>({}))
  const js=groups.map(()=>0)
  const bundle=Object.values(meta.outputs).find(o=>o.entryPoint)
  for(const [path,{bytesInOutput}] of Object.entries(bundle.inputs)){
    if(!bytesInOutput)continue
    const file=basename(path),i=groupOf.get(basename(file,'.js'))
    if(i===undefined)throw Error('Add '+file+' to a group in budget.mjs')
    files[i][file]=bytesInOutput
    js[i]+=bytesInOutput
  }
  // Brotli shares a dictionary across the whole document. Only total is
  // measured on the wire. Estimate relative weights by compressing four
  // sections independently and apportion JS by esbuild's minified bytes.
  let rest=html
  for(const section of [simulation,photo,preview]){
    if(!section||!rest.includes(section))throw Error('Missing budget section')
    rest=rest.replaceAll(section,'')
  }
  const sections={html:br(rest),simulation:size('js',simulation),
    photo:size('photo',photo),preview:size('preview',preview)}
  const sum=list=>list.reduce((a,b)=>a+b,0)
  const scale=total/sum(Object.values(sections))
  const jsScale=sections.simulation/sum(js)
  const weights=js.map(bytes=>bytes*jsScale)
  weights[0]=sections.preview
  weights[1]+=sections.html+sections.photo
  const estimate=weights.map(bytes=>bytes*scale)

  // Largest remainders: floor each estimate in decimal KB, award remaining
  // cells to the largest fractions, breaking ties in assembly order.
  const kb=estimate.map(bytes=>Math.floor(bytes/1000))
  const extra=Math.round(total/1000)-sum(kb)
  const order=groups.map((_,i)=>i).sort((a,b)=>estimate[b]%1000-estimate[a]%1000)
  for(const i of order.slice(0,extra))kb[i]++
  const report=groups.map(([name],i)=>({name,kb:kb[i],estimatedBytes:Math.round(estimate[i]),
    minifiedJsBytes:js[i],files:files[i]}))
  return {kb,total,photoBytes:Math.round(sections.photo*scale),sections,report}
}
