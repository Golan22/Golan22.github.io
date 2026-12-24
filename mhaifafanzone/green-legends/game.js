import {additions} from './europe.js'
import {render} from './view.js?v=8'
import {teams} from './teams.js'
const $=id=>document.getElementById(id),cl=(v,l,h)=>Math.max(l,Math.min(v,h)),hyp=Math.hypot,D=(a,b)=>hyp(a.x-b.x,a.z-b.z),keys=new Set(),P=[],B={},levels=['קל','רגיל','קשה']
let state='home',level=1,sel,owner,last,lock,held,goals,time,charge=0,wait=0,joy=[0,0],audio,on=true,noise,history=[],replay=[],resumer,mode='',target,tip=0
for(let t=0;t<2;t++)for(let i=0;i<5;i++)P.push({t,i,s:t?-1:1,num:[1,4,7,11,10][i]})
let choices=[5,8],squads=choices.map(i=>teams[i].players.slice()),kits=[],bench=[],changes=0,dead=null,record=[]
const leagues=['ליגת העל','פרמייר ליג','לה ליגה','סרייה א׳','בונדסליגה']
const countries=['ישראל','אנגליה','ספרד','איטליה','גרמניה']
const roles={GK:'שוער',DF:'הגנה',MF:'קישור',FW:'התקפה'}
const offset=teams.length
for(const [league,code,color,name,english,slug,rows] of additions){
 teams.push({league,code,color,name,english,source:'https://en.wikipedia.org/wiki/'+slug,
  players:rows.map(([num,position,name])=>({num,name,role:roles[position],keeper:position==='GK'}))})
}
const groups=[[5,8,11,12,13,3,10,2,9,7,0,6,4,1],...countries.slice(1).map((_,j)=>additions.flatMap((a,i)=>a[0]===j+1?[i+offset]:[]))]
const leagueOf=id=>teams[id].league||0
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
const diff=(a,b)=>Math.hypot(...rgb(a).map((v,j)=>v-rgb(b)[j]))
function outfit(){
 kits=choices.map(i=>teams[i].color)
 if(diff(...kits)<145)kits[1]=diff(kits[0],'#fafcff')>240?'#fafcff':'#101b39'
}
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'׳. -]/g,'')
const saved=new Map()
function remember(){choices.forEach((id,t)=>saved.set(id,squads[t].slice()))}
function change(side,id){
 if(id===choices[1-side])return
 remember()
 choices[side]=id;squads[side]=(saved.get(id)||teams[id].players).slice()
}
function pick(side=0,league=leagueOf(choices[side])){
 state='choose';screen(false);$('setup').hidden=false;outfit()
 const names=['הקבוצה שלך','היריבה'],box=$('league')
 const club=t=>'<button class="club '+(t===side?'active':'')+'" data-side="'+t+'" aria-pressed="'+(side===t)+'">'+jersey(kits[t],choices[t])+'<div><small>'+names[t]+' · '+countries[leagueOf(choices[t])]+'</small>'+teams[choices[t]].name+'</div></button>'
 box.innerHTML='<nav><button id="backHome">חזרה</button><strong>GREEN <b>LEGENDS</b></strong></nav><h2>בחר את '+names[side]+'</h2><div class="versus">'+club(0)+'<strong>VS</strong>'+club(1)+'</div>'+
 '<div class="lgbar" role="group" aria-label="בחירת ליגה">'+leagues.map((name,i)=>'<button data-lg="'+i+'" aria-pressed="'+(league===i)+'">'+name+'<span>'+countries[i]+'</span></button>').join('')+'</div>'+
 '<div class="matchsearch"><input id="findClub" type="search" aria-label="חיפוש קבוצה בליגה" placeholder="חיפוש קבוצה בעברית או באנגלית"><small id="lgCount" role="status"></small></div>'+
 '<div class="teamGrid">'+groups[league].map(i=>'<button data-id="'+i+'" class="'+(choices[side]===i?'chosen':'')+'" aria-pressed="'+(choices[side]===i)+'" '+(choices[1-side]===i?'disabled':'')+'>'+jersey(teams[i].color,i)+teams[i].name+'</button>').join('')+'</div>'+
 '<div class="lineups"><b>החמישייה שלך</b>'+squads[0].slice(0,5).map(x=>'<bdi>'+safe(x.name)+'</bdi>').join(' • ')+'</div><div class="actions"><button id="roster">עריכת הרכב</button><button id="begin" class="primary">התחל משחק</button></div><aside>עונת 2026/27 · חמישיות לבחירה · הסגלים אינם מתעדכנים בזמן אמת</aside>'
 $('backHome').onclick=home;$('begin').onclick=start;$('roster').onclick=()=>swaps(false,null,side)
 box.querySelectorAll('[data-side]').forEach(el=>el.onclick=()=>pick(+el.dataset.side))
 box.querySelectorAll('[data-lg]').forEach(el=>el.onclick=()=>{pick(side,+el.dataset.lg);box.querySelector('[aria-pressed=true][data-lg]').focus({preventScroll:true})})
 const cards=[...box.querySelectorAll('[data-id]')]
 cards.forEach(el=>el.onclick=()=>{
  change(side,+el.dataset.id)
  pick(1-side,league)
  $('setup').scrollTop=0;box.scrollTop=0
 })
 const input=$('findClub')
 input.oninput=()=>{
  let n=0
  for(let card of cards){
   const t=teams[+card.dataset.id]
   card.hidden=!norm([t.name,t.english,t.code].join(' ')).includes(norm(input.value))
   if(!card.hidden)n++
  }
  $('lgCount').textContent=n===1?'קבוצה אחת':n?n+' קבוצות':'אין תוצאות'
 }
 input.oninput()
}
function swaps(live,index=null,side=0){

 if(live){state='paused';volume()}
 const active=live?P.slice(0,5):squads[0].slice(0,5),pool=live?bench:squads[0].slice(5)
 const maxed=live&&changes>=5
 function row(p,i,sub){
  const disabled=maxed||(!sub&&!i&&!leagueOf(choices[0]))||(sub&&(index===null||!!p.keeper!==(index===0)))
  return '<button data-'+(sub?'sub':'pick')+'="'+i+'" '+(disabled?'disabled':'')+' class="'+(!sub&&i===index?'chosen':'')+'"><b>'+p.num+'</b><bdi>'+safe(p.name)+'</bdi><span>'+p.role+'</span></button>'
 }
 const title=live?'חילופים • '+changes+' מתוך 5':'הרכב • '+teams[choices[0]].name
 const prompt=maxed?'נוצלו כל החילופים':index===null?'בחר שחקן להחלפה':index===0?'בחר שוער מחליף':'בחר מחליף עבור '+safe(active[index].name)
 modal(title,'<p>'+prompt+'</p><div class="subs"><div>על המגרש'+active.map((p,i)=>row(p,i,false)).join('')+'</div><div>ספסל<div class="reserve">'+pool.map((p,i)=>row(p,i,true)).join('')+'</div></div></div>',[[live?'המשך משחק':'סיום עריכה',()=>{if(live){state='play';volume()}else pick(side)}]])
 $('box').classList.add('big')
 $('box').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>swaps(live,+b.dataset.pick,side))
 $('box').querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.sub
  if(maxed||index===null||!!pool[i].keeper!==(index===0))return
  if(live){
   const old=P[index],incoming=bench.splice(i,1)[0]
   record.unshift('חילוף • '+old.name+' יצא, '+incoming.name+' נכנס')
   Object.assign(old,incoming,{slide:0,cool:0,strike:0});changes++;history=[]
  }else [squads[0][index],squads[0][i+5]]=[squads[0][i+5],squads[0][index]]
  swaps(live,null,side)
 })
}

