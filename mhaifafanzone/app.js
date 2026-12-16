const $=s=>document.querySelector(s)
const nav=$('nav')
const menuToggle=$('#menu')
function setMenu(open){nav.classList.toggle('open',open);menuToggle.setAttribute('aria-expanded',open)}
menuToggle.onclick=()=>{setMenu(!nav.classList.contains('open'));if(nav.classList.contains('open'))nav.querySelector('a').focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menuToggle.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))setMenu(false)})
function active(){
 const list=[...nav.querySelectorAll('[href^="#"]')]
 let current=list.filter(a=>$(a.hash).getBoundingClientRect().top<160).pop()
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)current=list.at(-1)
 list.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',active)
const slides=[['מכבי חיפה Fanzone','אתר האוהדים של מכבי חיפה',[7381,7415,7391],'#squad','הכירו את הסגל'],['על הקווים','רן בן שמעון והצוות המקצועי',[833,834,895],'#staff','הכירו את הצוות'],['מאז 1913','מהאליפות הראשונה ועד סמי עופר',[],'#history','רגעים בירוק']]
function slide(i){
 const [title,text,ids,link,label]=slides[i]
 $('h1').textContent=title;
 if(i===0){
  const badge=document.createElement('bdi')
  badge.textContent='Fanzone'
  $('h1').replaceChildren('מכבי חיפה ',badge)
 }
 $('.copy p').textContent=text
 const c=$('.actions a');c.href=link;c.lastChild.textContent=label
 $('#starsquad').innerHTML=ids.map(id=>'<img alt="'+team.find(p=>p[0]===id)[1]+'" src="'+id+'.webp">').join('')
 $('#scene').style.background=i===2?'linear-gradient(270deg,#00291f 2%,#00291f44),url(crowd.jpg) center/cover':''
 document.querySelectorAll('.pager button').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i)})
}
;(()=>{
 const hero=$('.hero'),pager=$('.pager'),copy=$('.copy'),portraits=$('#starsquad')
 let current=0,drag=null,blockClickUntil=0,lastWheel=-Infinity,wheelX=0
 const reduced=()=>document.documentElement.classList.contains('lessMotion')||matchMedia('(prefers-reduced-motion: reduce)').matches
 const layers=[copy,portraits,$('#scene')]
 function offset(x){
  if(reduced())return
  hero.style.setProperty('--drag',x+'px')
 }
 function change(delta){
  current=(current+delta+slides.length)%slides.length
  slide(current)
  if(!reduced())for(const el of layers){
   el.getAnimations().filter(anim=>anim.id==='hero-entry').forEach(anim=>anim.cancel())
   el.animate([{translate:(delta>0?-1:1)*(el.id==='scene'?12:52)+'px',opacity:.48},{translate:'0px',opacity:1}],
    {duration:300,easing:'cubic-bezier(.2,.75,.3,1)',id:'hero-entry'})
  }
 }
 slides.forEach(([title],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',title)
  b.onclick=()=>{if(current!==i)change(i-current)}
  pager.append(b)
 })
 for(const delta of [-1,1]){
  const btn=document.createElement('button')
  btn.className='heroArrow'
  btn.setAttribute('aria-label',delta===1?'לשקף הבא':'לשקף הקודם')
  btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(delta===1?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>'
  btn.onclick=()=>change(delta)
  if(delta===1)pager.after(btn)
  else pager.before(btn)
 }
 hero.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
  e.preventDefault()
  change(e.key==='ArrowLeft'?1:-1)
 })
 hero.addEventListener('dragstart',e=>e.preventDefault())
 function reset(){
  drag=null
  hero.classList.remove('dragging')
  hero.style.removeProperty('--drag')
 }
 hero.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){reset();return}
  if(e.button!==0||e.target.closest('button'))return
  blockClickUntil=0
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,start:e.timeStamp,locked:false}
 })
 hero.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.locked){
   if(Math.max(Math.abs(dx),Math.abs(dy))<8)return
   if(Math.abs(dx)<=Math.abs(dy)*1.2){reset();return}
   drag.locked=true
   hero.setPointerCapture(e.pointerId)
   hero.classList.add('dragging')
  }
  offset(Math.max(-90,Math.min(90,dx*.52)))
 })
 hero.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  const horizontal=Math.abs(dx)>Math.abs(dy)*1.2
  const threshold=e.timeStamp-drag.start<230?24:Math.min(54,hero.clientWidth*.10)
  const switchSlide=horizontal&&Math.abs(dx)>=threshold
  if(drag.locked||switchSlide)blockClickUntil=performance.now()+380
  reset()
  if(switchSlide)change(dx>0?1:-1)
 })
 hero.addEventListener('click',e=>{
  if(e.detail&&performance.now()<blockClickUntil){e.preventDefault();e.stopPropagation()}
 },true)
 for(const event of ['pointercancel','lostpointercapture','pointerleave']){
  hero.addEventListener(event,e=>{
   if(event==='lostpointercapture'&&e.target!==hero)return
   if(drag&&drag.id===e.pointerId&&(event!=='pointerleave'||!drag.locked))reset()
  })
 }
 window.addEventListener('blur',reset)
 // Only horizontal trackpad movement belongs to the carousel.
 hero.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.5)return
  e.preventDefault()
  if(e.timeStamp-lastWheel>190)wheelX=0
  lastWheel=e.timeStamp
  if(wheelX===null)return
  wheelX+=e.deltaX*(e.deltaMode?24:1)
  if(Math.abs(wheelX)>=44){change(wheelX<0?1:-1);wheelX=null}
 },{passive:false})
 slide(0)
})()
let canvas=$('#dust'),ctx=canvas.getContext('2d');canvas.width=1800;canvas.height=800
for(let i=0;i<470;i++){ctx.fillStyle='rgba(113,255,190,'+Math.random()*.7+')';ctx.fillRect(Math.random()*1800,Math.random()*800,Math.random()*3,Math.random()*4)}
let filter='הכל',more=false,all=false
const groups=['הכל','שוערים','הגנה','קישור','התקפה']
const priority=[7391,7381,7415,7379,7425,7454,7417,7440,895,833,834,864]
team.sort((a,b)=>(priority.indexOf(a[0])+1||100)-(priority.indexOf(b[0])+1||100))
function card([id,name,no,group,pos]){
 return '<button class="card" data-profile="'+id+'" aria-haspopup="dialog">'+(no?'<i class="glint" aria-hidden="true"></i>':'')+'<em>'+(no||'')+'</em><img loading="lazy" alt="" src="'+(id===862?'logo.svg':id+'.webp')+'"><span>'+(name.match(/\((.+)\)/)?.[1]||name)+'<small>'+pos+'</small></span></button>'
}
function roster(){
 const rows=team.filter(p=>p[2]&&(filter==='הכל'||filter===p[3]))
 $('#players').innerHTML=rows.slice(0,more?undefined:8).map(card).join('')
 $('#expand').hidden=rows.length<=8;$('#expand').style.display=rows.length<=8?'none':'block'
 $('#expand').textContent=more?'הצג פחות':filter==='הכל'?'לכל הסגל ('+rows.length+')':'לכל שחקני ה'+filter
 document.querySelectorAll('.filters button').forEach(b=>{b.classList.toggle('on',b.textContent===filter);b.setAttribute('aria-pressed',b.textContent===filter)})
}
groups.forEach(g=>{const b=document.createElement('button');b.textContent=g;b.onclick=()=>{filter=g;more=false;roster()};$('.filters').append(b)})
$('#expand').onclick=()=>{more=!more;roster();if(!more)$('#squad').scrollIntoView()}
function crew(){$('#crew').innerHTML=team.filter(p=>!p[2]).slice(0,all?undefined:4).map(card).join('');$('#allCrew').textContent=all?'הצג פחות':'לכל הצוות'}
$('#allCrew').onclick=()=>{all=!all;crew();if(!all)$('#staff').scrollIntoView()}
const modal=$('#profilePopup')
for(const grid of [$('#players'),$('#crew')])grid.addEventListener('click',e=>{
 const b=e.target.closest('[data-profile]')
 if(b)profile(Number(b.dataset.profile))
})
function profile(k){
 const [id,name,no,group,pos,dob,h,c,s]=team.find(a=>a[0]===k)
 $('#bio').innerHTML='<img alt="" src="'+(id===862?'logo.svg':id+'.webp')+'"><h3 id="playerHeading">'+name+'</h3><b>'+pos+(no?' · מספר '+no:' · מכבי חיפה')+'</b>'+(no?'<p>'+[dob,h&&h+' מ׳',c].filter(Boolean).join(' · ')+'</p>':'<p>הצוות המקצועי · עונת 2026/27</p>')
 modal.showModal()
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
roster();crew()
const games=[['2026-12-21T20:30','מכבי תל אביב','ta.png','סמי עופר'],['2026-12-26T17:30','הפועל רעננה','ran.svg','סמי עופר'],['2026-12-29T19:45','הפועל פתח תקווה','pt.png','שלמה ביטוח'],['2027-01-02T15:00','עירוני קריית שמונה','ks.svg','סמי עופר']]
const stamp=g=>Date.parse(g[0]+':00+02:00')
function info(g){return (g===games[1]?'גביע המדינה':'ליגת העל')+' · '+g[3]}
function fixture(g,short){
 const [date,name,pic,loc]=g
 let teams=[['מכבי חיפה','logo.svg'],[name,pic]]
 if(loc!=='סמי עופר')teams.reverse()
 const side=([n,p])=>'<div class="side">'+n+'<img alt="" src="'+p+'"></div>'
 return '<div class="fixture">'+side(teams[0])+'<div class="when">'+date.slice(0,10).split('-').reverse().join('.')+'<b>'+date.slice(11)+'</b>'+(short?'':info(g))+'</div>'+side(teams[1])+'</div>'
}
$('#fixtures').innerHTML=games.map(g=>fixture(g,false)).join('')
let last
function count(){
 let g=games.find(g=>stamp(g)>Date.now())
 if(!g){$('#next').innerHTML='<a class="more" href="#games">ללוח המשחקים</a>';return}
 if(last!==g){$('#next').innerHTML='<div class="wrap row"><div><h3>המשחק הבא</h3><p>'+info(g)+'</p></div>'+fixture(g,true)+'<div class="clock"></div></div>';last=g}
 let t=Math.floor((stamp(g)-Date.now())/1000)
 $('.clock').innerHTML=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map((v,i)=>'<b>'+String(v).padStart(2,'0')+'<small>'+['ימים','שעות','דקות','שניות'][i]+'</small></b>').join('<i>:</i>')
}
count();setInterval(count,1000);active()

;(()=>{
 const grid=$('#players'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active,frame=0,x,y
 function clear(){
  cancelAnimationFrame(frame);frame=0
  if(!active)return
  active.classList.remove('lit')
  active.style.removeProperty('--fx');active.style.removeProperty('--fy')
  active=null
 }
 function light(e){
  const card=e.target.closest('.card')
  if(!card){clear();return}
  if(card!==active){
   clear();active=card;card.classList.add('lit')
  }
  if(reduced.matches||document.documentElement.classList.contains('lessMotion'))return
  x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0
   const r=card.getBoundingClientRect()
   if(!r.width)return
   card.style.setProperty('--fx',(x-r.left)*100/r.width+'%')
   card.style.setProperty('--fy',(y-r.top)*100/r.height+'%')
  })
 }
 for(const event of ['pointerover','pointermove','pointerdown'])grid.addEventListener(event,light)
 for(const event of ['pointerleave','pointercancel','click'])grid.addEventListener(event,clear)
 grid.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')clear()})
 window.addEventListener('blur',clear)
})()

