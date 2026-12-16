;(()=>{
const root=document.getElementById('fantasy'), get=id=>document.getElementById(id)
const categories=['בית','חוץ','שלישי']
const patterns=['חלק','פסי אורך','רכסי הכרמל','ברקים','טבעות','יהלומים','גלים','אלכסון','משבצות','שבילים','כנפיים','שמיים','שקיעה','שברים','פעימות','קרניים']
const sets=[
 ['ירוק נצחי','008754 003c32 e8ff85 ffffff',1,1],
 ['רכס הכרמל','00643f 00ce79 d7fc64 ffffff',2,0],
 ['מתח גבוה','023e32 05b069 b3ff14 ffffff',3,2],
 ['יציע ג׳','00814b 004328 f7fff2 ffffff',4,0],
 ['יהלום ירוק','008c61 005b42 ffd680 ffffff',5,1],
 ['קצף הגלים','f9fff9 40d8bb 004e44 02382e',6,0],
 ['הפס החיפאי','fff7e3 009159 da9e47 002e23',7,1],
 ['לוח שחמט','ffffff c8f0d9 00734c 004334',8,2],
 ['מפת העיר','eaf4ff 72b5db 155b58 133946',9,0],
 ['כנפי הכרמל','fffefa 008c54 052f26 003c2b',10,1],
 ['גלקסיה','151038 8839db 52ffd9 ffffff',11,2],
 ['שקיעה בנמל','ff8261 943480 ffd788 ffffff',12,0],
 ['בזלת וזהב','12151a 343338 ffc85b ffe4a2',13,1],
 ['דופק ניאון','071b29 00ddb5 b3ff20 ffffff',14,0],
 ['אור צפוני','1735a5 16bffc ff87cc ffffff',15,2]
].map(([title,palette,pattern,neck],i)=>({title,colors:palette.split(' ').map(c=>'#'+c),pattern,neck,category:Math.floor(i/5),mark:0,player:'',number:'10',print:'HAIFA'}))
const blank={...sets[0],title:'חולצה חדשה',pattern:0,mark:2,number:'',print:'',neck:0}
const logos=['logo.svg','green-fan-zone.webp'].map(src=>{const im=new Image();im.src=src;return im})
const outline=new Path2D('M151 30 Q200 20 249 30 L324 56 Q337 60 344 75 L392 178 Q367 199 319 210 L305 184 Q300 279 314 390 Q266 402 200 401 Q134 402 86 390 Q100 279 95 184 L81 210 Q33 199 8 178 L56 75 Q63 60 76 56Z')
const arm=new Path2D('M151 30 L76 56 Q90 81 95 184 L83 216 L0 191 V34Z')
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
function paint(canvas,model,back=false){
 const c=canvas.getContext('2d'),[a,b,d,ink]=model.colors,k=model.pattern
 const scale=canvas.width/400
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,400,430)
 const fill=(color,x=0,y=0,w=400,h=430)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const path=(p,color,line=0)=>{if(typeof p==='string')p=new Path2D(p);if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke(p)}else{c.fillStyle=color;c.fill(p)}}
 const gradient=(x,y,x2,y2,stops)=>{const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([t,col])=>g.addColorStop(t,col));return g}
 const both=fn=>{c.save();fn();c.translate(400,0);c.scale(-1,1);fn();c.restore()}
 const label=(text,x,y,size,width,weight=900)=>{
  c.fillStyle=ink;c.textAlign='center';c.direction='ltr';c.font=weight+' '+size+'px Arial, sans-serif'
  c.shadowColor='#0003';c.shadowBlur=scale*1.5;c.shadowOffsetY=scale
  c.fillText(text,x,y,width);c.shadowColor='transparent';c.shadowOffsetY=0
 }
 c.save();c.clip(outline);fill(a)
 if(k===1)times(7,i=>{fill(b,200-22+88*(i-3),0,44);fill(d,177+88*(i-3),0,1.6)})
 if(k===2)times(7,i=>{const y=134+i*42;c.globalAlpha=.24+i*.12;path('M0 '+y+'l71 -27 46 21 68 -61 39 40 36 -27 53 53 87 -31 V430H0Z',b);c.globalAlpha=1})
 if(k===3)times(7,i=>{c.save();c.translate(i*78-60,0);path('M0 0h50L-5 139l45 -24 -89 161 44 -25 -100 186 45 -146 -33 19 68 -160 -36 27Z',b);path('M40 115l-89 161 44 -25',d,2);c.restore()})
 if(k===4)times(8,i=>{fill(b,0,48+i*54,400,25);fill(d,0,45+i*54,400,2)})
 if(k===5||k===8){
  c.save();c.translate(200,200);if(k===5)c.rotate(Math.PI/4)
  times(20,i=>times(20,j=>{if((i+j)%2)fill(b,(i-10)*32,(j-10)*32,32,32)}))
  if(k===5){c.globalAlpha=.44;times(20,i=>{fill(d,(i-10)*32+15,-300,1,600);fill(d,-300,(i-10)*32+15,600,1)})}
  c.restore()
 }
 if(k===6)times(30,i=>{let y=65+i*12;c.globalAlpha=.22+i*.026;path('M-20 '+y+' q50 -39 110 0t110 0t110 0t110 0',i%5===0?d:b,1+i*.19)})
 if(k===7){c.save();c.translate(200,190);c.rotate(.65);fill(b,-37,-300,74,600);for(const x of [-46,43])fill(d,x,-300,3,600);c.restore()}
 if(k===9)times(38,i=>{let p='M0 '+i*12;times(80,j=>{let x=j*5;p+=' L'+x+' '+(i*12+21*Math.sin(x/31+i*.21)+8*Math.sin(x/22-i*.22))});path(p,i%8?b:d,i%8?1:2.3)})
 if(k===10)both(()=>times(8,i=>{const y=40+i*27;path('M20 '+y+'l174 105 -13 8 -161 -69Z',i===0?d:b)}))
 if(k===11){
  const nebula=c.createRadialGradient(117,174,4,162,166,200);nebula.addColorStop(0,d);nebula.addColorStop(.35,b);nebula.addColorStop(1,a)
  fill(nebula);let seed=1913;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  times(460,i=>{let x=rnd()*400,y=rnd()*410;c.globalAlpha=.32+rnd()*.68;fill(i%3?'white':d,x,y,1.6,1.6);if(i%29===0){fill('white',x-3,y,7,1);fill('white',x,y-3,1,7)}})
 }
 if(k===12){fill(gradient(0,60,0,370,[[0,a],[.48,d],[1,b]]));times(15,i=>fill(b,0,163+i*17,400,1+i*1.1))}
 if(k===13)times(9,i=>times(10,j=>{let x=i*53-30,y=j*51-20;c.globalAlpha=.32+.65*Math.abs(Math.sin(i*9+j*2));path('M'+x+' '+y+'l53 -12 -14 57Z',b);if((i+j)%4===0)path('M'+x+' '+y+'l39 45',d,1.2)}))
 if(k===14)times(14,i=>{c.globalAlpha=.4+.5*Math.sin(i*.3)**2;path('M0 '+(i*28+20)+'h116l17 -10 15 11 26 -35 21 58 20 -80 27 61 15 -13 15 8h150',i%3?b:d,2)})
 if(k===15)times(30,i=>{c.save();c.translate(200,105);c.rotate(i*Math.PI/15);path('M0 0L-23 390H26Z',i%5?b:d);c.restore()})
 c.globalAlpha=1
 both(()=>{
  path(arm,k===7||k===10?b:a)
  path('M72 51 Q93 78 95 184','#0003',2)
  path('M95 184Q100 276 86 391L103 395Q113 280 95 184',b)
  path('M98 224Q102 304 92 392',d,2)
  path('M0 159Q39 182 90 193L83 218H0Z',d)
  path('M0 154Q39 177 90 188',d,2)
  path('M61 69 L149 37',d,5);path('M65 76 L134 51',d,1.6)
  path('M0 90L0 214H89L96 174L78 64Z',gradient(28,117,92,150,[[0,'#fff0'],[.35,'#ffffff18'],[.8,'#0002'],[1,'#0006']]))
 })
 if(back){
  fill(gradient(0,80,0,345,[[0,a+'00'],[.24,a+'ed'],[.77,a+'df'],[1,a+'00']]))
  label(model.player,200,147,30,188)
  label(model.number,200,288,156,185)
  label('1913',200,361,14,62)
 }else{
  if(model.mark!==2&&logos[model.mark].naturalWidth)c.drawImage(logos[model.mark],241,92,44,44)
  path('M119 118l10 -15h7l-10 15zm11 0 10 -15h7l-10 15zm11 0 10 -15h7l-10 15Z',ink)
  label(model.print,200,200,38,184)
 }
 fill(gradient(0,36,0,398,[[0,'#ffffff26'],[.17,'#fff0'],[.5,'#0000'],[1,'#0002']]))
 both(()=>{
  fill(gradient(90,0,182,0,[[0,'#0007'],[.13,'#ffffff16'],[.22,'#0002'],[.4,'#fff1'],[.6,'#0001'],[1,'#0000']]),88,54,99,360)
  path('M94 186l48 49 -40 -28Z','#00000016');path('M93 351l43 -72 -35 86Z','#00000011')
 })
 times(102,i=>{fill('#ffffff0d',0,4*i,400,.72);fill('#0000000b',i*4,0,.8,410)})
 path('M83 383Q200 403 317 383','#0004',1.5);path('M83 385Q200 405 317 385','#fff5',1)
 const collar=back?'M152 27 Q200 58 248 27': ['M152 27 C156 89 244 89 248 27','M152 27 Q159 59 200 83 Q241 59 248 27','M152 27 Q166 79 200 72 Q234 79 248 27'][model.neck]
 path(collar+'Z','#121b22');path(collar,d,12);path(collar,a,2)
 if(!back&&model.neck===2)both(()=>path('M150 28L133 56L168 86L175 63Z',d))
 if(!back)label('1913',200,49,9,26)
 c.restore()
 path(outline,'#06192030',1.2)
}
root.innerHTML=`
<div id="fgallery">
 <div class="fhero"><div><small>קולקציית אוהדים · 15 עיצובים מקוריים</small><h3 dir="ltr">FANTASY <em>JERSEY</em></h3><p>בחרו חולצה מהאוסף ועצבו אותה מחדש.</p><button id="fnew">＋ עיצוב מאפס</button> <button hidden id="fresume">לעיצוב שלי</button></div>
 <div class="ftrio" aria-hidden="true"><canvas></canvas><canvas></canvas><canvas></canvas></div></div>
 <div id="ftabs">${['הכל','בית','חוץ','שלישי'].map((x,i)=>'<button aria-pressed="'+(!i)+'">'+x+'</button>').join('')}</div>
 <div id="fcollection"></div>
</div>
<div id="feditor" hidden>
 <div class="fbar"><button id="fback">→ חזרה לאוסף</button><b id="fname"></b></div>
 <div class="fworkspace">
  <div class="fstage">
   <div id="fside"><button aria-pressed="true">חזית</button><button aria-pressed="false">גב</button></div>
   <canvas id="fpreview" width="1000" height="1075" aria-label="תצוגת החולצה"></canvas>
  </div>
  <div class="fcontrols"><h3>החולצה שלי</h3>
   <div class="fpair"><label>דוגמה<select id="fpattern">${patterns.map(x=>'<option>'+x+'</option>').join('')}</select></label>
   <label>צווארון<select id="fneck"><option>עגול</option><option>V</option><option>פולו</option></select></label></div>
   <div class="fcolors">${['בסיס','דוגמה','גימור','כיתוב'].map((x,i)=>'<label><input type="color" id="fc'+i+'">'+x+'</label>').join('')}</div>
   <div class="fpair"><label>סמל<select id="fmark"><option>מכבי חיפה</option><option>Green Fan Zone</option><option>ללא סמל</option></select></label>
   <label>כיתוב בחזית<input id="fprint" maxlength="16" dir="auto" placeholder="HAIFA"></label></div>
   <div class="fpair"><label>שם בגב<input id="fplayer" maxlength="16" dir="auto" placeholder="השם שלך"></label><label>מספר בגב<input id="fnumber" inputmode="numeric" maxlength="2" dir="ltr" placeholder="10"></label></div>
   <div class="fbar"><button id="freset">חזרה למקור</button><button id="frandom">הפתעה בצבעים ✦</button></div>
   <div class="fexport"><button id="fdownload">הורדת החולצה כתמונה ↓</button><button id="fsave">שמירה לעריכה</button></div>
   <div id="fstatus" role="status"></div>
  </div>
 </div>
</div>`
const key='green-fantasy-v1'
let current,initial,back=false,started=false,filter=0
const copy=m=>({...m,colors:[...m.colors]})
function valid(m){
 return m&&Array.isArray(m.colors)&&m.colors.length===4&&m.colors.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))&&
 ['title','print','player'].every(k=>typeof m[k]==='string'&&m[k].length<=16)&&typeof m.number==='string'&&/^[0-9]{0,2}$/.test(m.number)&&[0,1,2].includes(m.mark)&&[0,1,2].includes(m.neck)&&Number.isInteger(m.pattern)&&!!patterns[m.pattern]
}
try{const saved=JSON.parse(localStorage.getItem(key));if(valid(saved)){current=saved;initial=copy(saved);get('fresume').hidden=false}}catch{}
function prep(c,m){c.width=480;c.height=516;paint(c,m)}
function gallery(){
 root.querySelectorAll('.ftrio canvas').forEach((c,i)=>prep(c,sets[[6,10,2][i]]))
 root.querySelectorAll('#ftabs button').forEach((btn,i)=>{btn.setAttribute('aria-pressed',i===filter);btn.onclick=()=>{filter=i;gallery()}})
 const grid=get('fcollection')
 grid.replaceChildren()
 categories.forEach((category,i)=>{
  if(filter&&i!==filter-1)return
  const section=document.createElement('section')
  section.innerHTML='<h4>'+(i===2?'מדים שלישיים':'מדי '+category)+'</h4><div class="frow"></div>'
  grid.append(section)
  for(const model of sets.filter(m=>m.category===i)){
   const btn=document.createElement('button')
   btn.innerHTML='<canvas></canvas><strong>'+model.title+'</strong><small>עריכת החולצה ←</small>'
   btn.style.setProperty('--tint',model.colors[1])
   btn.onclick=()=>edit(model)
   section.lastElementChild.append(btn)
   prep(btn.firstElementChild,model)
  }
 })
}
function preview(){
 paint(get('fpreview'),current,back)
 get('fpreview').setAttribute('aria-label',back?'גב החולצה':'חזית החולצה')
 root.querySelectorAll('#fside button').forEach((b,i)=>b.setAttribute('aria-pressed',back===!!i))
}
function side(isBack){back=isBack;preview()}
root.querySelectorAll('#fside button').forEach((b,i)=>b.onclick=()=>side(!!i))
function populate(){
 get('fname').textContent=current.title
 for(const k of ['neck','pattern','mark'])get('f'+k).selectedIndex=current[k]
 for(const k of ['print','number','player'])get('f'+k).value=current[k]
 current.colors.forEach((v,i)=>get('fc'+i).value=v)
 get('fstatus').replaceChildren()
 preview()
}
function edit(m){
 if(m){initial=copy(m);current=copy(m);back=false}
 get('fgallery').hidden=true;get('feditor').hidden=false
 populate();root.scrollIntoView({block:'start',behavior:'instant'})
}
get('fnew').onclick=()=>edit(blank)
get('fresume').onclick=()=>{
 let stored
 try{const data=JSON.parse(localStorage.getItem(key));if(valid(data))stored=data}catch{}
 edit(stored)
}
get('fback').onclick=()=>{
 get('feditor').hidden=true;get('fgallery').hidden=false;get('fresume').hidden=false
 root.scrollIntoView({block:'start',behavior:'instant'})
}
get('freset').onclick=()=>{current=copy(initial);back=false;populate()}
get('frandom').onclick=()=>{const pool=sets.filter(m=>m.colors.join()!==current.colors.join());current.colors=[...pool[Math.floor(Math.random()*pool.length)].colors];populate()}
get('feditor').addEventListener('input',e=>{
 const field=e.target.id.slice(1)
 get('fstatus').replaceChildren()
 if(/^c[0-3]$/.test(field))current.colors[Number(field[1])]=e.target.value
 else if(['neck','pattern','mark'].includes(field)){
  current[field]=e.target.selectedIndex
  if(field!=='pattern')back=false
 }else if(['print','player','number'].includes(field)){
  if(field==='number')e.target.value=e.target.value.replace(/\D/g,'').slice(0,2)
  current[field]=e.target.value;back=field!=='print'
 }
 preview()
})
get('fsave').onclick=()=>{
 try{localStorage.setItem(key,JSON.stringify(current));get('fstatus').textContent='העיצוב נשמר בדפדפן הזה. אפשר לפתוח אותו דרך ״לעיצוב שלי״.'}
 catch{get('fstatus').textContent='השמירה אינה זמינה. אפשר להוריד את החולצה כתמונה.'}
}
const ready=Promise.all(logos.map(l=>l.decode().catch(()=>{})))
get('fdownload').onclick=()=>saveFanImage('Haifa-Fantasy-Jersey.png','החולצה שלי · חזית וגב',async()=>{
 await ready
 const out=document.createElement('canvas'),c=out.getContext('2d'),piece=document.createElement('canvas')
 out.width=2480;out.height=1360;piece.width=1200;piece.height=1290
 for(let i=0;i<2;i++){paint(piece,current,!!i);c.drawImage(piece,20+i*1240,35)}
 return out
})
function launch(){
 if(started||root.hidden)return
 started=true;gallery()
 ready.then(()=>{gallery();if(current)preview()})
}
new MutationObserver(launch).observe(root,{attributes:true,attributeFilter:['hidden']})
launch()
})()
