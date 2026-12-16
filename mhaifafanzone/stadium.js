;(()=>{
const id=s=>document.getElementById(s),canvas=id('arenaView'),tour=id('stadTour')
const stops=[
 ['מבט אווירי','מעטפת הזהב','משרד KSS מלונדון ומנספלד־קהת מחיפה תכננו יחד את האצטדיון. הסירו את הגג כדי להציץ פנימה.',null,.54,.77],
 ['הצפוני','מאחורי השער','מכאן רואים את המגרש לאורכו. סובבו את המבט לצדדים כדי לראות איך היציע ממשיך סביב הפינות.',[-71,11,1],-1.57,.12],
 ['המזרחי','על קו האמצע','מהמפלס העליון אפשר לעקוב אחרי התנועה בין שני השערים. הרחיקו את המבט כדי לראות את שניהם יחד.',[0,23,67],0,.31],
 ['המערבי','מעל הספסלים','ביציע בן שש הקומות נמצאים גם חדרי ההלבשה, אזורי האירוח ועמדות העיתונות.',[4,12,-53],3.08,.16],
 ['על הדשא','מעגל האמצע','בגובה העיניים של השחקנים היציעים מקיפים אתכם מכל כיוון. גררו לסיבוב מלא של 360 מעלות.',[0,1.75,0],-1.35,-.12],
 ['שער דרומי','בין הקורות','מבט מרחבת השער אל היציע הצפוני שמעבר לדשא.',[51,1.9,0],1.57,-.08]
]
const gl=canvas.getContext('webgl',{antialias:true,alpha:true}),ctx=gl?null:canvas.getContext('2d')
let layer=0,vertices=[],faces=[],roofStart,roofFaces,program,ready=false
const pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
let seed=1913
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function quad(a,b,c,d,col,k=1){
 const rgb=[col>>16,col>>8&255,col&255].map(v=>Math.min(255,v*k))
 if(gl){for(const v of [a,b,c,a,c,d])vertices.push(...v,...rgb)}
 else faces.push({layer,points:[a,b,c,d],color:'rgb('+rgb.map(Math.round)+')'})
}
function plane(x,z,w,d,y,col){quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],col)}
function box(x,y,z,w,h,d,col){
 plane(x,z,w,d,y+h,col)
 for(let t of [0,d])quad([x,y,z+t],[x+w,y,z+t],[x+w,y+h,z+t],[x,y+h,z+t],col,.88)
 for(let t of [0,w])quad([x+t,y,z],[x+t,y,z+d],[x+t,y+h,z+d],[x+t,y+h,z],col,.7)
}
const N=128
function ring(i,r,h){
 const a=(i+.5)*2*pi/N, u=cos(a),v=sin(a),f=Math.pow(u**6+v**6,-1/6)
 return [(61+r)*u*f,h,(42+r)*v*f]
}
function band(i,r,h,R,H,col,k=1,j=i+1){
 const rise=(layer>0||r===-2||r===42)?4*(sin(j*pi/64)**2-sin(i*pi/64)**2):0
 quad(ring(i,r,h),ring(j,r,h+rise),ring(j,R,H+rise),ring(i,R,H),col,k)
}
function build(){
 if(gl)plane(-1600,-1600,3200,3200,-.5,0x204941)
 for(let i=0;i<N;i++){
  const light=.84+.14*cos((i-26)*pi/64)
  layer=-4;band(i,0,-.12,51,-.12,0x63797a,light)
  band(i,52,-.15,55,-.15,0x122f35)
  layer=0;band(i,0,0,0,1.3,i%4===0?0x8cfa79:0x008b69)
  band(i,1,0,1,2,0x273d44)
  band(i,18,12,18,15.1,0x102532)
  band(i,18,12,18,12.4,0xc4d7df)
  band(i,18,12.6,18,14.4,i%3?0x386069:0xd5b678)
  band(i,18,14.6,18,15,0xecf2e6)
  band(i,18,15,20,15,0x677578)
  band(i,36,27,36,32,0x294450)
  band(i,37,0,37,30,i%2?0x38535b:0x43646b,light)
  for(let h of [5,11,17,23])band(i,37.2,h,37.2,h+.7,0xd3cfb6,light)
  band(i,37.4,0,37.4,29,0xe0d3b1,light,i+.09)
  for(let t=0;t<2;t++){
   const rows=t?21:23,base=t?20:1,y=t?15:2,step=(t?16:17)/rows,dy=(t?12:10)/rows
   for(let row=0;row<rows;row++){
    const r=base+step*row,h=y+dy*row
    const aisle=i%4===0,gate=i%8===3&&row<5
    const color=gate?0x102330:aisle?0xb1b9b2:(i%13<2?0x285376:0x007653)
    band(i,r,h,r+step,h+dy,color,light*(row%2?.82:1.15))
    if(!aisle&&!gate&&(gl||row%2===0)){
     for(let n=0;n<(gl?5:2);n++){
      const a=i+(gl?n/5:n/2+rnd()*.3)
      const v=rnd()
      band(a,r+.12,h+.2,r+.15,h+.6+rnd()*.42,v<.19?0xf5fff6:v<.36?0x052f37:v<.72?0x00ac70:0x329d89,.65+rnd()*.5,a+.15)
     }
    }
   }
  }
 }
 layer=-3;for(let i=0;i<20;i++)plane(-61+i*6.1,-42,6.1,84,0,i%2?0x439b50:0x4ea95b)
 layer=-2;const white=0xfaffeb
 function rect(x,z,w,d){
  for(const a of [x,x+w])plane(a-.105,z,.21,d,.045,white)
  for(const a of [z,z+d])plane(x,a-.105,w,.21,.045,white)
 }
 function arc(x,z,r,begin,end){
  const p=(t,R)=>[x+R*cos(t),.05,z+R*sin(t)]
  for(let i=0;i<64;i++){
   const a=begin+(end-begin)*i/64,b=a+(end-begin)/64
   quad(p(a,r-.1),p(b,r-.1),p(b,r+.1),p(a,r+.1),white)
  }
 }
 rect(-52.5,-34,105,68);plane(-.1,-34,.2,68,.05,white)
 arc(0,0,9.15,0,2*pi);plane(-.2,-.2,.4,.4,.06,white)
 for(const s of [-1,1]){
  layer=-2;const x=s*52.5
  rect(s<0?x:x-16.5,-20.16,16.5,40.32)
  rect(s<0?x:x-5.5,-9.16,5.5,18.32)
  plane(s*41.5-.18,-.18,.36,.36,.05,white)
  arc(s*41.5,0,9.15,(s<0?0:pi)-.92,(s<0?0:pi)+.92)
  layer=0;for(let z of [-3.66,3.66])box(x,0,z,.15,2.44,.15,white)
  box(x,2.44,-3.66,.16,.16,7.47,white)
  for(let z=-3.66;z<3.7;z+=.35)box(x+2*s,0,z,.035,2.44,.035,white)
  for(let y=.4;y<=2.45;y+=.4)box(x+2*s,y,-3.66,.035,.035,7.4,white)
  for(let z of [-34,34]){
   box(x,0,z,.07,1.6,.07,white)
   box(x,1.2,z,.48,.4,.03,0xffce53)
  }
 }
 roofStart=vertices.length/6;roofFaces=faces.length
 for(let i=0;i<N;i++){
  const slope=4*sin(i*pi/64)**2
  for(let j=0;j<11;j++){
   const r=-2+j*4
   const h=t=>34+slope+1.7*sin(t*pi/40)-Math.max(0,t-30)**2*.062
   const k=.89+.13*cos(i*pi/64)+rnd()*.12
   layer=1;band(i,r,h(r),r+4,h(r+4),[0xdca349,0xe8bb62,0xf0c679,0xd9aa55][(j+i)%4],k)
   layer=2;band(i,r,h(r)-.45,r+4,h(r+4)-.45,i%8<4?0x37515a:0x396c62,.7+j*.025)
   if(gl)band(i,r,h(r)-.55,r+4,h(r+4)-.55,0xc2d3d0,1,i+.055)
  }
  layer=0;band(i,-2,33.2+slope,-2,34+slope,0xffdc85)
  band(i,-2,32.5+slope,-2,33.2+slope,i%4?0xffffff:0x273e41)
  band(i,42,25+slope,42,26.2+slope,0xb57f34)
 }
 if(gl)setupGL()
 ready=true
}
function setupGL(){
 program=gl.createProgram()
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`attribute vec3 point,tint;uniform vec3 eye,right,up,forward;uniform float shift;uniform vec2 lens; varying vec3 color;
 void main(){vec3 q=point-eye;float z=dot(q,forward);gl_Position=vec4(dot(q,right)*lens.x,dot(q,up)*lens.y+shift*z,z*1.0001-.25,z);color=tint/255.;}`)
 shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 color;void main(){gl_FragColor=vec4(color,1.);}')
 gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
 ;['point','tint'].forEach((name,i)=>{const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)})
}
let index=0,yaw,pitch,zoom,noRoof=false,raf=0,visible=false
function draw(){
 raf=0
 if(!visible||!canvas.clientWidth)return
 if(!ready)build()
 const dpr=Math.min(2,devicePixelRatio),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const point=stops[index][3],forward=[-sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch)]
 const right=[cos(yaw),0,-sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
 const eye=point||forward.map((n,i)=>(i===1?14:0)-n*310)
 const lens=(point?Math.min(1.32,1.38*w/h):Math.min(1.96,2.14*w/h))*zoom
 if(gl){
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  for(const [key,val] of Object.entries({eye,forward,right,up}))gl.uniform3fv(gl.getUniformLocation(program,key),val)
  gl.uniform1f(gl.getUniformLocation(program,'shift'),point?0:.12);gl.uniform2f(gl.getUniformLocation(program,'lens'),lens*h/w,lens)
  gl.drawArrays(gl.TRIANGLES,0,noRoof?roofStart:vertices.length/6)
 }else{
  ctx.clearRect(0,0,w,h)
  const items=[]
  for(let i=0;i<(noRoof?roofFaces:faces.length);i++){
   const f=faces[i]
   if(f.layer===(index?1:2))continue
   const q=f.points.map(v=>{
    const dot=a=>(v[0]-eye[0])*a[0]+(v[1]-eye[1])*a[1]+(v[2]-eye[2])*a[2]
    const z=dot(forward),k=lens*h*.5/Math.max(z,.1)
    return [w/2+k*dot(right),h*(point ? .5 : .44)-k*dot(up),z]
   })
   if(q.every(p=>p[2]<.1)||q.every(p=>p[0]<0)||q.every(p=>p[0]>w)||q.every(p=>p[1]<0)||q.every(p=>p[1]>h))continue
   items.push({q,layer:Math.min(0,f.layer),color:f.color,z:q.reduce((a,p)=>a+p[2],0)/4})
  }
  items.sort((a,b)=>a.layer-b.layer||b.z-a.z)
  for(const {q,color} of items){
   ctx.fillStyle=ctx.strokeStyle=color;ctx.beginPath();q.forEach(p=>ctx.lineTo(p[0],p[1]));ctx.closePath();ctx.fill();ctx.stroke()
  }
 }
}
function queue(){if(!raf)raf=requestAnimationFrame(draw)}
function roof(){
 id('stadRoof').setAttribute('aria-pressed',noRoof)
 id('stadRoof').textContent=noRoof?'הצגת הגג':'הסתרת הגג'
 queue()
}
function select(i){
 index=i;const [name,title,info,,a,b]=stops[i]
 yaw=a;pitch=b;zoom=1;noRoof=false
 id('stadLabel').textContent='תחנה '+(i+1)+' מתוך '+stops.length+' · '+title
 id('stadInfo').textContent=info
 id('stadNext').textContent=i===5?'חזרה להתחלה ↺':'לתחנה הבאה ←'
 Array.from(id('stadStops').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
 roof()
 if(ready&&!document.documentElement.classList.contains("lessMotion")&&!matchMedia('(prefers-reduced-motion:reduce)').matches)canvas.animate([{opacity:.4},{opacity:1}],{duration:360})
}
stops.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);id('stadStops').append(b)
})
id('stadNext').onclick=()=>select((index+1)%stops.length)
id('stadHome').onclick=()=>select(index)
id('stadRoof').onclick=()=>{noRoof=!noRoof;roof()}
function scale(n){zoom=clamp(zoom*n,.55,3.5);queue()}
id('stadPlus').onclick=()=>scale(1.23)
id('stadMinus').onclick=()=>scale(1/1.23)
function expand(){
 const open=tour.classList.toggle('expanded')
 id('stadExpand').textContent=open?'סגירה ×':'הגדלה ⛶'
 id('stadExpand').setAttribute('aria-pressed',open)
 for(const sibling of document.querySelectorAll('header,main > :not(#stadium),#stadium .wrap > :not(#stadTour),footer'))if(!sibling.contains(tour))sibling.inert=open
 queue()
}
id('stadExpand').onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tour.classList.contains('expanded'))expand()})
function rotate(x,y){
 yaw+=x;pitch=clamp(pitch+y,index?-.97:.12,index?1.1:1.53);queue()
}
canvas.onkeydown=e=>{
 const keys={ArrowRight:()=>rotate(-.14,0),ArrowLeft:()=>rotate(.14,0),ArrowUp:()=>rotate(0,-.12),ArrowDown:()=>rotate(0,.12),'+':()=>scale(1.2),'-':()=>scale(1/1.2)}
 if(Object.hasOwn(keys,e.key)){e.preventDefault();keys[e.key]()}
}
const fingers=new Map()
function span(){const [a,b]=fingers.values();return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])}
canvas.onpointermove=e=>{
 const last=fingers.get(e.pointerId);if(!last)return
 const before=fingers.size===2?span():0
 fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(before)scale(span()/before)
 else rotate((e.clientX-last[0])*.006/zoom,(e.clientY-last[1])*(index?-.004:.004)/zoom)
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
canvas.addEventListener('wheel',e=>{if(tour.classList.contains('expanded')||e.ctrlKey){e.preventDefault();scale(Math.exp(-e.deltaY*.002))}},{passive:false})
select(0)
new ResizeObserver(queue).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)queue()},{rootMargin:'240px'}).observe(canvas)
if(gl){
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',()=>{if(ready)setupGL();queue()})
}
})()
