;(()=>{
const get=id=>document.getElementById(id),years=get('years'),select=get('kitYear')
const photos=['h1990','a1990','h1993','h2024','h2025','h2026','a2026']
const home={
1984:'pin',1988:'shoulder',1992:'v',1994:'yoke',1997:'splitstripe',2000:'pin',2003:'piping',2004:'piping',2008:'sleeve',2009:'angle',2010:'widepin',2011:'band',2012:'v',2013:'side',2014:'polo',2015:'check',2016:'v',2017:'hoop',2018:'tone',2019:'thin',2020:'fade',2021:'half',2022:'brush',2023:'shoulder'}
const away={2009:'angle',2011:'v',2013:'piping',2016:'v',2017:'v',2018:'v',2019:'sleeve',2020:'sleeve',2021:'piping',2022:'contrast',2023:'shoulder',2024:'widepin',2025:'check',2026:'v'}
const all=Array.from({length:43},(_,i)=>2026-i)
const season=y=>y+'/'+String(y+1).slice(-2)
let year=2026
function shirt(k,y,pattern){
 const dark=k==='a'&&[2008,2012,2013].includes(y)
 const green=y<1990?'#248447':y<2008?'#007343':'#01824a',white='#f8faf9'
 const main=dark?'#1a2430':k==='h'?green:white,trim=main===white?green:white
 const id=k+y
 const path=(d,color=trim,opacity=1)=>'<path d="'+d+'" opacity="'+opacity+'" fill="'+color+'"/>'
 const line=(d,w=2,color=trim)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'"/>'
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const stripes=(step,w,o=1)=>repeat(Math.ceil(152/step),i=>path('M'+(74+i*step)+' 28h'+w+'v248h-'+w+'z',trim,o))
 const rim='M117 29Q150 41 183 29L233 46Q247 50 254 63L285 122L239 143L221 110L225 269Q150 279 75 269L79 110L61 143L15 122L46 63Q53 50 67 46Z'
 const designs={
 pin:stripes(10,1,.55),widepin:stripes(27,3,.79),side:path('M178 38H205V275H178Z'),
 piping:line('M105 29Q102 74 78 101L85 275M195 29Q198 74 222 101L215 275'),
 sleeve:path('M75 40L79 110L88 41M225 40L221 110L212 41'),
 angle:path('M76 107L184 78L222 97V195L213 107L185 94Z'),
 v:path('M109 26L150 75L191 26H180L150 58L120 26Z'),
 band:path('M20 36h260v20H20z'),half:path('M150 25H290V277H150Z'),
 hoop:repeat(5,i=>path('M0 '+(39+50*i)+'h300v23H0z')),
 yoke:path('M60 44L108 34L149 77L193 34L239 46L198 65L220 90L150 68L80 90L101 65Z'),
 splitstripe:stripes(42,18)+path('M54 40L150 86L246 40V74L150 144L54 74Z'),
 contrast:path('M0 0H70L79 110L62 149H0ZM300 0H230L221 110L238 149H300Z','#141923'),
 check:repeat(10,i=>repeat(6,j=>path('M'+(74+j*28+i%2*14)+' '+(33+i*24)+'h14v24h-14z',trim,(k==='h'?.85:.09)*(1-i/12)))),
 tone:repeat(6,i=>path('M0 '+(36+43*i)+'L300 '+(12+43*i)+'V'+(31+43*i)+'L0 '+(58+43*i)+'Z','#003e28',.19)),
 thin:repeat(44,i=>path('M72 '+(38+i*5.4)+'h156v3H72z',trim,.82)),
 fade:repeat(25,i=>path('M'+(74+i*6)+' 132l5 -'+(18+i%4*7)+'v'+(117+i%3*7)+'l-5 14Z',trim,.87)),
 brush:repeat(5,i=>path('M'+(75+i*33)+' 32l18 0 -5 21 6 20 -4 48 4 28 -6 115 -13 9 4 -82 -5 -41 4 -63Z',trim,.97)),
 polo:path('M105 33L116 25L149 60L119 74ZM195 33L184 25L151 60L181 74Z','#08382a'),
 shoulder:repeat(3,i=>line('M100 '+(36+i*5)+'L54 '+(52+i*5)+'L23 '+(112+i*5)+'M200 '+(36+i*5)+'L246 '+(52+i*5)+'L277 '+(112+i*5),3))
 }
 const brand=y===2001?'':y>=2002&&y<2018?'HONDA':'VOLVO'
 const ink=['half','thin','fade','hoop','brush','splitstripe'].includes(pattern)?'#003c2b':trim
 return '<svg class="kitArt" role="img" aria-label="איור חולצת '+(k==='h'?'בית':'חוץ')+' '+season(y)+'" viewBox="0 0 300 300"><defs><clipPath id="shape'+id+'">'+path(rim)+'</clipPath><linearGradient id="fabric'+id+'"><stop stop-color="#000" stop-opacity=".17"/><stop offset=".18" stop-color="white" stop-opacity=".13"/><stop offset=".25" stop-opacity=".16"/><stop offset=".45" stop-color="white" stop-opacity=".12"/><stop offset=".7" stop-opacity=".02"/><stop offset=".75" stop-opacity=".15"/><stop offset=".93" stop-color="white" stop-opacity=".13"/><stop offset="1" stop-opacity=".14"/></linearGradient></defs><g clip-path="url(#shape'+id+')">'+path(rim,main)+(designs[pattern]||'')+line('M13 116L66 141M287 116L234 141',7)+path('M113 25Q150 98 187 25Z',trim)+path('M121 24Q150 83 179 24Z','#073b30')+line('M75 261Q150 271 225 261',1,'#001e2038')+path(rim,'url(#fabric'+id+')')+'<image href="logo.svg" x="171" y="75" width="35" height="35"/>'+(pattern&&brand?'<text x="150" y="147" fill="'+ink+'" stroke="'+(ink===white?'#043229':'white')+'" stroke-width="2" paint-order="stroke" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="23" letter-spacing="3">'+brand+'</text>':'')+'</g></svg>'
}
function tile(k){
 const id=k+year,photo=photos.includes(id),pattern=(k==='h'?home:away)[year],label=k==='h'?'בית':'חוץ'
 const status=photo?(year<2000?'צילום רטרו':'צילום המועדון'):pattern?'איור לפי תיעוד':'המחשה משוערת'
 return '<figure>'+(photo?'<img class="kitArt" src="shirts/'+id+'.jpg" alt="חולצת '+label+' '+season(year)+'">':shirt(k,year,pattern))+'<figcaption><b>'+label+'</b><small class="'+(!pattern&&!photo?'estimate':'')+'">'+status+'</small></figcaption></figure>'
}
function display(y){
 year=Number(y);select.value=year
 for(const b of years.children)b.setAttribute('aria-pressed',Number(b.textContent)===year)
 const active=years.querySelector('[aria-pressed=true]')
 if(years.clientWidth)years.scrollLeft+=active.getBoundingClientRect().left-years.getBoundingClientRect().left+(active.offsetWidth-years.clientWidth)/2
 get('pairView').innerHTML=tile('h')+tile('a')
 get('older').disabled=year===1984;get('newer').disabled=year===2026
}
for(const y of all){
 select.add(new Option(season(y),y))
 const b=document.createElement('button');b.textContent=y;b.onclick=()=>display(y);years.appendChild(b)
}
select.onchange=()=>display(select.value)
get('older').onclick=()=>display(year-1);get('newer').onclick=()=>display(year+1)
display(year)
})()
