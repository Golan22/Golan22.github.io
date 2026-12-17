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
;(()=>{
const games=[['2026-12-21T20:30','מכבי תל אביב','ta.png','סמי עופר'],['2026-12-26T17:30','הפועל רעננה','ran.svg','סמי עופר'],['2026-12-29T19:45','הפועל פתח תקווה','pt.png','שלמה ביטוח'],['2027-01-02T15:00','עירוני קריית שמונה','ks.svg','סמי עופר']]
 const list=$('#fixtures'),note=$('#games p'),hint=note.textContent
 // Date, opponent, Haifa at home, Haifa goals, opponent goals, ground, club colours.
 const results=[
  ['12.12.2026','הפועל רמת גן',false,2,0,'עירוני רחובות','#a11828','ר״ג'],
  ['05.12.2026','הפועל חיפה',false,2,0,'סמי עופר','#c22131','ה״ח'],
  ['02.12.2026','בית״ר ירושלים',true,2,2,'סמי עופר','#ffce32','י־ם'],
  ['28.11.2026','בני סכנין',false,0,1,'דוחא','#b21a32','ב״ס']
 ]
 const css=document.createElement('style')
 css.textContent=`
 #games>.row{flex-wrap:wrap;gap:16px}
 .match-switch{position:relative;display:grid;grid-template-columns:1fr 1fr;background:#e1ece6;padding:4px;border-radius:16px;width:min(100%,336px);isolation:isolate}
 .match-switch:before{content:"";position:absolute;inset:4px 4px 4px auto;width:calc(50% - 4px);background:#005438;box-shadow:0 2px 6px #002d2020;border-radius:12px;z-index:-1;transition:transform .26s ease}
 .match-switch.past:before{transform:translateX(-100%)}
 .match-switch button{background:transparent;border:0;border-radius:12px;font:inherit;font-weight:800;color:#103b2d;min-height:44px;transition:color .2s}
 .match-switch button[aria-pressed=true]{color:white}
 .match-switch button:focus-visible{outline:3px solid #079873;outline-offset:3px}
 #games .match-score{display:flex;align-items:center;justify-content:center;gap:10px;font-variant-numeric:tabular-nums;margin:4px 0}
 .match-mark{display:grid;place-items:center;width:52px;aspect-ratio:1;flex:none;border-radius:50%;border:3px double currentColor;font-size:17px}
 .match-status{display:block;width:fit-content;margin:5px auto 0;border-radius:24px;padding:2px 12px;font-size:13px}
 @media(max-width:720px){#games .match-switch{width:100%}#games .match-switch button{font-size:15px}#games #fixtures{margin-top:16px}.match-mark{width:44px;font-size:14px}#games .side{text-align:center}}
 @media(prefers-reduced-motion:reduce){.match-switch:before,.match-switch button{transition:none}}
 `
 document.head.append(css)
 const control=document.createElement('div')
 control.className='match-switch'
 control.setAttribute('role','group')
 control.setAttribute('aria-label','תצוגת לוח משחקים')
 control.innerHTML='<button type="button" aria-controls="fixtures">משחקים קרובים</button><button type="button" aria-controls="fixtures">תוצאות אחרונות</button>'
 $('#games .row').append(control)
 list.setAttribute('aria-live','polite')
 const names={'Maccabi Tel Aviv':'מכבי תל אביב','Hapoel Raanana':'הפועל רעננה','Hapoel Petah Tikva':'הפועל פתח תקווה','Kiryat Shmona':'עירוני קריית שמונה','Ironi Tiberias':'עירוני טבריה','Hapoel Jerusalem':'הפועל ירושלים','Maccabi Petah Tikva':'מכבי פתח תקווה','Hapoel Beer Sheva':'הפועל באר שבע','Hapoel Tel Aviv':'הפועל תל אביב','Maccabi Netanya':'מכבי נתניה','Bnei Sakhnin':'בני סכנין','Beitar Jerusalem':'בית״ר ירושלים','Hapoel Haifa':'הפועל חיפה','Hapoel Ramat Gan':'הפועל רמת גן'}
 const tz='Asia/Jerusalem',format=opts=>new Intl.DateTimeFormat('en-GB',{timeZone:tz,...opts})
 const day=format({day:'2-digit',month:'2-digit',year:'numeric'}),time=format({hour:'2-digit',minute:'2-digit'})
 const fallback=games.map(([dt,name,,venue],i)=>({at:Date.parse(dt+':00+02:00'),name,home:venue==='סמי עופר',state:'scheduled',competition:i===1?'FA Cup':'Premier League'}))
 results.forEach(([date,name,home,us,them])=>fallback.push({at:Date.parse(date.split('.').reverse().join('-')+'T12:00Z'),home,name,us,them,state:'final',competition:'Premier League'}))
 const next=$('#next'),key='mhfz.matches.v1'
 let data={games:fallback,checked:0},past=false,failed=false,busy=false,timer,signature='',kick=0
 const valid=d=>d&&Number.isFinite(d.checked)&&Array.isArray(d.games)&&d.games.length&&d.games.every(m=>m&&typeof m.name==='string'&&typeof m.competition==='string'&&Number.isFinite(m.at)&&['final','scheduled','live'].includes(m.state)&&(m.state==='scheduled'||[m.us,m.them].every(x=>Number.isInteger(x)&&x>=0&&x<100)))
 try{const saved=JSON.parse(localStorage.getItem(key));if(valid(saved))data=saved}catch{}
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const nameOf=m=>Object.hasOwn(names,m.name)?names[m.name]:esc(m.name)
 const info=m=>{
  const league=m.competition==='Premier League'?'ליגת העל':m.competition.startsWith('FA Cup')?'גביע המדינה':esc(m.competition)
  const ground=m.home||nameOf(m)==='הפועל חיפה'?'סמי עופר':games.find(g=>g[1]===nameOf(m)&&g[3]!=='סמי עופר')?.[3]||results.find(g=>g[1]===nameOf(m)&&!g[2])?.[5]||'משחק חוץ'
  return league+' · '+ground
 }
 css.textContent+=`
 #next .match-score{display:flex;justify-content:center;gap:12px;font-size:36px}
 .score-live{background:#bb1936;color:white;display:inline-block;border-radius:24px;padding:4px 12px;font-size:15px;font-weight:800}
 #next .match-mark{width:44px}
 #games .score-live{font-size:13px;padding:3px 8px}
 #next .goal-flash{color:#007547;font-size:24px;font-weight:900}
 @media(prefers-reduced-motion:no-preference){.goal-flash{animation:goalGlow .6s ease-in-out 4 alternate}@keyframes goalGlow{to{transform:scale(1.08);text-shadow:0 0 14px #46ef9b}}}
 `
 function row(m,banner=false){
  const name=nameOf(m),badge=games.find(g=>g[1]===name)?.[2],history=results.find(g=>g[1]===name)
  const haifa='<div class="side">מכבי חיפה<img alt="" src="logo.svg"></div>'
  const mark='<span aria-hidden="true" class="match-mark" style="background:'+(history?.[6]||'#234c43')+';color:'+(history?.[6]==='#ffce32'?'#212121':'white')+'">'+(history?.[7]||name.split(' ').map(w=>w[0]).slice(0,3).join(''))+'</span>'
  const opponent='<div class="side">'+name+(badge?'<img alt="" src="'+badge+'">':mark)+'</div>'
  const date=day.format(m.at).replaceAll('/','.')
  let center=date+'<b>'+time.format(m.at)+'</b>'
  if(m.state!=='scheduled'){
   const score='<b class="match-score" dir="rtl"><span>'+(m.home?m.us:m.them)+'</span><span>:</span><span>'+(m.home?m.them:m.us)+'</span></b>'
   const [label,ink,bg]=m.us>m.them?['ניצחון','#005438','#dcf7e9']:m.us===m.them?['תיקו','#354c57','#eaf0f3']:['הפסד','#95202c','#ffe8ea']
   const phase=m.minute==='HT'?'מחצית':m.minute?'דקה '+esc(m.minute):'בשידור חי'
   center=m.state==='final'?date+score+'<span class="match-status" style="color:'+ink+';background:'+bg+'">'+label+'</span>':'<span class="score-live">● LIVE · '+phase+'</span>'+score
  }
  return '<div class="fixture">'+(m.home?haifa:opponent)+'<div class="when">'+center+(banner?'':info(m))+'</div>'+(m.home?opponent:haifa)+'</div>'
 }
 const near=m=>m.state!=='final'&&m.at-Date.now()<=900000&&Date.now()-m.at<14400000
 function render(force=false){
  const now=Date.now(),rows=data.games,stale=failed||data.stale||!data.checked||now-data.checked>22200000
  const live=rows.find(m=>m.state==='live'&&near(m)&&!stale&&now-data.checked<120000)
  const waiting=rows.find(m=>near(m)&&m.at<=now&&!live)
  const upcoming=rows.filter(m=>m.state==='scheduled'&&m.at>now).sort((a,b)=>a.at-b.at).slice(0,6)
  const done=rows.filter(m=>m.state==='final').sort((a,b)=>b.at-a.at).slice(0,6)
  const focus=live||waiting||upcoming[0],sig=[focus?.at,!!live,!!waiting,past,stale].join('/')
  if(!force&&sig===signature)return
  signature=sig
  control.classList.toggle('past',past)
  Array.from(control.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(past))))
  list.innerHTML=(past?done:live?[live,...upcoming]:upcoming).map(m=>row(m)).join('')||'<p>אין משחקים להצגה כרגע.</p>'
  const checked=data.checked?day.format(data.checked)+' '+time.format(data.checked):'12.12.2026'
  note.textContent=(past?'הקבוצה הביתית מימין':'השעות לפי שעון ישראל')+' · '+(stale?'נתונים שמורים':'365Scores')+' · '+checked
  kick=0
  if(!focus){next.innerHTML='<a class="more" href="#games">ללוח המשחקים</a>';return}
  const title=live?'עכשיו במגרש':waiting?'ממתינים לעדכון':'המשחק הבא'
  const right=live?'<p role="status">עודכן ב־'+time.format(data.checked)+'</p>':waiting?'<p>אין כרגע תוצאה מאומתת</p>':'<div class="clock"></div>'
  next.innerHTML='<div class="wrap row"><div><h3>'+title+'</h3><p>'+info(focus)+'</p></div>'+row(waiting?{...focus,state:'scheduled'}:focus,true)+right+'</div>'
  if(!live&&!waiting)kick=focus.at
 }
 function tick(){
  render()
  if(!kick)return
  const t=Math.max(0,Math.floor((kick-Date.now())/1000))
  $('#next .clock').innerHTML=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map((v,i)=>'<b>'+String(v).padStart(2,'0')+'<small>'+['ימים','שעות','דקות','שניות'][i]+'</small></b>').join('<i>:</i>')
 }
 async function sync(){
  if(busy||document.hidden)return
  busy=true
  clearTimeout(timer)
  let goal=false
  try{
   const r=await fetch('https://haifa-green-1913.golan22.chatgpt.site/api/matches',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(22000)})
   if(!r.ok)throw Error()
   const d=await r.json()
   if(!valid(d)||d.checked<data.checked)throw Error()
   goal=!d.stale&&Date.now()-data.checked<120000&&d.games.some(m=>m.state==='live'&&data.games.some(o=>o.id===m.id&&o.state==='live'&&o.us<m.us))
   data=d;failed=false
   if(!d.stale)try{localStorage.setItem(key,JSON.stringify(d))}catch{}
  }catch{failed=true}
  busy=false
  render(true);tick()
  const status=$('#next [role="status"]')
  if(goal&&status){status.className='goal-flash';status.textContent='גול למכבי חיפה!';setTimeout(()=>{render(true);tick()},7000)}
  const until=Math.min(...data.games.filter(m=>m.state==='scheduled'&&m.at>Date.now()).map(m=>m.at-Date.now()-900000))
  timer=setTimeout(sync,failed||data.stale||data.games.some(near)?60000:Math.max(30000,Math.min(until,21600000+data.checked-Date.now())))
 }
 control.children[0].onclick=()=>{past=false;tick()}
 control.children[1].onclick=()=>{past=true;tick()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 tick();setInterval(tick,1000);sync()
})()
active()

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


