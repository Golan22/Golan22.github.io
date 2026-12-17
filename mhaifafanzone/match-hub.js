;(()=>{
 const select=document.getElementById('matchChoice')
 const toggle=document.getElementById('matchOpen')
 const view=document.getElementById('matchView')
 const starts=['2026-12-21T20:30','2026-12-26T17:30','2026-12-29T19:45','2027-01-02T15:00']
 const next=starts.findIndex(t=>Date.parse(t+':00+02:00')+3*3600000>Date.now())
 select.selectedIndex=next<0?starts.length-1:next
 window.addEventListener('message',event=>{
   const frame=view.querySelector('iframe')
   if(!frame||event.source!==frame.contentWindow||event.data?.type!=='matchHeight')return
   const height=event.data.height
   if(!Number.isFinite(height)||height<1)return
   frame.style.height=Math.max(66,Math.min(height+8,920))+'px'
   view.querySelector('p').hidden=height>90
 })
 function display(open){
   view.replaceChildren()
   view.hidden=!open
   toggle.setAttribute('aria-expanded',String(open))
   toggle.textContent=open?'סגירת נתוני המשחק':'הצגת נתוני המשחק'
   if(!open)return
   const frame=document.createElement('iframe')
   frame.title=select.selectedOptions[0].textContent+' · ScoreAxis'
   frame.sandbox='allow-scripts allow-popups allow-popups-to-escape-sandbox'
   frame.style.cssText='width:100%;height:112px;max-height:760px;border:0;margin-top:16px;display:block'
   frame.src='match-'+(select.selectedIndex+1)+'.html?v=2'
   const label=document.createElement('div')
   label.style.cssText='font-weight:800;margin-top:18px'
   label.textContent=select.selectedOptions[0].textContent+' · '+starts[select.selectedIndex].slice(11)+' · לפי לוח האתר'
   const status=document.createElement('p')
   status.setAttribute('role','status')
   status.textContent='ממתינים לנתונים מ־ScoreAxis…'
   view.append(label,status,frame)
   setTimeout(()=>{if(frame.isConnected)status.textContent='כרגע אין נתונים להצגה מ־ScoreAxis. אפשר לסגור ולפתוח שוב סמוך למשחק.'},5500)
 }
 select.onchange=()=>display(false)
 toggle.onclick=()=>display(view.hidden)
 window.addEventListener('pagehide',()=>display(false))
})()
