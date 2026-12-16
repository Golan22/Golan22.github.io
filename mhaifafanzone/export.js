async function saveFanImage(filename,title,render){
 const box=document.getElementById('pngView'),img=box.querySelector('img'),a=box.querySelector('a'),msg=box.querySelector('p')
 const token=Symbol()
 box.job=token
 box.querySelector('button').onclick=()=>box.close()
 box.onclose=()=>{box.job=null;if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);img.removeAttribute('src');a.removeAttribute('href')}
 box.querySelector('strong').textContent=title
 a.hidden=img.hidden=true
 msg.textContent='מכינים את התמונה…'
 box.showModal()
 try{
  const canvas=await render()
  if(box.job!==token||!box.open)return
  img.alt=title
  a.download=filename
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(box.job!==token||!box.open)return
  img.src=canvas.toDataURL('image/png')
  a.href=blob?URL.createObjectURL(blob):img.src
  a.hidden=img.hidden=false
  msg.textContent='בטלפון אפשר גם ללחוץ לחיצה ארוכה על התמונה לשמירה.'
  a.click()
 }catch{msg.textContent='לא הצלחנו ליצור תמונה. סגרו את החלון ונסו שוב.'}
}

document.getElementById('linePng').onclick=()=>saveFanImage('Haifa-Lineup.png','ההרכב שלי',async()=>{
 const pitch=document.getElementById('pitch'), formation=document.getElementById('formation').value
 const field=pitch.getBoundingClientRect()
 const slots=[...pitch.querySelectorAll('[data-slot]')].map(b=>{
  const rect=b.firstElementChild.getBoundingClientRect()
  return {x:(rect.left+rect.width/2-field.left)/field.width,y:(rect.top+rect.height/2-field.top)/field.height,img:b.querySelector('img'),label:b.lastElementChild.textContent}
 })
 const logo=new Image()
 logo.src='green-fan-zone.webp'
 await Promise.all([document.fonts.ready,...[logo,...slots.map(s=>s.img)].filter(Boolean).map(im=>im.decode().catch(()=>{}))])
 const canvas=document.createElement('canvas')
 canvas.width=1440;canvas.height=1800
 const c=canvas.getContext('2d')
 function panel(x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function text(label,x,y,size,color,width,dir='rtl'){
  c.direction=dir;c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px Heebo, Arial';c.fillStyle=color;c.fillText(label,x,y,width)
 }
 function circle(x,y,r){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.stroke()}
 panel(0,0,1440,1800,0,'#00271f')
 const lime='#bcff58'
 if(logo.naturalWidth)c.drawImage(logo,1254,10,148,148)
 text('ההרכב שלי',1010,84,73,'white',450)
 panel(46,42,355,84,42,lime)
 text(formation,224,87,47,'#003828',310,'ltr')
 const g=c.createLinearGradient(0,160,1350,1680)
 g.addColorStop(0,'#00634a');g.addColorStop(.5,'#0c9058');g.addColorStop(1,'#00503c')
 panel(36,166,1368,1512,32,g)
 for(let i=1;i<12;i+=2)panel(36,166+126*i,1368,126,0,'#00291a20')
 c.strokeStyle='#daffea88';c.lineWidth=4
 c.strokeRect(69,199,1302,1446);c.strokeRect(69,922,1302,0);circle(720,922,155)
 panel(713,915,14,14,7,'#ffffffaa')
 for(const edge of [199,1645]){
  const sign=edge===199?1:-1
  c.strokeRect(360,edge,720,sign*238);c.strokeRect(546,edge,348,sign*84)
  panel(714,edge+sign*160-6,12,12,6,'#ffffffaa')
 }
 for(const {x,y,img,label} of slots.sort((a,b)=>!!a.img-!!b.img)){
  const cx=Math.round(124+x*1192),cy=Math.round(257+y*1280)
  c.lineWidth=6;c.strokeStyle=img?'#fff':'#b7fbd4'
  if(!img)c.setLineDash([12,9])
  panel(cx-71,cy-71,142,142,71,img?'#18a670':'#005641')
  if(img?.naturalWidth){
   c.save();c.beginPath();c.arc(cx,cy,71,0,2*Math.PI);c.clip()
   const side=Math.min(img.naturalWidth,img.naturalHeight)
   c.drawImage(img,(img.naturalWidth-side)/2,0,side,side,cx-71,cy-71,142,142);c.restore()
  }else text(img?label[0]:'+',cx,cy,55,'white',100)
  circle(cx,cy,71);c.setLineDash([])
  panel(cx-115,cy+61,230,52,14,'#00281f')
  text(label,cx,cy+88,29,img?'white':lime,211)
 }
 text('מכבי חיפה  Fanzone',720,1738,42,lime,850)
 return canvas
})
