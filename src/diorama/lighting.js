// The same phase drives the canvas sky, the material uniforms, the vehicle
// lights and the interface. Reversing mid-transition retraces the same dusk.
export function daylight(initial,reduce,wake){
 const rain=initial==='rain'
 let target=+(initial==='night'),phase=target,level=phase
 const buttons=[]
 function indicate(){
   for(const button of buttons){
     button.setAttribute('aria-pressed',!!target)
     button.title=(target?'Включить день':'Включить ночь')+' (N)'
   }
 }
 function toggle(){
   target=1-target
   document.body.toggleAttribute('data-twilight',phase!==target)
   indicate()
   wake()
 }
 if(!rain){
   for(const selector of ['.tools','#quarter']){
     const button=document.createElement('button')
     button.className='daylight'
     button.type='button'
     button.setAttribute('aria-label','Ночной режим')
     button.setAttribute('aria-keyshortcuts','N')
     button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13.2A9.2 9.2 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z"/><path d="m17 2 .9 3.1L21 6l-3.1.9L17 10l-.9-3.1L13 6l3.1-.9Z" stroke="none" fill="currentColor"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6"/><path d="M12 1v2.5M12 20.5V23M1 12h2.5m17 0H23M4.2 4.2 6 6m12 12 1.8 1.8m0-15.6L18 6M6 18l-1.8 1.8"/></svg>'
     button.onclick=toggle
     buttons.push(button)
     const bar=document.querySelector(selector)
     if(selector==='.tools')bar.insertBefore(button,bar.querySelector('#pause'))
     else bar.append(button)
   }
   document.addEventListener('keydown',e=>{
     if(e.code!=='KeyN'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return
     if(document.querySelector('dialog[open],.explore')||document.getElementById('town').dataset.ready!=='true')return
     if(e.target.closest?.('input,textarea,select,[contenteditable]'))return
     toggle()
   })
   indicate()
 }
 return {
   get changing(){return phase!==target},
   get night(){return level},
   get weather(){
     return rain?[0,1,0]:[level,0,(1-level)*(.18+3*level)]
   },
   step(dt){
     if(phase===target)return false
     const amount=reduce?1:dt/1850
     phase=target?Math.min(1,phase+amount):Math.max(0,phase-amount)
     level=phase*phase*(3-2*phase)
     const body=document.body,next=level>=.5?'night':'day'
     if(phase===target)body.removeAttribute('data-twilight')
     if(body.dataset.mood!==next)body.dataset.mood=next
     return true
   }
 }
}
