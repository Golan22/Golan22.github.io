;(()=>{
const get=id=>document.getElementById(id),root=document.documentElement
const notice=get('consent'),pref='fan-display-v1',ack='fan-notice-v1'
const keys=['bigText','contrast','lessMotion','linksOn']
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
function write(k,v){try{localStorage.setItem(k,v)}catch{}}
function update(){
 for(const key of keys)root.classList.toggle(key,get(key).checked)
 write(pref,keys.filter(k=>get(k).checked).join(','))
}
const chosen=read(pref)?.split(',')||[]
for(const k of keys){
 get(k).checked=chosen.includes(k)
 root.classList.toggle(k,get(k).checked)
 get(k).onchange=update
}
get('resetOptions').onclick=()=>{keys.forEach(k=>get(k).checked=false);update()}

new ResizeObserver(()=>root.style.setProperty('--noticeH',notice.offsetHeight+'px')).observe(notice)

document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{
 const panel=get(b.dataset.panel)
 panel.showModal();panel.scrollTop=0
})
document.querySelectorAll('dialog.policy').forEach(d=>{
 d.querySelector('.policyHead button').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
})
get('clearLocal').onclick=()=>{
 if(!confirm('למחוק את ההרכב, החולצה וההעדפות השמורים בדפדפן הזה? אי אפשר לבטל את המחיקה.'))return
 get('clearLocal').dispatchEvent(new Event('fan-reset'))
 try{for(const k of ['club-xi-1','green-fantasy-v1','green-layout',pref,ack])localStorage.removeItem(k)}
 catch{get('clearStatus').textContent='המחיקה נכשלה. אפשר למחוק את נתוני האתר בהגדרות הדפדפן.';return}
 location.reload()
}
})()
