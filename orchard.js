// The continuous exhibition uses the same catalogue, media and detail routes as the studio.
const fxLibrary={
 pop:['peach-pop.wav',.32,0],
 dial:['dial.wav',.44,.015],paper:['paper.wav',.38,.03],canopy:['canopy.wav',.47,.07],
 clasp:['clasp.wav',.49,.157],box:['box.wav',.68,.083],charm:['charm.wav',.4,.016],clink:['clink.wav',.34,.084]
}
// One clock for short effects. Never replay an old tap after the network catches up.
const fxContext=window.AudioContext||window.webkitAudioContext
let soundContext,fxDecoder
const effects=new Map(), voices=new Map(), strikes=new Map()
function canStrike(){
 return soundOn&&!cinema.open&&storyFilm.paused&&!document.hidden
}
function unlockFX(){
 if(!canStrike()||!fxContext)return
 try{
   soundContext??=new fxContext({latencyHint:'interactive'})
   if(soundContext.state!=='running')soundContext.resume().catch(()=>{})
 }catch{}
}
function prepareFX(name){
 if(effects.has(name))return effects.get(name)
 const url=fxLibrary[name][0]
 if(!fxContext||!window.OfflineAudioContext||location.protocol==='file:'){
   const audio=new Audio(url)
   audio.preservesPitch=false
   effects.set(name,audio)
   return audio
 }
 const load=fetch(url,{priority:'low'}).then(r=>{
   if(!r.ok)throw Error('effect')
   return r.arrayBuffer()
 }).then(data=>{
   fxDecoder??=new OfflineAudioContext(2,1,48000)
   return new Promise((resolve,reject)=>fxDecoder.decodeAudioData(data,resolve,reject))
 }).catch(()=>{effects.delete(name);return null})
 effects.set(name,load)
 return load
}
function primeFX(){
 if(!soundOn||document.hidden)return
 for(const name of ['paper','pop','clasp','dial','charm','clink','box','canopy'])prepareFX(name)
}
for(const event of ['touchend','pointerup','keydown','click'])
 document.addEventListener(event,e=>{if(e.isTrusted)unlockFX()},{capture:true,passive:true})
if(location.protocol!=='file:')window.addEventListener('load',()=>{
 if(!compactView.matches)return primeFX()
 if(soundOn)for(const name of ['paper','pop','dial'])prepareFX(name)
 window.addEventListener('pointerdown',primeFX,{once:true,passive:true})
 setTimeout(primeFX,4000)
},{once:true})
function silenceEffects(){
 strikes.clear()
 for(const voice of voices.values())voice.stop()
 voices.clear()
 for(const a of effects.values())if(a instanceof HTMLAudioElement)a.pause()
}
async function foley(name,rate=1,volume=1){
 if(!canStrike())return
 const now=performance.now(),prev=strikes.get(name)
 if(now-prev<(name==='clink'?165:name==='charm'?220:105))return
 strikes.set(name,now)
 const [,gain,cue]=fxLibrary[name],level=Math.min(1,gain*volume*1.52)
 const clip=prepareFX(name)
 if(clip instanceof HTMLAudioElement){
   clip.volume=level;clip.playbackRate=rate;clip.currentTime=cue
   clip.play().catch(()=>{})
   return
 }
 unlockFX()
 const buffer=await clip
 if(!buffer||!soundContext||!canStrike()||strikes.get(name)!==now||performance.now()-now>90)return
 if(soundContext.state!=='running'){
   try{await soundContext.resume()}catch{return}
   if(!canStrike()||strikes.get(name)!==now||performance.now()-now>90)return
 }
 const voice=soundContext.createBufferSource(),amp=soundContext.createGain()
 voice.buffer=buffer;voice.playbackRate.value=rate;amp.gain.value=level
 voice.connect(amp);amp.connect(soundContext.destination)
 voices.get(name)?.stop()
 voices.set(name,voice)
 voice.onended=()=>{voice.disconnect();amp.disconnect();if(voices.get(name)===voice)voices.delete(name)}
 voice.start(0,cue)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silenceEffects()})
