import * as T from './three.module.min.js'
let canvas=document.getElementById('field')
const pi=Math.PI,{sin,cos,abs,max,min}=Math
const crowd=new Image()
crowd.src='stand.webp'
function paint(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c
}
function grassMap(){
 const u=28
 return paint(54*u,36*u,c=>{
 let seed=1721,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const data=c.createImageData(54,36),pixels=data.data
 const tile=paint(128,128,ctx=>{
  const grain=ctx.createImageData(128,128)
  for(let i=0;i<grain.data.length;i+=4){
   let value=random()<.5?255:0
   grain.data.set([value,value,value,random()*23],i)
  }
  ctx.putImageData(grain,0,0)
 })
 for(let j=0,k=0;j<36;j++){
 let z=j-17.5
 for(let i=0;i<54;i++,k+=4){
 let x=i-26.5,n=(random()+random()-1)*3+3*sin(x*11+z*3)*sin(z*4+x*3)+1.8*sin(i*5)+1.2*cos(j*3)
 let l=1.04-.15*(x*x/729+z*z/324)+.085*cos(.32*x)*cos(.18*z)+.08*(Math.floor(x/3)&1)+.032*(Math.floor(z/3)&1)-.1*max(0,abs(z)-15)
 let mud=max(0,1-((abs(x)-23.6)**2*.36+z*z*.082)+n*.011)
 l+=.09*(Math.floor(x/3)&1)
 pixels[k]=54*l+n+mud*56;pixels[k+1]=128*l+n-mud*42;pixels[k+2]=56*l+n*.78-mud*14;pixels[k+3]=255
 }}
 const base=paint(54,36,ctx=>ctx.putImageData(data,0,0))
 c.imageSmoothingEnabled=false;c.drawImage(base,0,0,54*u,36*u);c.imageSmoothingEnabled=true
 c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,54*u,36*u)
 c.translate(27*u,18*u);c.scale(u,u)
 for(let i=0;i<8500;i++){
 let x=random()*54-27,z=random()*36-18
 c.fillStyle=i%2?'#14392530':'#dcff8730';c.fillRect(x,z,.021,.03+random()*.09)
 }
 for(let x of [-23,23,0])for(let i=0;i<1100;i++){
 let a=2*pi*random(),r=random()*(x?2.3:1.1)
 c.fillStyle='#8c713326';c.fillRect(x+r*cos(a),r*sin(a),.02+random()*.05,.09)
 }
 c.lineWidth=.115;c.strokeStyle='#f8ffefd9';c.fillStyle='#f8ffef'
 function arc(x,z,r,a=0,b=pi*2){c.beginPath();c.arc(x,z,r,a,b);c.stroke()}
 c.strokeRect(-24,-15,48,30);c.fillRect(-.058,-15,.116,30);arc(0,0,4.3);arc(0,0,.105)
 for(let s of [-1,1]){c.save();c.scale(s,1);c.strokeRect(16,-9,8,18);c.strokeRect(21,-5.7,3,11.4);arc(18,0,.1);arc(18,0,3.7,2.14,4.14);arc(24,15,.9,pi,1.5*pi);arc(24,-15,.9,.5*pi,pi);c.restore()}
 })
}
// Keep turf generation out of menu startup.
let grass
function prepareGrass(){grass??=grassMap()}
if(window.requestIdleCallback)requestIdleCallback(prepareGrass)
const ads=paint(3072,72,c=>{
 c.fillStyle='#05182a';c.fillRect(0,0,3072,72);c.font='italic 900 46px Arial';c.textAlign='center'
 for(let i=0;i<8;i++){
 c.fillStyle=i%2?'#c4ff39':'#ecffff';c.fillText(i%2?'LEAGUE   /   5V5':'GREEN LEGENDS',192+i*384,53,336)
 }
 c.fillStyle='#60ffb5';c.fillRect(0,0,3072,3)
 for(let i=0;i<72;i+=3){c.fillStyle='#0003';c.fillRect(0,i,3072,1)}
})
const palettes=Array.from({length:10},(_,i)=>({
 shirt:i%5===0?i?'#27b9fa':'#ffc429':i<5?'#008451':'#e41c39',pants:i<5?'#fafcff':'#162137',sock:i<5?'#00834a':'#ea203d',
 skin:['#c88052','#91492b','#efb487','#aa623c','#dd9462'][i%5],boot:['#fa8747','#121825','#e9f52b','#fc6933','#edf9ff'][i%5],hair:i%5===2?'#573326':'#1b1619'
}))
// Points are expressed in player space, with the positive Z axis facing downfield.
function skeleton(q,t,celebrate){
 let run=q.gait,phase=q.step,slide=q.slide>0,kick=q.strike>0?sin(pi*q.strike/.4):0
 let bounce=run*.076*abs(sin(phase))+.012*sin(t*3+q.num)
 let y=slide?.26:1.01+bounce,lean=slide?-.47:run*.16-.11*kick
 let joints={hip:[0,y,0],chest:[0,y+.52,lean],neck:[0,y+.67,lean+.03],head:[0,y+.83,lean+.065]}
 for(let s of [-1,1]){
 let angle=phase+(s>0?0:pi),stride=run*sin(angle),lift=run*max(0,cos(angle))
 let thigh=.14+.17*s*(1-run)+.72*stride+.23*lift,shin=thigh-.25-.94*lift
 if(s===1){thigh+=kick*1.03;shin+=kick*1.17}
 if(slide){thigh=s>0?1.45:1.09;shin=s>0?1.6:.49}
 let hip=[s*.126,y,0],knee=[s*.148,y-.46*cos(thigh),.46*sin(thigh)],ankle=[s*.152,max(.105,knee[1]-.46*cos(shin)),knee[2]+.46*sin(shin)]
 // The step phase in game.js advances 2.25 radians per metre.
 // During stance the boot travels backward at the player's ground speed.
 if(!slide&&run>0&&!(s===1&&kick)){
  const cycle=Math.atan2(sin(angle-pi),cos(angle-pi))
  const span=.87,air=abs(cycle)>span
  let travel=-cycle/2.25,liftY=0
  if(air){
   const u=((cycle<0?cycle+2*pi:cycle)-span)/(2*pi-2*span)
   travel=-span/2.25*cos(pi*u)-.19*sin(2*pi*u)
   liftY=.32*sin(pi*u)**2
  }
  ankle=mix(ankle,[s*.152,.115+liftY,travel],run)
  const dy=y-ankle[1],dz=ankle[2],length=Math.hypot(dy,dz)
  const bend=Math.sqrt(max(0,.485**2-length**2*.25))/max(.001,length)
  knee=[s*.148,y-dy*.5+dz*bend,dz*.5+dy*bend]
 }
 let shoulder=[s*.252,y+.535,lean+.012],elbow=[s*(.334+.13*kick),y+.23+.12*abs(stride),lean-.08-stride*.22],hand=[s*(.37+.2*kick),y+.008+.275*run,lean+.048+.12*run-stride*.34]
 if(celebrate){elbow=[s*.47,y+.76,0];hand=[s*.62,y+1.06,.1]}
 Object.assign(joints,{['h'+s]:hip,['k'+s]:knee,['a'+s]:ankle,['s'+s]:shoulder,['e'+s]:elbow,['w'+s]:hand})
 }
 return joints
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const names=['Grass noise','Normal maps','Roughness','Ambient occlusion','Floodlight shadows','Subsurface light','Wet reflections','Water caustics','Fresnel','Light shafts','Bloom','ACES filmic']
const enabled=new Float32Array(12).fill(1)
let quality=matchMedia("(pointer:coarse)").matches?2:1,automatic=true
const tip=document.createElement('output')
tip.style.cssText='position:fixed;bottom:15%;left:50%;transform:translateX(-50%);background:#041926ee;padding:9px 15px;color:white;font:bold 14px Arial;border-radius:6px;pointer-events:none;white-space:nowrap;z-index:3'
tip.hidden=true;document.body.append(tip)
let timer
function announce(s){
 tip.textContent=s;tip.hidden=false;clearTimeout(timer);timer=setTimeout(()=>tip.hidden=true,1450)
}
const qualityButton=document.createElement('button')
qualityButton.style.cssText='position:fixed;left:2%;top:max(55px,13%);z-index:2;padding:6px 10px;font:700 11px Arial;color:#ecfff8;background:#071828cf;border:1px solid #ffffff38;border-radius:6px'
qualityButton.setAttribute('aria-label','איכות גרפיקה')
function qualityLabel(){qualityButton.textContent='◆ '+['High','Medium','Low'][quality]}
qualityLabel()
qualityButton.onclick=()=>{quality=(quality+1)%3;automatic=false;scale=1;qualityLabel();qualityButton.blur()}
document.body.append(qualityButton)
qualityButton.hidden=true
new MutationObserver(()=>{if(document.querySelector('#hud').hidden)qualityButton.hidden=true}).observe(document.querySelector('#hud'),{attributes:true,attributeFilter:['hidden']})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||qualityButton.hidden)return
 const n='1234567890-='.indexOf(e.key)
 if(n>=0){if(quality!==0){quality=0;automatic=false;scale=1;qualityLabel()}enabled[n]=1-enabled[n];announce(names[n]+(enabled[n]?' • ON':' • OFF'))}
})
let slowFrames=0,elapsed=0,scale=1
const strides=[],poses=[]

