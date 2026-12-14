import { readFileSync as read,writeFileSync as save,mkdirSync,copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build,transformSync } from 'esbuild'
import { brotliCompressSync as br,brotliDecompressSync as un,constants } from 'node:zlib'
import sharp from 'sharp'
import {measure} from './budget.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const weather=process.env.CITY_WEATHER??'day'
const out='dist'
if(!['day','night','rain'].includes(weather))throw Error('CITY_WEATHER must be day, night or rain')
const source=f=>read(f,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
const min=f=>transformSync(source('src/'+f),{loader:f.endsWith('css')?'css':'js',minify:true,charset:'utf8',target:'es2020',legalComments:'none'}).code.trim()
const img=async (file,width,quality)=>'data:image/webp;base64,'+(await sharp(file).resize({width}).webp({quality}).toBuffer()).toString('base64')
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
const compiled=await build({
 absWorkingDir:import.meta.dirname,entryPoints:['src/diorama/main.js'],
 metafile:true,
 define:{__CITY_WEATHER__:JSON.stringify(weather)},
 bundle:true,minify:true,write:false,target:'es2020',legalComments:'none',charset:'utf8'
})
const simulation=compiled.outputFiles[0].text
const tokens={simulation,css:min('diorama/first.css'),rest:min('rest.css'),citycss:min('diorama/city.css'),ui:min('ui.js'),preview:'data:image/webp;base64,'+read('src/diorama/preview.webp').toString('base64'),icon:encodeURIComponent(source('src/favicon.svg')),prompt:prompt.replaceAll('&','&amp;').replaceAll('<','&lt;'),photo:'data:image/webp;base64,'+read('src/room-preview.webp').toString('base64')}
tokens.citycss+=min('diorama/ranking.css')
tokens.citycss+=min('diorama/factory.css')
tokens.citycss+=min('diorama/visits.css')
tokens.citycss+=min('diorama/assembly.css')
// Tint the shared 14 KB preview only for the selected build.
if(weather==='night')tokens.css+='#town{background:linear-gradient(#222a56,#576c9d 64%,#182440);color:#fff5d3}#preview{filter:brightness(.52) hue-rotate(21deg)}'
if(weather==='rain')tokens.css+='#town{background:linear-gradient(#92b4c9,#d9d5c5 64%,#829aa9)}#preview{filter:saturate(.65)}'
tokens.projects=(await Promise.all(entries.map(async({row,url,preview})=>{
 const text='<div><div class="tag">'+escape(row.author)+'</div><h3>'+escape(row.title)+'</h3><p>'+escape(row.gesture)+'</p><div class="size"><b>'+row.bytes.toLocaleString('ru-RU')+'</b> / 434 000 байт</div><meter value="'+row.bytes+'" min="0" max="434000"></meter><a class="btn dark" href="'+url+'" target="_blank" rel="noopener noreferrer">Открыть сцену <svg><use href="#arrow"/></svg></a></div>'
 const art=preview?'<a class="photo" target="_blank" href="'+url+'" rel="noopener noreferrer"><img loading="lazy" alt="'+escape(row.title)+'" src="'+await img(preview,650,72)+'"><span aria-hidden="true">▶</span></a>':''
 return '<article class="show">'+art+text+'</article>'
}))).join('')
// Gallery approval and a published placing are independent decisions.
const placed=entries.filter(({row})=>Number.isSafeInteger(row.rank)&&row.rank>0)
 .sort((a,b)=>a.row.rank-b.row.rank)
tokens.rankNote=placed.length?'Сезон 01':'Демо организатора'
// Organizer demos occupy the tower only until the first official results.
tokens.standings=placed.map(({row,url})=>
 '<li data-rank="'+row.rank+'"><a href="'+url+'" target="_blank" rel="noopener noreferrer" title="'+escape(row.title)+'"><b>'+row.rank+'</b><span>'+escape(row.title)+'<small>'+escape(row.author)+'</small></span><em>'+Math.ceil(row.bytes/1000)+' КБ ↗</em></a></li>'
).join('')
const demos=source('src/diorama/rank-demos.html')+
 '<li data-rank="3"><div><b>3</b><span>Свободно</span><svg aria-hidden="true"><use href="#award"/></svg></div></li>'
const template=source('src/index.html')
 .replace('[[standings]]',placed.length?'[[standings]]':demos)
 .replace(/<body\b([^>]*)>/,(_,attrs)=>'<body'+attrs.replace(/\sdata-mood=(?:"[^"]*"|'[^']*'|\S+)/,'')+' data-mood="'+weather+'">')
 .replace('[[intro]]',source('src/diorama/intro.html')).replace('[[controls]]',source('src/diorama/controls.html')).replace(/>\s+</g,'><')
// Include the weight display itself in the measured page.
let html,buf,report
const tried=new Set()
let separator=',',precision=1
for(let pass=0;pass<26;pass++){
 html=template.replace(/\[\[(\w+)\]\]/g,(_,key)=>tokens[key]??'')
 buf=br(Buffer.from(html))
 report=measure(html,simulation,compiled.metafile,tokens.photo,tokens.preview,buf)
 const mass=Math.round(report.total/1000),poster=Math.round(report.photoBytes/1000)
 // Start with a whole-KB estimate until the first pass adds the labels.
 const rated=report.total
 const tenths=precision&&pass?Math.round(rated/100)/10:Math.round(rated/1000)
 const cityKB=tenths.toFixed(precision).replace('.',',')
 const page=report.kb[1]-poster
 const parts=report.kb.join(separator)
 if(tokens.parts===parts&&tokens.mass===mass&&tokens.poster===poster&&tokens.cityKB===cityKB)break
 // The displayed digits affect compression. Retry equivalent separators
 // before falling back to whole KB for a build that oscillates.
 const key=parts+':'+poster+':'+cityKB
 if(tried.has(key)){
   if(separator.length>2&&precision)precision=0
   else separator+=' '
   tried.clear()
 }
 tried.add(key)
 if(pass===25)throw Error('Unstable city budget')
 Object.assign(tokens,{parts:report.kb.join(separator),mass,poster,page,cityKB})
}
console.log('Estimated KB',report.kb,'of which room preview',tokens.poster)
const pre=un(buf.subarray(0,14000),{finishFlush:constants.BROTLI_OPERATION_FLUSH}).toString('utf8')
console.log('CITY_WEATHER',weather,'HTML',Buffer.byteLength(html),'Brotli',buf.length,'first14k: hero',pre.includes('end-hero'),'remaining',434000-buf.length)
if(buf.length>434000||!pre.includes('end-hero'))throw new Error('budget failed')
mkdirSync(out,{recursive:true})
save(out+'/budget.json',JSON.stringify(report,null,2)+'\n')
save(out+'/index.html',html)
copyFileSync('room.html',out+'/room.html')
copyFileSync('src/favicon.svg',out+'/favicon.svg')