window.addEventListener('pagehide',silenceEffects)
document.addEventListener('click',event=>{
 const hit=event.target.closest('button')
 if(!hit)return
 if(hit.matches('#add,#readnext,#reverse,#flip,#flipBag,#netFlip'))foley('paper',hit.id==='add'?1.34:1.04,.71)
 else if(hit.matches('#post,#join,#flipcup,#part'))foley('clasp',1.25,.64)
 else if(hit.matches('#try')&&main.dataset.product==='magnet')foley('clasp',.98)
 else if(hit.matches('[data-fav]'))foley('clasp',1.35,.52)
})
function popFX(i=0){
 foley('pop',[.88,1.15,1][i%3])
}
const chapters=[
 ['花开深州','一枝桃花探过来，桃园的春天就开场了。','桃花季瓶贴','bottle/7',['art7','art6']],
 ['桃子熟了','果子从青里透红，到枝头沉甸甸的粉。桃桃早就在树下等了。','看看桃桃的晴雨伞','umbrella/1',['art8','art27']],
 ['小满摘桃','踮脚，伸手。小满挑中了枝头最红的那一颗。','带走采桃钥匙扣','charm/0',['art17','art6']],
 ['坛里的时光','醋醋守着小坛子，等桃子的清甜慢慢添上一点酸。','翻到酿醋这一页','book/8',['art42','art8']],
 ['把桃乡装进盒','两瓶桃醋，一上一下，藏在桃粉色的盒盖里。','打开双瓶礼盒','gift/0',['tray0','gift0']],
 ['开饭啦','一桌家常菜，饺子趁热，桃醋蘸一点。','看看这一餐','book/17',['book17','art37']]
]
const casts=[
 ['小满','桃园采摘','一伸手，枝头的蜜桃就到手啦。','art16','art17','charm/0','小满采桃'],
 ['桃桃','湖畔午睡','荷叶在水上晃，我在岸边打个盹。','art27','art28','umbrella/1','桃桃泛舟'],
 ['醋醋','开饭时间','我抱着的这坛醋，最配热腾腾的饺子。','art42','art38','charm/3','醋醋吃饺子']
]
const stages=[0,1,7,8], tints=['#ffdfa6','#ffb8a5','#f8c9cd','#b9dfcd']
const skies=['#ffcfc1','#a6e5e7','#dbeb9c','#ffc07d','#f5b7c4','#ffe187']
const dusk=['#4c283f','#104859','#254938','#553329','#432743','#494025']
function washMarkup(cls,tones,dark){
 if(!compactView.matches)return ''
 return '<div class="wash '+cls+'" aria-hidden="true">'+tones.map((t,i)=>'<i style="--tone:'+t+';--dusk:'+dark[i]+'"></i>').join('')+'</div>'
}
const discSets={badge:[56,64,72,79],mat:[136,137,138],magnet:[90,92,94,96]}
const venues=[
 ['shop','place10','桃作伴体验店','推门进去，沿着木架找到试味台，和店员聊聊。','进店逛逛'],
 ['market','place17','酸甜正好市集','穿过拱门，到摊位前试味，再去和小满合影。','走进市集'],
 ['truck','place15','品牌配送车','从车厢上的湖光桃色，到后门的标志组合。','查看两款配送车']
]
const press=['book','fold','poster','member','coupon','price']
const keeps=[['pack','桃香','双瓶礼盒','gift'],['craft','巧物','旋转徽章','badge'],['spaces','游园','体验店','shop'],['print','纸上','宣传册','book'],['decks','有礼','会员卡','member'],['app','掌心','手机商城','app']]
const collected=new Set()
function loadSeals(){
 collected.clear()
 for(const [group] of keeps)if(readCache('seal:'+group,false))collected.add(group)
}
loadSeals()
const giftReady=()=>keeps.every(([group])=>collected.has(group))
function sealedLetter(){
 return '<span class="sealedLetter" aria-hidden="true"><span class="flap"></span><span class="wax">'+bloom+'</span></span>'
}
const lazyArt=(n,cl='',alt='')=>art(previewKey(n),cl,alt).replace('<img ','<img loading="lazy" ')
const goLink=(id,label,cls='inkLink')=>'<a class="'+cls+'" href="#show/'+id+'">'+label+icon('right')+'</a>'
function orchardPages(){
 const goods=['umbrella','bookmark','cup','case','tote','calendar','paper']
 const samples=[['rainhandle1','rainsilk1','raintop1'],[43,49,46],[130,126,134],[27,33,36],[7],[115],['paper2']]
 return `
 <section id="collection" class="journey track">
  <div class="pinned tale">
   ${washMarkup('paperSky',skies,dusk)}<div class="scenic"></div>${chapterSky()}
   <div class="wrap storyHead"><h2 class="display">一颗桃的旅程</h2><button class="inkLink" data-jump="cellar">跳到包装${icon('right')}</button></div>
   <div class="wrap taleBody">
    <div class="bookStage"><div class="storyArt" tabindex="0" role="group" aria-label="左右拖动或按方向键翻画卷">${chapters.map((c,i)=>'<div aria-hidden="true" class="storyLeaf storyLeaf'+i+'">'+c[4].map(n=>lazyArt(n)).join('')+'</div>').join('')}</div>
    <div class="leafArrows"><button aria-label="上一幕">${icon('right')}</button><button aria-label="下一幕">${icon('right')}</button></div></div>
    <div class="narrate layers">${chapters.map(([label,copy,action,target],k)=>'<div aria-hidden="true"><small>第'+'一二三四五六'[k]+'幕　／　全六幕</small><h3>'+label+'</h3><p>'+copy+'</p>'+goLink(target,action)+'</div>').join('')}</div>
   </div>
   <div class="wrap storyRail">${['花开','桃熟','采摘','酿醋','入盒','上桌'].map((s,i)=>'<button data-leaf="'+i+'"><i></i>'+s+'</button>').join('')}</div>
   <div class="rush" aria-hidden="true">${lazyArt('art8')}</div>
  </div>
 </section>
 <section class="friendsScene" aria-label="桃园伙伴">
  ${orchardDusk()}${ripple()}<div class="wrap"><div class="sceneHeading"><h2 class="display">桃园三只</h2><p>选一位伙伴，听听它的故事。</p></div>
  <div class="portraits">${casts.map(([name,place,story,a,b],i)=>`<button data-cast="${i}" aria-pressed="${!i}">${portraitPlace(i)}<strong>${name}</strong><span>${place}</span><div class="sceneCast">${lazyArt(a)}${lazyArt(b)}</div></button>`).join('')}</div>
  ${compactView.matches?`<div class="layers quotes" aria-live="polite">${casts.map(([name,,quote,,,id,title],i)=>`<div class="friendQuote" aria-hidden="${!!i}"><p>${name}说，“${quote}”</p>${goLink(id,'看「'+title+'」')}</div>`).join('')}</div>`:'<div class="friendQuote"><p aria-live="polite"></p><a class="inkLink"></a></div>'}</div>
 </section>
 <section class="cellar track" data-nav="pack" id="cellar">
  <div class="pinned vintage">${washMarkup('wineWash',tints,['#50442e','#543435','#463344','#1a4d43'])}${labelLandscape()}
   <div class="wrap room">
    <div class="wineText"><h2 class="display">一瓶桃醋<br>四款瓶贴</h2><p>下滑转动瓶身，换一款瓶贴。</p><div class="flavours">${stages.map((n,j)=>'<button data-bottle="'+j+'">'+packnames[n].split(' ')[0]+'</button>').join('')}</div></div>
    <div class="showBottle"><div class="bottleShadow"></div>${lazyArt('vinegar0','bottleDefault')}<div id="bottleView"></div></div>
    <div class="wineBuy"><div id="wineSlip" class="layers"></div><div class="wineNotes layers">${stages.map(n=>'<div aria-hidden="true"><h3>'+packnames[n]+'</h3><p>'+packdesc[n]+'</p></div>').join('')}</div><a class="inkLink">查看瓶身与瓶贴${icon('right')}</a></div>
   </div>
  </div>
 </section>
 <section class="packStrip">${packingGrove()}<div class="wrap">
  <div class="sceneHeading"><h2 class="display">把桃乡带回家</h2><a href="#pack" class="inkLink">全部包装${icon('right')}</a></div>
  <div class="wrappedGifts">${['gift','carton','bag'].map((id,i)=>`<a href="#show/${id}/${[0,4,2][i]}" class="giftPiece"><div>${lazyArt(['tray0','box4','bag2'][i])}${!i?lazyArt('gift0'):''}</div><span>${catalog[id].title}${icon('right')}</span></a>`).join('')}</div></div>
 </section>
 <section class="discScene" data-nav="craft" id="dialGallery">
  ${ripple()}<div class="wrap discWrap"><div class="discCopy"><h2 class="display">桃园转一转</h2><div class="types">${Object.keys(discSets).map((id,j)=>'<button data-disc="'+id+'" aria-pressed="'+(!j)+'">'+['徽章','杯垫','冰箱贴'][j]+'</button>').join('')}</div>
  <div class="discWords"><h3></h3><p></p><a class="inkLink"></a></div></div>
  <div class="recordArea">${dialEtching()}<div class="turntable" tabindex="0" role="group" aria-label="拖动或按左右方向键切换款式"></div>
   <div class="dialNav"><button aria-label="上一款">${icon('right')}</button><span></span><button aria-label="下一款">${icon('right')}</button></div></div></div>
 </section>
 <section class="goods">${lakeLife()}<div class="wrap"><div class="sceneHeading"><h2 class="display">日常有桃</h2><div class="dailyActions"><button id="arrange">${icon("photo")}布置书桌</button><a class="inkLink" href="#craft">全部文创${icon('right')}</a></div></div>
 <div class="assemblage">${goods.map((id,i)=>`<article class="dailyPiece p-${id}"><a class="tile" href="#show/${id}">${tileInk(id)}<div class="sampleArt">${samples[i].map(n=>thumb(n)).join('')}</div><div><h3>${catalog[id].title}</h3><span>${catalog[id].action}${icon('right')}</span></div></a>${heart(id)}</article>`).join('')}</div>
 </div></section>
 <section class="chime">${cornerArt()}<div class="wrap"><div><h2 class="display">碰个面吧</h2><p>扫过或拖动钥匙扣，松手看它们轻轻碰在一起。</p>${goLink('charm','查看桃园钥匙扣')}</div>
 <div class="swingSet">${catalog.charm.variants.map((s,i)=>'<button aria-label="摇动'+s+'钥匙扣">'+lazyArt(139+i)+'</button>').join('')}</div></div></section>
 <section class="venue" data-nav="spaces" id="visitHall"><div class="venueImg">${venues.map((v,i)=>lazyArt(v[1],i?'':'chosen',v[2])).join('')}</div>
 <div class="wrap"><div><div class="types">${venues.map((v,i)=>'<button data-venue="'+i+'" aria-pressed="'+(!i)+'">'+['小店','市集','配送车'][i]+'</button>').join('')}</div>
 <h2 class="display"></h2><p></p><a class="primary"></a><a class="inkLink" id="viewAlbum">查看图集</a></div></div></section>
 <section class="prints">${paperMail()}<div class="wrap"><div class="sceneHeading"><h2 class="display">纸上桃乡</h2><a class="inkLink" href="#spaces">空间与读物${icon('right')}</a></div>${archive(press.map(k=>catalog[k]))}</div></section>
 <a href="#app" data-nav="app" class="portal">${distanceHills()}${skymarks()}<div class="wrap"><div><h2 class="display">掌心里的桃园</h2><p>在手机商城里，挑一份桃乡好礼。</p><span>体验八屏交互 ${icon('right')}</span></div>${collage(catalog.app)}</div></a>
 <section class="wrap stampBook"><div class="sceneHeading"><h2 class="display">桃乡集章册</h2><div class="passLinks"><strong id="stampCount"></strong><button class="inkLink" id="openPassport">${icon("book")}游园护照</button></div></div>
 <div class="stamps"></div><div class="sealEnd"><div class="postFan"></div>
  <div class="sealNote"><h3 id="sealTitle"></h3><p id="sealTip"></p><div class="endActions">
  <div id="giftAction"></div>
  <button class="inkLink" id="openBill">${icon('receipt')}游园小票</button></div>
  <p class="visitHint"></p></div></div></section>`
}
paths.preview='M2 12Q12 -3 22 12Q12 27 2 12Z M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z'
function archive(items){
 return '<div class="archive"><div class="proof"><div></div></div><div class="paperList">'+items.map((t,i)=>'<div class="paperRow"><button class="peek" aria-label="预览'+t.title+'" aria-pressed="false">'+icon("preview")+'</button><a data-work="'+t.id+'" href="#show/'+t.id+'"><small>'+('0'+(i+1)).slice(-2)+'</small><b>'+t.title+'</b><span>'+t.action+'</span>'+icon('right')+'</a></div>').join('')+'</div></div>'
}
function linkTo(el,route,label){
 el.href='#show/'+route
 if(el.firstChild?.nodeType===3)el.firstChild.data=label
 else el.innerHTML=label+icon('right')
}
function previewList(root,saved){
 const board=root.querySelector('.proof>div'),links=Array.from(root.querySelectorAll('[data-work]'))
 let current
 function select(a){
  if(current===a)return
  current?.previousElementSibling.setAttribute('aria-pressed','false')
  a.previousElementSibling.setAttribute('aria-pressed','true')
  current?.classList.remove('picked');a.classList.add('picked');current=a
  let t=catalog[a.dataset.work]
  board.parentElement.style.background=t.color
  board.innerHTML='<a href="'+a.hash+'" aria-label="打开'+t.title+'">'+(t.id==='umbrella'?collage(t):lazyArt(t.id==='gift'?'gift0':t.art.at(-1)))+'</a>'
  if(!lessMotion.matches)board.animate([{opacity:.25,transform:'translateY(12px) rotate(-2deg)'},{opacity:1,transform:'none'}],{duration:245,easing:'cubic-bezier(.15,.7,.25,1)'})
 }
 links.forEach(a=>{a.previousElementSibling.onclick=()=>select(a);a.onpointerenter=e=>{if(e.pointerType==='mouse')select(a)};a.onfocus=()=>{if(a.matches(':focus-visible'))select(a)}})
 select(links.find(a=>a.dataset.work===saved)||links[0])
}


