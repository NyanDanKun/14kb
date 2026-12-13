// Scope: verify a prepared Brotli stream against a pinned, public GitHub commit.
const $ = s => document.querySelector(s)
const fmt = n => n.toLocaleString('ru-RU')
const hash = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
  b => b.toString(16).padStart(2,'0')).join('')
const status = (message, state='') => {
  $('#status').textContent = message
  $('#status').className = state
}
const same = (a,b) => a.length===b.length && a.every((v,i)=>v===b[i])

function measure(html,packed) {
  $('#total').textContent=fmt(packed.length)
  $('#remaining').textContent=fmt(434000-packed.length)+' Б'
  $('#original').textContent=fmt(html.length)+' Б'
  let left=packed.length
  const parts=[14,28,56,112,224].map((size,i)=>{
    const node=document.createElement('div')
    const fraction=Math.min(1,Math.max(0,left/(size*1000)))
    node.style.flexGrow=size
    node.style.setProperty('--fill',(fraction*100)+'%')
    node.style.setProperty('--color',['#ff8294','#62ddd1','#c8aaff','#ffa264','#ffcf53'][i])
    node.title=fmt(Math.round(fraction*size*1000))+' из '+fmt(size*1000)+' байт'
    left-=size*1000
    return node
  })
  $('.meter').replaceChildren(...parts)
}

const frame=$('iframe')
function scale() { frame.style.transform='scale('+($('#stage').clientWidth/frame.offsetWidth)+')' }
new ResizeObserver(scale).observe($('#stage'))
window.addEventListener('resize',scale)
function preview(decoder,packed,html) {
  const stream = new decoder.BrotliDecStream()
  let result
  try {
    result=stream.dec(packed.subarray(0,14000),html.length)
    const prefix=result.buf
    if(result.input_offset!==14000 || !prefix.length || !same(prefix,html.subarray(0,prefix.length))) {
      throw Error('Invalid prefix')
    }
    // Only trusted samples, pinned by both hashes. No access to the parent or network.
    const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; font-src data:">'
    const text=new TextDecoder().decode(prefix,{stream:true})
    frame.srcdoc=text.replace('<head>','<head>'+policy)
    scale()
  } finally {
    result?.free()
    stream.free()
  }
}
async function bytes(url, signal) {
  const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!r.ok) throw Error('HTTP '+r.status)
  return new Uint8Array(await r.arrayBuffer())
}
let current, download
async function check(){
  current?.abort()
  const controller=current=new AbortController()
  const {signal}=controller
  const room=location.hash!=='#league'
  const repo=room?'curtain-room':'14kb'
  const base='https://github.com/NyanDanKun/'+repo
  for (const link of document.querySelectorAll('nav a')){
    if(link.hash===(room?'#room':'#league')) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  $('h1').textContent=room?'Комната со шторами':'Главная страница 14KB'
  document.title=$('h1').textContent+' · Проверка веса'
  $('#repo').href=base
  if(download) URL.revokeObjectURL(download)
  const demo=$('#demo')
  demo.removeAttribute('download')
  demo.href=room?'https://nyandankun.github.io/curtain-room/':base+'/blob/main/index.html'
  demo.textContent=room?'Открыть сцену ↗':'Открыть HTML ↗'
  $('#packed').href=repo+'.br.bin'
  for(const key of ['total','original','remaining','sha','commit']) $('#'+key).textContent='…'
  $('.meter').replaceChildren()
  frame.removeAttribute('srcdoc')
  status('Проверяем сжатый HTML…')
  try{
    const [files,decoder,packed]=await Promise.all([
      fetch('samples.json',{signal}).then(r=>r.json()),
      import('./vendor/brotli_dec_wasm.js'),
      bytes(repo+'.br.bin',signal)
    ])
    if(signal.aborted)return
    const {sha256,compressed,commit}=files[repo]
    $('#raw').href='https://raw.githubusercontent.com/NyanDanKun/'+repo+'/'+commit+'/index.html'
    $('#commit').href=base+'/commit/'+commit
    $('#commit').textContent=commit.slice(0,7)
    $('#zip').href=base+'/archive/'+commit+'.zip'
    if(await hash(packed)!==compressed)throw Error('Compressed hash mismatch')
    await decoder.default()
    const html=decoder.decompress(packed)
    if(await hash(html)!==sha256)throw Error('HTML hash mismatch')
    if(signal.aborted)return
    $('#sha').textContent=sha256
    measure(html,packed)
    preview(decoder,packed,html)
    if(!room){
      demo.href=download=URL.createObjectURL(new Blob([html],{type:'text/html'}))
      demo.download='index.html'
      demo.textContent='Скачать HTML ↓'
    }
    status('Сверяем каждый байт с GitHub…')
    const timer=setTimeout(()=>controller.abort('timeout'),12000)
    try{
      const source=await bytes($('#raw').href,signal)
      if(signal.aborted)return
      if(!same(html,source)) status('Файл на GitHub отличается от распакованного HTML.','error')
      else status('✓ HTML совпал с GitHub байт в байт','ok')
    } catch {
      if(controller===current)status('SHA-256 совпал. Файл с GitHub недоступен для прямого сравнения.')
    } finally { clearTimeout(timer) }
  } catch (e) {
    if(signal.aborted)return
    status('Проверка не завершена. Обновите страницу или запустите node verify.mjs.','error')
    console.error(e)
  }
}
window.addEventListener('hashchange',check)
check()
