;(()=>{
const get=id=>document.getElementById(id),key=get('newsKey'),panel=get('newsDrawer'),list=get('newsItems'),status=get('newsState'),stamp=get('newsTime')
const filters=[...panel.querySelectorAll('.ndFilters button')],names=Object.fromEntries(filters.map(b=>[b.dataset.feed,b.textContent]))
const interval=21600000,ttl=48*3600000
const domains={one:['one.co.il'],sport5:['sport5.co.il'],sport1:['sport1.maariv.co.il','sport1.co.il'],ynet:['ynet.co.il']}
function validLink({source,link}){
 try{
  const u=new URL(link)
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&u.pathname!=='/'&&Object.hasOwn(domains,source)&&
   (domains[source].some(d=>u.hostname===d||u.hostname.endsWith('.'+d))||
   (u.hostname==='news.google.com'&&/^\/(?:rss\/)?(?:articles|read)\/[\w-]+\/?$/.test(u.pathname)))
 }catch{return false}
}
const backup=[
 ['one','2026-12-15','שון גולדברג חוזר לסגל לקראת מכבי תל אביב, פייר קורנו חזר לעבוד עם הכדור','https://www.one.co.il/Article/541741.html'],
 ['sport5','2026-12-15T10:09:00+02:00','גיא צרפתי רוצה לצרף שני שחקנים ממכבי חיפה להפועל ראשון לציון','https://www.sport5.co.il/articles.aspx?FolderID=127&docID=573433'],
 ['sport5','2026-12-15T10:03:00+02:00','אלעד אמיר חזר לאימונים קלים ועשוי לשוב מוקדם מהצפוי','https://www.sport5.co.il/articles.aspx?FolderID=64&docID=573422'],
 ['sport5','2026-12-15T09:48:00+02:00','במכבי חיפה אישרו שהמגעים עם הבלם הקולומביאני קרלוס טראן לא הבשילו','https://www.sport5.co.il/articles.aspx?FolderID=11840&docID=573431']
].map(([source,d,title,link])=>({source,date:Date.parse(d),title,link,dayOnly:!d.includes('T')}))
const showDate=(n,dayOnly=false)=>new Intl.DateTimeFormat('he-IL',{timeZone:'Asia/Jerusalem',day:'2-digit',month:'2-digit',...(dayOnly?{}:{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}).format(n)
const create=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el}
let selected='all',snapshot,loading=false,failed=false,timer
function render(){
 const useBackup=!snapshot?.items?.length
 const archived=backup.filter(a=>a.date>Date.now()-ttl&&!snapshot?.items?.some(b=>b.source===a.source)).map(a=>({...a,archived:true}))
 const rows=[...(snapshot?.items||[]),...archived].filter(validLink).sort((a,b)=>b.date-a.date).filter(a=>names[a.source]&&a.date>Date.now()-ttl&&(selected==='all'||selected===a.source))
 const error=failed||!snapshot?.good?.length||selected!=='all'&&!snapshot.good.includes(selected)
 status.textContent=loading?'בודקים אם יש כותרות חדשות…':
 !rows.length?(error?'המקור אינו זמין כרגע. ננסה שוב ברענון הבא.':'לא נמצאו כותרות על הקבוצה ב־48 השעות האחרונות.'):
 useBackup||rows.every(row=>row.archived)?'מוצגות כותרות מהארכיון עד לקבלת עדכון מהמקורות.':
 error?'הרענון לא הושלם. מוצגות כותרות שנשמרו קודם.':''
 stamp.textContent=!useBackup&&snapshot?.updated?'עדכון אחרון '+showDate(snapshot.updated):''
 const parts=rows.map(({title,date,source,dayOnly,archived,link})=>{
  const li=document.createElement('li'),meta=document.createElement('div'),time=create('time',showDate(date,dayOnly))
  time.dateTime=new Date(date).toISOString();time.dir='ltr';li.dataset.feed=source
  meta.append(create('b',names[source]+(archived?' · ארכיון':'')),time)
  const a=create('a',title)
  a.href=link;a.target='_blank';a.rel='noopener noreferrer'
  a.setAttribute('aria-label',title+' · לקריאת הכתבה ב'+names[source]+' בלשונית חדשה')
  li.append(meta,a);return li
 })
 list.replaceChildren(...parts)
}
function readRSS(text){
 const xml=new DOMParser().parseFromString(text,'application/xml')
 const state=xml.getElementsByTagNameNS('*','state')[0]
 if(!state||xml.querySelector('parsererror'))throw Error()
 const items=[...xml.querySelectorAll('channel > item')].map(i=>{
  const pub=i.getElementsByTagNameNS('*','publisher')[0]
  return {source:pub.getAttribute('id'),link:i.querySelector('link')?.textContent?.trim(),dayOnly:pub.getAttribute('dayOnly')==='1',title:i.querySelector('title').textContent,date:Date.parse(i.querySelector('pubDate').textContent)}
 })
 return {items:items.filter(validLink),checked:Number(state.getAttribute('checked')),slot:Number(state.getAttribute('slot')),updated:Number(state.getAttribute('updated')),good:state.getAttribute('good').split(',').filter(Boolean)}
}
async function load(){
 if(loading||!panel.open||document.hidden)return
 clearTimeout(timer)
 const now=Date.now(),slot=Math.floor(now/interval)
 if(!snapshot||snapshot.slot!==slot){
  loading=true;render()
  const ac=new AbortController(),deadline=setTimeout(()=>ac.abort(),24000)
  try{
   const res=await fetch('https://haifa-green-1913.golan22.chatgpt.site/api/news.rss',{signal:ac.signal,cache:'no-store',credentials:'omit'})
   if(!res.ok)throw Error()
   const data=readRSS(await res.text())
   if(!Array.isArray(data.items)||!Array.isArray(data.good)||!data.checked)throw Error()
   snapshot=data;failed=false
  }catch{failed=true}
  finally{clearTimeout(deadline);loading=false}
 }
 render()
 if(panel.open)timer=setTimeout(load,failed||snapshot?.slot!==slot?60000:interval-Date.now()%interval+1600)
}
key.onclick=()=>{panel.showModal();key.setAttribute('aria-expanded','true');load()}
get('newsClose').onclick=()=>panel.close()
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX>panel.getBoundingClientRect().right)panel.close()})
panel.addEventListener('close',()=>{clearTimeout(timer);key.setAttribute('aria-expanded','false');key.focus({preventScroll:true})})
filters.forEach(b=>b.onclick=()=>{
 selected=b.dataset.feed
 filters.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
 render();list.parentElement.scrollTop=0
})
document.addEventListener('visibilitychange',load)
})()