// Keep the visible section in place across a large change of pane width.
;(()=>{
 const bar=document.querySelector('header')
 let width=innerWidth, saved, pending=0, frame=0
 function remember(){
  frame=0
  if(pending||width!==innerWidth)return
  saved=null
  if(width>940||scrollY<100)return
  const edge=bar.offsetHeight
  for(const node of document.querySelectorAll('main>section[id],#zone .switcher,#zone .work,#zone .fworkspace,#zone .frow,#stadTour')){
   const {top,bottom,height}=node.getBoundingClientRect()
   if(height&&top<=edge+85&&bottom>edge)
    saved={node,gap:top-edge,progress:Math.max(0,(edge-top)/height)}
  }
 }
 function queue(){if(!frame)frame=requestAnimationFrame(remember)}
 addEventListener('scroll',queue,{passive:true})
 addEventListener('load',queue)
 addEventListener('resize',()=>{
  if(width===innerWidth||!innerWidth)return
  cancelAnimationFrame(pending)
  pending=requestAnimationFrame(()=>{
   pending=0
   if(saved&&innerWidth<=940&&Math.abs(width-innerWidth)>100&&
       !document.querySelector('dialog[open],#stadTour.expanded')){
    const {node,gap,progress}=saved
    const {height,top}=node.getBoundingClientRect()
    if(height)scrollBy({top:top-bar.offsetHeight-(gap>=-60?gap:-progress*height),behavior:'instant'})
   }
   width=innerWidth
   queue()
  })
 })
})()