function jersey(c,i){
 return '<svg class="kit" viewBox="0 0 70 70" aria-hidden="true"><path fill="'+c+'" d="M24 5L10 10 0 28 13 35 18 28 17 64H53L52 28 57 35 70 28 60 10 46 5Q35 18 24 5Z"/><path fill="#00162744" d="M23 24L17 64H53L48 55 26 57ZM10 10L0 28 13 35ZM60 10L70 28 57 35Z"/><path fill="none" stroke="'+(c==='#fafcff'?'#162b43':'#fffe')+'" stroke-width="3" d="M24 6Q35 21 46 6M3 25L14 31M67 25L56 31"/><text x="35" y="41" fill="'+(c==='#fafcff'||c.startsWith('#ff')?'#162539':'white')+'" font-family="Arial" font-size="12" font-weight="900" text-anchor="middle">'+teams[i].code+'</text></svg>'
}
$('subsBtn').onclick=()=>swaps(true)
function lineUp(){
 outfit();bench=squads[0].slice(5);changes=0;record=[];dead=null
 P.forEach(p=>Object.assign(p,squads[p.t][p.i],{color:kits[p.t]}))
 document.querySelectorAll('#hud span').forEach((el,i)=>{el.textContent=teams[choices[i]].code;el.style.setProperty('--kit',kits[i]);el.style[i?'borderRightColor':'borderLeftColor']=kits[i]})
 $('player').style.setProperty('--kit',kits[0])
}
function restart(type,t,x,z){
 clear();ready=false;tip=0;history=[];feedbackTime=0
 let dir=t?-1:1,keeper=type==='בעיטת שוער',corner=type==='קרן'
 let point={x,z},k=keeper?P[5*t]:near(t,point)
 dead={type,t,age:0,k}
 Object.assign(B,{x,z,y:.31,vx:0,vz:0,vy:0});own(k)
 k.x=x-(corner?-.35:.62)*dir;k.z=z+(corner||type==='חוץ'?Math.sign(z)*.4:0);k.a=Math.atan2(24*dir-k.x,-k.z)
 if(!t)sel=k;else sel=near(0,B)
 let j=0
 for(let p of P){
 p.vx=p.vz=0;p.slide=0;p.moving=0;if(p===k)continue
 if(!p.i){p.x=-22.8*p.s;p.z=0;continue}
 if(corner&&p.t===t){p.x=dir*[19,16,11][j];p.z=[1,-4,7][j++]*Math.sign(z)}
 if(corner&&p.t!==t){p.x=dir*(p.i===1?20:17);p.z=[0,-1,4,-6,8][p.i]}

 if(D(p,B)<3.6){p.x=cl(x-(Math.sign(x)||1)*4,-23,23);p.z=cl(z+(p.i-2)*2,-14,14)}
 p.a=Math.atan2(x-p.x,z-p.z)
 }

 record.unshift(type+' • '+teams[choices[t]].name);tone(1700,.22,1450)
}

