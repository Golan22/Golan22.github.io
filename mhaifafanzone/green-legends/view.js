import * as T from './three.module.min.js'
let canvas=document.getElementById('field')
const pi=Math.PI,{sin,cos,abs,max,min}=Math
const crowd=new Image();crowd.src='stand.webp'
function paint(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c
}
function grassMap(){
 const u=56
 return paint(54*u,36*u,c=>{
 let seed=1721,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let data=c.createImageData(c.canvas.width,c.canvas.height),pixels=data.data
 for(let j=0,k=0;j<36*u;j++){
 let z=j/u-18
 for(let i=0;i<54*u;i++,k+=4){
 let x=i/u-27,n=(random()+random()-1)*19+3*sin(x*11+z*3)*sin(z*4+x*3)+1.8*sin(i*5)+1.2*cos(j*3)
 let l=1.04-.15*(x*x/729+z*z/324)+.085*cos(.32*x)*cos(.18*z)+.08*(Math.floor(x/3)&1)+.032*(Math.floor(z/3)&1)-.1*max(0,abs(z)-15)
 pixels[k]=47*l+n;pixels[k+1]=138*l+n;pixels[k+2]=67*l+n*.78;pixels[k+3]=255
 }}
 c.putImageData(data,0,0)
 c.translate(27*u,18*u);c.scale(u,u)
 for(let i=0;i<44000;i++){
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
const grass=grassMap()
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
 let run=q.moving?1:0,phase=q.step,slide=q.slide>0,kick=q.strike>0?sin(pi*q.strike/.4):0
 let bounce=run*.076*abs(sin(phase))+.012*sin(t*3+q.num)
 let y=slide?.26:1.01+bounce,lean=slide?-.47:run*.16-.11*kick
 let joints={hip:[0,y,0],chest:[0,y+.52,lean],neck:[0,y+.67,lean+.03],head:[0,y+.83,lean+.065]}
 for(let s of [-1,1]){
 let angle=phase+(s>0?0:pi),stride=run*sin(angle),lift=run*max(0,cos(angle))
 let thigh=.14+.17*s*(1-run)+.72*stride+.23*lift,shin=thigh-.25-.94*lift
 if(s===1){thigh+=kick*1.03;shin+=kick*1.17}
 if(slide){thigh=s>0?1.45:1.09;shin=s>0?1.6:.49}
 let hip=[s*.126,y,0],knee=[s*.148,y-.46*cos(thigh),.46*sin(thigh)],ankle=[s*.152,max(.105,knee[1]-.46*cos(shin)),knee[2]+.46*sin(shin)]
 let shoulder=[s*.252,y+.535,lean+.012],elbow=[s*(.334+.13*kick),y+.23+.12*abs(stride),lean-.08-stride*.22],hand=[s*(.37+.2*kick),y+.008+.275*run,lean+.048+.12*run-stride*.34]
 if(celebrate){elbow=[s*.47,y+.76,0];hand=[s*.62,y+1.06,.1]}
 Object.assign(joints,{['h'+s]:hip,['k'+s]:knee,['a'+s]:ankle,['s'+s]:shoulder,['e'+s]:elbow,['w'+s]:hand})
 }
 return joints
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
let slowFrames=0,quality=0,elapsed=0
let draw,fx=0,fz=0,zoom=1,prev=0,angles=[]
export function render(snap,mode,now){
 if(!draw)draw=canvas.getContext('webgl2',{antialias:true})?build():software
 let {p,b,id,charge,ready}=snap,frameTime=(now-prev)/1000||.016,dt=min(.1,frameTime);prev=now
 // Isolated stalls (tab switches, startup) should not lower quality.
 if(draw!==software){
  elapsed+=slowFrames?min(.4,frameTime):.016
  if(++slowFrames===12){
   const average=elapsed/slowFrames;elapsed=slowFrames=0
   if(average>(quality?.085:.05)){

   if(!quality)quality=1
   else{
    const next=canvas.cloneNode(false)
    canvas.replaceWith(next)
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
    canvas=next;draw=software
    }
   }
  }
 }
 let speed=1-Math.exp(-dt*7),aspect=innerWidth/innerHeight
 let focus=mode==='goal'?p.filter(q=>b.x>0?!q.t:q.t).sort((a,d)=>abs(a.x-b.x)-abs(d.x-b.x))[0]:b
 fx+=((ready?0:focus.x*(mode?.95:aspect<1?.85:.68))-fx)*speed;fz+=((ready?0:focus.z*(mode?.92:.64))-fz)*speed
 zoom+=((mode==='goal'?1.85:mode==='replay'?1.4:ready?1:1.08-min(.12,Math.hypot(b.vx,b.vz)*.005))-zoom)*speed
 let frames=p.map((q,i)=>{
 let a=q.strike>.15?q.aim:ready?q.a+Math.sign(q.z)*q.s*.62:q.a,old=angles[i]??a
 angles[i]=ready?a:old+Math.atan2(sin(a-old),cos(a-old))*(1-Math.exp(-dt*19))
 let m={...palettes[i]}
 if(q.color&&q.i){m.shirt=m.sock=q.color;m.pants=q.t?'#162137':'#fafcff'}
 return {q,i,a:angles[i],j:skeleton(q,now*.001,mode==='goal'&&(b.x>0?!q.t:q.t)),m}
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
 let c=canvas.getContext('2d'),w=innerWidth,h=innerHeight,r=min(1.6,devicePixelRatio),k=min(h/20.8,w/(w<h?23:35))*zoom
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
 c.drawImage(grass,0,(z+18)*56,grass.width,7,X(-27,z),y,54*K(z),d+.85)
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
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.15,190)
 scene.background=new T.Color(0x081824);scene.fog=new T.FogExp2(0x112637,.004)
 scene.add(new T.HemisphereLight(0xe5efff,0xbdc59d,1.35))
 for(let [x,z,color,power] of [[-8,6,0xfffaf0,2.05],[5,-7,0xccefff,2.15]]){
 let light=new T.DirectionalLight(color,power);light.position.set(x,10,z);scene.add(light)
 if(x<0&&innerWidth>960&&renderer.shadowMap){
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;light.castShadow=true
 light.position.multiplyScalar(3.5);light.shadow.mapSize.set(2048,2048)
 Object.assign(light.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:1,far:96})
 light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00028;light.shadow.normalBias=.014
 }
 }
 function texture(c){let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());return m}
 const flat=(color,opts={})=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...opts}),mat=color=>new T.MeshStandardMaterial({color,roughness:.74})
 function mesh(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o}
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,18,14),quad=new T.PlaneGeometry()
 function box(parent,m,x,y,z,w,h,d,g=cube){let o=mesh(parent,g,m,x,y,z);o.scale.set(w,h,d);return o}
 function plane(m,x,y,z,w,h,rx=0,ry=0){let o=box(scene,m,x,y,z,w,h,1,quad);o.rotation.set(rx,ry,0,'YXZ');return o}
 const white=flat(0xffffff),lime=flat(0xcaff28)
 plane(flat(0xffffff,{map:texture(grass)}),0,0,0,54,36,-pi/2)
 let image=new T.Texture(crowd);image.colorSpace=T.SRGBColorSpace
 if(crowd.naturalWidth)image.needsUpdate=true
 else crowd.addEventListener('load',()=>image.needsUpdate=true)
 let fans=flat(0xffffff,{map:image}),boards=flat(0xffffff,{map:texture(ads)})
 let net=flat(0xffffff,{transparent:true,depthWrite:false,opacity:.66,map:texture(paint(512,192,c=>{c.fillStyle='white';for(let i=0;i<512;i+=16){c.fillRect(i,0,1.45,192);c.fillRect(0,i,512,1.45)}}))})
 let steel=mat(0xedf8ff)
 const halo=texture(glow)
 plane(fans,0,5.8,-21.4,65,12.9,-.57)
 plane(fans,0,-.42,23.1,59,12,-pi/2)
 plane(flat(0x0a2832),0,-.52,0,90,72,-pi/2)
 plane(boards,0,.57,-16.75,54,1.14)
 plane(boards,0,.49,16.95,54,.98,0,pi)
 let blinks=[]
 for(let i=0;i<56;i++){
 let flare=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 flare.position.set(-30+60*((i*.618)%1),1.6+(i*3.31)%6,-17.1-(i*3.31)%6*.65);flare.scale.setScalar(.74);scene.add(flare);blinks.push(flare)
 }
 for(let s of [-1,1]){
 plane(fans,31*s,5.8,0,47,12.9,-.57,-s*pi/2)
 plane(boards,s*26.85,.56,0,34,1.12,0,-s*pi/2)
 for(let z of [-4,4]){
 box(scene,steel,s*24,1.55,z,.137,3.1,.137);plane(net,s*25,1.55,z,2,3.1)
 box(scene,steel,s*26,1.55,z,.062,3.1,.062);box(scene,white,s*25,3.1,z,2,.066,.066)
 }
 box(scene,white,s*24,3.1,0,.14,.14,8.15);plane(net,s*26,1.55,0,8,3.1,0,pi/2);plane(net,s*25,3.1,0,2,8,-pi/2)
 for(let z of [-15,15]){box(scene,white,s*24,.71,z,.035,1.42,.035);box(scene,flat(0xffca14),s*24.24,1.3,z,.48,.32,.025)}
 }
 if(renderer.shadowMap?.enabled){
 let receiver=plane(new T.ShadowMaterial({opacity:.27,depthWrite:false}),0,.012,0,54,36,-pi/2)
 receiver.receiveShadow=true
 }
 const shadow=flat(0x031a22,{transparent:true,depthWrite:false,map:texture(paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#000b');g.addColorStop(.54,'#0005');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)}))})
 // Batch repeated body parts into a small number of draw calls.
 const parts={},up=new T.Vector3(0,1,0),temp=new T.Object3D(),v=new T.Vector3(),col=new T.Color()
 function batch(name,geometry,count){
 let o=new T.InstancedMesh(geometry,mat(0xffffff),count)
 o.castShadow=true;o.frustumCulled=false;scene.add(o);parts[name]=o;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 batch('round',sphere,300)
 function profile(name,points){batch(name,new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),16),112)}
 profile('shirt',[[0,0],[.222,0],[.225,.1],[.203,.29],[.245,.64],[.282,.96],[.24,1.05],[.116,1.13],[0,1.13]])
 profile('cloth',[[0,0],[.116,0],[.133,.06],[.14,.98],[.133,1],[0,1]])
 profile('calf',[[0,0],[.072,0],[.088,.26],[.079,.55],[.052,.94],[0,1]])
 profile('arm',[[0,0],[.071,0],[.077,.22],[.046,1],[0,1]])
 function instance(type,color){
 let o=parts[type];temp.updateMatrix();o.setMatrixAt(o.count,temp.matrix);o.setColorAt(o.count++,col.set(color))
 }
 function body({q,j,a,m,i}){
 let {num,shade}=players[i]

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
 shade.position.set(q.x,.02,q.z)
 }

 let players=Array.from({length:10},(_,i)=>{
 let label=flat(0xffffff,{transparent:true,depthWrite:false,map:texture(paint(128,128,c=>{c.fillStyle='white';c.font='900 93px Arial';c.textAlign='center';c.fillText('',64,101,121)}))})
 let num=new T.Group();scene.add(num)
 for(let s of [-1,1]){let decal=box(num,label,0,0,s*.18,.345,.345,1,quad);decal.rotation.y=s<0?pi:0}
 let shade=new T.Group();scene.add(shade)
 for(let s of [-1,1]){let a=box(shade,shadow,s*.57,0,.32,2.55,.78,1,quad);a.rotation.set(-pi/2,-s*.53,0,'YXZ')}
 let o=box(shade,shadow,0,.008,0,1.35,.94,1,quad);o.rotation.x=-pi/2
 return {num,shade}
 })
 const football=mesh(scene,new T.SphereGeometry(.309,32,24),mat(0xffffff))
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
 let w,h,detail
 return (frames,b,id,charge,now,mode)=>{
 if(w!==innerWidth||h!==innerHeight||detail!==quality){detail=quality;w=innerWidth;h=innerHeight;renderer.setPixelRatio(quality?.8:min(devicePixelRatio,1.65));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 for(let o of Object.values(parts))o.count=0
 frames.forEach(body)
 for(let o of Object.values(parts)){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
 blinks.forEach((o,i)=>o.material.opacity=max(0,sin(now*.003+i*1.31))**27)
 football.position.set(b.x,b.y,b.z);football.rotation.set(b.z*3,0,-b.x*3);bs.position.set(b.x,.025,b.z)
 let q=frames[id].q;ring.position.set(q.x,.04,q.z);flag.position.set(q.x,2.52,q.z);meter.visible=!!charge;meter.scale.x=charge*1.55;meter.position.set(q.x,2.27,q.z)
 let d=max(1,.82/camera.aspect)/zoom
 camera.position.set(fx*.93,18.6*d,fz+24.7*d);camera.lookAt(fx,0,fz-2.55*d)
 renderer.render(scene,camera)
 }
}