function recordDeck(root){
 const table=root.querySelector('.turntable'),arrows=root.querySelectorAll('.dialNav button'),names=root.querySelectorAll('[data-disc]')
 let group='badge',index=0,spin=0,items,drag
 function arrange(offset=0){
  let n=items.length
  items.forEach((b,j)=>{
    let d=mod(j-index+n/2,n)-n/2
    let x=d-offset,near=Math.abs(x)
    b.style.transform=compactView.matches
      ?'translate('+x*76+'%,'+Math.min(1,near)*-6+'%) rotate('+(x*15)+'deg) scale('+(1-.27*Math.min(1,near))+')'
      :'translate3d('+x*78+'%,'+Math.min(1,near)*-6+'%,'+(-near*132)+'px) rotateY('+(-x*44)+'deg) rotateZ('+(x*18)+'deg) scale('+(1-.2*Math.min(1,near))+')'
    b.style.opacity=near>1.7?0:1;b.style.zIndex=String(4-Math.abs(d))
    b.inert=Math.abs(d)>1
    b.setAttribute('aria-pressed',String(!d))
  })
 }
 function show(i){
   let n=items.length
   if(i!==index){spin+=Math.sign(i-index);foley(group==='badge'?'dial':'clasp',1.13,.77)}
   index=mod(i,n)
   root.querySelector('.etching').style.transform='rotate('+spin*22.5+'deg)'
   let t=catalog[group],v=t.variants[index]
   root.querySelector('.dialNav span').textContent='0'+(index+1)+'　/　0'+n
   root.querySelector('.discWords h3').textContent=v+(group==='badge'?' · 状态徽章':group==='mat'?' · 杯垫':'')
   root.querySelector('.discWords p').textContent=group==='badge'?'滑动换一枚，点正中的徽章拨动状态盘。':group==='mat'?'选一只杯垫，试试和不同的吸管杯搭配。':t.desc[index]
   linkTo(root.querySelector('.discWords a'),group+'/'+index,group==='badge'?'转动状态盘':group==='mat'?'试试搭配':'试用冰箱贴')
   arrange()
 }
 function choose(k){
   group=k;table.dataset.group=k;drag=null;table.classList.remove('pulled')
   names.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.disc===group)))
   table.innerHTML=discSets[group].map((n,j)=>'<button aria-label="'+catalog[group].variants[j]+'">'+lazyArt(n)+'</button>').join('')
   items=Array.from(table.children)
   items.forEach((b,i)=>b.onclick=e=>{if(performance.now()<suppress&&e.detail)return;if(index===i)location.hash='show/'+group+'/'+i;else show(i)})
   show(0)
 }
 let suppress=0
 choose(group)
 names.forEach(el=>el.onclick=()=>{if(group!==el.dataset.disc){foley('clasp',1.2,.6);choose(el.dataset.disc)}})
 arrows[0].onclick=()=>show(index-1);arrows[1].onclick=()=>show(index+1)
 table.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}}
 table.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:table.clientWidth,last:e.clientX,t:e.timeStamp,v:0,dx:0}
 }
 table.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||e.buttons===0)return
   let dx=e.clientX-drag.x
   if(!drag.started){
     const dy=Math.abs(e.clientY-drag.y)
     if(dy>7&&dy>=Math.abs(dx)){drag=null;suppress=performance.now()+300;return}
     if(Math.abs(dx)<8||Math.abs(dx)<dy*1.3)return
     drag.started=true
     table.setPointerCapture(e.pointerId);table.classList.add('pulled')
   }
   drag.dx=dx;drag.v=(e.clientX-drag.last)/Math.max(e.timeStamp-drag.t,8);drag.last=e.clientX;drag.t=e.timeStamp
   arrange(clamp(dx/(drag.width*.31),-.95,.95))
 }
 function finish(e){
   if(!drag||e.pointerId!==drag.id)return
   let d=drag;drag=null
   table.classList.remove('pulled')
   if(!d.started)return
   suppress=performance.now()+240
   let dx=d.dx+(e.timeStamp-d.t<80?d.v*75:0)
   if(e.type!=='pointerup'||Math.abs(dx)<=d.width*.069)arrange()
   else show(index-Math.sign(dx))
 }
 table.onpointerup=table.onpointercancel=finish
 // On touch, the original button relinquishes its implicit capture to the deck.
 table.onlostpointercapture=e=>{if(e.target===table)finish(e)}
 table.onpointerleave=e=>{if(drag&&!drag.dx)drag=null}
}
function swingRack(rack){
 // Constrained pendulums. Resolve bob collisions along the horizontal tangent.
 const toys=Array.from(rack.children).map((el,i)=>({el,i,a:0,v:0}))
 let frame=0,last=0,grip=null,len=0,gap=0,previous=null
 function measure(){gap=rack.clientWidth/toys.length;len=rack.clientHeight*.69}
 function start(){if(!frame)frame=requestAnimationFrame(run)}
 rack._tilt=(push)=>{
  if(grip||!rack.isConnected)return
  measure();toys.forEach(b=>b.v=clamp(b.v+push*[.89,1.3,.7,1.06][b.i],-6,6))
  if(Math.abs(push)>.87)foley('charm',1.04,.83)
  start()
 }
 function run(t){
   frame=0;if(!rack.isConnected)return
   let dt=clamp((t-last)/1000,.002,.033);last=t
   let hit=0,pair=0
   for(let j=0;j<3;j++){
    for(let b of toys){
     if(grip?.b!==b){b.v+=(-45*Math.sin(b.a)-3.4*b.v)*dt/3;b.a+=b.v*dt/3}
     if(Math.abs(b.a)>.94){b.a=Math.sign(b.a)*.94;b.v*=-.33}
    }
    for(let k=1;k<toys.length;k++){
     const a=toys[k-1],b=toys[k],overlap=len*(Math.sin(a.a)-Math.sin(b.a))-gap*.21
     if(overlap<=0)continue
     const m=grip?.b===a?0:grip?.b===b?1:.5,imp=Math.max(0,a.v-b.v)*1.62
     if(imp>hit){hit=imp;pair=k}
     a.a-=overlap/len*m;b.a+=overlap/len*(1-m);a.v-=imp*m;b.v+=imp*(1-m)
    }
   }
   // One contact per frame, even when a strike propagates through the rack.
   if(hit>1.1)foley('clink',.91+.067*pair,clamp(.24+hit*.082,.28,1.08))
   let active=toys.some(b=>Math.abs(b.a)+Math.abs(b.v)>.003)
   for(let b of toys)b.el.style.transform=active?'perspective(600px) rotateZ('+(-b.a)+'rad) rotateY('+b.a*.6+'rad)':''
   if(active&&!grip)start()
   else if(grip&&toys.some(b=>b!==grip.b&&Math.abs(b.v)>.02))start()
 }
 rack.onpointermove=e=>{
  if(lessMotion.matches||grip||e.pointerType!=='mouse')return
  const x=e.clientX-rack.getBoundingClientRect().left
  if(!previous||e.timeStamp-previous.t>100)measure()
  let b=toys[Math.floor(x/gap)]
  if(b&&previous&&e.timeStamp-previous.t<100){
   const push=clamp((x-previous.x)*.072,-1.8,1.8)
    if(Math.abs(b.v)<.85&&Math.abs(push)>.54)foley('charm',1+b.i*.06,.51)
    b.v=clamp(b.v+push,-5.8,5.8);start()
  }
  previous={x,t:e.timeStamp}
 }
 rack.onpointerleave=()=>previous=null
 for(let b of toys){
  const el=b.el
  let block=0
  el.onpointerdown=e=>{
    if(e.button||!e.isPrimary||grip||lessMotion.matches)return
    measure();el.setPointerCapture(e.pointerId)
    grip={b,id:e.pointerId,x:e.clientX,y:e.clientY,a:b.a,last:e.clientX,t:e.timeStamp,drag:false}
  }
  el.onpointermove=e=>{
    if(grip?.b!==b||grip.id!==e.pointerId)return
    let dx=e.clientX-grip.x
    if(!grip.drag&&(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-grip.y)*1.25))return
    grip.drag=true
    b.a=clamp(grip.a+dx/Math.max(1,len),-.93,.93);b.v=clamp((e.clientX-grip.last)*1000/Math.max(len,1)/Math.max(e.timeStamp-grip.t,10),-6,6)
    grip.last=e.clientX;grip.t=e.timeStamp;start()
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(grip?.b!==b||e.pointerId!==grip.id)return
   if(grip.drag){block=performance.now()+280;if(e.type==='pointerup')foley('charm',1+b.i*.065)}
   if(e.timeStamp-grip.t>75)b.v=0
   grip=null;start()
  }
  el.onclick=e=>{
   if(e.detail&&performance.now()<block)return
   if(lessMotion.matches){foley('charm',1+b.i*.06);location.hash='show/charm/'+b.i;return}
   measure();b.v=b.i===toys.length-1?-5:5;foley('charm',1+b.i*.07);start()
  }
 }
}
function visitedPiece(t){
 recordStop(t)
 if(collected.has(t.group)){if(collected.size===keeps.length)afterSeal();return}
 collected.add(t.group);store('seal:'+t.group,true)
 if(collected.size===keeps.length){tip('六枚印章集齐了，去揭开桃花火漆吧。');afterSeal()}
}
function updateStamps(){
 showSaveStatus()
 $('#stampCount').textContent=collected.size+' / 6'
 $('.stamps').innerHTML=keeps.map(([g,name,s,id],i)=>'<a class="'+(collected.has(g)?'inked':'')+'" style="--tilt:'+(i%2?-6:5)+'deg" href="#show/'+id+'" aria-label="'+sections[g]+(collected.has(g)?'已盖章':'待盖章')+'，查看'+s+'"><b>'+bloom+name+'</b><span>'+sections[g]+'</span></a>').join('')
 renderEnvelope()
 $('#openPassport').onclick=openPassport
 $('#openBill').onclick=receipt
}
function bindOrchard(){
 bindGarden()
 bindLittleTravels()
 $('#arrange').onclick=()=>tableWorkshop(0)
 const portrait=$$('[data-cast]'),quotes=$$('.quotes .friendQuote')
 if(quotes.length)for(const button of portrait){
   const face=document.createElement('div')
   face.className='archFace'
   face.append(...button.childNodes)
   button.append(face)
 }
 let greeted=quotes.length?0:-1,hop
 function greet(i){
  if(greeted===i)return
  if(!quotes.length){
    const row=casts[i]
    greeted=i
    portrait.forEach((a,j)=>a.setAttribute('aria-pressed',String(i===j)))
    $('.friendQuote p').textContent=row[0]+'说，“'+row[2]+'”'
    linkTo($('.friendQuote a'),row[5],'看「'+row[6]+'」')
    return
  }
  portrait[greeted].setAttribute('aria-pressed','false')
  quotes[greeted].setAttribute('aria-hidden','true')
  greeted=i
  portrait[i].setAttribute('aria-pressed','true')
  quotes[i].setAttribute('aria-hidden','false')
 }
 portrait.forEach((b,i)=>{
   b.onpointerenter=e=>{if(e.pointerType==='mouse')greet(i)}
   b.onfocus=()=>{if(b.matches(':focus-visible'))greet(i)}
   b.onclick=()=>{greet(i);meetCast([1,0,2][i]);popFX(i);hop?.cancel();if(!lessMotion.matches&&!compactView.matches)hop=b.querySelector('.sceneCast').animate([{transform:'translateY(0)'},{transform:'translateY(-5%)',offset:.42},{transform:'translateY(0)'}],{duration:320})}
 })
 greet(0);recordDeck($('.discScene'));swingRack($('.swingSet'));previewList($('.prints'));motionButton($('.chime .wrap>div'))
 function visit(i){
  const [id,,name,desc,enter]=venues[i]
  $$('[data-venue]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
  $$('.venueImg img').forEach((el,j)=>el.classList.toggle('chosen',i===j))
  $('.venue h2').textContent=name;$('.venue p').textContent=desc
  linkTo($('.venue .primary'),id+(i===2?'':'/tour'),enter)
  $('#viewAlbum').hidden=i===2;$('#viewAlbum').href='#show/'+id+'/album'
 }
 $$('[data-venue]').forEach((el,i)=>el.onclick=()=>visit(i));visit(0)
 $$('[data-jump]').forEach(el=>el.onclick=()=>document.getElementById(el.dataset.jump).scrollIntoView({behavior:lessMotion.matches?'instant':'smooth'}))
 $('.petals').innerHTML=Array.from({length:10},(_,i)=>'<b style="left:'+(i*37%100)+'%;animation-delay:-'+i*1.65+'s;animation-duration:'+(7+i%5)+'s"></b>').join('')
 const hero=$('.hero')
 const rest=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.classList.toggle('outOfSight',!e.isIntersecting)
 },{rootMargin:'48px'})
 for(const el of [hero,$('.friendsScene'),$('.stampBook')])rest.observe(el)
 hero.onpointermove=e=>{
  if(lessMotion.matches||e.pointerType!=='mouse')return
  let box=hero.getBoundingClientRect()
  hero.style.setProperty('--mx',((e.clientX/box.width-.5)*25)+'px')
  hero.style.setProperty('--my',(((e.clientY-box.top)/box.height-.5)*18)+'px')
 }
 hero.onpointerleave=()=>{hero.style.setProperty('--mx','0px');hero.style.setProperty('--my','0px')}
 hero.dataset.ready='true'
}


