// Basic consent. No Google request, event queue or measurement cookies before opt-in.
;(()=>{
 const get=id=>document.getElementById(id)
 const consentKey='fan-analytics-v1',notice=get('consent')
 const optIn=get('noticeOK'),optOut=get('essentialOnly'),reset=get('clearLocal')
 let id='',active=false
 const choice=()=>{try{return localStorage.getItem(consentKey)}catch{return null}}
 function clearCookies(){
  for(const key of ['mhfz_ga','mhfz_ga_'+id.slice(2)]){
   for(const scope of ['', '; Domain='+location.hostname]){
    document.cookie=key+'=; Max-Age=0; Path=/mhaifafanzone/; SameSite=Lax; Secure'+scope
   }
  }
 }
 function enable(){
  if(active||!id)return
  active=true
  window['ga-disable-'+id]=false
  window.dataLayer=window.dataLayer||[]
  function gtag(){window.dataLayer.push(arguments)}
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'})
  gtag('consent','update',{analytics_storage:'granted'})
  gtag('js',new Date())
  gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
   page_location:location.origin+location.pathname,page_referrer:'',cookie_domain:location.hostname,cookie_path:'/mhaifafanzone/',cookie_prefix:'mhfz',
   cookie_expires:15552000,cookie_update:false,cookie_flags:'SameSite=Lax;Secure'})
  const script=document.createElement('script')
  script.src='https://www.googletagmanager.com/gtag/js?id='+id
  script.async=true
  script.referrerPolicy='no-referrer'
  document.head.append(script)
  const send=(name,params={})=>{if(active)gtag('event',name,params)}
  get('newsKey').addEventListener('click',()=>send('news_open'))
  for(const game of document.querySelectorAll('#arcade [data-play]')){
   if(['green-run','green-legends'].includes(game.dataset.play)){
    game.addEventListener('click',()=>send('game_open',{game_name:game.dataset.play}))
   }
  }
 }
 function status(allowed){
  get('analyticsStatus').textContent=allowed?'מדידת השימוש מאושרת בדפדפן הזה.':'מדידת השימוש כבויה בדפדפן הזה.'
 }
 function disable(){
  active=false
  window['ga-disable-'+id]=true
  clearCookies()
 }
 function select(allowed){
  const value=allowed?'yes':'no'
  try{localStorage.setItem(consentKey,value)}catch{}
  notice.hidden=true
  status(allowed)
  if(allowed)enable()
  else{
   const reload=active
   disable()
   if(reload)location.reload()
  }
 }
 async function setup(){
  try{
   const response=await fetch('./analytics-config.json',{cache:'no-store',credentials:'omit'})
   if(response.ok){
    const config=await response.json()
    if(/^G-[A-Z0-9]{6,16}$/.test(config.measurementId))id=config.measurementId
   }
  }catch{}
  if(!id){
   notice.hidden=(()=>{try{return localStorage.getItem('fan-notice-v1')==='1'}catch{return false}})()
   optIn.onclick=()=>{notice.hidden=true;try{localStorage.setItem('fan-notice-v1','1')}catch{}}
   return
  }
  get('analyticsOptions').hidden=false
  get('noticeText').textContent='עוגיות אבטחה חיוניות פועלות באתר. באישורך נשתמש גם ב־Google Analytics למדידת ביקורים ופתיחת משחקים וחדשות. אפשר לשנות את הבחירה במדיניות הפרטיות.'
  optIn.textContent='אישור מדידה'
  optOut.hidden=false
  optIn.onclick=get('allowAnalytics').onclick=()=>select(true)
  optOut.onclick=get('denyAnalytics').onclick=()=>select(false)
  const saved=choice()
  notice.hidden=saved==='yes'||saved==='no'
  status(saved==='yes')
  if(saved==='yes')enable()
  else disable()
  window.addEventListener('storage',e=>{
   if(e.key!==null&&e.key!==consentKey)return
   if(choice()!=='yes')disable()
   location.reload()
  })
 }
 window.addEventListener('pageshow',e=>{if(e.persisted&&active&&choice()!=='yes'){disable();location.reload()}})
 reset.addEventListener('fan-reset',()=>{if(id)disable();try{localStorage.removeItem(consentKey)}catch{}})
 setup()
})()
