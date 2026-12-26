// The passport belongs to this browser profile, including visits from other tabs.
const gardenEggs=[
 ['butterfly','蝶影','.hero'],['peach','落桃','.hero'],['koi','锦鲤','.journey'],
 ['stars','流星','.friendsScene'],['wish','月愿','.friendsScene'],['plane','飞信','.prints']
]
const gardenGlyph={
 butterfly:'M12 9C7 1 1 2 2 8Q2 12 7 12C0 19 8 23 12 15C16 23 24 19 17 12Q22 12 22 8C23 2 17 1 12 9ZM12 8V17M9 3L12 7L15 3',
 peach:'M12 8C-1 2-1 19 12 22C25 19 25 2 12 8ZM12 8Q11 6 7 2M12 7Q12 2 21 2Q18 7 12 7ZM12 8Q16 11 14 15',
 koi:'M17 12Q11 2 2 12Q11 22 17 12L22 8V16L17 12ZM8 12H7M10 7Q13 12 10 17',
 stars:'M15 2L17 7L22 9L17 11L15 16L13 11L8 9L13 7ZM10 14L3 21M12 17L9 20M7 12L3 16',
 wish:'M10 3A9 9 0 1 0 21 14A8 8 0 0 1 10 3ZM18 2V8M15 5H21',
 plane:'M2 9L22 3L15 21L11 13L2 9ZM11 13L22 3M11 13L9 19L13 17',
 passport:'M4 3H18A2 2 0 0 1 20 5V19A2 2 0 0 1 18 21H4ZM7 3V21M11 16H17M14 7A3 3 0 1 0 14 13A3 3 0 1 0 14 7Z'
}
Object.assign(paths,gardenGlyph)
const discoveryArt=img=>Object.hasOwn(gardenGlyph,img)?'<span class="guideGlyph">'+icon(img)+'</span>':lazyArt(img)
const tripLog=(()=>{
 const now=new Date()
 const today=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('.')
 const prior=readCache('passport',null)
 const valid=/^\d{4}\.\d{2}\.\d{2}$/.test(prior?.first)&&Number.isSafeInteger(prior?.visits)&&prior.visits>0
 const resume=['reload','back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type)
 const log={first:valid?prior.first:today,visits:valid?prior.visits+(resume?0:1):1}
 store('passport',log)
 return log
})()
const seenEggs=new Set()
function loadEggs(){
 seenEggs.clear()
 for(const [key] of gardenEggs)if(readCache('egg:'+key,false))seenEggs.add(key)
}
loadEggs()
function foundEgg(key){
 if(!seenEggs.has(key)){seenEggs.add(key);store('egg:'+key,true)}
}
function passportStats(){
 const visits=readCache('passport',tripLog).visits
 return {first:tripLog.first,visits:Number.isSafeInteger(visits)?visits:tripLog.visits,count:seenEggs.size,
  percent:Math.round(visitBook.size/Math.max(1,all.length)*100)}
}
function openPassport(){
 const s=passportStats()
 const eggs=gardenEggs.map(([key,name,where],i)=>{
   const known=seenEggs.has(key)
   return '<button type="button" data-sight="'+i+'" class="'+(known?'found':'')+'" aria-label="'+name+(known?'已发现':'待发现')+'，前往场景"><i>'+icon(key)+'</i>'+name+'</button>'
 }).join('')
 const stamps=keeps.map(([g,name])=>'<span class="'+(collected.has(g)?'got':'')+'">'+name+'</span>').join('')
 const pass=deskDialog('orchardPass','游园护照',
  '<div class="passSpread"><section class="passCover">'+art('art7','passTwig')+
  '<h2>游园护照</h2><p>桃作伴 · 衡水桃醋</p><div class="passView">'+distanceHills()+littleLotus('passLotus')+lazyArt('art27','passDog')+'</div>'+
  '<div class="passDates"><div>首次到访<b>'+s.first+'</b></div><div>累计来访<b>'+s.visits+' 次</b></div></div></section>'+
  '<section class="passInside"><div class="passRow"><strong>展品探索</strong><b>'+s.percent+'%</b></div>'+
  '<div class="passBar"><span style="width:'+s.percent+'%"></span></div><p>看过 '+visitBook.size+' / '+all.length+' 件展品</p>'+
  '<div class="passRow"><strong>游园印章</strong><b>'+collected.size+' / '+keeps.length+'</b></div><div class="passSeals">'+stamps+'</div>'+
  '<div class="passRow"><strong>画面彩蛋</strong><b>'+s.count+' / '+gardenEggs.length+'</b></div><div class="passEggs">'+eggs+'</div>'+
  '<div class="passBottom"><small></small><button class="inkLink" id="passBill">'+icon('receipt')+'游园小票</button></div></section></div>')
 showSaveStatus()
 pass.querySelector('#passBill').onclick=()=>{pass.close();receipt()}
 for(const b of pass.querySelectorAll('[data-sight]'))b.onclick=()=>{
   const [id,name,where]=gardenEggs[+b.dataset.sight];pass.close();visitAnchor(where)
   tip(({butterfly:'找找左上方花枝间的蝴蝶。',peach:'轻点枝头的桃子。',koi:'轻点画卷下方的水面。',wish:'按住月亮，等金环合拢。',stars:'轻点月亮，看看流星雨。',plane:'点一下纸飞机。'})[id])
 }
 foley('paper',.89,.75)
}

// Keep the paper sealed until the visitor actually breaks the wax.
function giftUnwrapped(){return giftReady()&&readCache('unwrapped',false)}
function renderEnvelope(){
 const fan=$('.postFan'),slot=$('#giftAction'),todo=keeps.find(([g])=>!collected.has(g))
 const open=giftUnwrapped(),ready=giftReady()
 const state=open?'open':ready?'ready':'sealed-'+collected.size
 if(fan.dataset.gift===state)return
 fan.dataset.gift=state
 fan.dataset.open=String(open)
 $('#sealTitle').textContent=open?'桃乡四时纪念卡':ready?'桃乡来信':'一封未拆的信'
 $('#sealTip').textContent=open?'写下名字，把桃乡的四季带回家。':ready?'六枚印章已集齐，点一下桃花火漆。':'还差 '+(keeps.length-collected.size)+' 枚印章，就能拆开这封信。'
 fan.innerHTML=open?seasonNames.map((name,i)=>'<button class="fanCard" aria-label="为'+name+'签名" data-post="'+i+'">'+art('artSeason'+i,'',name)+'</button>').join(''):
  ready?'<button class="breakWax" aria-label="揭开桃花火漆">'+sealedLetter()+'</button>':sealedLetter()
 if(todo){
  slot.innerHTML='<a class="primary" id="missingSeal" href="#show/'+todo[3]+'">去盖「'+todo[1]+'」章'+icon('right')+'</a>'
 }else{
  slot.innerHTML='<button class="primary" id="souvenir">'+icon(open?'sign':'heart')+(open?'选卡签名':'拆开来信')+'</button>'
  $('#souvenir').onclick=open?()=>seasonCard():breakSeal
  if(ready&&!open)fan.querySelector('.breakWax').onclick=breakSeal
  for(const b of fan.querySelectorAll('.fanCard'))b.onclick=()=>seasonCard(+b.dataset.post)
 }
}
function breakSeal(){
 if(!giftReady()||giftUnwrapped())return
 const fan=$('.postFan'),letter=fan.querySelector('.breakWax')
 if(!letter)return
 const hadFocus=letter.contains(document.activeElement)||document.activeElement===$('#souvenir')
 store('unwrapped',true)
 foley('paper',.95,.82)
 renderEnvelope()
 if(hadFocus)$('#souvenir').focus({preventScroll:true})
 if(lessMotion.matches)return
 const shell=document.createElement('div');shell.className='leavingMail';shell.setAttribute('aria-hidden','true')
 shell.append(letter.firstElementChild);fan.append(shell)
 const fill={fill:'both',easing:'cubic-bezier(.24,.7,.2,1)'}
 shell.querySelector('.wax').animate([{transform:'none'},{transform:'translate(18%,-100%) rotate(22deg)',opacity:0}],{...fill,duration:390})
 shell.querySelector('.flap').animate([{transform:'rotateX(0deg)'},{transform:'rotateX(178deg)'}],{...fill,delay:130,duration:430})
 const move=shell.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(55%) rotate(9deg)'}],{...fill,duration:520,delay:455})
 move.onfinish=()=>shell.remove()
 fan.querySelectorAll('.fanCard').forEach((b,i)=>{
  const angle=getComputedStyle(b).getPropertyValue('--lean').trim()
  b.animate([{opacity:0,transform:'translateY(35%) rotate(0deg) scale(.77)'},{offset:.56,opacity:1,transform:'translateY(-8%) rotate(0deg)'},{opacity:1,transform:'translateY(0%) rotate('+angle+')'}],{...fill,fill:'backwards',delay:390+i*83,duration:710})
 })
}

// Short tap and deliberate hold are mutually exclusive, including keyboard input.
let cancelWish=()=>{}
function bindMoon(){
 const scene=$('.friendsScene'),field=scene.querySelector('.nightOrchard')
 const moon=field.querySelector('.eveningMoon')
 const btn=document.createElement('button')
 btn.className='moonWish';btn.type='button'
 btn.setAttribute('aria-label','轻点看流星雨，按住月亮许愿')
 btn.append(moon)
 btn.insertAdjacentHTML('beforeend','<svg viewBox="0 0 300 132" class="wishArc" aria-hidden="true"><circle cx="150" cy="55" r="52" pathLength="100"/></svg><span class="wishHint">长按许愿</span>')
 scene.append(btn)
 let hold=null,spent=false,run=0
 function shower(big){
   foundEgg(big?'wish':'stars')
   const time=++run
   scene.classList.toggle('litWish',big)
   clearTimeout(scene._skyStop)
   for(const star of scene.querySelectorAll('.meteor,.wishBloom'))star.remove()
   if(!lessMotion.matches){
    const count=big?18:6
    for(let i=0;i<count;i++){
     const line=document.createElement('span')
     line.className='meteor'+(big?' golden':'')
     line.setAttribute('aria-hidden','true')
     line.style.left=(6+(i*37)%104)+'%';line.style.top=(1+(i*7)%(big?23:13))+'%'
     if(big&&i%3===0)line.innerHTML=bloom
     scene.append(line)
     const dx=85+(i*31)%160
     const anim=line.animate([{opacity:0,translate:'52px -36px'},{opacity:.97,offset:.25},{opacity:0,translate:-dx+'px '+(.7*dx)+'px'}],{duration:(big?1260:840)+80*(i%4),delay:i*(big?102:142),fill:'backwards',easing:'ease-in'})
     anim.onfinish=()=>line.remove()
    }
    if(big)for(let i=0;i<9;i++){
     const a=Math.PI*2*i/9,petal=document.createElement('span')
     petal.className='wishBloom';petal.innerHTML=bloom;btn.append(petal)
     const x=Math.cos(a)*118,y=Math.sin(a)*63
     const glow=petal.animate([{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.32},{opacity:0,transform:'translate('+x+'px,'+y+'px) rotate(175deg) scale(1.2)'}],{duration:1570,delay:(i%3)*50,easing:'ease-out'})
     glow.onfinish=()=>petal.remove()
    }
   }
   tip(big?'愿你所盼，花开有期。':'按住月亮，还可以许个愿。')
   scene._skyStop=setTimeout(()=>{if(run===time)scene.classList.remove('litWish')},3300)
 }
 function stop(){
   if(hold)clearTimeout(hold.timer)
   hold=null;btn.classList.remove('holding')
 }
 function start(id,x,y){
   if(hold)return
   spent=false;btn.classList.add('holding')
   hold={id,x,y,timer:setTimeout(()=>{
     if(!btn.isConnected||document.hidden||document.querySelector('dialog[open]')){stop();return}
     spent=true;stop();shower(true)
   },900)}
 }
 btn.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   btn.setPointerCapture(e.pointerId);start(e.pointerId,e.clientX,e.clientY)
 }
 btn.onpointermove=e=>{
   if(hold&&hold.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>16){spent=true;stop()}
 }
 btn.onpointerup=e=>{if(hold?.id===e.pointerId)stop()}
 btn.onpointercancel=btn.onlostpointercapture=e=>{if(hold?.id===e.pointerId){spent=true;stop()}}
 btn.oncontextmenu=e=>e.preventDefault()
 btn.onkeydown=e=>{
   if(e.key==='Escape'){spent=true;stop();return}
   if(e.key!==' '&&e.key!=='Enter')return
   e.preventDefault();if(!e.repeat)start(e.key,0,0)
 }
 btn.onkeyup=e=>{
   if(e.key!==' '&&e.key!=='Enter')return
   e.preventDefault();if(hold?.id===e.key&&!spent)shower(false);stop()
 }
 btn.onblur=stop
 btn.onclick=()=>{if(!spent)shower(false);spent=false}
 cancelWish=()=>{stop();clearTimeout(scene._skyStop);scene.classList.remove('litWish');for(const node of scene.querySelectorAll('.meteor,.wishBloom'))node.remove()}
}
function gardenButterfly(host,side){
 const btn=document.createElement('button')
 btn.type='button';btn.className='butterfly';btn.setAttribute('aria-label','惊起花枝上的蝴蝶')
 const wing='<path d="M-2 2C-16-18-45-37-48-23C-51-8-35 2-23 5C-39 13-28 32-14 24Q-3 21-2 2" fill="#164844"/>'+
 '<path d="M-5 0Q-33-29-41-21Q-42-6-23 1L-5 4Q-27 16-21 19Q-12 24-5 8" fill="var(--wing)"/>'+
 '<path d="M-5 3Q-21-8-36-16M-5 4L-22 1M-6 6L-17 17" stroke="#914937" stroke-width="1.4" fill="none"/>'+
 '<g fill="#fff5bb"><circle cx="-43" cy="-21" r="2.2"/><circle cx="-40" cy="-14" r="1.9"/><circle cx="-36" cy="-9" r="1.6"/><circle cx="-26" cy="13" r="1.9"/></g>'
 btn.innerHTML='<span class="flutter"><svg viewBox="-53 -34 106 68" aria-hidden="true"><g class="flutterPair">'+wing+'</g><g transform="scale(-1 1)"><g class="flutterPair">'+wing+'</g></g><g fill="#0d3935"><ellipse rx="3" ry="14"/><circle cy="-12" r="3.7"/></g><path d="M0-11Q-4-25-12-23M0-11Q4-25 12-23" stroke="#0d3935" stroke-width="2.2" fill="none"/></svg></span>'
 host.append(btn)
 const body=btn.firstElementChild
 function fly(){
  if(btn.classList.contains('away'))return
  foundEgg('butterfly')
  if(lessMotion.matches){tip('花丛里的蝴蝶被你发现了。');return}
  btn.classList.add('away')
  const w=Math.min(host.clientWidth*.24,280)*side,h=Math.min(94,host.clientHeight*.14)
  const points=[[0,0,0,0],[.12,.14,-.27,26],[.28,.46,.12,62],[.44,.69,-.22,40],[.59,.97,.16,106],[.7,.85,.62,192],[.85,.48,.38,253],[.95,.13,.16,317],[1,0,0,360]]
  const trip=body.animate(points.map(([offset,x,y,r])=>({offset,transform:'translate('+w*x+'px,'+h*y+'px) rotate('+side*r+'deg)',easing:'ease-in-out'})),{duration:2550})
  trip.onfinish=trip.oncancel=()=>btn.classList.remove('away')
 }
 btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&e.isPrimary)fly()}
 btn.onclick=fly
}
// A tapered tail, paired fins and irregular markings stay articulated during a dart.
function carpMarkup(){
 return '<svg viewBox="0 0 120 46" aria-hidden="true">'+
 '<g class="koiTail"><path d="M36 21C22 22 14 6 2 6Q4 17 14 23Q5 24 1 40C23 37 20 24 36 25" fill="#fde9bd"/><path d="M30 23Q16 19 8 12M30 23Q13 27 6 35" stroke="var(--mark)" opacity=".58" stroke-width="2" fill="none"/></g>'+
 '<path d="M92 18Q78-3 66 4L75 17M92 28Q78 49 66 42L75 29" fill="#ffd89f"/>'+
 '<path d="M26 22C49 21 67 8 90 10Q111 12 115 23Q110 35 90 36C65 39 47 24 26 25Z" fill="#fff7d7"/>'+
 '<path fill="var(--mark)" d="M25 22Q34 20 44 19L40 26L25 25ZM51 18Q62 11 67 16C75 19 62 23 67 30L53 27Q58 21 51 18M72 12Q87 7 91 14C92 20 82 19 79 26Q68 25 72 12M84 34Q80 26 93 24Q102 32 94 35ZM97 18Q105 11 111 22L110 26Q94 29 97 18"/>'+
 '<path d="M73 22L54 23L78 24" fill="#fdcd81"/><g fill="#644433"><circle cx="105" cy="15.5" r="1.9"/><circle cx="105" cy="30.5" r="1.9"/></g></svg>'
}
function gardenPond(host){
 const water=document.createElement('button')
 water.className='gardenPond';water.type='button';water.setAttribute('aria-label','轻点水面，看看锦鲤')
 water.innerHTML='<span class="moonWake" aria-hidden="true"></span>'+[0,1,2].map(i=>'<span class="cruise swim'+i+'"><span class="dart">'+carpMarkup()+'</span></span>').join('')
 host.append(water)
 let last=-1000
 water.onclick=e=>{
  const now=performance.now();if(now-last<230)return;last=now
  foundEgg('koi')
  if(lessMotion.matches){tip('水下藏着三条锦鲤。');return}
  const r=water.getBoundingClientRect()
  const x=e.detail?e.clientX-r.left:r.width*.5,y=e.detail?e.clientY-r.top:r.height*.52
  for(let i=0;i<3;i++){
   const ring=document.createElement('i');ring.className='pondRing';ring.style.left=x+'px';ring.style.top=y+'px'
   water.append(ring)
   const ripple=ring.animate([{transform:'scale(.1)',opacity:0},{opacity:.95,offset:.18},{opacity:0,transform:'scale(1.5)'}],{duration:1110,delay:i*128,easing:'ease-out',fill:'backwards'})
   ripple.onfinish=ripple.oncancel=()=>ring.remove()
  }
  const fish=[...water.querySelectorAll('.dart')].map((node,i)=>{
    const b=node.parentNode.getBoundingClientRect()
    return {node,i,x:b.left+b.width/2-r.left,y:b.top+b.height/2-r.top}
  })
  for(const {node,i,x:cx,y:cy} of fish){
   const dir=cx>x?1:-1,v=dir*(i===1?-1:1)
   const distance=Math.min(128,Math.abs(cx-x)<r.width*.33?110:46,r.width*.23)
   const dx=dir*Math.min(distance,Math.max(12,(dir>0?r.width-cx:cx)-node.offsetWidth*.35))
   const dy=Math.sign(cy-y)*Math.min(11,r.height*.13)
   const pose=(x,y,d,t)=>'translate('+x+'px,'+y+'px) rotate('+t+'deg) scaleX('+d+')'
   node.getAnimations().forEach(a=>a.cancel())
   const dash=node.animate([{transform:'none'},{transform:pose(0,0,v,-12*dir),offset:.085,easing:'ease-out'},
    {transform:pose(dx,dy,v,7*dir),offset:.36},{transform:pose(dx,dy,-v,-5*dir),offset:.45,easing:'ease-in-out'},
    {transform:pose(0,0,-v,7*dir),offset:.92},{transform:'none'}],{duration:1830+i*113,delay:Math.min(160,Math.abs(cx-x)*.21)})
   node.classList.add('fleeing')
   dash.onfinish=()=>node.classList.remove('fleeing')
  }
 }
}
function bindGarden(){
 bindMoon()
 gardenButterfly($('.hero'),1)
 gardenButterfly($('.tale'),-1)
 gardenPond($('.tale'));gardenPond($('.goods'))
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('gardenRest',!entry.isIntersecting)
 },{rootMargin:'70px'})
 for(const el of $$('.gardenPond,.butterfly'))observer.observe(el)
}
function pauseGarden(){
 cancelWish()
 for(const el of $$('.butterfly .flutter,.gardenPond .dart,.gardenPond .pondRing')){
  for(const motion of el.getAnimations())motion.cancel()
  el.classList.remove('fleeing')
 }
}
window.addEventListener('blur',()=>cancelWish())
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelWish()})

