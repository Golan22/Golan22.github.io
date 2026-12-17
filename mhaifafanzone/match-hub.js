;(()=>{
 const select=document.getElementById('matchChoice')
 const toggle=document.getElementById('matchOpen')
 const view=document.getElementById('matchView')
 const starts=['2026-12-21T20:30','2026-12-26T17:30','2026-12-29T19:45','2027-01-02T15:00']
 const next=starts.findIndex(t=>Date.parse(t+':00+02:00')+3*3600000>Date.now())
 select.selectedIndex=next<0?starts.length-1:next
 function display(open){
   view.replaceChildren()
   view.hidden=!open
   toggle.setAttribute('aria-expanded',String(open))
   toggle.textContent=open?'סגירת נתוני המשחק':'הצגת נתוני המשחק'
   if(!open)return
   const frame=document.createElement('iframe')
   frame.title=select.selectedOptions[0].textContent+' · ScoreAxis'
   frame.sandbox='allow-scripts allow-popups allow-popups-to-escape-sandbox'
   frame.style.cssText='width:100%;height:65vh;max-height:760px;border:0;margin-top:16px;display:block'
   frame.src='match-'+(select.selectedIndex+1)+'.html'
   view.append(frame)
 }
 select.onchange=()=>display(false)
 toggle.onclick=()=>display(view.hidden)
 window.addEventListener('pagehide',()=>display(false))
})()
