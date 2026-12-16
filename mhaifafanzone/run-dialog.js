(()=>{
const box=document.getElementById('runWindow'), games=document.getElementById('arcade')
for(const link of document.querySelectorAll('.arcade,#fanGame'))link.onclick=()=>{
 games.focus({preventScroll:true})
 if(location.hash!=='#arcade')location.hash='arcade'
 else games.scrollIntoView()
}
for(const card of games.querySelectorAll('[data-play]'))card.onclick=()=>{
 const frame=document.createElement('iframe')
 frame.title=card.querySelector('b').textContent
 box.setAttribute('aria-label',frame.title)
 frame.src='./'+card.dataset.play+'/'
 frame.onload=()=>frame.contentWindow?.focus()
 box.replaceChildren()
 if(card.dataset.play==='green-legends'){
  const back=document.createElement('button')
  back.textContent='חזרה לאתר'
  back.onclick=()=>box.close()
  box.append(back)
 }
 box.append(frame)
 box.showModal()
}
box.onclose=()=>box.replaceChildren()
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===box.querySelector('iframe')?.contentWindow&&e.data==='return-club')box.close()
})
const g=games.querySelector('canvas').getContext('2d'),ctx=null,nums=[20,10,10,9,9,4],t=0,ink='#091630'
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
function football(x,y,gold=false){
let v=g.createRadialGradient(x-2,y-3,1,x,y,7);v.addColorStop(0,gold?'#fffac4':'white');v.addColorStop(.65,gold?'#ffce14':'#eeeef2');v.addColorStop(1,gold?'#bb6300':'#8498b5')
g.save();g.translate(x,y);g.rotate(.023*t+x);g.shadowColor='#ffdd42';g.shadowBlur=9;oval(0,0,7,7,'#ffe554');g.shadowBlur=0;g.restore();oval(x,y,6.35,6.35,v)
g.save();g.translate(x,y);g.rotate(.023*t+x);poly([[0,-2.7],[2.5,-.8],[1.5,2],[-1.5,2],[-2.5,-.8]],ink);for(let n=0;n<5;n++){g.rotate(2*Math.PI/5);poly([[-1.7,-6],[1.7,-6],[0,-4]],ink)}g.restore()}
g.scale(9,9)
guy(32,39,1,1,false,true)
football(54,14,true)
})()