let orchardSleep=()=>{}
// Keep the scroll distance above the merchandise constant when a webview's toolbar moves.
// Re-measure on actual width changes, including rotation and split-screen resizing.
function fitTrack(tale,cellar){
 const width=document.documentElement.clientWidth
 if(tale._layoutWidth===width)return
 tale._layoutWidth=width
 if(!compactView.matches){
   for(const node of [tale,cellar]){
     node.classList.remove('fixedTrack','shortTrack')
     node.style.removeProperty('--screen')
   }
   return
 }
 const probe=document.createElement('div')
 probe.style.cssText='position:absolute;height:100vh;height:100svh;visibility:hidden;pointer-events:none'
 document.body.append(probe)
 const h=probe.offsetHeight||innerHeight
 tale._screenH=h
 probe.remove()
 for(const node of [tale,cellar]){
   node.style.setProperty('--screen',h+'px')
   node.classList.toggle('fixedTrack',h>550)
   node.classList.toggle('shortTrack',h<=550)
 }
}
// The glass and cap are rotationally symmetric. Only the curved label band changes.
// One draw per distinct angle, with a persistent clip around the label only.
function bottlePreview(host,onReady,onFailure){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=216;canvas.height=528;canvas.className='orbit spinPreview'
 canvas.setAttribute('aria-hidden','true')
 const body=new Image(),sheets=[]
 let dead=false,last=-1
 body.src=artSource('seq-glass')
 async function decodeSheet(i){
   const url=artSource('seq-turn'+i)
   let sheet
   if(window.createImageBitmap&&location.protocol!=='file:'){
     try{
       const r=await fetch(url,{priority:'low'})
       if(r.ok)sheet=await createImageBitmap(await r.blob())
     }catch{}
   }
   if(!sheet&&!dead){sheet=new Image();sheet.src=url;await sheet.decode()}
   if(dead)sheet?.close?.()
   else sheets[i]=sheet
 }
 function dispose(){dead=true;canvas.remove();for(const sheet of sheets)sheet?.close?.()}
 dispose.scrub=(i,angle)=>{
   const n=mod(Math.round((angle-.69)*48/Math.PI),96)
   if(dead||last===i*96+n)return
   last=i*96+n
   ctx.drawImage(sheets[i],n%12*144,Math.floor(n/12)*168,144,168,36,290,144,168)
 }
 Promise.all([body.decode(),...stages.map((_,i)=>decodeSheet(i))]).then(()=>{
   if(dead)return
   ctx.drawImage(body,0,0)
   ctx.beginPath();ctx.rect(36,290,144,168);ctx.clip()
   ctx.globalCompositeOperation='copy'
   dispose.scrub(0,.69);host.append(canvas);onReady()
 }).catch(()=>{if(!dead){dispose();onFailure()}})
 return dispose
}
function orchardStart(){
 orchardSleep()
 if(!$('.hero').dataset.ready)bindOrchard()
 updateStamps()
 const tale=$('.journey'),cellar=$('.cellar'),bottle=$('#bottleView'),slip=$('#wineSlip'),rush=$('.rush'),leafs=$$('.storyLeaf'),tabs=$$('[data-bottle]'),pages=$$('[data-leaf]'),activeLabel=$('.wineBuy > a')
 const sample=$('.p-umbrella .sampleArt'),gift=$('.giftPiece img+img'),gifts=$('.wrappedGifts'),scenic=$('.scenic')
 const slideArt=$('.storyArt'),lid=$('.storyLeaf4 img+img')
 fitTrack(tale,cellar)
 const narrowHeight=matchMedia('(max-height:550px)')
 const bounds=new Map()
 const resized=()=>{
   // iOS fires resize repeatedly as the address bar retracts. The tracks use a
   // stable viewport height and their ResizeObserver handles actual size changes.
   if(compactView.matches&&tale._layoutWidth===document.documentElement.clientWidth)return
   fitTrack(tale,cellar);bounds.clear();schedule()
 }
 let previewRain,model,raf=0,story=-1,style=-1,angle=0,ready=false,offset=0,drag=null,stopped=false,manualStory=tale._choice||0,manualBottle=cellar._choice||0,seenModel=false
 let narrating,lastOpen=-1,manualSound=false
 const fastBottle=compactView.matches&&window.mobileFrames
 const wine=$('.vintage'),notes=$$('.wineNotes>div'),captions=$$('.narrate>div')
 const wash=wine.querySelector('.wineWash')
 let lastPage=-1
 function mixer(wash){
   if(!wash)return ()=>{}
   const colors=Array.from(wash.children)
   let tintAt=-1,jumping=false
   return pos=>{
     if(tintAt===pos)return
     const jump=tintAt>=0&&Math.abs(pos-tintAt)>.42
     if(jump!==jumping){jumping=jump;wash.classList.toggle('jumping',jump)}
     tintAt=pos
     // Keep a solid base under the fade. Only one layer blends at a time.
     for(let j=1;j<colors.length;j++){
       const t=clamp((pos-j+.82)/.64)
       const alpha=Math.round(t*t*(3-2*t)*100)/100
       if(colors[j]._alpha===alpha)continue
       colors[j]._alpha=alpha
       colors[j].style.opacity=alpha
     }
   }
 }
 const tint=mixer(wash),sky=mixer(tale.querySelector('.paperSky'))
 function select(items,from,to,attr){
   const pressed=attr==='aria-pressed'
   if(from<0)items.forEach((el,i)=>el.setAttribute(attr,String((to===i)===pressed)))
   else{
     items[from].setAttribute(attr,String(!pressed))
     items[to].setAttribute(attr,String(pressed))
   }
 }
 const lines=stages.map(n=>'<a aria-hidden="true" href="#show/bottle/'+n+'" aria-label="查看'+packnames[n]+'">'+lazyArt('label'+n)+'</a>')
 if(!slip.children.length)slip.innerHTML=lines.join('')
 const labels=Array.from(slip.children)
 let warmed=false
 function warmLabels(){
   if(warmed)return
   warmed=true
   for(const link of labels)link.firstElementChild.loading='eager'
 }
 function measure(el,y=scrollY,h=innerHeight){
   if(!bounds.has(el)){
     const r=el.getBoundingClientRect()
     bounds.set(el,{start:r.top+y,height:r.height,dist:r.height-el.firstElementChild.offsetHeight})
   }
   const {start,height,dist}=bounds.get(el),top=start-y
   return {top,bottom:top+height,active:top<h&&top+height>0,p:dist<=1?0:clamp((markerAt-top)/dist),dist}
 }
 function turnPage(k){
   if(story===k)return
   const prev=story
   story=k;tale._choice=k
   tale.dataset.chapter=k
   if(tale._ink)tale._ink(k)
   if(compactView.matches&&prev>=0){
     leafs[prev].classList.remove('now')
     leafs[k].classList.add('now')
   }else leafs.forEach((f,i)=>{f.classList.toggle('now',k===i);f.classList.toggle('past',i<k)})
   select(pages,prev,k,'aria-pressed')
   select(captions,prev,k,'aria-hidden')
   if(manualSound){foley('paper',1.07,.67);manualSound=false}
   narrating?.cancel()
   if(!lessMotion.matches&&!compactView.matches)narrating=$('.narrate').animate([{opacity:.32,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
 }
 function label(i){
   if(i===style)return
   const prev=style
   style=i;cellar._choice=i
   let n=stages[i]
   if(!ready&&!fastBottle)$('.bottleDefault').src=artSource(previewKey('vinegar'+(n<3?n:0)))
   wine.dataset.series=i
   if(!compactView.matches||!wash)wine.style.setProperty('--paper',tints[i])
   activeLabel.href='#show/bottle/'+n
   select(notes,prev,i,'aria-hidden')
   select(labels,prev,i,'aria-hidden')
   select(tabs,prev,i,'aria-pressed')
 }
 function loadBottle(useSheet=fastBottle){
  if(stopped)return
  warmLabels()
  const opt={sequence:stages,retry(){model?.();ready=false;bottle.classList.remove('lit');loadBottle()},ready(){ready=true;bottle.classList.add('lit');seenModel=false;schedule()}}
  model=useSheet?bottlePreview(bottle,opt.ready,()=>loadBottle(false)):window.peachOrbit(bottle,'bottle',0,opt,{}, {setAttribute(){}},{})
 }
 let rainFrame=0,rainTarget=null,rainLevel=100,rainButton
 function ensureRain(){
   if(previewRain)return
   let cv=sample.querySelector('canvas')
   if(!cv){cv=document.createElement('canvas');cv.width=cv.height=840;sample.append(cv)}
   previewRain=drawParasol(cv,1,rainLevel)
 }
 function setRain(level){
   rainLevel=level
   previewRain(level)
   const open=(rainTarget??level)>=50
   if(rainButton&&rainButton.dataset.open!==String(open)){
     rainButton.dataset.open=String(open);rainButton.textContent=open?'收伞':'撑伞'
   }
 }
 if(compactView.matches){
   rainButton=document.createElement('button')
   rainButton.className='rainPreviewBtn';rainButton.type='button';rainButton.textContent='收伞'
   sample.closest('article').append(rainButton)
   rainButton.onclick=()=>{
     ensureRain()
     cancelAnimationFrame(rainFrame)
     const from=rainLevel,start=performance.now()
     rainTarget=(rainTarget??rainLevel)>=50?0:100
     foley('canopy',rainTarget?1.06:.86)
     function step(t){
       if(stopped)return
       const p=lessMotion.matches?1:clamp((t-start)/520)
       setRain(from+(rainTarget-from)*(.5-.5*Math.cos(p*Math.PI)))
       rainFrame=p<1?requestAnimationFrame(step):0
     }
     step(start)
   }
 }
 const choosePage=i=>{manualSound=i!==story;manualStory=i;to(tale,i/5)}
 const paper=pictureBook(tale,rush,choosePage)
 function paint(time=0){
   raf=0;if(stopped)return
   const mobile=compactView.matches,y=scrollY,h=innerHeight
   const a=measure(tale,y,h),b=measure(cellar,y,h),low=lessMotion.matches||(mobile?tale.classList.contains('shortTrack'):narrowHeight.matches)
   // Finish all geometry reads before writing styles, including at chapter boundaries.
   const giftTop=measure(gifts,y,h).top,box=measure(sample,y,h)
   const needBottle=!model&&b.top<h*(fastBottle?2.5:1.35)&&b.bottom>0
   paper.sweep(a,low,h)
   if(a.active||story<0||(!low&&story!==Math.round(a.p*5))){
    if(low)rush.style.opacity='0'
    let idx=low?manualStory:Math.round(a.p*5)
    if(mobile)sky(low?idx:a.p*5)
    turnPage(idx)
    if(!low&&a.active){
      if(mobile){
        // Change art at the apex of the turn. Always follow the current finger
        // position, without queuing tweens when the user reverses direction.
        if(lastPage!==a.p){
          lastPage=a.p
          paper.turn(Math.sin(a.p*5*Math.PI))
        }
      }else{
        slideArt.style.transform=''
        paper.pose(a.p*5-story)
        scenic.style.transform='translate3d('+(-a.p*16)+'%,0,0)'
        leafs[story].style.setProperty('--float',((a.p*5-story)*-5)+'%')
      }
      if(story===4)lid.style.setProperty('--lift',clamp((a.p-.72)*7))
   }else if(low||mobile){
      lastPage=-1;slideArt.style.transform=''
    }
   }
   if(needBottle)loadBottle()
   if(cellar._simple!==low){
     cellar._simple=low
     $('.wineText p').textContent=low?'点选系列换瓶贴，左右拖动看瓶身。':'下滑转动瓶身，换一款瓶贴。'
   }
   let i=low?manualBottle:Math.round(b.p*3)
   if(mobile)tint(low?i:b.p*3)
   let r=(low?0:b.p*3-i)*Math.PI*2
   if(style!==i){offset=0;label(i);seenModel=false}
   if(ready&&(b.active||fastBottle)&&(!seenModel||Math.abs(r+offset-angle)>.002)){
    angle=r+offset;model.scrub(i,angle+.69);seenModel=true
   }
   if(bounds.get(gifts).height&&(!low||mobile)){
    // A collapsing browser toolbar must not push the lid back into the tray.
    const view=mobile?tale._screenH||h:h
    const t=low?1:clamp((.8-giftTop/view)*2)
    const open=mobile?t*t*(3-2*t):t
    if(open!==lastOpen){lastOpen=open;gift.style.setProperty('--open',open)}
   }
   if(box.top<h*1.55&&box.bottom>0){
     ensureRain()
     if(rainTarget===null)setRain(low?100:clamp((h-box.top)/(h*.48))*100)
   }else if(rainTarget!==null){
     cancelAnimationFrame(rainFrame);rainTarget=null
   }
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
 function to(el,t){
   let {top,dist}=measure(el)
   if(dist>1)window.scrollTo({top:window.scrollY+top-markerAt+dist*t,behavior:compactView.matches||lessMotion.matches?'instant':'smooth'})
   schedule()
 }
 pages.forEach((f,i)=>f.onclick=()=>choosePage(i))
 tabs.forEach((b,i)=>b.onclick=()=>{offset=0;manualBottle=i;to(cellar,i/3)})
 bottle.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;bottle.setPointerCapture(e.pointerId);drag=[e.clientX,offset,e.clientY]}
 bottle.onpointermove=e=>{
   if(!drag)return
   const dx=e.clientX-drag[0]
   if(!drag[3]&&(Math.abs(dx)<(fastBottle?5:6)||Math.abs(dx)<Math.abs(e.clientY-drag[2])*1.25))return
   drag[3]=true;offset=drag[1]+dx*(fastBottle?.032:.027);schedule()
 }
 bottle.onpointercancel=bottle.onlostpointercapture=()=>drag=null
 bottle.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[2])<5)activeLabel.click();drag=null}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',resized);lessMotion.addEventListener('change',schedule)
 const observer=new ResizeObserver(()=>{bounds.clear();schedule()})
 for(const node of [main,tale,cellar,tale.firstElementChild,cellar.firstElementChild,gifts,sample])observer.observe(node)
 paint()
 orchardSleep=()=>{
   observer.disconnect()
   cancelAnimationFrame(rainFrame);rainButton?.remove()
   pauseGarden();stopped=true;paper.close();previewRain?.close();model?.();bottle.classList.remove('lit');cancelAnimationFrame(raf)
   window.removeEventListener('scroll',schedule);window.removeEventListener('resize',resized);lessMotion.removeEventListener('change',schedule)
   orchardSleep=()=>{}
 }
}