function setTick(dt){
 dead.age+=dt

 if(dead.t&&dead.age>1.15){
 pass(dead.type==='קרן')

 }else if(!dead.t&&charge){charge=Math.min(1,charge+dt*1.45);if(charge===1)shoot()}
}
function judgeBoundary(){
 let touch=owner||last
 if(Math.abs(B.z)>15){restart('חוץ',1-touch.t,cl(B.x,-23,23),Math.sign(B.z)*14.95);return true}
 if(Math.abs(B.x)<24)return false
 let attacker=B.x>0?0:1
 if(Math.abs(B.z)<4&&B.y<3.1){
 goals[attacker]++;resumer=1-attacker;mode='goal';wait=1.45;replay=history.slice(-110);tone(650,.65,1200)
 record.unshift('שער • '+teams[choices[attacker]].name+' • '+touch.name)
 if(noise&&on){noise.gain.value=.28;noise.gain.linearRampToValueAtTime(.035,audio.currentTime+2)}
 }else if(touch.t!==attacker)restart('קרן',attacker,Math.sign(B.x)*23.92,Math.sign(B.z||1)*14.92)
 else restart('בעיטת שוער',1-attacker,Math.sign(B.x)*21,0)
 return true
}

function tone(f,d=.1,end=f){
 if(!audio||!on)return
 let o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime
 o.connect(g).connect(audio.destination);o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,n+d);g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.0001,n+d);o.start();o.stop(n+d)
}
function volume(){if(noise)noise.gain.value=on&&state==='play'?.035:0}
function initAudio(){
 if(!window.AudioContext)return
 if(audio)return audio.resume()
 audio=new AudioContext();let buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=buf.getChannelData(0),v=0
 for(let i=0;i<a.length;i++)a[i]=v=.88*v+.12*(Math.random()*2-1)
 let src=audio.createBufferSource();src.buffer=buf;src.loop=true;noise=audio.createGain();src.connect(noise).connect(audio.destination);src.start();volume()
}
$('sound').onclick=()=>{initAudio();on=!on;$('wave').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6');volume();tone(520)}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function clear(){heldCodes.clear();keys.clear();charge=0;joy=[0,0];$('stick').style.transform=''}
function modal(title,body,buttons){
 $('box').classList.remove('big');clear();$('veil').hidden=false;$('box').innerHTML='<h2>'+title+'</h2>'+body
 for(let [name,fn] of buttons){let b=document.createElement('button');if(name===buttons[0][0])b.className='primary';b.textContent=name;b.onclick=()=>{$('veil').hidden=true;fn()};$('box').append(b)}
}
$('level').onclick=()=>modal('רמת קושי','',levels.map((v,i)=>[v+(level===i?' ✓':''),()=>{$('diff').textContent=v;level=i}]))
let legacy=false,ready=false,feedback='',feedbackTime=0
try{legacy=localStorage.getItem('green-layout')==='wasd'}catch{}
function help(back){
 let rows=[['תנועה',legacy?'WASD / ↑↓←→':'↑↓←→'],['מסירה / החלפה',legacy?'J':'S / J'],['בעיטה / גלישה',legacy?'Space':'D / Space'],['הרמה',legacy?'K':'A / K'],['ספרינט',legacy?'Shift':'E / Shift'],['השהיה','Esc']]
 modal('איך משחקים','<p>אתה תוקף ימינה. החזק את מקש הבעיטה לטעינה ושחרר כדי לבעוט.</p>'+rows.map(([a,b])=>'<p>'+a+'<em>'+b+'</em></p>').join('')+'<p>בשלט השתמש במוט השמאלי לתנועה, A למסירה, B לבעיטה, X להרמה ו־RT לספרינט.</p><p>בטלפון מומלץ לשחק לרוחב. בקרן ובחוץ כוון בחצים ומסור או בעט. חילופים דרך תפריט ההשהיה. גלשו לכיוון הכדור כדי לחטוף אותו.</p>',[['חזרה',back],[legacy?'עבור לחצים ומסירה ב־S':'עבור לתנועת WASD ומסירה ב־J',()=>{legacy=!legacy;try{localStorage.setItem('green-layout',legacy?'wasd':'classic')}catch{}help(back)}]])
}
$('help').onclick=()=>help(()=>{})
function screen(play){
 document.body.classList.toggle('play',play)
 for(let id of ['hud','pause','field','subsBtn'])$(id).hidden=!play
 $('home').hidden=play;$('touch').hidden=!play||!(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches);$('notice').textContent='';volume()
}
function pause(){
 if(state!=='play')return
 state='paused';volume();modal('המשחק מושהה',record.slice(0,4).map(x=>'<p>'+x+'</p>').join(''),[['המשך משחק',()=>{state='play';volume()}],['חילופים',()=>swaps(true)],['בחירת קבוצות',()=>pick()],['איך משחקים',()=>help(()=>{state='play';pause()})],['התחל מחדש',start],['תפריט ראשי',home]])
}
function home(){$('setup').hidden=true;state='home';screen(false);clear()}
$('pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function own(p){p.slide=0;owner=p;held=0;target=null;charge=0;if(!p.t&&p.i)sel=p;else if(p.t&&(!sel||D(sel,p)>8))sel=near(0,p);lock=.36}
function kickoff(team){
 dead=null;ready=team===0;feedbackTime=0;tip=ready?2:0
 for(let p of P)Object.assign(p,{x:[-22,-14,-7,-7,-3][p.i]*p.s,z:[0,0,-9,9,0][p.i],a:p.s*Math.PI/2,strike:0,step:0,moving:0,vx:0,vz:0,slide:0,cool:0})
 sel=field(0).at(-1);own(field(team).at(-1));owner.x=-.75*owner.s
 Object.assign(B,{x:0,z:0,y:.31,vx:0,vz:0,vy:0});last=null;history=[];mode='';wait=0;clear();tone(1850,.35,1550)
}
function start(){accumulator=0;prev=performance.now();$('setup').hidden=true;lineUp();initAudio();state='play';screen(true);goals=[0,0];time=180;tip=2;kickoff(0);$('start').blur()}
$('start').onclick=()=>pick()
const field=t=>P.filter(p=>p.t===t&&p.i),near=(t,b)=>field(t).sort((a,c)=>D(a,b)-D(c,b))[0]
function dir(){let x=joy[0]+(+keys.has('r'))-(+keys.has('l')),z=joy[1]+(+keys.has('d'))-(+keys.has('u')),n=Math.max(1,hyp(x,z));return [x/n,z/n]}
function kick(x,z,speed,up,to=null){
 if(dead){if(dead.type==='בעיטת שוער'&&owner.t===0&&!to){let q=near(0,B);to=q;x=q.x-B.x;z=q.z-B.z}dead=null;sel=field(0).includes(sel)?sel:near(0,B)}
 let n=hyp(x,z)||1
 Object.assign(B,{vx:speed*x/n,vz:speed*z/n,vy:up})
 owner.strike=.32;owner.aim=Math.atan2(x,z);last=owner;owner=null;target=to;lock=.22;charge=0;tone(160,.13,38)
 if(to&&!to.t)sel=to;else if(!sel.i)sel=near(0,B)
}
function pass(lob=false){
 let p=owner,[x,z]=dir();if(p.t||hyp(x,z)<.2){x=p.s;z=0}
 // Prefer a teammate in the requested direction with an open passing lane.
 function rank(q){
  let dx=q.x-B.x,dz=q.z-B.z,d=hyp(dx,dz)||1,risk=0
  for(let m of P)if(m.t!==p.t){
   let u=((m.x-B.x)*dx+(m.z-B.z)*dz)/(d*d)
   if(u>.04&&u<1.05)risk=Math.max(risk,1-hyp(m.x-B.x-u*dx,m.z-B.z-u*dz)/1.9)
  }
  return (x*dx+z*dz)/d+(lob?.018:-.018)*d+dx*p.s*.012-risk*(lob?.12:.64)
 }
 let q=field(p.t).filter(q=>q!==p).sort((a,b)=>rank(b)-rank(a))[0]
 let lead=cl(D(q,B)/23,.08,.56)
 let dx=cl(q.x+q.vx*lead,-22,22)-B.x,dz=cl(q.z+q.vz*lead,-13.8,13.8)-B.z
 let d=hyp(dx,dz),speed=lob?cl(12+d*.54,14,27):cl(9+d*.82,11,29)
 let flight=d/speed
 kick(dx,dz,speed,lob?cl(8.6*flight,2.5,9.5):0,q)

}
function shoot(){
 let p=owner,z=p.t?(Math.random()>.5?1:-1)*(1.25+level*.26+Math.random()*1.65):cl(dir()[1]*3.4,-3.4,3.4)||-Math.sign(P[5].z||1)*3.24
 kick(p.s*24.4-B.x,z-B.z,p.t?17+level*3:17+14*charge,p.t?3.6:1.7+charge*4.3)
}
function action(k,down){
 if(k==='pause'&&down){if(state==='paused')document.querySelector('#box button')?.click();else pause();return}
 if(state!=='play'||mode||dead?.t)return
 if(dead&&down&&(dead.type==='חוץ'||dead.type==='קרן')&&k==='shoot'){pass(dead.type==='קרן');return}
 if(!down){if(k==='shoot'&&charge&&owner===sel)shoot();keys.delete(k);return}
 if(!k||keys.has(k))return;keys.add(k)
 if(k!=='run')ready=false
 if(k==='pass'||k==='lob'||k==='shoot'){
 feedback=owner===sel?({pass:'מסירה',lob:'הרמה',shoot:'בעיטה'})[k]:k==='shoot'?'גלישה':'החלפת שחקן'
 feedbackTime=.65
 }
 if(k==='pass'||k==='lob'){
 if(owner===sel)pass(k==='lob')
 else {let a=field(0).sort((a,b)=>D(a,B)-D(b,B));sel=a[0]===sel?(a[1]||a[0]):a[0]}
 }
 if(k==='shoot'){if(owner===sel)charge=.04;else if(!sel.cool){sel.slide=.32;sel.cool=1.05;sel.a=Math.atan2(B.x-sel.x,B.z-sel.z)}}
}
const shared={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',KeyJ:'pass',KeyK:'lob',Space:'shoot',ShiftLeft:'run',ShiftRight:'run',Escape:'pause'}
const classic={...shared,KeyS:'pass',KeyD:'shoot',KeyA:'lob',KeyE:'run'}
const wasd={...shared,KeyW:'u',KeyS:'d',KeyA:'l',KeyD:'r'}
const heldCodes=new Map()
window.onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||state==='home')return
 let k=(legacy?wasd:classic)[e.code]
 if(state==='choose'||!k||state==='end'||(state==='paused'&&k!=='pause'))return
 e.preventDefault()
 if(e.repeat||heldCodes.has(e.code))return
 heldCodes.set(e.code,k);action(k,true)
}
window.onkeyup=e=>{
 let k=heldCodes.get(e.code);heldCodes.delete(e.code)
 if(k&&![...heldCodes.values()].includes(k))action(k,false)
}
window.addEventListener('blur',()=>{heldCodes.clear();clear();pause()})
for(let k of ['pass','shoot','run','lob']){let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);action(k,true)};b.onlostpointercapture=()=>action(k,false)}
let pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,n=Math.max(r.width*.28,hyp(x,z));joy=[x/n,z/n];$('stick').style.transform='translate('+joy[0]*58+'%,'+joy[1]*58+'%)'}
pad.onlostpointercapture=()=>{joy=[0,0];$('stick').style.transform=''}
let buttons={},connected=false
function controller(){
 let g=navigator.getGamepads?.()[0];if(!g){if(connected)clear();connected=false;return}
 connected=true;joy=[g.axes[0],g.axes[1]].map(v=>Math.abs(v)>.18?v:0)
 for(let [i,k] of [[0,'pass'],[1,'shoot'],[2,'lob'],[7,'run'],[9,'pause']]){let d=!!g.buttons[i]?.pressed;if(d!==buttons[i]){buttons[i]=d;if(d&&state==='home'&&i===0&&$('veil').hidden)pick();else action(k,d)}}
}
function move(p,x,z,speed,dt){
 let n=hyp(x,z)
 if(p.slide>0){x=Math.sin(p.a);z=Math.cos(p.a);speed=6+16*p.slide;n=1}
 const pace=n>.08?speed/Math.max(1,n):0
 const blend=1-Math.exp(-dt*(p.slide?35:pace?14:21))
 p.vx+=(x*pace-p.vx)*blend;p.vz+=(z*pace-p.vz)*blend
 const v=hyp(p.vx,p.vz)
 p.moving=v>.22?1:0
 if(p.moving){p.a=Math.atan2(p.vx,p.vz);p.step+=v*dt*2.25}
 p.x=cl(p.x+p.vx*dt,-23.55,23.55);p.z=cl(p.z+p.vz*dt,-14.6,14.6)

}
function tick(dt){
 if(dead){setTick(dt);return}
 time-=dt;tip-=dt;lock-=dt;held+=dt
 if(time<=0){time=0;state='end';volume();tone(1440,.65);modal(goals[0]>goals[1]?'ניצחון ל'+teams[choices[0]].name+'!':goals[0]===goals[1]?'תיקו':teams[choices[1]].name+' ניצחה','<h2 dir=ltr>'+teams[choices[0]].code+' '+goals.join(' : ')+' '+teams[choices[1]].code+'</h2>',[['משחק נוסף',start],['בחירת קבוצות',()=>pick()],['תפריט ראשי',home]]);return}
 let [dx,dz]=dir(),chasers=[near(0,B),near(1,B)]
 if(charge){charge=Math.min(1,charge+dt*1.45);if(charge===1)shoot()}
 for(let p of P){
 p.strike=Math.max(0,p.strike-dt);let {i,s,t}=p;p.slide=Math.max(0,p.slide-dt);p.cool=Math.max(0,p.cool-dt)
 if(p===sel&&i){
  if(p===target&&hyp(dx,dz)<.12)move(p,B.x+B.vx*.18-p.x,B.z+B.vz*.18-p.z,5.7,dt)
  else move(p,dx,dz,keys.has('run')?9.2:6.6,dt)
  continue
 }
 let x,z,v=t?3.7+level*.87:5.5
 if(!i){
 x=s*(-22+cl((-B.x*s-12)*.22,0,2));z=cl(B.z*.55,-3.2,3.2);v=t?5+level:6
 if(owner===p&&held>.65)pass()
 }else if(p===owner){
 x=-23;z=-p.z*.12+Math.sin(time*2)*1.5
 if(held>.4&&p.x<-12-level*1.6)shoot()
 else if(held>1.35&&D(p,chasers[0])<3.3)pass()
 }else if(p===target||(chasers[t]===p&&owner?.t!==t&&(!target||target.t!==t))){
 x=B.x+B.vx*.16;z=B.z+B.vz*.16
 }else{
 let attack=owner?.t===t
 x=s*([-22,-12,-2,-2,5][i]+(attack?6:-3))+B.x*.55
 z=[0,0,-9,9,0][i]+B.z*.28
 x=cl(x,-21,21)
 }
 if(t&&i&&owner?.t===0&&owner.i&&!p.cool&&p===chasers[1]&&D(p,owner)<2.35&&D(p,owner)>1.1&&lock<=0&&Math.random()<dt*(.65+level*.5)){
 p.slide=.32;p.cool=1.3;p.a=Math.atan2(B.x-p.x,B.z-p.z)
 }
 if(t&&tip>1) v=0;move(p,x-p.x,z-p.z,v,dt)
 }
 for(let i=0;i<10;i++)for(let j=0;j<i;j++){
 let a=P[i],b=P[j];let n=D(a,b)||.01;if(n<.84){let f=(.84-n)/n*.5,x=(a.x-b.x)*f,z=(a.z-b.z)*f;a.x+=x;b.x-=x;a.z+=z;b.z-=z}
 }
 if(owner){
 let p=owner
 const stride=p.moving?.79+.115*Math.sin(p.step):.69
 const dx=p.x+stride*Math.sin(p.a)-B.x,dz=p.z+stride*Math.cos(p.a)-B.z
 const touch=Math.min(1,dt*24,dt*15/(hyp(dx,dz)||1))
 B.x+=dx*touch;B.z+=dz*touch;B.y=.31;B.vx=B.vz=B.vy=0
 if(judgeBoundary())return
 if(lock<=0&&p.i)for(let q of P)if(q.t!==p.t&&D(q,B)<(!q.i?1.32:q.slide?1.12:q.t?.58+.10*level:.86)){own(q);break}
 }else freeBall(dt)
}
function freeBall(dt){
 const radius=.31
 B.x+=B.vx*dt;B.z+=B.vz*dt
 B.y+=B.vy*dt-8*dt*dt;B.vy-=16*dt
 if(B.y<=radius){
  B.y=radius
  if(B.vy< -1.35){B.vy*=-.48;B.vx*=.91;B.vz*=.91}
  else B.vy=0
 }
 const speed=hyp(B.vx,B.vz)
 const drag=B.y>radius?Math.exp(-.11*dt):Math.max(0,1-dt*(.31+2.6/Math.max(.001,speed)))
 B.vx*=drag;B.vz*=drag
 // Resolve contact with the two posts and crossbar before testing the goal line.
 if(Math.abs(B.x)>23.6){
  let dx=B.x-Math.sign(B.x)*24
  let dy=Math.max(0,B.y-3.1),dz=B.z-Math.sign(B.z)*4
  if(Math.abs(B.z)<4&&3.1-B.y<Math.abs(dz)){dy=B.y-3.1;dz=0}
  const n=hyp(dx,dy,dz)
  if(n>0&&n<.38){
   let dot=(B.vx*dx+B.vy*dy+B.vz*dz)/n
   if(dot<0){
    B.x+=dx*(.38/n-1);B.y+=dy*(.38/n-1);B.z+=dz*(.38/n-1)
    B.vx-=1.74*dot*dx/n;B.vy-=1.74*dot*dy/n;B.vz-=1.74*dot*dz/n
    target=null;tone(810,.12,400)
   }
  }
 }
 if(judgeBoundary())return
 let winner=null,nearest=Infinity
 for(let p of P){
  if(p===last&&lock>0||B.y>(p.i?1.26:2.65))continue
  const d=D(p,B),reach=!p.i?1.32:p===target?1.03:p.slide?1.08:speed>19?.59:.79
  if(d<reach&&d<nearest){winner=p;nearest=d}
 }
 if(!winner)return
 const p=winner
 if(!p.i&&last?.t!==p.t&&Math.abs(B.vx)>13&&Math.abs(B.z-p.z)>.48){
  last=p;lock=.38;B.vx=p.s*cl(speed*.46,7,14);B.vz=Math.sign(B.z-p.z)*10;B.vy=3;target=null;tone(170,.11)
 }else if(p.i&&p!==target&&speed>18){
  // A hard shot glances off the defender rather than sticking to his boots.
  let nx=(B.x-p.x)/(nearest||1),nz=(B.z-p.z)/(nearest||1)
  let dot=Math.min(0,B.vx*nx+B.vz*nz)
  B.vx=.54*(B.vx-1.65*dot*nx);B.vz=.54*(B.vz-1.65*dot*nz);B.vy=1.6
  last=p;lock=.18;target=null;tone(125,.08)
 }else own(p)

}
function display(id,value){
 const el=$(id)
 if(el.textContent!==value)el.textContent=value
}
const snapshot=()=>({ready,p:P.map(p=>({...p})),b:{...B},id:P.indexOf(sel),charge})
function replayAt(progress){
 if(!replay.length)return snapshot()
 const index=cl(progress,0,1)*(replay.length-1),i=Math.floor(index)
 const a=replay[i],b=replay[i+1]
 if(!b)return a
 const t=index-i,lerp=(x,y)=>x+(y-x)*t
 return {...a,b:{...a.b,x:lerp(a.b.x,b.b.x),y:lerp(a.b.y,b.b.y),z:lerp(a.b.z,b.b.z)},
  p:a.p.map((q,k)=>({...q,x:lerp(q.x,b.p[k].x),z:lerp(q.z,b.p[k].z),step:lerp(q.step,b.p[k].step)}))}
}
let accumulator=0,prev=performance.now()
function loop(now){
 requestAnimationFrame(loop);let dt=Math.min(.09,(now-prev)/1000);prev=now
 if(document.hidden)return
 if(state==='play'||connected||navigator.getGamepads?.()[0])controller()
 if(state!=='play')return

 feedbackTime-=dt;if(ready&&Math.hypot(...dir())>.12)ready=false
 if(!ready&&!mode){
  accumulator+=dt
  while(accumulator>=1/120&&!mode&&state==='play'){tick(1/120);accumulator-=1/120}
 }else accumulator=0
 let snap=mode==='replay'?null:snapshot()
 if(!mode){if(!ready&&!dead)history.push(snap);if(history.length>120)history.shift()}
 else{
 wait-=dt
 if(mode==='goal'&&wait<=0){mode='replay';wait=2.3}
 if(mode==='replay'){
  if(wait<=0){kickoff(resumer);snap=snapshot()}
  else snap=replayAt(1-wait/2.3)
 }
 }
 display('score',goals.join(' : '));display('clock',Math.floor(Math.ceil(time)/60)+':'+String(Math.ceil(time)%60).padStart(2,'0'))
 display('player',sel.num+' • '+sel.name)
 display('notice',dead?dead.type+' • '+teams[choices[dead.t]].name+(dead.t?'':dead.type==='חוץ'||dead.type==='קרן'?' • מסירה או הרמה':' • מסירה או בעיטה'):mode==='goal'?'שער • '+teams[choices[1-resumer]].name:mode==='replay'?'הילוך חוזר':ready?($('touch').hidden?(teams[choices[0]].name+(legacy?' • מסירה ב־J':' • מסירה ב־S')):'הזז את הג׳ויסטיק או מסור כדי להתחיל'):feedbackTime>0?feedback:'')
 display('shoot',dead&&!dead.t&&dead.type==='קרן'?'הרמה':dead&&!dead.t&&dead.type==='חוץ'?'מסירה':owner===sel?'בעיטה':'גלישה');display('pass',owner===sel?'מסירה':'החלפה')
 render(snap,mode,now)
}
requestAnimationFrame(loop)
$('start').disabled=false
