(()=>{
 const $=s=>document.querySelector(s)
 const fmt=n=>n.toLocaleString('ru-RU')
 const show=(which,txt='',error=false)=>{
   let e=$('#'+which+' .msg');e.textContent=txt;e.classList.toggle('err',error)
 }
 let timer
 $('#vehicle').onclick=()=>{
   let b=$('#vehicle');clearTimeout(timer);b.classList.add('honk');timer=setTimeout(()=>b.classList.remove('honk'),1100)
   try{
    const ac=new AudioContext()
    for(let t of [.01,.17]){
     let o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t
     o.type='square';o.frequency.value=t<.1?493.88:659.25
     g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.036,s+.012);g.gain.exponentialRampToValueAtTime(.0001,s+.155)
     o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+.17)
    }
    setTimeout(()=>ac.close(),650)
   }catch{}
 }
 const stops=$('.stops'),colors=['#ffb6b5','#99e5c8','#adcfff','#d7bdff','#ffd45b']
 const tours=[14,28,56,112,224]
 function select(i){
   stops.querySelectorAll('button').forEach((e,j)=>e.setAttribute('aria-pressed',j===i))
   $('#trip').textContent=i===0?'1-й автобус • Уже виден первый кадр.':(i+1)+'-й автобус • '+tours.slice(0,i+1).join(' + ')+' = '+(14*((2**(i+1))-1))+' КБ'
 }
 for(let i=0;i<5;i++){
   let b=document.createElement('button')
   b.className='stop';b.style.setProperty('--tone',colors[i]);b.setAttribute('aria-label','Автобус '+(i+1)+', '+tours[i]+' КБ')
   b.innerHTML='<span>0'+(i+1)+'</span><svg viewBox="0 0 40 20" aria-hidden="true" shape-rendering="crispEdges"><path d="M3 1h31v2h2v5h1v3h1v6h-5v2h-6v-2H13v2H7v-2H2V3h1z"/><path fill="'+colors[i]+'" d="M4 3h30v5h1v4h1v3H4z"/><path d="M4 5h30v6H4zM7 14h6v4H7zm20 0h6v4h-6z"/><path fill="#fffef5" d="M6 6h4v4H6zm6 0h4v4h-4zm6 0h4v4h-4zm6 0h3v4h-3zm5 0h4v4h-4zM9 16h2v2H9zm20 0h2v2h-2zm5-4h2v2h-2z"/><path d="M22 11h2v4h-2zm5 0h1v4h-1z"/></svg><strong>'+tours[i]+' КБ</strong>'
   b.onclick=()=>select(i)
   stops.append(b)
 }
 stops.insertAdjacentHTML('beforeend','<div class="total"><span>Всего</span><strong>434 КБ</strong></div>');select(0)
 const menu=$('#menu'),nav=$('nav')
 function toggle(state){nav.classList.toggle('open',state);menu.setAttribute('aria-expanded',state)}
 menu.onclick=()=>toggle(!nav.classList.contains('open'))
 document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
 for(let dlg of document.querySelectorAll('dialog')){
  const x=$('#xbtn').content.firstElementChild.cloneNode(true);x.onclick=()=>dlg.close();dlg.prepend(x)
  dlg.addEventListener('click',e=>{
   if(e.target!==dlg)return
   let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom||e.clientY<r.top)dlg.close()
  })
 }
 for(let btn of document.querySelectorAll('[data-dialog]'))btn.onclick=()=>{
   $('dialog[open]')?.close()
   let d=$('#'+btn.dataset.dialog);d.showModal();d.scrollTop=0
 }
 $('#copyBtn').onclick=async()=>{
   let area=$('#prompt')
   try{await navigator.clipboard.writeText(area.value)}
   catch{
    area.focus();area.select()
    try{if(!document.execCommand('copy'))throw Error()}catch{return show('ai','Выделили текст. Нажми «Копировать» в меню устройства.')}
   }
   show('ai','Готово! Вставь промт в новый чат.')
 }
 $('#download').onclick=()=>{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#prompt').value],{type:'text/plain;charset=utf-8'}));a.download='14kb-prompt.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 async function post(path,body,kind){
  if(location.protocol==='file:')throw Error('Для этой функции открой сайт https://14kb.ru.')
  const res=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':kind},body})
  const json=await res.json().catch(()=>({error:'Сервер недоступен. Попробуй ещё раз позже.'}))
  if(!res.ok||json.error)throw Error(json.error||'Не удалось отправить данные.')
  return json
 }
 const drop=$('#drop'),file=$('#htmlfile'),result=$('#balance')
 drop.onclick=()=>file.click();file.onchange=()=>{measure(file.files[0]);file.value=''}
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
 drop.ondragleave=()=>drop.classList.remove('over')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');measure(e.dataTransfer.files[0])}
 function userError(e){return e instanceof TypeError?'Нет связи с сервером. Попробуй позже.':e.message}
 async function measure(f){
   if(!f||drop.disabled)return
   result.hidden=true
   if(!/\.html?$/i.test(f.name)||!f.size||f.size>6000000)return show('weight','Выбери непустой HTML-файл до 6 МБ.',true)
   drop.disabled=true;show('weight','Сжимаем файл…')
   try{
    const {bytes,remaining,raw}=await post('measure',f,'application/octet-stream')
    show('weight',f.name+' · '+(remaining<0?'Лимит превышен на ':'До лимита осталось ')+fmt(Math.abs(remaining))+' байт.',remaining<0)
    $('#balance .size').textContent=fmt(bytes)+' / 434 000 байт'
    const m=$('#balance meter');m.value=Math.min(bytes,434000);m.style.setProperty('--fill',remaining<0?'#ca4236':'#218964')
    let n=tours.findIndex((v,i)=>(2*v-14)*1000>=bytes)+1
    $('#balance p').textContent='До сжатия '+fmt(raw)+' байт. '+(n?'Занято '+n+' из 5 автобусов. ':'Понадобится больше пяти автобусов. ')+'Проверен только размер.'
    result.hidden=false
   } catch(e){show('weight',userError(e),true)}finally{drop.disabled=false}
 }
 const form=$('form')
 form.onsubmit=async e=>{
   e.preventDefault()
   const submit=$('form button')
   if(submit.disabled)return
   const item=Object.fromEntries(new FormData(form))
   submit.disabled=true;show('apply','Отправляем…')
   try{
    const {id}=await post('submit',JSON.stringify(item),'application/json')
    form.reset();form.hidden=true
    show('apply','Заявка № '+id+' принята. После проверки отобранные работы появятся в галерее.')
    $('#apply').addEventListener('close',()=>{form.hidden=false;show('apply')},{once:true})
   }catch(e){show('apply',userError(e),true)}finally{submit.disabled=false}
 }
})()