// Decorative scenery shares the proportions of the fruit, lake and packaging artwork.
function backdropSVG(cls,size,content,fit='none'){
 return '<svg aria-hidden="true" focusable="false" class="painted '+cls+'" viewBox="0 0 '+size+'" preserveAspectRatio="'+fit+'">'+content+'</svg>'
}
function orchardTree(x,y,s,leaf='#718847',fruit='#ff9870'){
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><path fill="#944d32" d="M-3 1L-2-29L-16-46L0-33L14-49L3-26L4 1Z"/><path fill="'+leaf+'" d="M-20-26C-37-25-37-55-20-57C-18-79 13-84 18-61C37-61 41-28 23-26Q17-24 12-29Q-4-20-20-26Z"/><g fill="'+fruit+'"><circle cx="-19" cy="-45" r="6"/><circle cx="7" cy="-58" r="7"/><circle cx="18" cy="-39" r="5"/></g></g>'
}
function bankReeds(x,y,s){
 return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="currentColor"><path d="M-3 0Q-9-52-30-76Q-6-61 0-19Q-1-63 7-92Q9-43 4-18Q13-55 39-63Q12-45 8 0Z"/><path d="M1 0Q-6-88-22-101M1-4Q10-79 31-105" stroke="currentColor" fill="none" stroke-width="2"/><path d="M-27-112l9 15M28-100l8-14" stroke="#dc9857" stroke-width="7" stroke-linecap="round"/></g>'
}
function distanceHills(){
 return backdropSVG('distant','1500 350',`
  <path fill="currentColor" opacity=".16" d="M0 16Q70 5 163 78T392 116Q483 95 596 186T784 185Q995 69 1173 114Q1330 137 1500 0V350H0Z"/>
  <path fill="currentColor" opacity=".21" d="M0 83Q173 238 397 150Q488 114 642 183T909 186Q1080 110 1206 149Q1348 187 1500 74V350H0Z"/>
  <path fill="currentColor" opacity=".32" d="M0 123Q178 189 374 195Q629 224 779 204Q1222 161 1293 145T1500 98V350H0Z"/>
  <path fill="var(--bank,#fff7da)" d="M0 227Q212 257 442 224Q588 195 778 218Q1095 251 1500 207V350H0Z" opacity=".67"/>
  <path fill="currentColor" opacity=".4" d="M0 148Q228 161 379 245Q522 299 688 294Q966 294 1165 219Q1334 167 1500 189V350H0Z"/>
  <path fill="var(--bank,#fff7da)" d="M0 241C260 256 376 328 656 335Q946 339 1168 282Q1370 241 1500 286V350H0Z" opacity=".48"/>
  <g stroke="var(--bank,#fff7da)" stroke-width="4" fill="none" stroke-linecap="round" opacity=".68"><path d="M350 217h142m501-13h213m-258 25h125m-635 29h105m17 0h14m-154-21h96"/></g>`)
}
function skymarks(){
 return backdropSVG('skymarks','1400 220',`<g fill="currentColor" opacity=".65">
  <path d="M193 86q27-13 59-14q21-29 54-21q34-55 117-6q38-10 73 18q43 0 67 19Z"/>
  <path d="M1034 122q26-16 51-16q39-27 79-19q25-35 77-2q41 0 65 21q50 5 63 13Z"/>
  <rect x="260" y="98" width="157" height="5" rx="3"/><rect x="434" y="98" width="74" height="5" rx="3"/>
  <rect x="1045" y="136" width="87" height="5" rx="3"/><rect x="1151" y="136" width="108" height="5" rx="3"/></g>
  <g fill="none" stroke="var(--flight,#af633e)" stroke-width="4" stroke-linecap="round"><path d="M460 170q19-7 32 6q6-23 27-27M536 111q12-4 23 5q6-14 19-16M880 162q20-11 38 3q8-21 25-27"/></g>`)
}
function portraitPlace(i){
 const view=[
  `<path fill="#d1784b" opacity=".38" d="M0 185Q57 123 119 188T267 171T400 120V300H0Z"/>
   <path fill="#fdaa79" d="M0 145Q87 162 178 219Q297 192 400 148V300H0Z"/>
   ${orchardTree(18,184,1.08)}${orchardTree(63,191,.56)}${orchardTree(347,185,.82)}${orchardTree(393,171,1.24)}`,
  `<path fill="#78bcac" d="M0 89Q47 75 119 121T259 116Q374 66 400 108V300H0Z"/>
    <path d="M0 137Q109 129 222 139T400 133V300H0Z" fill="#68c7be"/>
    <g fill="none" stroke="#fff9dd" stroke-width="3" stroke-linecap="round"><path d="M0 152h86m-21 9h52m171-12h92m-79 13h69M21 184h107m172-2h120M64 99q19 1 24 11q4-11 19-15M317 41q15 0 20 9q4-13 16-14"/></g>
    <g color="#459779">${bankReeds(11,222,1.25)}${bankReeds(389,208,.88)}</g>`,
  `<path fill="#fab965" d="M0 106Q102 89 224 188Q264 165 400 91V300H0Z"/>
    <g transform="translate(255 60)"><rect x="28" y="67" width="142" height="104" fill="#db7949"/><path d="M-2 69Q33 74 66 22H127Q153 60 193 68V79H-2Z" fill="#b95b39"/><path d="M0 69H190M73 80V162M125 80V162M25 80V169" stroke="#ffda91" stroke-width="7"/></g>
    ${orchardTree(6,178,1.17,'#d3823a','#ffe2a8')}${orchardTree(50,181,.74,'#c39643','#ffda7a')}`
 ][i]
 return backdropSVG('portraitPlace','400 300',`<circle fill="#fff5c3" opacity=".72" cx="${i===1?290:93}" cy="60" r="47"/>
   <path fill="#fff9d6" d="M-30 83Q0 68 19 70Q43 48 67 67Q95 66 121 83Z M262 51Q276 39 300 41Q332 8 362 37Q392 39 424 51Z"/>
   ${view}`)
}
function labelLandscape(){
 let canopy=backdropSVG('stall','380 240',`<g fill="#9b4e24"><rect x="39" y="82" width="9" height="143"/><rect x="333" y="82" width="9" height="143"/><rect x="20" y="174" width="340" height="52"/></g>
 ${Array.from({length:7},(_,i)=>'<path fill="'+(i%2?'#fff5cf':'#f78a3b')+'" d="M'+(52+i*40)+' 41h40l'+(i*12-29)+' 63a26 23 0 0 1-52 0Z"/>').join('')}
 <path fill="#ffb448" d="M17 169H363V182H17Z"/>`)
 return '<div class="labelLandscape" aria-hidden="true"><div class="halo"></div>'+distanceHills()+skymarks()+
   '<div class="landVariant">'+lazyArt('art8')+'</div><div class="landVariant">'+canopy+'</div><div class="landVariant">'+lazyArt('art7')+'</div><div class="landVariant">'+lazyArt('art6')+'</div></div>'
}
function dialEtching(){
 let rings=[210,216,237,254,257,260,276,289,292,308,348,368,372],d=''
 for(let i=0;i<96;i++){
  const h=i%8?6:19
  d+='<path d="M0 -332v'+h+'" stroke-width="'+(i%8?1.1:2.5)+'" transform="rotate('+i*3.75+')"/>'
 }
 return backdropSVG('etching','820 820','<g transform="translate(410 410)" fill="none" stroke="currentColor">'+rings.map(r=>'<circle r="'+r+'" opacity=".65"/>').join('')+d+
  '<g fill="currentColor" stroke="none">'+[20,66,156,217,256,309,340].map(i=>'<path transform="rotate('+i+')" d="M0-390Q0-370 15-368Q2-367 0-348Q-2-367-15-368Q-2-370 0-390"/>').join('')+'</g></g>','xMidYMid meet')
}
function ripple(){
 let w=''
 for(let i=0;i<5;i++)w+='<path transform="translate(0 '+(9*i)+')" d="M-30 79Q110 4 238 55T514 61Q611 24 708 45" />'
 return backdropSVG('ripple','660 130','<g fill="none" stroke="currentColor" stroke-width="1.7">'+w+'</g>')
}
function stageScene(id){
 if(['poster','book','fold'].includes(id))return printScenery()
 const mood=['mat','magnet','badge'].includes(id)?'groove':['coupon','price','member','paper'].includes(id)?'print':'water'
 return '<div class="stageScene '+mood+'" aria-hidden="true">'+(mood==='water'?distanceHills()+skymarks():mood==='groove'?dialEtching():ripple())+'</div>'+cornerArt()
}
function cornerArt(){
 return '<div aria-hidden="true" class="cornerArt">'+ripple()+lazyArt('art7')+'</div>'
}