let draw,lastMode,fx=0,fz=0,zoom=1,prev=0,angles=[]
export function render(snap,mode,now){
 if(!draw)prepareGrass()
 if(!draw)draw=canvas.getContext('webgl2',{antialias:false})?build():software
 let {p,b,id,charge,ready}=snap,frameTime=(now-prev)/1000||.016,dt=min(.1,frameTime);prev=now
 const hide=draw===software||document.getElementById('hud').hidden
 if(qualityButton.hidden!==hide)qualityButton.hidden=hide
 // Ignore long menu pauses. First reduce the pixel budget, then fall back
 // on devices whose WebGL stack cannot keep up even at low resolution.
 if(automatic&&draw!==software&&frameTime<1&&document.visibilityState==='visible'){
  elapsed+=min(.25,frameTime)
  if(++slowFrames===16){
   const mean=elapsed/slowFrames
   if(mean>.038){
    if(quality<2){quality++;qualityLabel()}
    else if(scale>.76)scale=.75
    else if(mean>.078){
     const next=canvas.cloneNode(false)
     canvas.replaceWith(next)
     canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
     canvas=next;draw=software;qualityButton.hidden=true
    }
   }
   slowFrames=elapsed=0
  }
 }
 const replay=mode==='replay',aspect=innerWidth/innerHeight
 const reset=ready||lastMode===undefined||lastMode==='replay'&&!mode||replay&&lastMode!==mode
 const blend=reset?1:1-Math.exp(-dt*(replay?10:6))
 const targetX=ready?0:b.x*(replay?1:mode?.9:aspect<1?.9:.68)
 const targetZ=ready?0:b.z*(replay?1:.66)
 fx+=(targetX-fx)*blend;fz+=(targetZ-fz)*blend
 // A fixed live lens avoids zoom pumping on every touch.
 zoom+=((mode==='goal'?1.32:1)-zoom)*(reset?1:1-Math.exp(-dt*4))
 lastMode=mode
 let frames=p.map((q,i)=>{
 // Smooth short collision and sideline corrections in the picture only.
 const prior=poses[i]
 if(!reset&&prior){
  const gap=Math.hypot(q.x-prior.x,q.z-prior.z)
  const limit=max(.18,dt*14)
  if(gap>limit&&gap<1.6){
   const k=limit/gap
   q={...q,x:prior.x+(q.x-prior.x)*k,z:prior.z+(q.z-prior.z)*k}
  }
 }
 poses[i]=q
 let a=q.strike>.15?q.aim:ready?q.a+Math.sign(q.z)*q.s*.62:q.a,old=angles[i]??a
 angles[i]=ready?a:old+Math.atan2(sin(a-old),cos(a-old))*(1-Math.exp(-dt*19))
 let m={...palettes[i]}
 if(q.color&&q.i){m.shirt=m.sock=q.color;m.pants=q.t?'#162137':'#fafcff'}
 strides[i]=ready?0:(strides[i]||0)+((q.moving?1:0)-(strides[i]||0))*(1-Math.exp(-dt*24))
 return {q,i,a:angles[i],j:skeleton({...q,gait:strides[i]},now*.001,mode==='goal'&&(b.x>0?!q.t:q.t)),m}
 })

 draw(frames,b,id,charge,now,mode)
}
const softShadow=paint(160,80,c=>{
 let g=c.createRadialGradient(80,40,1,80,40,78)
 g.addColorStop(0,'#02121e91');g.addColorStop(.42,'#0420154f');g.addColorStop(1,'#09251200')
 c.translate(0,20);c.scale(1,.5);c.fillStyle=g;c.fillRect(0,0,160,80)
})
const glow=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.12,'#edffffba');g.addColorStop(.4,'#b2fff037');g.addColorStop(1,'#96ebff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function software(frames,b,id,charge,now,mode){
 if(!crowd.src)crowd.src='stand.webp'
 let c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,r=min(1,devicePixelRatio,1100/Math.max(w,h)),k=min(h/20.8,w/(w<h?23:35))*zoom
 if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){canvas.width=Math.round(w*r);canvas.height=Math.round(h*r)}
 c.setTransform(r,0,0,r,0,0)
 const K=z=>k/(1-.014*(z-fz)),X=(x,z)=>w*.5+(x-fx)*K(z),Y=z=>h*.59+(z-fz)*.625*K(z)
 c.fillStyle='#071826';c.fillRect(0,0,w,h)
 let rail=Y(-16.5),aw=54*K(-16.5),ah=1.02*K(-16.5)
 if(crowd.naturalWidth){
 let tw=max(w,aw*.88),th=max(rail,tw*.326)
 for(let j=-1;j<=1;j++)c.drawImage(crowd,w/2-tw/2-fx*k*.33+j*tw,rail-th,tw+1,th)
 }
 if(crowd.naturalWidth){
 for(let s of [-1,1]){
 let edge=X(27*s,-16.5),end=X(27*s,17)
 if((s===1&&edge>=w)||(s===-1&&edge<=0))continue
 c.save();c.beginPath();c.moveTo(edge,rail);c.lineTo(end,Y(17));c.lineTo(s>0?w:0,Y(17));c.lineTo(s>0?w:0,rail);c.closePath();c.clip()
 c.translate(edge,rail);c.rotate(Math.atan2(Y(17)-rail,end-edge));if(s<0)c.scale(1,-1)
 let len=Math.hypot(Y(17)-rail,end-edge)
 c.drawImage(crowd,0,-len*.52,len,len*.52);c.drawImage(ads,0,-ah,len,ah);c.restore()
 }
}
c.drawImage(ads,X(-27,-16.5),rail-ah,aw,ah+1)
 for(let j=0;j<32;j++){
 let x=(j*193+550-fx*k*.35)%(w+250),y=rail-ah-20-(j*71%145)
 c.globalAlpha=max(0,sin(now*.003+j*1.31))**14;c.drawImage(glow,x-14,y-14,28,28)
 }
 c.globalAlpha=1
 let near=Y(17)
 if(near<h){if(crowd.naturalWidth)c.drawImage(crowd,0,near,w,w*.34);c.drawImage(ads,X(-27,17),near,54*K(17),K(17))}
 // Project short strips of the grass texture onto the receding ground plane.
 for(let z=-16.5;z<17;z+=.125){
 let y=Y(z),d=Y(z+.125)-y
 if(y>h||y+d<0)continue
 c.drawImage(grass,0,(z+18)*28,grass.width,3.5,X(-27,z),y,54*K(z),d+.85)
 }
 function oval(x,y,u,v,col,angle=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,u,v,angle,0,2*pi);c.fill()}
 function line(x,y,u,v,width,color){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function post(x,y,z,a,d,e,size=.11,col='#fff'){
 line(X(x,z),Y(z)-y*K(z)*.84,X(a,e),Y(e)-d*K(e)*.84,size*K(z),col)
 }
 for(let s of [-1,1]){
 let x=24*s,v=26*s
 for(let j=0;j<=28;j++){
 let z=j*8/28-4;post(x,3.1,z,v,2.85,z,.02,'#ffffffa0');post(v,2.85,z,v,0,z,.02,'#ffffffa0')
 }
 for(let j=0;j<=10;j++){
 let y=j*.285;post(v,y,-4,v,y,4,.018,'#ffffff96')
 for(let z of [-4,4])post(x,j*.31,z,v,y,z,.019,'#ffffffb0')
 }
 for(let z of [-4,4]){post(v,0,z,v,2.85,z,.06);post(x,3.1,z,v,2.85,z,.07);post(x,0,z,x,3.1,z,.14)}
 post(x,3.1,-4,x,3.1,4,.145)
 for(let z of [-15,15]){
 post(x,0,z,x,1.45,z,.045)
 c.fillStyle='#ffe849';c.beginPath();c.moveTo(X(x,z),Y(z)-K(z)*1.21);c.lineTo(X(x+.5*s,z),Y(z)-K(z)*1.1);c.lineTo(X(x,z),Y(z)-K(z)*.96);c.fill()
 }
 }
 c.lineCap='round'
 for(let {q,a,j,i,m} of frames.sort((a,b)=>a.q.z-b.q.z)){
 let x=X(q.x,q.z),y=Y(q.z),scale=K(q.z)
 c.save();c.translate(x,y);c.scale(scale,scale)
 for(let s of [-1,1]){c.save();c.translate(.56*s,.18);c.rotate(s*.32);c.drawImage(softShadow,-1.25,-.32,2.5,.64);c.restore()}
 oval(0,.018,.54,.16,'#00132365')
 if(i===id){
 c.strokeStyle='#ccff39';c.lineWidth=.055;c.beginPath();c.ellipse(0,0,.775,.43,0,0,2*pi);c.stroke()
 c.fillStyle='#d2ff36';c.beginPath();c.moveTo(-.19,-2.35);c.lineTo(.19,-2.35);c.lineTo(0,-2.1);c.fill()
 if(charge){line(-.65,-2.5,.65,-2.5,.105,'#071f22');line(-.65,-2.5,charge*1.3-.65,-2.5,.085,'#dbff33')}
 }
 const project=([x,y,z])=>[(x*cos(a)+z*sin(a))*1.1,(z*cos(a)-x*sin(a))*.5-y*.91]
 let J={};for(let key in j)J[key]=project(j[key])
 function limb(A,B,w1,w2,color){
 let [x,y]=A,[u,v]=B,len=Math.hypot(u-x,v-y)||1,dx=(v-y)/len,dy=(x-u)/len
 let g=c.createLinearGradient(x-dx*w1,y-dy*w1,x+dx*w1,y+dy*w1)
 g.addColorStop(0,'#09111b99');g.addColorStop(.42,'#ffffff13');g.addColorStop(.7,'#00000008');g.addColorStop(1,'#020920a0')
 c.beginPath();c.moveTo(x-dx*w1,y-dy*w1);c.lineTo(x+dx*w1,y+dy*w1);c.lineTo(u+dx*w2,v+dy*w2);c.lineTo(u-dx*w2,v-dy*w2);c.closePath()
 c.fillStyle=color;c.fill();c.fillStyle=g;c.fill()
 }
 let sides=sin(a)>0?[1,-1]:[-1,1]
 for(let s of sides){
 let A=J['a'+s],H=J['h'+s],L=J['k'+s],toe=project([j['a'+s][0],j['a'+s][1]-.025,j['a'+s][2]+.19])
 limb(L,A,.093,.059,m.sock);limb(L,mix(L,A,.2),.09,.088,m.skin);limb(mix(L,A,.24),mix(L,A,.31),.093,.092,'white')
 limb(H,L,.121,.083,m.skin);limb(H,mix(H,L,.65),.139,.134,m.pants)
 line(...A,...toe,.15,'#111a22');line(A[0],A[1]-.026,toe[0],toe[1]-.026,.112,m.boot)
 }
 let arm=s=>{
 let S=J['s'+s],E=J['e'+s],W=J['w'+s]
 limb(S,E,.086,.064,m.skin);limb(S,mix(S,E,.63),.113,.099,m.shirt)
 limb(mix(S,E,.58),mix(S,E,.66),.104,.103,'#fff')
 limb(E,W,.072,.047,m.skin);oval(...W,.059,.087,q.i?m.skin:'white')
 }
 arm(sides[0])
 oval(...J.hip,.25,.115,m.pants);limb(J.hip,J.chest,.237,.294,m.shirt);oval(...J.chest,.292,.115,m.shirt)
 limb(J.chest,J.neck,.112,.09,m.skin)
 line(J.chest[0]-.18,J.chest[1]-.076,J.chest[0]+.18,J.chest[1]-.076,.037,'#f3f9fa')
 if(abs(cos(a))>.33){c.fillStyle=(m.shirt.startsWith('#ff')||m.shirt==='#fafcff')?'#101d2b':'white';c.font='900 .295px Arial';c.textAlign='center';c.fillText(q.num,J.chest[0],J.chest[1]+.313,.34)}
 arm(sides[1])

 let [hx,hy]=J.head
 oval(hx,hy,.153,.196,m.skin);oval(hx-.023*sin(a),hy-.082,.166,cos(a)<-.45?.186:.132,m.hair)
 if(cos(a)>-.3)oval(hx+.088*sin(a),hy+.018,.021,.015,'#2f211f')
 c.restore()
 }
 let x=X(b.x,b.z),y=Y(b.z),d=K(b.z)*.302
 oval(x,y,d*1.05,d*.46,'#001a2488');y-=d*b.y*2.98
 const shade=c.createRadialGradient(x-d*.32,y-d*.45,0,x,y,d)
 shade.addColorStop(0,'white');shade.addColorStop(.58,'#f3f8ff');shade.addColorStop(1,'#8291a3')
 oval(x,y,d,d,shade);oval(x,y,.31*d,.31*d,'#102238')
 for(let i=0;i<5;i++){let a=i*1.2566+b.x*2+b.z;oval(x+d*.811*cos(a),y+d*.811*sin(a),.15*d,.25*d,'#12213a',a)}
}
function build(){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.15,190)

 function texture(c){let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=min(2,renderer.capabilities.getMaxAnisotropy());return m}
 const flat=(color,opts={})=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...opts}),mat=color=>new T.MeshStandardMaterial({color,roughness:.74})
 function mesh(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o}
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7),coarse=new T.SphereGeometry(1,6,4),quad=new T.PlaneGeometry()
 function box(parent,m,x,y,z,w,h,d,g=cube){let o=mesh(parent,g,m,x,y,z);o.scale.set(w,h,d);return o}
 function plane(m,x,y,z,w,h,rx=0,ry=0){let o=box(scene,m,x,y,z,w,h,1,quad);o.rotation.set(rx,ry,0,'YXZ');return o}
 const white=flat(0xffffff),lime=flat(0xcaff28)
 // Height fields and tangent normals share one periodic surface.
 const maps={}
 function surface(kind){
  if(maps[kind])return maps[kind]
  const N=128, heights=new Float32Array(N*N),index=(x,y)=>(y&127)*128+(x&127)
  const normal=new Uint8Array(N*N*4),rough=new Uint8Array(N*N*4)
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let u=x*pi/64,v=y*pi/64
   heights[index(x,y)]=kind==='fabric'?2*sin(9*v+2*sin(3*u)+sin(u+v))+.16*sin(64*u)*cos(64*v):
    kind==='ball'?-2*Math.exp(-18*Math.min(sin(5*u+sin(3*v))**2,sin(3*v+sin(5*u))**2)):
    (Math.random()-.5)*1.3+.28*sin(45*u+3*sin(6*v))
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let k=index(x,y),a=heights[index(x-1,y)]-heights[index(x+1,y)],b=heights[index(x,y-1)]-heights[index(x,y+1)],f=127/Math.hypot(a,b,1)
   normal.set([128+a*f,128+b*f,128+f,255],k*4)
   rough.set([255,180+Math.round(heights[k]*22),255,255],k*4)
  }
  function data(bytes){
   let m=new T.DataTexture(bytes,N,N);m.wrapS=m.wrapT=T.RepeatWrapping;m.generateMipmaps=true;m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter
   if(kind==='turf')m.repeat.set(24,16)
   m.needsUpdate=true;return m
  }
  return maps[kind]=[data(normal),data(rough)]
 }
 const materials=[]
 function coat(m,kind,r,strength){
  const [normalMap,roughnessMap]=surface(kind)
  Object.assign(m,{normalMap,roughnessMap,roughness:r});m.normalScale.setScalar(strength)
  materials.push({m,r,strength});return m
 }
 const field=coat(mat(0xffffff),'turf',.87,.44)
 field.map=texture(grass)
 const lawn=plane(field,0,0,0,54,36,-pi/2)

 const uniforms={effects:{value:enabled},timeSec:{value:0},cheer:{value:0}}
 const lights=[],beams=[],halos=[],nets=[]
 scene.background=new T.Color(0x040b1b)
 scene.fog=new T.FogExp2(0x364969,.007)
 scene.add(new T.HemisphereLight(0xe3edff,0x879d79,1.12))
 const lamp=flat(0xffffff);lamp.color.multiplyScalar(9)
 const structure=flat(0x131d31)
 const grid=paint(512,96,c=>{
  c.fillStyle='#1e354c';c.fillRect(0,0,512,96);c.fillStyle='#fff'
  for(let i=0;i<22;i++)for(let j=0;j<4;j++)c.fillRect(i*23+4,j*24+3,13,13)
 })
 for(const x of [-18,18])for(const z of [-24,24]){
  const light=new T.DirectionalLight(z<0?0xc6e7ff:0xfff8e4,1.04)
  light.position.set(x,22,z);scene.add(light);lights.push(light)
  if(z>0)continue // Camera-side banks illuminate but never cross the lens.
  box(scene,structure,x,3.65,z*.86,.25,7.3,.38)
  const bank=plane(flat(0xffffff,{map:texture(grid)}),x,7.9,z*.86,6.3,1.05,-.24,z>0?pi:0)
  bank.material.color.copy(lamp.color)
  const halo=new T.Sprite(new T.SpriteMaterial({map:texture(glow),color:0xc1deff,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}))
  halo.position.set(x,7.9,z*.86*.98);halo.scale.set(22,9,1);scene.add(halo);halos.push(halo)
  const shaft=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;void main(){
    float stripes=.81+.12*sin(st.x*88.)+.07*sin(st.x*277.);
    gl_FragColor=vec4(.56,.77,1.,.13*stripes*pow(st.y,2.)*sin(st.x*3.14159));
   }`})
  const cone=mesh(scene,new T.CylinderGeometry(3,10,27,24,1,true),shaft)
  const axis=new T.Vector3(x*.45,9,z*.9).normalize()
  cone.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
  cone.position.set(x,7.9,z*.86).addScaledVector(axis,-13.5);beams.push(cone)
 }
 // Project the existing packed terrace onto three raked stands.
 // The camera side is open, including its walls, lights and advertising.
 const matrix=new T.Matrix4(),tint=new T.Color()
 let seed=1234
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const fans=flat(0xbbc5d5,{map:texture(crowd)})
 if(!crowd.complete)crowd.addEventListener('load',()=>fans.map.needsUpdate=true,{once:true})
 const terraces=[plane(fans,0,5.8,-21.4,65,12.9,-.57)]
 for(const side of [-1,1])terraces.push(plane(fans,31*side,5.8,0,45,12.9,-.57,-side*pi/2))
 let boards=flat(0xffffff,{map:texture(ads)})
 let net=flat(0xffffff,{transparent:true,depthWrite:false,opacity:.66,map:texture(paint(512,192,c=>{c.fillStyle='white';for(let i=0;i<512;i+=16){c.fillRect(i,0,1.45,192);c.fillRect(0,i,512,1.45)}}))})
 const pennant=flat(0xffca14)
 let steel=coat(mat(0xedf8ff),'ball',.34,.025);steel.metalness=.25
 boards.color.multiplyScalar(3.1)
 const halo=texture(glow)
 plane(flat(0x0a2832),0,-.52,0,90,72,-pi/2)
 plane(boards,0,.57,-16.75,54,1.14)

 let blinks=[]
 for(let i=0;i<18;i++){
 let flare=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 flare.material.color.multiplyScalar(4);flare.position.set(-30+60*((i*.618)%1),1.6+(i*3.31)%6,-17.1-(i*3.31)%6*.65);flare.scale.setScalar(.74);scene.add(flare);blinks.push(flare)
 }
 for(let s of [-1,1]){
 plane(boards,s*26.85,.56,0,34,1.12,0,-s*pi/2)
 for(let z of [-4,4]){
 box(scene,steel,s*24,1.55,z,.137,3.1,.137);plane(net,s*25,1.55,z,2,3.1)
 box(scene,steel,s*26,1.55,z,.062,3.1,.062);box(scene,white,s*25,3.1,z,2,.066,.066)
 }
 box(scene,white,s*24,3.1,0,.14,.14,8.15);const back=mesh(scene,new T.PlaneGeometry(8,3.1,32,14),net,s*26,1.55,0);back.rotation.y=pi/2
 nets.push({o:back,side:s,base:back.geometry.attributes.position.array.slice()});plane(net,s*25,3.1,0,2,8,-pi/2)
 for(let z of [-15,15]){box(scene,white,s*24,.71,z,.035,1.42,.035);box(scene,pennant,s*24.24,1.3,z,.48,.32,.025)}
 }

 const shadow=flat(0x031a22,{transparent:true,depthWrite:false,map:texture(paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000b');g.addColorStop(.54,'#0005');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)}))})
 // Batch repeated body parts into a small number of draw calls.
 const decals=new T.InstancedMesh(quad,shadow,420)
 decals.frustumCulled=false;scene.add(decals)
 const stamp=new T.Object3D()
 function footShadow(x,z,width,depth,yaw=0){
  stamp.position.set(x,.009,z);stamp.rotation.set(-pi/2,yaw,0,'YXZ')
  stamp.scale.set(width,depth,1);stamp.updateMatrix()
  decals.setMatrixAt(decals.count++,stamp.matrix)
 }
 function shadeBody(q,j,pos){
  if(enabled[3]){
   for(let s of [-1,1]){
    const [x,y,z]=pos(j['a'+s]);if(y<.4)footShadow(x,z,.63,.55)
   }
   footShadow(q.x,q.z,1.4,1)
  }
  if(enabled[4])for(const light of lights){
   const dx=(q.x-light.position.x)/28,dz=(q.z-light.position.z)/28
   for(const joint of ['a1','a-1','k1','k-1','hip','chest','head']){
    const [x,y,z]=pos(j[joint]),r=.42+.47*y
    footShadow(x+y*dx,z+y*dz,r+.42,r,Math.atan2(-dz,dx))
   }
  }
 }
 const parts={},up=new T.Vector3(0,1,0),temp=new T.Object3D(),v=new T.Vector3(),col=new T.Color()
 function batch(name,geometry,count){
 let o=new T.InstancedMesh(geometry,mat(0xffffff),count)
 o.castShadow=true;o.frustumCulled=false;scene.add(o);parts[name]=o;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 batch('round',sphere,300)
 function profile(name,points){batch(name,new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),8),112)}
 profile('shirt',[[0,0],[.222,0],[.225,.1],[.203,.29],[.245,.64],[.282,.96],[.24,1.05],[.116,1.13],[0,1.13]])
 profile('cloth',[[0,0],[.116,0],[.133,.06],[.14,.98],[.133,1],[0,1]])
 profile('calf',[[0,0],[.072,0],[.088,.26],[.079,.55],[.052,.94],[0,1]])
 profile('arm',[[0,0],[.071,0],[.077,.22],[.046,1],[0,1]])
 function instance(type,color){
 let o=parts[type];temp.updateMatrix();o.setMatrixAt(o.count,temp.matrix);o.setColorAt(o.count++,col.set(color))
 }
 function body({q,j,a,m,i}){
 let {num}=players[i]

 if(num.userData.number!==q.num+m.shirt){
 let label=num.children[0].material,c=label.map.image.getContext('2d')
 c.clearRect(0,0,128,128);c.fillStyle=(m.shirt.startsWith('#ff')||m.shirt==='#fafcff')?'#0b132a':'white';c.fillText(q.num,64,101,121);label.map.needsUpdate=true;num.userData.number=q.num+m.shirt
 }

 let cs=cos(a),sn=sin(a)
 function pos([x,y,z]){return [q.x+cs*x+sn*z,y,q.z+cs*z-sn*x]}
 function ell(point,x,y,z,color){
 temp.position.fromArray(pos(point));temp.rotation.set(0,a,0);temp.scale.set(x,y,z);instance('round',color)
 }
 function bone(type,A,B,color,width=1,depth=1){
 let a1=pos(A),b1=pos(B);v.fromArray(b1);temp.position.fromArray(a1);v.sub(temp.position)
 temp.scale.set(width,max(.001,v.length()),depth);temp.quaternion.setFromUnitVectors(up,v.normalize())
 if(type==='shirt')temp.rotateY(a)
 instance(type,color)
 }
 const {shirt,skin,boot,sock,pants,hair}=m
 bone('shirt',j.hip,j.chest,shirt,1,.69)
 ell(j.hip,.234,.136,.155,pants)
 ell(mix(j.chest,j.neck,.42),.146,.04,.13,'#f8fbff')
 ell(j.neck,.098,.14,.095,skin)
 let [hx,hy,hz]=j.head
 ell(j.head,.137,.174,.147,skin);ell([hx,hy+.094,hz-.026],.145,.112,.157,hair)
 ell([hx,hy-.015,hz+.139],.029,.044,.038,skin)
 for(let s of [-1,1]){
 ell([s*.056,hy+.018,hz+.135],.019,.012,.012,'#301e1b');ell([s*.133,hy,hz],.025,.043,.027,skin)
 let H=j['h'+s],K=j['k'+s],A=j['a'+s],S=j['s'+s],E=j['e'+s],W=j['w'+s]
 bone('cloth',H,mix(H,K,.64),pants,.936,.98)
 bone('cloth',mix(H,K,.56),K,skin,.73,.71)
 ell(K,.089,.094,.087,skin)
 bone('calf',K,A,sock);bone('cloth',mix(K,A,.12),mix(K,A,.19),'#fbffff',.695,.695)
 ell([A[0],A[1]-.018,A[2]+.071],.094,.087,.18,boot)
 ell([A[0],A[1]-.078,A[2]+.077],.093,.035,.183,'#141a22')
 ell(S,.106,.108,.111,shirt);bone('cloth',S,mix(S,E,.58),shirt,.78,.78)
 bone('cloth',mix(S,E,.57),mix(S,E,.66),'#fafffa',.78,.78)
 bone('arm',mix(S,E,.63),E,skin);ell(E,.063,.064,.064,skin);bone('arm',E,W,skin);ell(W,.056,.089,.064,q.i?skin:'#fff')
 }

 num.position.fromArray(pos(mix(j.hip,j.chest,.63)));num.rotation.set(0,a,0)
 shadeBody(q,j,pos)
 }

 let players=Array.from({length:10},(_,i)=>{
 let label=flat(0xffffff,{transparent:true,depthWrite:false,map:texture(paint(128,128,c=>{c.fillStyle='white';c.font='900 93px Arial';c.textAlign='center';c.fillText('',64,101,121)}))})
 let num=new T.Group();scene.add(num)
 for(let s of [-1,1]){let decal=box(num,label,0,0,s*.18,.345,.345,1,quad);decal.rotation.y=s<0?pi:0}
 return {num}
 })
 const football=mesh(scene,new T.SphereGeometry(.309,32,24),mat(0xffffff))
 coat(football.material,'ball',.32,.78)
 coat(parts.shirt.material,'fabric',1,.58)
 coat(parts.cloth.material,'fabric',1,.38)
 football.castShadow=true;let vectors=new T.IcosahedronGeometry(1).attributes.position,seen=new Set(),patchMat=flat(0x0a172b)
 for(let i=0;i<vectors.count;i++){
 v.fromBufferAttribute(vectors,i);let key=v.toArray().join(',')
 if(seen.has(key))continue;seen.add(key)
 let patch=mesh(football,new T.CircleGeometry(.103,5),patchMat);patch.position.copy(v).multiplyScalar(.31);patch.lookAt(v)
 }
 let bs=plane(shadow,0,.03,0,1.15,1,-pi/2)
 let ring=mesh(scene,new T.RingGeometry(.755,.815,64),lime);ring.rotation.x=-pi/2
 let flag=mesh(scene,new T.ConeGeometry(.225,.365,4),lime);flag.rotation.x=pi
 let meter=box(scene,lime,0,0,0,1,.1,.1)
 // A second, reduced-resolution camera reflects the opaque scene across y=0.
 const mirror=camera.clone(),reflection=new T.WebGLRenderTarget(256,144)
 Object.assign(uniforms,{reflectionTex:{value:reflection.texture},reflectedVP:{value:new T.Matrix4()},
  boots:{value:Array.from({length:10},()=>new T.Vector2())}})
 const shaderHeader='uniform float effects[12],timeSec;\n'
 field.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='varying vec3 world;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworld=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=shaderHeader+`varying vec3 world;
   uniform sampler2D reflectionTex;uniform mat4 reflectedVP;
   uniform vec2 boots[10];
   float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
   float drop(vec2 p){
    float t=fract(timeSec*1.6+hash(floor(p)));
    float d=length(fract(p)-.5);
    return sin(86.*(d-.4*t))*(1.-smoothstep(.01,.08,abs(d-.4*t)))*(1.-t);
   }
   `+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    if(effects[2]<.5)roughnessFactor=1.;
    vec2 p=world.xz;
    float edge=smoothstep(13.6,15.8,abs(p.y));
    float pool=edge*smoothstep(.22,.83,.38+.28*sin(p.x*2.+sin(p.y*4.))+.35*cos(p.y*6.+sin(p.x*3.))+.13*sin(p.x*7.));
    roughnessFactor=mix(roughnessFactor,.25,pool*effects[2]);
    if(effects[0]<.5&&diffuseColor.r<.38)diffuseColor.rgb=vec3(.045,.23,.047);`)
   .replace('#include <opaque_fragment>',`
    float rip=drop(p*1.6)+.5*drop(p*3.3);
    if(edge>.01)for(int i=0;i<10;i++){
     float d=distance(p,boots[i]);rip+=sin(20.*d-timeSec*10.)*max(0.,1.-d);
    }
    float caustic=sin(p.x*31.+sin(p.y*21.+timeSec)+rip)*cos(p.y*25.+sin(p.x*14.-timeSec));
    outgoingLight+=effects[7]*pool*vec3(.19,.29,.38)*(pow(abs(caustic),6.)+.25*abs(rip));
    vec4 proj=reflectedVP*vec4(world,1.);
    vec2 uvR=proj.xy/proj.w*.5+.5;
    uvR+=vec2(hash(floor(p*55.))-.5,sin(p.y*106.+rip))*(.003+.014*roughnessFactor);
    vec3 mirrorColor=texture2D(reflectionTex,uvR).rgb;
    float sheen=.035+.05*edge+.45*pool;
    outgoingLight=mix(outgoingLight,mirrorColor,effects[6]*sheen);
    #include <opaque_fragment>`)
 }
 function rim(m,skin=false){
  m.customProgramCacheKey=()=>skin?'skin':'rim'
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   s.fragmentShader=shaderHeader+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    if(effects[2]<.5)roughnessFactor=1.;`).replace('#include <opaque_fragment>',`
    float edgeLight=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    outgoingLight+=effects[8]*vec3(.36,.55,.81)*edgeLight;
    outgoingLight+=effects[5]*${skin?'vec3(.62,.19,.055)':'vec3(0.)'}*edgeLight*diffuseColor.r;
    outgoingLight*=1.-effects[3]*.25*max(0.,-normal.y);
    #include <opaque_fragment>`)
  }
 }
 ;[football.material,...Object.values(parts).map(o=>o.material)].forEach(m=>rim(m,m===parts.round.material))
 const blades=new T.InstancedBufferGeometry()
 blades.setAttribute('position',new T.Float32BufferAttribute([-.012,0,0,.012,0,0,.023,.083,.015],3))
 const centers=new Float32Array(16000*3)
 for(let i=0;i<centers.length;i+=3)centers.set([rand()*54-27,rand(),rand()*36-18],i)
 blades.setAttribute('root',new T.InstancedBufferAttribute(centers,3))
 const tufts=mesh(scene,blades,new T.ShaderMaterial({uniforms,side:T.DoubleSide,
  vertexShader:shaderHeader+`attribute vec3 root;varying vec3 grassColor;
  void main(){
   vec3 p=vec3(root.x,0.,root.z);
   float scale=1.-smoothstep(11.,30.,distance(cameraPosition,p));
   p+=position*scale*(.45+root.y);
   grassColor=vec3(.052,.21,.038)*(.55+root.y)+effects[5]*position.y*vec3(1.,2.,.15);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:'varying vec3 grassColor; void main(){gl_FragColor=vec4(grassColor,1.);}'
 }))
 tufts.frustumCulled=false
 const rainGeo=new T.BufferGeometry(),rainData=[]
 for(let i=0;i<4600;i++){
  let x=rand()*58-29,y=rand()*16,z=rand()*42-19
  rainData.push(x,y,z,x,y,z)
 }
 rainGeo.setAttribute('position',new T.Float32BufferAttribute(rainData,3))
 const rain=new T.LineSegments(rainGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,blending:T.AdditiveBlending,
  vertexShader:shaderHeader+`varying float a;void main(){
   vec3 p=position;
   float tip=mod(float(gl_VertexID),2.);
   p.y=mod(p.y-timeSec*(9.+fract(p.x)*3.),16.)+.24*tip;
   p.x-=p.y*.16;
   a=(.058+.145*smoothstep(9.,19.,abs(p.z)))*(1.-tip);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:'varying float a; void main(){gl_FragColor=vec4(.69,.83,1.,a);}'
 }))
 rain.frustumCulled=false;scene.add(rain)
 const splashes=new T.InstancedMesh(new T.TetrahedronGeometry(.031),flat(0xffffff),250)
 splashes.frustumCulled=false;scene.add(splashes)
 const drops=[],lastKick=[]
 function weather(frames,now,mode,b){
  for(const {q,i} of frames){
   uniforms.boots.value[i].set(q.x,q.z)
   let shot=q.strike>0&&!lastKick[i];lastKick[i]=q.strike>0
   if(shot||q.slide>0)for(let k=0;k<(shot?18:5);k++){
    drops.push({t:now,x:q.x,z:q.z,vx:rand()*4-2,vz:rand()*4-2,h:rand()*2+1,color:shot?0x655032:0xb7dfe7})
   }
  }
  splashes.count=0
  for(let j=drops.length-1;j>=0;j--){
   let d=drops[j],t=(now-d.t)*.001,y=t*(d.h-6*t)
   if(y<0||splashes.count===250){drops.splice(j,1);continue}
   matrix.makeTranslation(d.x+t*d.vx,y,d.z+t*d.vz)
   splashes.setMatrixAt(splashes.count,matrix);splashes.setColorAt(splashes.count++,tint.set(d.color))
  }
  splashes.instanceMatrix.needsUpdate=true
  if(splashes.count)splashes.instanceColor.needsUpdate=true
  rainGeo.setDrawRange(0,[4400,2200,1100][quality])
  blades.instanceCount=[16000,3000,0][quality]
  for(const {o,side,base} of nets){
   let pos=o.geometry.attributes.position
   let push=(mode==='goal'||mode==='replay')&&side*b.x>23?min(1,(side*b.x-23)*.78):0
   if(!push&&!o.userData.deformed)continue
   o.userData.deformed=!!push
   for(let i=0;i<pos.count;i++){
    const u=base[i*3],v=base[i*3+1]
    pos.setZ(i,side*push*.78*cos(u*pi/8)*cos(v*pi/3.1)*Math.exp(-.38*((u+b.z)**2+(v+1.55-b.y)**2))*(.85+.15*sin(now*.019)))
   }
   pos.needsUpdate=true
  }
  net.color.setScalar(enabled[5]?1.45:.78)
  pennant.color.setScalar(enabled[5]?1.5:.85).multiply(tint.set(0xffba11))
 }
 function reflect(){
  if(!enabled[6])return
  const ratio=[.42,.28,.18][quality]
  reflection.setSize(Math.ceil(canvas.width*ratio),Math.ceil(canvas.height*ratio))
  mirror.copy(camera)
  mirror.position.y*=-1
  const target=camera.getWorldDirection(new T.Vector3());target.y*=-1
  mirror.lookAt(target.add(mirror.position));mirror.updateMatrixWorld()
  uniforms.reflectedVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  let hidden=[lawn,decals,bs,ring,meter,flag,rain,tufts,...terraces,...beams]
  const vis=hidden.map(o=>o.visible)
  hidden.forEach(o=>o.visible=false)
  renderer.setRenderTarget(reflection);renderer.render(scene,mirror);renderer.setRenderTarget(null)
  hidden.forEach((o,i)=>o.visible=vis[i])
 }
 // HDR compositing in linear space. Extract only overbright LEDs and flashes.
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const frame=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1)})
 const bloom=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 Object.assign(uniforms,{source:{value:frame.texture},depthMap:{value:frame.depthTexture},shine:{value:bloom.texture},pixel:{value:new T.Vector2()},motion:{value:new T.Vector2()},replay:{value:0}})
 function pass(code){
  return new T.Mesh(quad,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
   vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
   fragmentShader:shaderHeader+`varying vec2 st;uniform sampler2D source,depthMap,shine;
    uniform vec2 pixel,motion;uniform float replay;
   `+code}))
 }
 const bright=pass(`void main(){
  vec3 glow=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec3 c=texture2D(source,st+pixel*vec2(float(i),float(j))*1.6).rgb;
   glow+=max(c-vec3(2.05),vec3(0.));
  }
  gl_FragColor=vec4(glow/9.,1.);
 }`)
 const composite=pass(`
  #include <tonemapping_pars_fragment>
  void main(){
   vec3 rgb=texture2D(source,st).rgb;
   // Soften subpixel edges on the goal net, crowd and player silhouettes.
   vec3 aa=(texture2D(source,st+pixel*vec2(.55,.55)).rgb+texture2D(source,st+pixel*vec2(-.55,.55)).rgb+
     texture2D(source,st+pixel*vec2(.55,-.55)).rgb+texture2D(source,st-pixel*.55).rgb)*.25;
   rgb=mix(rgb,aa,.46*smoothstep(.04,.36,length(rgb-aa)));
   vec3 glow=vec3(0.);
   float d=texture2D(depthMap,st).x;
   float dist=28.5/(190.-189.85*d);
   float radius=replay*smoothstep(4.,15.,abs(dist-11.))*4.;
   for(int i=0;i<12;i++){
    float a=float(i)*2.4;
    vec2 offset=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.);
    if(effects[10]>.5)glow+=texture2D(shine,st+offset*pixel*13.).rgb;
    if(radius>0.)rgb+=texture2D(source,st+offset*pixel*radius).rgb;
   }
   if(radius>0.)rgb/=13.;
   rgb=mix(rgb,texture2D(source,st+motion).rgb,.12);
   rgb+=glow*.042;
   rgb*=1.-.30*dot(st-.5,st-.5);
   if(effects[11]>.5)rgb=ACESFilmicToneMapping(rgb*.88);
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
  }`)
 let oldX=0,oldZ=0
 function broadcast(mode){
  const W=canvas.width,H=canvas.height
  frame.setSize(W,H)
  const shrink=[4,5,7][quality]
  bloom.setSize(Math.ceil(W/shrink),Math.ceil(H/shrink))
  uniforms.pixel.value.set(1/W,1/H)
  uniforms.motion.value.set(fx-oldX,fz-oldZ).multiplyScalar(.006).clampLength(0,.002)
  oldX=fx;oldZ=fz
  uniforms.replay.value=mode==='replay'?1:0
  renderer.setRenderTarget(frame);renderer.render(scene,camera)
  if(enabled[10]){renderer.setRenderTarget(bloom);renderer.render(bright,lens)}
  renderer.setRenderTarget(null);renderer.render(composite,lens)
 }
 const dry=flat(0xffffff,{map:field.map})
 const quick=Object.values(parts).map(o=>[o,o.material,new T.MeshLambertMaterial({color:0xffffff})])
 let w,h,detail,lastScale,seq=0
 return (frames,b,id,charge,now,mode)=>{
 if(w!==innerWidth||h!==innerHeight||detail!==quality||lastScale!==scale){
  detail=quality;lastScale=scale;w=innerWidth;h=innerHeight
  const limit=[1600000,940000,560000][quality]
  renderer.setPixelRatio(scale*min(devicePixelRatio,[1.25,1,1][quality],Math.sqrt(limit/(w*h))))
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  lawn.material=quality===0?field:dry
  for(const [o,full,fast] of quick)o.material=quality===0?full:fast
  if(quality){frame.setSize(1,1);bloom.setSize(1,1);reflection.setSize(1,1)}
  seq=0
 }
 for(const {m,r,strength} of materials){
  m.normalScale.setScalar(strength*enabled[1]);m.roughness=enabled[2]?r:1
 }
 parts.round.geometry=quality===0?sphere:coarse
 for(let o of Object.values(parts))o.count=0
 decals.count=0
 shadow.opacity=.22
 frames.forEach(body)
 if(enabled[3])for(let x of [-24,24])for(let z of [-4,4])footShadow(x,z,.84,.67)
 decals.instanceMatrix.needsUpdate=true
 uniforms.timeSec.value=now*.001;uniforms.cheer.value=mode==='goal'?1:0
 halos.forEach(o=>o.visible=!!enabled[10]);beams.forEach(o=>o.visible=!!enabled[9])
 scene.fog.density=enabled[9]?.007:0

 for(let o of Object.values(parts)){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
 blinks.forEach((o,i)=>o.material.opacity=max(0,sin(now*.003+i*1.31))**27)
 football.position.set(b.x,b.y,b.z);football.rotation.set(b.z*3,0,-b.x*3);bs.position.set(b.x,.025,b.z)
 let q=frames[id].q;ring.position.set(q.x,.04,q.z);flag.position.set(q.x,2.52,q.z);meter.visible=!!charge;meter.scale.x=charge*1.55;meter.position.set(q.x,2.27,q.z)
 const d=max(1,.82/camera.aspect)/zoom
 camera.position.set(fx*.93,15*d,fz+27*d);camera.lookAt(fx,0,fz-3.55*d)
 if(mode==='replay'){
  // The near touchline is open. Keep a constant standoff and tilt instead
  // of pinning Z to the boundary, which used to flip the lens overhead.
  const x=T.MathUtils.clamp(fx,-24,24),z=T.MathUtils.clamp(fz,-15,15)
  const distance=max(1,.74/camera.aspect)
  camera.position.set(x-5*Math.tanh(x*.12),5.5*distance,z+11*distance)
  camera.lookAt(.45*x+.55*b.x,1+min(4,max(0,b.y-1))*.78,.45*z+.55*b.z)
 }
 for(const stand of terraces)stand.position.y=5.8+(mode==='goal'?.18*abs(sin(now*.008)):0)
 weather(frames,now,mode,b)
 if(quality===0){
  if(seq++%3===0)reflect()
  broadcast(mode)
 }else renderer.render(scene,camera)
 }
}
