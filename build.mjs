import { readFileSync as read,writeFileSync as save,mkdirSync,copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { transformSync } from 'esbuild'
import { brotliCompressSync as br,brotliDecompressSync as un,constants } from 'node:zlib'
import sharp from 'sharp'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const source=f=>read(f,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
const min=f=>transformSync(source('src/'+f),{loader:f.endsWith('css')?'css':'js',minify:true,charset:'utf8',target:'es2020',legalComments:'none'}).code.trim()
const img=async (file,width,quality)=>'data:image/webp;base64,'+(await sharp(file).resize({width}).webp({quality}).toBuffer()).toString('base64')
const glyphs={
 'Л':[63,127,99,99,99,99,99,99,227,195],и:[0,0,99,99,103,111,123,115,99,99],г:[0,0,63,63,48,48,48,48,48,48],а:[0,0,62,127,3,63,99,99,127,63],
 п:[0,0,127,127,99,99,99,99,99,99],я:[0,0,63,127,99,99,127,63,115,99],т:[0,0,127,127,28,28,28,28,28,28],
 в:[0,0,126,127,99,126,127,99,127,126],о:[0,0,62,127,99,99,99,99,127,62],б:[31,62,96,126,127,99,99,99,127,62],
 у:[0,0,99,99,99,99,99,127,63,3,127,62],с:[0,0,62,127,99,96,96,99,127,62],
 ' ':[8],1:[12,28,60,12,12,12,63,63],4:[6,14,30,54,102,127,6,6],K:[99,103,110,124,124,110,103,99],B:[126,127,99,126,127,99,127,126]
}
function pixel(s,header=false){
 let x=0,code=''
 for(let a of s){
  const m=glyphs[a],w=Math.max(...m).toString(2).length
  if(a!==' ')m.forEach((row,y)=>{
   for(let i=0;i<w;i++){
    if(!(row&(1<<(w-1-i))))continue
    let j=i
    while(j+1<w && (row&(1<<(w-2-j))))j++
    code+='M'+(x+i)+' '+y+'h'+(j+1-i)+'v1h-'+(j+1-i)+'Z'
    i=j
   }
  })
  x+=w+(header?1.4:1)
 }
 return '<svg aria-hidden="true" viewBox="0 0 '+(x-(header?1.4:1))+' '+(header?8:12)+'" fill="currentColor"><path d="'+code+'"/></svg>'
}
const logo=pixel('14KB',true)
const prompt=source('src/prompt.txt').trimEnd()
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// The input below is a separate list selected by the organizer. Never render the inbox.
const entries=JSON.parse(source('approved.json')).map(row=>{
 const url=new URL(row.demo)
 if(url.protocol!=='https:'||url.port||url.username||url.password||!/^[a-z0-9-]+\.github\.io$/.test(url.hostname)) throw Error('Check the approved demo URL')
 if(!Number.isInteger(row.bytes)||row.bytes<1||row.bytes>434000) throw Error('Missing confirmed size')
 const preview=row.image?'src/works/'+row.image:''
 if(preview&&!/^[a-z0-9-]+\.(?:webp|jpg|png)$/.test(row.image))throw Error('Bad preview name')
 return {row,url:escape(url.href),preview}
})
// Pin the release thumbnail to avoid platform-dependent re-encoding.
const photo='data:image/webp;base64,'+read('src/room-preview.webp').toString('base64')
const tokens={logo,title:pixel('Лига пяти')+pixel('автобусов'),art:min('art.js'),css:min('base.css'),rest:min('rest.css'),ui:min('ui.js'),icon:encodeURIComponent(source('src/favicon.svg')),prompt:prompt.replaceAll('&','&amp;').replaceAll('<','&lt;'),photo}
tokens.projects=(await Promise.all(entries.map(async({row,url,preview})=>{
 const text='<div><div class="tag">'+escape(row.author)+'</div><h3>'+escape(row.title)+'</h3><p>'+escape(row.gesture)+'</p><div class="size"><b>'+row.bytes.toLocaleString('ru-RU')+'</b> / 434 000 байт</div><meter value="'+row.bytes+'" min="0" max="434000"></meter><a class="btn dark" href="'+url+'" target="_blank" rel="noopener noreferrer">Открыть сцену <svg><use href="#arrow"/></svg></a></div>'
 const art=preview?'<a class="photo" target="_blank" href="'+url+'" rel="noopener noreferrer"><img loading="lazy" alt="'+escape(row.title)+'" src="'+await img(preview,650,72)+'"><span aria-hidden="true">▶</span></a>':''
 return '<article class="show">'+art+text+'</article>'
}))).join('')
let html=source('src/index.html').replace(/>\s+</g,'><').replace(/\[\[(\w+)\]\]/g,(_,key)=>tokens[key]??'')
const buf=br(Buffer.from(html))
const pre=un(buf.subarray(0,14000),{finishFlush:constants.BROTLI_OPERATION_FLUSH}).toString('utf8')
console.log('HTML',Buffer.byteLength(html),'Brotli',buf.length,'first14k: hero',pre.includes('end-hero'),'remaining',434000-buf.length)
if(buf.length>434000||!pre.includes('end-hero'))throw new Error('budget failed')
mkdirSync('dist',{recursive:true})
save('dist/index.html',html)
copyFileSync('room.html','dist/room.html')
copyFileSync('src/favicon.svg','dist/favicon.svg')