// Decorative scenery stays outside all product viewers and zoom surfaces.
function orchardShore(){
 const grove=[[2,157,1.05],[62,168,.8],[109,178,.48],[153,182,.31],[1286,154,.5],[1330,150,.71],[1488,137,.93]]
 return backdropSVG('orchardShore','1500 310',`
  <path fill="var(--ridge1)" d="M0 5Q83 14 178 79T357 105Q436 84 536 133Q640 181 746 122Q855 64 969 115T1173 83Q1230 33 1300 57Q1416 83 1500 12V261H0Z"/>
  <path fill="var(--ridge2)" d="M0 103Q110 45 259 123T505 147Q619 108 735 142Q861 181 982 121T1203 108Q1318 138 1500 48V243H0Z"/>
  <path fill="var(--ridge3)" d="M0 126Q117 157 235 146T498 173Q622 202 801 160Q927 134 1077 157T1322 119Q1404 99 1500 119V230H0Z"/>
  <path fill="var(--inlet)" d="M0 160Q130 204 450 175Q626 159 762 175T1206 159Q1374 147 1500 164V310H0Z"/>
  <path fill="var(--meadow)" d="M0 145Q127 187 299 179T581 200Q315 197 183 204L0 210ZM1500 110Q1367 165 1184 158T959 190Q1272 180 1500 206Z"/>
  ${grove.map(([x,y,s],i)=>orchardTree(x,y,s,i%2?'#5c9470':'#88a462','#ff8a64')).join('')}
  <g transform="translate(1412 141)" fill="var(--teaHouse)">
   <path d="M-54-56Q-20-45 0-85Q20-45 54-56Q43-44 0-44Q-43-44-54-56M-35-47V-28H35V-47H30V-32H-30V-47ZM-68-38Q-44-26-27-39H27Q44-26 68-38Q56-20 0-21Q-56-20-68-38M-52-23V0H-46V-23H-19V0H-13V-23H13V0H19V-23H46V0H52V-23ZM-60-7H60V2H-60Z"/>
   <path d="M0-85V-93M-84-5H90M-80 5V-10M-66 5V-10M66 5V-10M80 5V-10" stroke="var(--teaHouse)" stroke-width="3" stroke-linecap="round"/>
  </g>
  <g stroke="var(--gleam)" stroke-width="3" stroke-linecap="round" fill="none" opacity=".93">
   <path d="M13 227h125m14 0h90M194 218h151m37 0h59M500 207h180m33 0h60M640 232h246M899 218h76m16 0h142M1198 210h150M1303 230h225M1232 246h92"/>
   <path d="M58 254h176M442 269h190m24 0h26M720 246h118M1013 238h113m14 0h25M990 281h210M7 242h75"/>
  </g>
  <g transform="translate(935 218)" fill="var(--teaHouse)">
   <path d="M-43-9Q-19-2 42-9L31 1H-28ZM-27-10Q-27-33-10-33H8Q17-33 19-11Z"/>
   <path fill="var(--gleam)" d="M5-12Q4-26 9-30Q16-22 16-12Z"/>
   <path fill="none" stroke="var(--teaHouse)" stroke-width="2.8" d="M31-28L54 8"/>
   <path opacity=".34" d="M-35 5H30L25 8H-27ZM-24 13H14V15H-24Z"/>
  </g>
  <path fill="var(--ridge2)" d="M0 213Q116 231 268 265T765 297Q1063 297 1225 255T1500 218V310H0Z"/>
  <path fill="var(--meadow)" d="M0 229Q124 253 372 289T853 308Q1168 298 1325 256Q1417 232 1500 251V310H0Z"/>
  <g color="var(--reed)">${bankReeds(16,261,1.09)}${bankReeds(77,263,.61)}${bankReeds(128,273,.38)}${bankReeds(1475,259,.89)}${bankReeds(1422,269,.58)}</g>
  <path fill="var(--ridge3)" d="M0 241Q140 252 309 310H0ZM1500 227Q1420 244 1177 310H1500Z"/>
 `)
}
function peachPetals(){
 return '<div class="looseBloom">'+Array.from({length:8},(_,i)=>'<i style="--bud:'+i+'"></i>').join('')+'</div>'
}
function exhibitLandscape(group){
 return '<div aria-hidden="true" class="pageScene waterside theme-'+group+'">'+
  '<div class="shoreWash">'+orchardShore()+'</div>'+lazyArt('art7','spray')+peachPetals()+'</div>'
}
function packingGrove(){
 return '<div class="packingGrove waterside" aria-hidden="true"><div class="orchardSun"></div>'+skymarks()+orchardShore()+lazyArt('art7','spray')+peachPetals()+'</div>'
}
function printScenery(){
 const cloud=backdropSVG('scrollInk','860 500',`
   <circle cx="460" cy="247" r="220" fill="currentColor" opacity=".18"/>
   <g stroke="currentColor" stroke-width="1.25" fill="none" opacity=".68">
    <circle cx="460" cy="247" r="227"/><circle cx="460" cy="247" r="232"/>
   </g>
   <path fill="currentColor" d="M-8 184H39Q47 165 70 172Q100 135 137 163Q158 159 176 174Q204 172 227 184ZM610 284Q627 270 645 273Q669 243 699 252Q732 209 782 247Q806 246 818 266Q841 265 870 284Z"/>
   <path d="M0 195H85M103 195H155M667 295H785M798 295H877" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
   <path d="M161 108Q178 102 188 114Q194 97 209 97M128 130Q140 126 146 136Q149 122 163 120M712 192Q721 187 735 198Q739 184 751 184" stroke="var(--print-bird)" stroke-width="3" fill="none" stroke-linecap="round"/>
  `)
 const seal=backdropSVG('flowerSeal','180 122',`
   <g transform="translate(62 61)" stroke="currentColor" fill="none" stroke-width="2.2">
    <circle r="49"/><circle r="43" stroke-dasharray="3 4"/>
    ${[0,72,144,216,288].map(a=>'<path transform="rotate('+a+')" d="M0-8Q-21-19-10-30Q-4-36 0-30Q5-36 11-30Q20-19 0-8Z"/>').join('')}
    <circle r="4" fill="currentColor"/>
    ${[0,9,18,27].map(y=>'<path transform="translate(0 '+y+')" d="M40-12Q57-22 75-12T116-14"/>').join('')}
   </g>`,'xMidYMid meet')
 return '<div aria-hidden="true" class="stageScene paperView">'+cloud+distanceHills()+seal+peachPetals()+'</div>'
}


