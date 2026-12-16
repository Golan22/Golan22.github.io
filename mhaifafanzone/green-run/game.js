
const $=x=>document.getElementById(x),C=$('world'),ctx=C.getContext('2d'),names=['יעקובו','צ׳רון שרי','ראובן עטר','אייל ברקוביץ׳','פרנזי פיירו','עלי מוחמד'],nums=[20,10,10,9,9,4],ink='#091630',white='#fffde4',lime='#baff40'
const teams=[null,
['הפועל חיפה','#f0293d','#171721','H. HAIFA'],
['בית״ר ירושלים','#ffcd12','#171720','BEITAR'],
['הפועל באר שבע','#df1837','#ffffff','H. BEER SHEVA'],
['מכבי תל אביב','#ffe223','#0752c8','M. TEL AVIV']]
if(parent!==window)$('returnClub').onclick=e=>{e.preventDefault();parent.postMessage('return-club',location.origin)}
let boss,team,entryScore=0,hurdles=[],arenaReady=false,arenaScore=0
const signs=['הפסקת חשמל!','הפקס לא הגיע!','שוב אזעקות בכרמל!','עצת רב','סיום חוזה']

const rgb=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16))
$('route').innerHTML=teams.slice(1).map(([name,a,b],j)=>'<div style="--a:'+a+';--b:'+b+'">'+(j==3?'♛ ':'')+name+'</div>').join('')
let g=ctx,W,H,Y,t=0,selected=1,mode='home',audio,mute=false,keys={},level,life,score,p,plats,balls,foes,end,cam,checkpoint,buffer,grace,inv,fx=[]
function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(ps,c){g.beginPath();for(let [x,y] of ps)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()}
function oval(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle=c;g.fill()}
function grad(y,h,...colors){let a=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function guy(x,y,i,step=0,enemy=false,air=false){
g.save();g.translate(x,y)
let menu=g!==ctx,angle=menu?.24:.82,cs=Math.cos(angle),sn=Math.sin(angle),skin=enemy?[238,153,98]:[[135,72,42],[178,102,61],[231,156,102],[250,175,117],[113,59,39],[147,81,44]][i],hair=i==3?[93,55,30]:[36,25,27],shirt=enemy?team.main:[6,187,102],sock=enemy?team.alt:[250,255,251],boot=[23,38,52],faces=[]
if(!menu&&!enemy&&p.u<0)g.scale(-1,1)
if(!air)oval(0,-.45,10,1.65,'#001c2670')
function point(a,b,c){let z=c*cs-a*sn;return [a*cs+c*sn,b+.105*z,z]}
function shape(a,b,c,w,h,d,color,tilt=0,style=0){
let prev
for(let [v,k] of (style?[[1,.58],[.8,.97],[-.8,1],[-1,.62]]:[[1,.18],[.73,.75],[.16,1],[-.47,.91],[-.86,.59],[-1,.1]])){
let ring=[]
for(let j=0;j<10;j++){let f=j*Math.PI/5;ring.push(point(a+w*k*Math.sin(f),b+h*v,c+d*k*Math.cos(f)+tilt*v))}
if(prev)for(let j=0;j<10;j++){
let m=(j+1)%10,F=[prev[j],prev[m],ring[m],ring[j]],f=(j+.5)*Math.PI/5+angle
if(Math.cos(f)<-.24)continue
let light=.83+.18*Math.cos(f+.9)-.22*v
faces.push([F.reduce((s,q)=>s+q[2],0)/4,F,'rgb('+color.map(u=>Math.round(u*light)).join(',')+')'])}
prev=ring}}
for(let side of [-1,1]){
let a=side*3,u=side*step,lift=air?(side>0?4:1):Math.max(0,-u*3.2)
shape(a,-9+lift*.6,u*2,2.8,3,2.5,sock,u,1)
shape(a,-6+lift,u*3,1.85,2.1,1.8,skin)
shape(a,-4+lift,u*3,1.85,2.1,1.8,sock,0,1)
shape(a,-1.8+lift,u*3+1,2.2,1.42,3.6,boot,0,1)
shape(a,-.95+lift,u*3+1,2.2,.52,3.65,enemy?sock:[187,255,41])
shape(side*6,-17,-u*2,2.2,3,2.35,shirt,-u*2,1)
shape(side*6.7,-14,-u*4+1,1.67,2.5,1.8,skin,1.4)
shape(side*6.7,-12.6,-u*4+2,1.83,1.8,1.8,skin)
}
shape(0,-15.6,0,5.55,5.3,3.65,shirt,0,1)
shape(0,-20,0,3.8,1.5,3.85,sock)
shape(0,-20,0,3,1.6,3.9,skin)
shape(0,-26,0,6.6,6.65,5.9,skin)
if(i!==0||enemy)shape(0,-30.5,-1,7,i==5?2.5:4.2,6.5,hair)
if(i==4)for(let j=-2;j<=2;j++)shape(j*2,-33+Math.abs(j)*.65,0,2.5,3.5,5,hair)
if(i==1)shape(0,-33.7,-1,5,1.6,4.7,[211,163,85])
for(let s of [-1,1]){
shape(s*6,-25.5,0,1.36,1.95,1.24,skin)
if(i||enemy)shape(s*5.6,-28,-.3,1.2,3,3,hair)
if(i==2)for(let n=0;n<5;n++)shape(s*(6.1-n*.52),-26-1.59*n,-2,2.6,2.9,3.6,hair)
}
if(i==3)shape(-2,-31,3,5.3,2.6,2.4,hair)
if(i==1||i==4||i==5)shape(0,-22.1,.45,5,i==4?3.3:2.52,4.9,hair)
faces.sort((a,b)=>a[0]-b[0]);g.lineWidth=.12
for(let [,f,c] of faces){poly(f,c);g.strokeStyle=c;g.stroke()}
g.save();g.translate(5.25*sn,.55);g.scale(cs,1)
for(let s of [-1,1]){
oval(2.62*s,-26,1.22,1.46,'#fff');oval(2.62*s+.28,-26,.79,1.22,'#172435');oval(2.62*s+.55,-26.5,.29,.32,'white')
poly([[1.2*s,-27.6],[4.15*s,-28.1],[4*s,-29],[1.2*s,-28.4]],'#42282a')}
poly([[0,-26.1],[1,-24.4],[-.7,-24.2]],'#c5744b');oval(.2,-22.91,1.5,.39,'#512923')
g.restore()
if(enemy){g.translate(sn*3.6,-16);g.scale(cs,1);r(-4,-1,8,2,team[2])}else{g.translate(sn*3.7,-14.05);g.scale(cs,1);g.fillStyle='white';g.font='900 6px Arial';g.textAlign='center';g.fillText(nums[i],0,0)}
g.restore()}
names.forEach((n,i)=>{let b=document.createElement('button');b.className='kit';b.innerHTML='<canvas width="300" height="420"></canvas><span>'+n+'</span>';g=b.firstChild.getContext('2d');g.scale(10,10);guy(15,40,i);b.onclick=()=>select(i);$('players').append(b)})
g=ctx
function select(i){selected=i;[...$('players').children].forEach((b,j)=>b.setAttribute('aria-pressed',i==j))}
select(1);$('hint').textContent=matchMedia('(pointer:fine)').matches?'חצים לתנועה  •  רווח לקפיצה  •  אסוף כדורים בדרך לשער':'גרור את הג׳ויסטיק לצדדים ולחץ מימין לקפיצה'
const touch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0
let sky=document.createElement('canvas'),cached='',scale
function resize(){scale=Math.min(innerHeight/(touch&&innerWidth>innerHeight?278:245),innerWidth/225);W=innerWidth/scale;H=innerHeight/scale;let d=Math.min(2,devicePixelRatio);C.width=innerWidth*d;C.height=innerHeight*d;ctx.setTransform(scale*d,0,0,scale*d,0,0);Y=H*(touch&&innerWidth>innerHeight?.66:.77);cached=''}
resize()
let viewWidth=innerWidth
onresize=()=>{
 if(innerWidth<1||innerHeight<1)return
 if(touch&&Math.abs(innerWidth-viewWidth)>64){
  resetPad()
  if(mode==='run')state('paused')
 }
 viewWidth=innerWidth
 resize()
}
if(touch){$("pad").style.display="flex";$("hint").textContent="גרור את הג׳ויסטיק לצדדים ולחץ מימין לקפיצה"}
function bg(){
let key=mode=='home'?'menu':level
if(cached!==key){
cached=key;sky.width=C.width;sky.height=C.height;g=sky.getContext('2d');g.setTransform(ctx.getTransform())
let b=mode=='home'?H*.68:Y-10,seed=72,rand=()=>((seed=seed*16807%2147483647)/2147483647)
r(0,0,W+2,H+2,grad(0,b,...(key===4?['#010d32','#053da8','#338ce2','#ffe873']:key===2?['#103b71','#1db7eb','#fffbc1']:key===3?['#030f32','#343d9e','#ec77a8']:['#091e4b','#2155a1','#cb83a0','#ffb66a'])))
for(let i=0;i<100;i++)oval(rand()*W,rand()*.38*b,.25,.25,'#ffffffac')
let sun=W*.77,sy=b*.62,halo=g.createRadialGradient(sun,sy,0,sun,sy,b*.46);halo.addColorStop(0,'#ffed99');halo.addColorStop(.32,'#ffaa6355');halo.addColorStop(1,'#ffbb4400');r(0,0,W,H,halo);oval(sun,sy,b*.075,b*.075,'#fffbd0')
for(let j=0;j<2;j++)for(let x=-40;x<W;x+=38){let h=b*(.65+rand()*.12+j*.09);poly([[x,b],[x,h],[x+22,h-10],[x+65,h+6],[x+70,b]],j?'#16435f':'#516689');poly([[x,h],[x+22,h-10],[x+45,h-1]],'#ffffff18')}
for(let s of [-1,1]){
g.save();if(s<0){g.translate(W,0);g.scale(-1,1)}
let x=W*.105,y=b*.39
poly([[x-4,b],[x-1,y],[x+1,y],[x+4,b]],'#10263e')
g.translate(x,y);g.rotate(.14);r(-18,-9,36,18,'#172944')
for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)oval(i*4.9,j*5,2,2,'#ffffef')
let light=g.createRadialGradient(0,0,1,0,0,41);light.addColorStop(0,'#ffffffdd');light.addColorStop(.4,'#bfedff77');light.addColorStop(1,'#aaeaff00');r(-41,-41,82,82,light);g.restore()}

const awayStart=W*.89
const roof=x=>b*(.62-.155*(2*x/W-1)**2)
for(let x=0;x<W;x+=1.65){
 const top=roof(x),h=b-top,away=key!=='menu'&&x>=awayStart
 r(x,top,2,h+2,'#02333a')
 const palette=away?[team[1],team[2],team[1],team[2],'#253242']:['#00d379','#00a35a','#006641','#efffff','#0fc680','#e6fff1']
 for(let j=7;j<h-7;j+=2.25){
  if((x+1)%39<2.6)continue
  oval(x,top+j+rand(),.93,1.1,palette[Math.floor(rand()*palette.length)])
 }
 r(x,top,2,5,'#122739');r(x,top-3,2,3,'#b99551');r(x,top-4,2,1,'#ffdf94')
 r(x,b-h*.54,2,4,'#063239');r(x,b-h*.54,2,.9,'#c1dede')
 if(x%6<1.7)r(x,top+2,1.8,1.3,'#fffef6')
 if(Math.abs(x-awayStart)<1.5)r(x,top+5,2,h-5,'#9bafb9')
}
g.save();g.textAlign='center';g.direction='ltr'
const roofY=roof(W/2)
r(W/2-52,roofY-14,104,15,'#072a32');r(W/2-52,roofY-15,104,1.5,'#ffdc87')
g.fillStyle='#fff6cb';g.font='bold 8px Arial';g.fillText('אצטדיון סמי עופר',W/2,roofY-4)
r(0,b-8,W+2,8,'#005438')
g.font='italic bold 5px Arial';g.fillStyle=white
for(let x=22;x<awayStart-15;x+=50)g.fillText('HAIFA  ★★★',x,b-2)
if(key!=='menu'){
 r(awayStart,b-8,W*.12,8,team[2]);r(awayStart,b-9,W*.12,1,team[1])
 g.fillStyle=team[1];g.fillText(team[3],W*.945,b-2,W*.1)
}
g.restore()
r(0,b,W+2,H,grad(b,H-b,'#75cf5a','#16914c','#004237'))
for(let i=-14;i<=14;i+=2)poly([[W/2+i*W/26,b],[W/2+(i+1)*W/26,b],[W/2+(i+1)*W/10,H],[W/2+i*W/10,H]],'#04463232')
g.strokeStyle='#ffffff88';g.lineWidth=.9;g.beginPath();g.ellipse(W/2,b+H*.085,W*.22,H*.066,0,0,7);g.stroke();r(W/2,b,1,H,'#efffff88')
g=ctx}
g.drawImage(sky,0,0,W,H)}
function platform(x,y,w){
let h=y?11:H-Y
r(x,y,w,h,grad(y,h,'#077951','#123954','#05152e'))
poly([[x,y],[x+7,y-6],[x+w+7,y-6],[x+w,y]],'#7fe94a')
poly([[x+w,y],[x+w+7,y-6],[x+w+7,y+h-6],[x+w,y+h]],'#08283e')
for(let j=0;j<w-10;j+=22)poly([[x+j,y],[x+j+7,y-6],[x+j+17,y-6],[x+j+10,y]],'#44c45e')
r(x,y,w,1,'#d1ff87');r(x,y+2,w,2,'#209953')
for(let j=5;j<w-10;j+=16){r(x+j,y+6,10,1,'#4fbdad');if(!y)poly([[x+j,y+10],[x+j+13,y+10],[x+j+5,y+h],[x+j-8,y+h]],'#05112733')}}
function football(x,y,gold=false){
let v=g.createRadialGradient(x-2,y-3,1,x,y,7);v.addColorStop(0,gold?'#fffac4':'white');v.addColorStop(.65,gold?'#ffce14':'#eeeef2');v.addColorStop(1,gold?'#bb6300':'#8498b5')
g.save();g.translate(x,y);g.rotate(.023*t+x);g.shadowColor='#ffdd42';g.shadowBlur=9;oval(0,0,7,7,'#ffe554');g.shadowBlur=0;g.restore();oval(x,y,6.35,6.35,v)
g.save();g.translate(x,y);g.rotate(.023*t+x);poly([[0,-2.7],[2.5,-.8],[1.5,2],[-1.5,2],[-2.5,-.8]],ink);for(let n=0;n<5;n++){g.rotate(2*Math.PI/5);poly([[-1.7,-6],[1.7,-6],[0,-4]],ink)}g.restore()}
const music=$('pixelDash')
music.volume=.42
function soundtrack(){
 if(mode!=='run'||mute||document.hidden){music.pause();return}
 if(music.paused)music.play().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')state('paused');else soundtrack()})
window.addEventListener('pagehide',()=>music.pause())
const bonuses=[
 ['הארכת חוזה!','5 כדורים נוספים','#abff60','+5'],
 ['אזרחת שחקן!','מגן מפגיעה אחת','#6be6ff','◆'],
 ['הגרלה נוחה!','האטת יריבים ל־8 שניות','#deb1ff','»'],
 ['לב נוסף!','תוספת חיים','#ff547d','♥'],
 ['כדור זהב!','חסינות ל־5 שניות','#ffde45','']
]
let items=[],god=0,slow=0,shield=false,notice='',noticeTime=0
function resetPowers(){
 god=slow=noticeTime=0;shield=false;notice=''
}
function flash(text){notice=text;noticeTime=100}
function collect(item){
 const {x,y,type}=item
 let [title,info]=bonuses[type]
 if(type===0)score+=5
 if(type===1)shield=true
 if(type===2)slow=480
 if(type===3){
  if(life<5)life++
  else{score+=3;info='בריאות מלאה · 3 כדורים נוספים'}
 }
 if(type===4)god=300
 flash(title+' '+info)
 beep(type===4?1450:990,.28)
 for(let j=0;j<16;j++)fx.push({x,y,u:Math.cos(j*2)*2,v:Math.sin(j*2)*2,n:22})
}
function drawItem({x,y,type}){
 const [title,,color,symbol]=bonuses[type]
 g.save();g.translate(x,y+Math.sin(t*.075+x)*2)
 g.textAlign='center';g.direction='rtl'
 g.shadowColor=color;g.shadowBlur=14
 if(type===4){
  g.scale(1.35,1.35);football(0,0,true)
  for(let j=0;j<4;j++){g.rotate(Math.PI/2);const d=11+Math.sin(t*.1+j);r(-.5,d-2,1,5,white);r(-2,d,5,1,white)}
 }else if(type===3){
  g.font='bold 25px Arial';g.lineWidth=2;g.strokeStyle=white;g.strokeText(symbol,0,8);g.fillStyle=color;g.fillText(symbol,0,8)
 }else{
  oval(0,0,10,10,color);g.shadowBlur=0;oval(0,0,8,8,ink)
  g.direction='ltr';g.fillStyle=color;g.font='900 '+(type===0?10:14)+'px Arial';g.fillText(symbol,0,type===0?3:4)
 }
 g.shadowBlur=0
 if(type!==3){
  g.direction='rtl';g.translate(0,type===4?0:-8);g.font='bold 8px Arial';const w=g.measureText(title).width+9
  r(-w/2,-27,w,13,ink);r(-w/2,-27,w,1,color)
  g.fillStyle=color;g.fillText(title,0,-17)
 }
 g.restore()
}
function aura(){
 if(!god&&!shield)return
 g.save();g.translate(p.x,p.y-17)
 const color=god?'#ffe233':'#67eaff'
 g.strokeStyle=color;g.lineWidth=1.5;g.shadowColor=color;g.shadowBlur=12
 oval(0,0,19,23,color+'35');g.stroke()
 if(god)for(let i=0;i<8;i++){
  const a=i*Math.PI/4+t*.07
  r(Math.cos(a)*22,Math.sin(a)*25,2,2,white)
 }
 g.restore()
}

function beep(f,d=.1){if(mute||!window.AudioContext)return;audio??=new AudioContext();audio.resume();let o=audio.createOscillator(),v=audio.createGain();o.type='square';o.frequency.value=f;v.gain.value=.045;v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);o.connect(v).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
function state(m){mode=m;if(m==='run')document.activeElement?.blur();else requestAnimationFrame(()=>$(m==='home'?'start':'again').focus({preventScroll:true}));soundtrack();$('mission').hidden=m!='run'||!boss;keys={};resetPad();$('home').hidden=m!='home';$('hud').hidden=$('pause').hidden=$('pad').hidden=m!='run';$('overlay').hidden=['run','home'].includes(m);if(!$('overlay').hidden){$('headline').textContent={paused:'פסק זמן',lost:'שריקת הסיום',next:'גווווול!',win:'הגביע ירוק! 🏆'}[m];$('details').textContent=names[selected]+' מול '+team[0]+'  •  '+(score==1?'כדור אחד':score+' כדורים');if(m==='paused')$('details').textContent+='\n♥ חיים נוספים  •  כדור זהב נדיר מעניק 5 שניות חסינות\n♫ Pixel Dash'
if(m=='next')$('details').textContent+='\n'+(level==3?'הגמר מול מכבי תל אביב • עבור את המסלול ואז קפוץ על הבוס 3 פעמים':'השלב הבא מול '+teams[level+1][0]);$('again').textContent={paused:'המשך',lost:'נסה שוב בשלב הזה',next:'לשלב הבא',win:'שחק שוב'}[m]}}
function spawn(){p={x:checkpoint,y:0,v:0,u:0,ground:true};cam=Math.max(0,p.x-W*.32);grace=6;buffer=0;inv=level===1&&!boss?14:20}

function enterArena(){
 arenaReady=true;arenaScore=score;checkpoint=42;life=Math.max(3,life);items=[]
 boss={x:153,hp:3,cd:0,dir:-1};plats=[[0,0,380]];end=308
 foes=[];hurdles=[];balls=[];fx=[];spawn();state('run');beep(220)
}
function init(){
 team=teams[level];team.main=rgb(team[1]);team.alt=rgb(team[2]);entryScore=score;life=Math.max(3,life);boss=null;arenaReady=false
 $('hud').style.cssText='--a:'+team[1]+';--b:'+team[2]
 plats=[];foes=[];balls=[];fx=[];hurdles=[];checkpoint=42;let x=0
 items=[]
 const golden=Math.random()<.25?1+Math.floor(Math.random()*(level+2)):-1
 const order=[[],[0,1],[1,2,3],[2,3,4,0],[4,2,0,3,1]][level]
 for(let i=0;i<4+level;i++){
  let w=330-level*16+(i%2)*15
  plats.push([x,0,w])
  if(i<3)items.push({x:x+62,y:-16,type:i})
  if(i===3||i===6)items.push({x:x+35,y:-18,type:3})
  if(i===golden)items.push({x:x+w-103,y:-55,type:4})
  const h=13+level*4
  if(i<order.length){
   const cx=x+119
   hurdles.push({x:cx,h,w:10+level,type:order[i]})
   for(let j=-1;j<=1;j++)balls.push([cx+j*23,-72+12*Math.abs(j)])
  }else{
   const y=-36-level*6
   plats.push([x+53,y,71]);if(level>1)plats.push([x+130,y-32,48])
   for(let j=0;j<3;j++)balls.push([x+63+j*24,y-16])
  }
  if(i>1||level>=2){
   foes.push({x:x+w-63,l:x+w-84,h:x+w-38,v:.45+level*.26})
  }
  const gap=24+level*10+i%3*4
  balls.push([x+w+gap/2,-70])
  x+=w+gap
 }
 plats.push([x,0,210]);end=x+135;spawn();state('run');beep(440)
}
function hurdle(o){
 const {x,h,w,type}=o
 g.save();g.translate(x,0)
 const accent=['#ffda55','#a2ddff','#ff6849','#dcafff','#f8bd65'][type]
 oval(0,-1,w+4,2,'#00192c88')
 r(-w,-h,w*2,h,'#092538');r(-w+1,-h+1,w*2-2,h-2,grad(-h,h,accent,'#ad6c3680'))
 r(-w,-3,w*2,3,'#172a38')
 for(let k=-w;k<w-3;k+=7)poly([[k,-3],[k+3,-3],[k+1,0],[k-2,0]],accent)
 g.translate(0,-h/2-1)
 if(type===0)poly([[0,-7],[5,-7],[1,-1],[5,-1],[-4,7],[-1,1],[-5,1]],ink)
 if(type===1){r(-7,-4,14,8,ink);r(-5,-7,10,5,white);r(-4,-6,7,1,ink);r(-5,1,10,5,white);r(-4,3,8,1,ink)}
 if(type===2){oval(0,0,5,6,'#ed1d32');r(-7,4,14,2,ink);r(-2,-4,2,4,white);for(let j of [-9,7])r(j,-3,2,4,'#fff894')}
 if(type===3){for(let j of [-1,1]){g.save();g.scale(j,1);poly([[.5,-4],[7,-6],[7,4],[.5,6]],white);r(2,-2,4,1,ink);r(2,1,4,1,ink);g.restore()}}
 if(type===4){r(-6,-7,12,14,white);r(-4,-5,8,1,ink);r(-4,-3,6,1,ink);g.strokeStyle='#bc1630';g.lineWidth=1.6;g.beginPath();g.moveTo(-3,0);g.lineTo(3,5);g.moveTo(3,0);g.lineTo(-3,5);g.stroke()}
 g.restore()
 g.save();g.direction='rtl';g.textAlign='center';g.font='bold 8px Arial'
 const label=signs[type],width=g.measureText(label).width+10
 r(x-width/2,-h-17,width,14,'#031c31');r(x-width/2,-h-18,width,1.4,accent)
 g.fillStyle=white;g.fillText(label,x,-h-7);g.restore()
}
function start(){music.currentTime=0;resetPowers();life=3;level=1;score=0;init()}
function hurt(){
 if(god){if(p.y>75)spawn();return}
 if(shield){shield=false;if(p.y>75)spawn();inv=75;flash('המגן ספג את הפגיעה!');beep(350);return}
 beep(100,.4);if(--life==0)state('lost');else spawn()}
function tick(){
if(mode!='run')return
if(god)god--
if(slow)slow--
if(noticeTime)noticeTime--
inv--;let dir=axis||(+!!keys.right-+!!keys.left);p.u+=Math.sign(dir*2.65-p.u)*Math.min(.45,Math.abs(dir*2.65-p.u));p.x=Math.max(9,p.x+p.u)
if(buffer-->0&&grace>0){p.v=-7.55;grace=0;beep(570,.17)}
let old=p.y;p.v+=.38;p.y+=p.v;p.ground=false;grace--
for(let [x,y,w] of plats)if(p.x>x-5&&p.x<x+w+5&&old<=y&&p.y>=y&&p.v>=0){p.y=y;p.v=0;p.ground=true;grace=6;if(!y&&p.x>x+15)checkpoint=Math.max(checkpoint,x+24)}
items=items.filter(item=>{
 if(Math.abs(item.x-p.x)>16||Math.abs(item.y-p.y+16)>23)return true
 collect(item);return false
})
if(p.y>75)return hurt()
for(const o of hurdles){
 if(Math.abs(p.x-o.x)<o.w+6&&p.y>-o.h+1&&inv<=0&&!god)return hurt()
}
if(boss&&boss.hp){
 p.x=Math.min(211,p.x);boss.cd--
 boss.x+=boss.dir*(slow?.45:1)*(1.03+(3-boss.hp)*.38)
 if(boss.x<64)boss.dir=1;else if(boss.x>186)boss.dir=-1
 if(Math.abs(p.x-boss.x)<22&&p.y>-47&&boss.cd<=0){
 if(old<=-41&&p.v>0){
 boss.hp--;boss.cd=30;p.v=-6.5;boss.dir=boss.x>125?-1:1;beep(530+100*(3-boss.hp),.25)
 for(let j=0;j<22;j++)fx.push({x:boss.x,y:-45,u:Math.sin(j)*3,v:Math.cos(j)*3,n:26})
 }else if(inv<=0&&!god)return hurt()
 }
}
for(let f of foes){if(f.dead)continue;f.x+=f.v*(slow?.45:1);if(f.x<f.l||f.x>f.h)f.v*=-1
if(Math.abs(p.x-f.x)<16&&p.y>-31&&p.y<0.1){if(old<=-26&&p.v>0){f.dead=true;p.v=-5.8;beep(280)}else if(inv<=0&&!god)return hurt()}}
balls=balls.filter(([x,y])=>{if(Math.abs(x-p.x)>15||Math.abs(y-p.y+16)>23)return true;score++;beep(880+score%4*85);for(let j=0;j<9;j++)fx.push({x,y,u:Math.cos(j*7)*2,v:Math.sin(j*7)*2,n:17});return false})
fx=fx.filter(a=>{a.x+=a.u;a.y+=a.v;a.v+=.1;return --a.n})
cam=Math.min(Math.max(0,end+75-W),Math.max(0,p.x-W*.31))
if(p.x>=end&&level===4&&!boss)return enterArena()
if(p.x>=end){state(level==4?'win':'next');[520,660,780,1040].forEach((f,i)=>setTimeout(()=>beep(f,.23),i*110))}
}
function draw(){
bg(cam||0);if(mode=='home')return
let line=(boss?'♛ בוס':'שלב '+level)+' • '+team[0]+'<br>⚽ '+score+'　'+'❤️'.repeat(life)
if(shield)line+=' 🛡️'
if(slow)line+='<br>האטה · '+Math.ceil(slow/60)+' שנ׳'
if(god)line+='<br><b dir="ltr" style="color:#ffdf38">GOD MODE · '+(Math.ceil(god/6)/10).toFixed(1)+'s</b>'
if($('hud').innerHTML!==line)$('hud').innerHTML=line
if(boss)$('mission').textContent=boss.hp?'קפוץ על הבוס  '+(3-boss.hp)+'/3':'השער פתוח! רוץ ימינה ▶'
g.save();g.translate(-Math.floor(cam),Y)
r(cam,0,W+2,H,'#101832')
for(let [x,y,w] of plats){if(x+w<cam||x>cam+W)continue
platform(x,y,boss?Math.max(w,Math.ceil(W)):w)}
for(const o of hurdles)if(o.x>cam-45&&o.x<cam+W+45)hurdle(o)
for(let [x,y] of balls)if(x>=cam-10&&x<cam+W+10)football(x,y+Math.sin(t*.08+x)*2)
for(const item of items)if(item.x>cam-40&&item.x<cam+W+40)drawItem(item)
for(let f of foes)if(!f.dead&&f.x>cam-15&&f.x<cam+W+15)guy(f.x,0,0,Math.sin(t*.14),true)
for(let a of fx)r(a.x,a.y,3,3,'#ffdf23')
if(boss&&boss.hp){
 g.save();g.translate(boss.x,0);g.scale(boss.dir*1.43,1.43);if(boss.cd>0)g.globalAlpha=.64
 guy(0,0,0,Math.sin(t*.12),true);g.restore()
 for(let j=0;j<3;j++){r(boss.x-18+j*12,-59,12,6,'#032164');if(j<boss.hp)r(boss.x-17+j*12,-58,10,4,team[1])}
 r(225,-70,5,70,team[2]);for(let j=0;j<7;j++)r(225,-70+j*10,5,5,team[1])
}
for(let j=0;j<=50;j+=5){r(end+j,-55,1,55,'#ffffff88');r(end,-55+j,50,1,'#ffffff88')}
r(end,-57,54,4,white);r(end,-57,4,57,white);r(end+50,-57,4,57,white);r(end,-82,2,28,white);r(end+2,-81,25,13,lime)
aura()
if(god||inv<=0||life==3||inv%10<7)guy(p.x,p.y,selected,p.ground?Math.sin(t*.24)*p.u/2.65:1,false,!p.ground);g.restore()
if(noticeTime&&mode==='run'){
 g.save();g.direction='rtl';g.font='bold 9px Arial';g.textAlign='center'
 const w=g.measureText(notice).width+16,y=Y-117
 g.globalAlpha=Math.min(1,noticeTime/14)
 r(W/2-w/2,y,w,18,ink);r(W/2-w/2,y+17,w,1,lime)
 g.fillStyle=lime;g.fillText(notice,W/2,y+12);g.restore()
}
}
$('start').onclick=start;$('pause').onclick=()=>state('paused');$('back').onclick=()=>state('home');$('again').onclick=()=>{if(mode=='paused')state('run');else if(mode=='next'){level++;init()}else if(mode=='lost'){resetPowers();life=3;if(arenaReady){score=arenaScore;enterArena()}else{score=entryScore;init()}}else start()}
$('sound').onclick=()=>{mute=!mute;soundtrack();$('sound').setAttribute('aria-label',mute?'הפעלת מוזיקה וצלילים':'השתקת מוזיקה וצלילים');$('waves').style.display=mute?'none':'';beep(740)}
function press(k,on){keys[k]=on;if(k=='jump'&&on)buffer=8}
const stick=$('stick'), thumb=$('thumb'), jump=$('jump')
let stickId=null,jumpId=null,axis=0
function centerStick(){
 if(stickId!==null&&p)p.u=0
 stickId=null;axis=0
 stick.classList.remove('held')
 thumb.style.transform=''
}
function releaseJump(){
 jumpId=null
 jump.classList.remove('down')
 press('jump',false)
}
function resetPad(){centerStick();releaseJump();buffer=0}
// Only horizontal travel controls speed. Vertical drift must not slow a run.
function moveStick(clientX){
 const rect=stick.getBoundingClientRect()
 if(!rect.width)return centerStick()
 const radius=rect.width*.29
 const x=Math.max(-1,Math.min(1,(clientX-rect.left-rect.width/2)/radius))
 thumb.style.transform='translate3d('+x*radius+'px,0,0)'
 axis=Math.sign(x)*Math.max(0,Math.min(1,(Math.abs(x)-.1)/.55))
}
function beginInput(control,id,x){
 if(control===stick){
  stickId=id;stick.classList.add('held');moveStick(x)
 }else{
  jumpId=id;jump.classList.add('down');press('jump',true)
 }
}
function endInput(id){
 if(id===stickId)centerStick()
 if(id===jumpId)releaseJump()
}
// Follow each finger by identifier even outside the control. The live list
// also clears stale contacts if the device skipped a previous touchend.
const nativeTouch='ontouchstart' in window
function syncTouches(e){
 if(mode!=='run')return
 const active=Array.from(e.touches)
 const finger=active.find(t=>'t'+t.identifier===stickId)
 if(finger)moveStick(finger.clientX)
 else if(typeof stickId==='string')centerStick()
 if(typeof jumpId==='string'&&!active.some(t=>'t'+t.identifier===jumpId))releaseJump()
 if(e.type==='touchstart'){
  for(const t of Array.from(e.changedTouches)){
   const control=t.target.closest('#stick,#jump')
   if(control)beginInput(control,'t'+t.identifier,t.clientX)
  }
 }
 if(e.cancelable&&e.target.closest?.('#stick,#jump'))e.preventDefault()
}
if(nativeTouch){
 for(const type of ['touchstart','touchmove','touchend','touchcancel'])
  window.addEventListener(type,syncTouches,{capture:true,passive:false})
}
for(const control of [stick,jump]){
 control.onpointerdown=e=>{
  if(mode!=='run'||e.button!==0||(nativeTouch&&e.pointerType==='touch'))return
  e.preventDefault()
  try{control.setPointerCapture(e.pointerId)}catch{}
  beginInput(control,e.pointerId,e.clientX)
 }
 control.onlostpointercapture=e=>endInput(e.pointerId)
}
window.addEventListener('pointermove',e=>{
 if(e.pointerId!==stickId)return
 if(e.pointerType==='mouse'&&!(e.buttons&1))return centerStick()
 moveStick(e.clientX)
},true)
for(const type of ['pointerup','pointercancel'])
 window.addEventListener(type,e=>endInput(e.pointerId),true)
window.addEventListener('pagehide',resetPad)
window.addEventListener('orientationchange',resetPad)
jump.onclick=e=>{if(!e.detail&&mode==='run')buffer=8}
$('pad').oncontextmenu=e=>e.preventDefault()
let map={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump'}
onkeydown=e=>{if(e.target.id==='returnClub'||(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code)))return;let k=map[e.code];if(k||e.code=='Enter')e.preventDefault();if(e.repeat)return
if(mode=='home'){if(k=='left'||k=='right')select((selected+(k=='left'?1:5))%6);else if(e.code=='Enter'||k=='jump')start()}
else if(mode=='run'){if(k)press(k,true);if(e.code=='Escape')e.preventDefault();if(e.code=='Escape'||e.code=='KeyP')state('paused')}
else if(e.code=='Enter'||e.code=='Escape'&&mode=='paused')$('again').click()}
onkeyup=e=>press(map[e.code],false);onblur=()=>{if(mode=='run')state('paused')}
let last=0,acc=0;function loop(now){acc+=Math.min(70,now-last);last=now;while(acc>=1000/60){t++;tick();acc-=1000/60}draw();requestAnimationFrame(loop)}requestAnimationFrame(loop)
