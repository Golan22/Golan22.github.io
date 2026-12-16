;(()=>{
const el=id=>document.getElementById(id), roster=team.filter(p=>p[2]),by=id=>roster.find(p=>p[0]===id),name=p=>p[1].match(/\((.+)\)/)?.[1]||p[1],list=['הכל','שוערים','הגנה','קישור','התקפה']
const pages=['lineup','duel','facts','kits','trivia','europe','fantasy']
const bar=document.querySelector('#zone .switcher')
const slider=document.createElement('span')
slider.className='fanSlide'
slider.setAttribute('aria-hidden','true')
bar.prepend(slider)
const motion=matchMedia('(min-width:1051px) and (prefers-reduced-motion:no-preference)')
let glide
function alignSlider(animate=false){
 const selected=bar.querySelector('[aria-pressed=true]')
 if(!motion.matches||!selected){glide?.cancel();return}
 const start=slider.getBoundingClientRect()
 const target=selected.getBoundingClientRect()
 const origin=bar.getBoundingClientRect()
 glide?.cancel()
 slider.style.left=(target.left-origin.left)+'px'
 slider.style.width=target.width+'px'
 const delta=start.left-target.left
 if(animate&&!document.documentElement.classList.contains("lessMotion")&&start.width&&Math.abs(delta)>1){
  glide=slider.animate([{transform:'translateX('+delta+'px)'},{transform:'translateX(0)'}],
   {duration:Math.min(440,290+Math.abs(delta)*.15),easing:'cubic-bezier(.22,.82,.26,1)'})
 }
}
new ResizeObserver(()=>alignSlider()).observe(bar)
motion.addEventListener('change',()=>alignSlider())
function show(id,animate=false){
 pages.forEach(key=>{el(key).hidden=key!==id;document.querySelector('[data-page="'+key+'"]').setAttribute('aria-pressed',key===id)})
 alignSlider(animate)
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{show(b.dataset.page,true);history.replaceState(null,'','#'+b.dataset.page)})
function jump(){const id=location.hash.slice(1);if(pages.includes(id)){show(id);el('zone').scrollIntoView({behavior:'instant'})}}
show('lineup');jump();addEventListener('hashchange',jump);addEventListener('load',()=>requestAnimationFrame(jump),{once:true})
const bank=el('bank'),pitch=el('pitch'),fmt=el('formation'),key='club-xi-1'
let coords=Array(11).fill(null),xi=Array(11).fill(null),pick=null,zone=-1,category=0,previous
try{let v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v?.xi)&&v.xi.length===11&&v.xi.every(id=>id===null||by(id))&&[...fmt.options].some(o=>o.value===v.f)){xi=v.xi;fmt.value=v.f;if(Array.isArray(v.coords)&&v.coords.length===11)coords=v.coords.map(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(n=>Number.isFinite(n)&&n>=0&&n<=1)?pt:null)}}catch{}
let f=fmt.value
function before(){previous={xi:[...xi],f,coords:[...coords]};el('undo').disabled=false}
function commit(){pick=null;zone=-1;try{localStorage.setItem(key,JSON.stringify({f,xi,coords}))}catch{el('saved').textContent='השמירה בדפדפן אינה זמינה.'}draw()}
function place(id,i){
 if(!id||i<0)return
 before();const j=xi.indexOf(id);if(j>=0){xi[j]=xi[i];if(!xi[j])coords[j]=null}xi[i]=id;commit()
}
function clearSlot(id){const j=xi.indexOf(id);if(j>=0){before();xi[j]=null;coords[j]=null;commit()}}
function rows(){return [1,...f.split('-').map(Number)]}
function positions(){return rows().flatMap((n,r,a)=>Array.from({length:n},(_,col)=>{
 const role=!r?1:r===1?2:r===a.length-1?4:3
 let pos=['','שוער','בלם','קשר','חלוץ'][role]
 const edge=n>=3&&(col===0||col===n-1),side=col?'ימין':'שמאל'
 if(role===2&&edge&&n>=4)pos='מגן '+(col?'ימני':'שמאלי')
 if(role===4&&edge)pos='כנף '+side
 if(role===3){
  if(r===2&&a.length>=5&&n<=2)pos='קשר אחורי'
  if(r===a.length-2&&a.length>=5&&n<=3)pos='קשר התקפי'
  if(edge&&(n>=4||r===a.length-2&&a.length>=5))pos='כנף '+side
 }
 return {role,pos}
}))}
function bankDraw(){
 const q=el('query').value.trim().toLowerCase()
 const pool=roster.filter(p=>(!category||p[3]===list[category])&&(p[1]+' '+p[2]).toLowerCase().includes(q))
 el('total').textContent=pool.length+' מתוך '+roster.length
 bank.innerHTML=pool.map(p=>'<button class="'+(xi.includes(p[0])?"used":"")+'" data-p="'+p[0]+'" aria-pressed="'+(pick===p[0])+'"><img draggable="false" src="'+p[0]+'.webp" alt=""><span>'+name(p)+'<small>'+p[4]+' · '+p[2]+'</small></span><em>'+(xi.includes(p[0])?'בהרכב':'+')+'</em></button>').join('')||'<p>אין התאמות. נסה שם או מספר אחר.</p>'
}
function layout(){
 if(!pitch.clientWidth)return
 const lines=rows(),w=pitch.clientWidth,h=pitch.clientHeight
 let j=0
 lines.forEach((n,r)=>{for(let c=0;c<n;c++){
  const b=pitch.querySelector('[data-slot="'+j+'"]'),radius=b.firstElementChild.offsetWidth/2
  const [x,y]=coords[j]||[(c+.5)/n,1-(r+.5)/lines.length-11/h]
  const edge=Math.max(radius,b.lastElementChild.offsetWidth/2)
  b.style.left=Math.max(edge,Math.min(w-edge,x*w))+'px'
  b.style.top=Math.max(0,Math.min(h-b.offsetHeight,y*h-radius))+'px'
  j++
 }})
}
new ResizeObserver(layout).observe(pitch)
function draw(){
 let i=0,ps=positions()
 pitch.dataset.lines=rows().length;pitch.innerHTML=rows().map(n=>'<div>'+Array.from({length:n},()=>{
 const j=i++,id=xi[j],p=by(id)
 return '<button data-slot="'+j+'" '+(p?'data-p="'+id+'"':'')+' aria-pressed="'+(j===zone||!!id&&pick===id)+'" aria-label="'+ps[j].pos+' '+(p?name(p):'פנוי')+'">'+(p?'<img draggable="false" src="'+id+'.webp" alt=""><b>'+name(p)+'</b>':'<i>+</i><b>'+ps[j].pos+'</b>')+'</button>'
 }).join('')+'</div>').join('')
 layout()
 bankDraw()
 el('count').textContent=xi.filter(Boolean).length+'/11'
 el('advice').textContent=pick?name(by(pick))+' נבחר. בחר עמדה או שחקן להחלפה.':zone>=0?'בחר שחקן מהבנק לעמדת '+ps[zone].pos+'.':'גרור בחופשיות. קרוב לעיגול פנוי השחקן ייצמד למרכזו. להחלפה, גרור אותו ישירות על תמונה של שחקן אחר.'
 el('removePlayer').hidden=!xi.includes(pick)||!pick;el('cancelPick').hidden=!pick&&zone<0
 el('fill').disabled=xi.every(Boolean);el('reset').disabled=!xi.some(Boolean)
}
el('roles').innerHTML=list.map((v,i)=>'<button aria-pressed="'+(!i)+'">'+v+'</button>').join('')
;[...el('roles').children].forEach((b,i)=>b.onclick=()=>{category=i;[...el('roles').children].forEach(c=>c.setAttribute('aria-pressed',c===b));bankDraw()})
el('query').oninput=bankDraw
fmt.onchange=()=>{before();coords.fill(null);f=fmt.value;commit()}
el('fill').onclick=()=>{before();positions().forEach(({pos,role},i)=>{
 if(xi[i])return
 const pool=roster.filter(p=>!xi.includes(p[0]))
 xi[i]=(pool.find(p=>p[4]===pos)||pool.find(p=>pos.startsWith('כנף')&&p[4]==='כנף')||pool.find(p=>role===3&&p[4]==='קשר')||pool.find(p=>p[3]===list[role])||pool.find(p=>p[4]!=='שוער')||pool[0])[0]
});commit()}
el('reset').onclick=()=>{before();coords.fill(null);xi.fill(null);commit()}
el('undo').onclick=()=>{coords=previous.coords;xi=previous.xi;fmt.value=f=previous.f;el('undo').disabled=true;commit()}
el('removePlayer').onclick=()=>clearSlot(pick)
el('cancelPick').onclick=()=>{pick=null;zone=-1;draw()}
function tap(b){
 const id=+b.dataset.p,j=Number(b.dataset.slot)
 if(j>=0&&pick)return place(pick,j)
 if(zone>=0&&id)return place(id,zone)
 if(id){pick=pick===id?null:id;zone=-1}
 else{zone=zone===j?-1:j}
 draw()
}
let drag,ghost,suppress=0
const work=document.querySelector('.work')
work.onclick=e=>{const b=e.target.closest('[data-p],[data-slot]');if(b&&(!e.detail||Date.now()>suppress)){
 const slot=b.dataset.slot,player=b.dataset.p
 tap(b)
 if(!e.detail)(slot!==undefined?pitch.querySelector('[data-slot="'+slot+'"]'):bank.querySelector('[data-p="'+player+'"]'))?.focus({preventScroll:true})
}}
work.onpointerdown=e=>{
 const b=e.target.closest('[data-p]')
 if(!b||e.button!==0||!e.isPrimary)return
 const rect=b.firstElementChild.getBoundingClientRect()
 const dx=pitch.contains(b)?rect.left+rect.width/2-e.clientX:0
 const dy=pitch.contains(b)?rect.top+rect.height/2-e.clientY:0
 drag={dx,dy,id:+b.dataset.p,x:e.clientX,y:e.clientY,k:e.pointerId,b}
}
function target(e){
 const x=e.clientX,y=e.clientY,under=document.elementFromPoint(x,y)
 if(under?.closest('#bank'))return bank
 if(!under?.closest('.grass'))return null
 if(under.matches('#pitch img')&&+under.parentElement.dataset.p!==drag.id)return under.parentElement
 let best=pitch, distance=Infinity
 for(const slot of pitch.querySelectorAll('button:not([data-p])')){
  const r=slot.firstElementChild.getBoundingClientRect()
  const d=Math.hypot(x+drag.dx-r.left-r.width/2,y+drag.dy-r.top-r.height/2)
  if(d<=r.width/2+8&&d<distance){best=slot;distance=d}
 }
 return best
}
function dropFree(e){
 const rect=pitch.getBoundingClientRect(),x=e.clientX+drag.dx,y=e.clientY+drag.dy
 let i=xi.indexOf(drag.id)
 if(i<0){
  let distance=Infinity
  for(const slot of pitch.querySelectorAll('button:not([data-p])')){
   const r=slot.firstElementChild.getBoundingClientRect()
   const d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)
   if(d<distance){distance=d;i=Number(slot.dataset.slot)}
  }
 }
 if(i<0){el('advice').textContent='ההרכב מלא. להחלפה, גרור שחקן ישירות על תמונה במגרש.';return}
 before()
 xi[i]=drag.id
 coords[i]=[(x-rect.left)/rect.width,(y-rect.top)/rect.height]
 commit()
}
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.k)return
 if(!ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
 if(!ghost){
 drag.b.setPointerCapture(e.pointerId);ghost=document.createElement('div');ghost.id='floating';ghost.innerHTML='<img src="'+drag.id+'.webp" alt=""><b>'+name(by(drag.id))+'</b>';document.body.append(ghost)
 }
 const to=target(e),last=document.querySelector('.over')
 if(last!==to){last?.classList.remove('over');to?.classList.add('over')}
 const circle=to&&to!==pitch&&to!==bank?to.firstElementChild.getBoundingClientRect():null
 ghost.style.left=(circle?circle.left+circle.width/2:e.clientX+drag.dx)+'px'
 ghost.style.top=(circle?circle.top+circle.height/2:e.clientY+drag.dy)+'px'
 drag.b.classList.add('dragSource')
 if(e.clientY<95)scrollBy({top:-14,behavior:'instant'})
 if(e.clientY>innerHeight-45)scrollBy({top:14,behavior:'instant'})
})
function end(e){
 if(!drag||e.pointerId!==drag.k)return
 if(ghost){
 drag.b.classList.remove('dragSource');ghost.remove();ghost=null;suppress=Date.now()+350
 document.querySelector('.over')?.classList.remove('over')
 const to=e.type==='pointerup'?target(e):null
 if(e.type==='pointerup'&&to){if(to===bank)clearSlot(drag.id);else if(to===pitch)dropFree(e);else place(drag.id,+to.dataset.slot)}
 }
 drag=null
}
let lastWidth=innerWidth
window.addEventListener('resize',()=>{
 if(lastWidth===innerWidth)return
 lastWidth=innerWidth
 if(drag)end({pointerId:drag.k,type:'pointercancel'})
 requestAnimationFrame(layout)
})
window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);draw()
const stats=['מהירות','בעיטה','מסירה','כדרור','הגנה','פיזיות']
const base={'שוער':[54,32,74,53,88,81],'בלם':[70,46,70,62,86,85],'מגן ימני':[84,57,77,78,76,72],'מגן שמאלי':[82,59,78,78,76,72],'קשר':[77,72,83,81,69,72],'קשר אחורי':[76,59,82,79,84,80],'קשר התקפי':[80,79,83,85,51,67],'כנף':[87,75,73,85,42,68],'חלוץ':[79,86,68,76,41,82]}
const values=p=>base[p[4]].map((v,j)=>v+((p[0]*(7+j*4)+j*3)%13)-6)
const avg=p=>{const v=values(p).sort((a,b)=>b-a);return Math.round((v[0]+v[1]+v[2])/3)}
const random=a=>a[Math.floor(Math.random()*a.length)]
let pair=[roster[0],roster[2]],mode=0,round=0,score=[0,0],result='',shown=false
const arena=el('arena')
function pickTwo(){const a=random(roster);return [a,random(roster.filter(p=>p!==a))]}
function renderCard(p,i){
 const concealed=mode&&!shown&&i
 const select='<select aria-label="'+(i?'שחקן שני':'שחקן ראשון')+'">'+roster.map(t=>'<option value="'+t[0]+'" '+(p===t?'selected':'')+' '+(pair[1-i]===t?'disabled':'')+'>'+name(t)+'</option>').join('')+'</select>'
 return '<div class="deck">'+(mode?'<strong>'+(i?'המחשב':'הקלף שלך')+'</strong>':select)+'<div class="foil '+(i?'gold':'')+'">'+(concealed?'<div class="backFace"><img src="logo.svg" alt="קלף נסתר">?</div>':'<div class="face"><strong>'+avg(p)+'</strong><img src="'+p[0]+'.webp" alt=""><b>'+name(p)+'</b></div><small>'+p[4]+'</small><div class="powers">'+values(p).map((v,j)=>'<span>'+stats[j]+' <b>'+v+'</b></span>').join('')+'</div>')+'</div></div>'
}
function play(j){
 if(shown)return
 const v=pair.map(p=>values(p)[j]),winner=v[0]===v[1]?-1:v[0]>v[1]?0:1
 if(winner>=0)score[winner]++
 shown=true;round++
 result=stats[j]+' · '+name(pair[0])+' '+v[0]+' מול '+name(pair[1])+' '+v[1]+' · '+(winner<0?'תיקו בסיבוב':winner?'נקודה למחשב':'נקודה לך!')
 render()
}
function render(){
 const vs=mode?'סיבוב '+(shown?round:round+1)+' מתוך 5　 | 　אתה '+score[0]+'　 המחשב '+score[1]:'בחר שני שחקנים והשווה בין שש היכולות שלהם'
 arena.innerHTML='<h3>'+vs+'</h3><div class="battle">'+renderCard(pair[0],0)+'<i>VS</i>'+renderCard(pair[1],1)+'</div><div id="matchUI" aria-live="polite"></div>'
 const ui=el('matchUI')
 if(!mode){
 arena.querySelectorAll('select').forEach((s,i)=>s.onchange=()=>{pair[i]=by(+s.value);render();arena.querySelectorAll('select')[i].focus({preventScroll:true})})
 const a=values(pair[0]),b=values(pair[1]),w=a.filter((v,j)=>v>b[j]).length,l=a.filter((v,j)=>v<b[j]).length
 ui.innerHTML='<strong>'+(w===l?'שוויון במספר היתרונות':name(pair[+(l>w)])+' מוביל ב־'+Math.max(w,l)+' מתוך 6 יכולות')+'</strong><div class="meters">'+stats.map((s,i)=>'<div><b>'+a[i]+'</b><span><i style="width:'+a[i]+'%"></i></span>'+s+'<span><i style="width:'+b[i]+'%"></i></span><b>'+b[i]+'</b></div>').join('')+'</div><button class="btn">הגרלת זוג חדש</button>'
 ui.querySelector('button').onclick=()=>{pair=pickTwo();render()}
 }else if(!shown){
 ui.innerHTML='<p>איזו יכולת תנצח את הקלף הנסתר? הערך הגבוה זוכה בנקודה.</p><div class="skills">'+stats.map((s,j)=>'<button>'+s+' '+values(pair[0])[j]+'</button>').join('')+'</div>'
 ui.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>play(j))
 }else{
 ui.innerHTML='<p>'+result+'</p>'+(round===5?'<h3>'+(score[0]===score[1]?'המשחק הסתיים בתיקו':score[0]>score[1]?'ניצחת במשחק!':'המחשב ניצח במשחק')+'</h3>':'')+'<button class="btn">'+(round===5?'משחק חדש':'לסיבוב הבא')+'</button>'
 ui.querySelector('button').onclick=()=>{if(round===5){score=[0,0];round=0}shown=false;pair=pickTwo();render()}
 }
}
const modes=[...el('modes').children]
let compare=pair,hand
modes.forEach((b,i)=>b.onclick=()=>{
 if(i===mode)return
 if(i){compare=pair;pair=hand||pickTwo()}else{hand=pair;pair=compare}
 mode=i;modes.forEach(x=>x.setAttribute('aria-pressed',x===b));render()
})
modes[0].setAttribute('aria-pressed',true);render()
const facts=[
 ['1994','39 משחקים, אפס הפסדים','במשך כל עונת 1993/94 לא הצליחה אף יריבה בליגה לנצח את מכבי חיפה. הירוקים סיימו את כל 39 המחזורים ללא הפסד וזכו באליפות.','team'],
 ['2002','לילה ירוק בקפריסין','איפה ניצחה מכבי חיפה את מנצ׳סטר יונייטד בשלושה שערים ללא מענה? דווקא בניקוסיה. שניים מהשערים באותו ערב הובקעו בבעיטות מרחוק.','stadium'],
 ['1984','הקרן ששינתה את ההיסטוריה','המהלך שהביא את האליפות הראשונה התחיל בדגל הקרן. ציון מרילי הגביה ומשה סלקטר כבש את שער הניצחון מול מכבי רמת עמידר.','old'],
 ['2022','עשרים שנה של ציפייה','הצמד של עומר אצילי מול יובנטוס העניק לירוקים ניצחון ראשון בשלב הבתים של ליגת האלופות אחרי הפסקה של שני עשורים.','crowd'],
 ['1995','הרצף נמשך גם בעונה הבאה','הריצה של הירוקים בלי הפסד בליגה לא נעצרה בשריקת הסיום של עונת האליפות. היא נמשכה 46 משחקים עד שאשדוד קטעה אותה בחיפה בעונת 1994/95.','stadium'],
 ['2002','הראשונה מישראל','בדרך לשלב הבתים של ליגת האלופות עברה מכבי חיפה את שטורם גראץ האוסטרית. בכך הפכה לישראלית הראשונה שהגיעה לשלב הזה.','team'],
 ['1984','מאיפה עלו השחקנים לדשא?','ביום האליפות הראשונה בקריית אליעזר יצאו שחקני מכבי אל כר הדשא דרך יציעי 9 ו־10, כפי שהיה נהוג אז.','old']]
let fact=0
function tell(){
 const [year,title,str,pic]=facts[fact]
 el('factView').innerHTML='<div class="storyPic" style="background-image:url('+pic+'.jpg)"><b>'+year+'</b></div><div class="storyText"><strong>הידעת? · '+(fact+1)+' מתוך '+facts.length+'</strong><h3>'+title+'</h3><p>'+str+'</p><div><button>הקודמת</button><button>לעובדה הבאה</button></div></div>'
 el('factView').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{fact=(fact+(i?1:-1)+facts.length)%facts.length;tell()})
}tell()
})()