function orchardDusk(){
 const sparks=[[4,19],[15,34],[28,22],[38,14],[45,27],[56,12],[63,25],[74,11],[92,28],[96,40],[5,68],[2,60],[31,93],[55,89],[92,75],[86,96],[7,83],[96,58]]
 const moon=backdropSVG('eveningMoon','300 132',`
   <path d="M143 12A45 45 0 1 0 194 74A52 52 0 0 1 143 12" fill="#ffe5ab"/>
   <path fill="#8ac4a9" d="M11 92Q35 82 56 85Q71 66 93 71Q108 53 131 76Q155 71 183 92ZM180 106Q193 97 202 99Q214 77 236 84Q255 68 270 94Q280 92 299 106Z" opacity=".58"/>
   <path d="M34 100H100M114 100H153M223 115H264" stroke="#92ceb0" stroke-linecap="round" stroke-width="3" opacity=".63"/>
  `,'xMidYMid meet')
 return '<div class="nightOrchard" aria-hidden="true">'+distanceHills()+moon+
   lazyArt('art7','spray leftTwig')+lazyArt('art7','spray rightTwig')+
   sparks.map(([x,y],i)=>'<i class="fireDot" style="left:'+x+'%;top:'+y+'%;--rest:-'+(i*.89).toFixed(2)+'s;--spark:'+(i%3+3)+'px"></i>').join('')+'</div>'
}

