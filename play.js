// 日常有桃 · 荷岸，纸上桃乡 · 一封来信
function littleLotus(cls){
 const leaves=[[-28,103,.8,11],[132,102,1,-18],[43,128,.71,2]]
 const leaf=leaves.map(([x,y,s,a],i)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')"><path fill="'+['#60ae8c','#318f7b','#7bb78b'][i]+'" d="M0 0L47-23C-4-55-93-29-102 5S-11 38 14 35S120 15 60-20Z"/><path stroke="#dbedab" fill="none" stroke-width="1.5" d="M-86 12Q-44 10 0 0Q-42 2-59-18M-23-23Q-11-8 0 0L8 26M0 0Q30 11 57 12"/></g>').join('')
 const petals=[-71,71,-42,42,0,-58,58,-26,26].map((r,i)=>'<path transform="rotate('+r+') scale('+(i<5?.98:.64)+')" fill="'+['#f28379','#ffad8b','#ffc4a0','#ffc5ae','#fca68e','#ffd7b8','#ffb29c','#ffe1b3','#ffc7a6'][i]+'" d="M0 0Q-35-24 0-81Q31-28 0 0" stroke="#fff1d2" stroke-width="1.5"/>').join('')
 return backdropSVG('pondLotus '+cls,'275 177',`
 <path d="M0 148Q139 182 275 133M49 161Q111 180 201 165" fill="none" stroke="#fff5c8" stroke-width="3"/>${leaf}
 <g transform="translate(95 111)">${petals}<ellipse rx="17" ry="5" fill="#ffb02d"/></g>
 <path d="M175 98Q181 45 213 30" stroke="#5b9967" stroke-width="4" fill="none"/>
 <path d="M206 42Q185 23 228 3Q237 44 206 42" fill="#ffae91"/><path d="M206 42Q225 29 228 3Q235 41 206 42" fill="#ffe2c5"/>
 <g fill="#eaffff" opacity=".8"><circle cx="92" cy="139" r="5"/><circle cx="102" cy="144" r="2"/><circle cx="149" cy="105" r="5"/></g>`,'xMidYMid meet')
}
function lakeLife(){
 const fly=backdropSVG('dragonfly','190 130',`<g transform="translate(108,75) rotate(-23)">
   <g stroke="#c38a50" stroke-width="1" fill="#fffdf3" fill-opacity=".92">
    <path d="M0 0C-89-71-88-22 0 0C-51-101 0-81 0 0ZM0 0C-102 19-64 57 0 0C-48 83-6 69 0 0Z"/>
   </g><path d="M-87-1Q-23 4 9 0" stroke="#e26440" stroke-width="8" fill="none" stroke-linecap="round"/>
   <path d="M-83-1Q-23 4 9 0" stroke="#ffd078" stroke-width="6" stroke-dasharray="3 12" fill="none"/>
   <circle cx="12" cy="1" r="10" fill="#ff9b4c"/><circle cx="15" cy="-2" r="3" fill="white"/>
  </g>`,'xMidYMid meet')
 return '<div class="lakeLife waterside" aria-hidden="true">'+skymarks()+orchardShore()+littleLotus('lotusL')+littleLotus('lotusR')+fly+peachPetals()+'</div>'
}
function paperMail(){
 const trail=backdropSVG('postTrail','960 240',`
  <path d="M12 194C241 261 473 87 354 65C229 41 288 316 734 114" stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 13"/>
  `,'xMidYMid meet')
 const plane=paperPlane()
 return mailLayout(trail,plane)
}
function paperPlane(){
 return backdropSVG('postPlane','300 240',`
   <g transform="translate(29 112) rotate(-13)">
   <path d="M0-51L234-31L53 79L54 10Z" fill="#fffef0" stroke="#ec9264" stroke-width="2"/>
   <path d="M0-51L234-31L54 10Z" fill="#ffad8c"/><path d="M54 10L234-31L85 33L53 79Z" fill="#bf6244"/>
   <path d="M85 33L234-31L125 95Z" fill="#ffc185"/><path d="M125 95L117 82L224-24Z" fill="#f8906f"/>
  </g>`,'xMidYMid meet')
}
function mailLayout(trail,plane){
 return '<div class="flightStage"><div class="postFlight">'+trail+'<button type="button" class="sendPlane" aria-label="放飞纸飞机">'+plane+'</button></div></div><div class="paperMail" aria-hidden="true">'+distanceHills()+lazyArt('art7','spray')+peachPetals()+'</div>'
}
// These two travelling decorations stay inside their own chapter and return to the same button.
function bindLittleTravels(){
 const launch=$('.sendPlane'),fruit=$('.canopy .fruit')
 function playOnce(el,frames,duration){
  const animation=el.animate(frames,{duration,easing:'linear'})
  el.dataset.busy='true'
  animation.onfinish=animation.oncancel=()=>{delete el.dataset.busy}
 }
 launch.onclick=()=>{
  const plane=launch.querySelector('svg')
  if(plane.dataset.busy)return
  foundEgg('plane')
  foley('paper',1.18,.72)
  if(lessMotion.matches){tip('纸飞机捎去了一封桃乡来信。');return}
  const path=$('.postTrail path'),length=path.getTotalLength(),unit=$('.postFlight').clientWidth/960
  const route=path.getPointAtLength(length)
  const out=launch.closest('.prints').getBoundingClientRect().right-launch.getBoundingClientRect().left+24
  const frames=[
   {transform:'none',opacity:1,offset:0},
   {transform:'translate(-6px,3px) rotate(6deg)',opacity:1,offset:.065,easing:'cubic-bezier(.44,.03,.87,.61)'},
   {transform:'translate('+out+'px,-150px) rotate(-13deg) scale(.66)',opacity:1,offset:.33},
   {transform:'translate('+out+'px,-150px)',opacity:0,offset:.34}
  ]
  for(let i=0;i<=60;i++){
   const t=i/60,d=t*length,here=path.getPointAtLength(d),next=path.getPointAtLength(d+1)
   const angle=Math.atan2(next.y-here.y,next.x-here.x)*180/Math.PI+13
   const x=(here.x-route.x)*unit,y=(here.y-route.y)*unit
   frames.push({offset:.4+.6*t,transform:'translate('+x+'px,'+y+'px) rotate('+angle*Math.min(1,(1-t)*7)+'deg) scale('+(.52+.48*t)+')',opacity:Math.min(1,9*t)})
  }
  playOnce(plane,frames,1580)
 }
 fruit.onclick=()=>{
  const peach=fruit.querySelector('img')
  if(peach.dataset.busy)return
  foundEgg('peach')
  if(lessMotion.matches){popFX(0);tip('摘到一颗蜜桃。');return}
  const area=fruit.closest('.hero').getBoundingClientRect(),r=fruit.getBoundingClientRect()
  const fall=Math.max(64,area.bottom-r.bottom-area.height*.04)
  const fallTo=(height,angle,scale=1)=>'translate('+height*.14+'px,'+height+'px) rotate('+angle+'deg) scale('+scale+')'
  const frames=[
   {offset:0,transform:'none',opacity:1},
   {offset:.09,transform:'translateY(-5px) rotate(11deg)',opacity:1,easing:'cubic-bezier(.35,0,.68,.39)'},
   {offset:.49,transform:fallTo(fall,32,.92),opacity:1,easing:'ease-out'},
   {offset:.61,transform:fallTo(fall*.81,39,.94),opacity:1,easing:'ease-in'},
   {offset:.77,transform:fallTo(fall+r.height*1.6,53,.86),opacity:0},
   {offset:.78,transform:'translateY(-9px) scale(.56)',opacity:0,easing:'cubic-bezier(.18,.84,.24,1.3)'},
   {offset:1,transform:'none',opacity:1}
  ]
  playOnce(peach,frames,1320)
  setTimeout(()=>{if(peach.isConnected&&peach.dataset.busy)popFX(0)},647)
 }
}
function tileInk(id){
 const detail=id==='umbrella'?littleLotus('')+ripple():id==='bookmark'?skymarks():id==='case'||id==='tote'?skymarks()+distanceHills():id==='calendar'?distanceHills():ripple()
 return '<div class="tileInk" aria-hidden="true">'+detail+'</div>'
}

// 六幕纸景。冲屏桃只在越过入口时播放一次，不跟随滚动停在画面中。
function chapterSky(){
 const lamp=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0-200V110" stroke="#984424" stroke-width="4"/><path fill="#e8573c" d="M-19-52Q-58 0-19 52H19Q58 0 19-52Z"/><path d="M-18-50Q-40 0-18 50M18-50Q40 0 18 50M0-51V50" stroke="#ffc28a" stroke-width="3" fill="none"/><path stroke="#ffcb5c" stroke-width="9" d="M-21-52H21M-21 52H21M0 70V110"/></g>'
 const orchard=backdropSVG('fruitGrove','420 210','<path fill="#87ad75" d="M0 200Q260 32 422 104V218H0Z"/>'+[[52,181,.44],[110,156,.65],[178,138,.92],[275,109,1.04],[348,116,1.41],[411,146,1.83]].map(([x,y,s])=>orchardTree(x,y,s)).join(''))
 const festive=backdropSVG('paperLights','206 285',lamp(50,90,.63)+lamp(132,136,.98))
 return '<div class="farBank waterside" aria-hidden="true"><div class="dayBall"></div>'+skymarks()+orchard+orchardShore()+peachPetals()+littleLotus('atBank')+festive+lazyArt('art7','bloomTwig')+'</div>'
}
function pictureBook(root,rush,jump){
 const art=root.querySelector('.storyArt'),[prev,next]=root.querySelectorAll('.leafArrows button')
 let swipe=null,entrance=null,skip=false,lastTop=null
 let swing=0,dragFrame=0,release
 const rail=root.querySelector('.storyRail')
 function turn(x){
   swing=x
   release?.cancel();release=null
   drawTurn()
 }
 function drawTurn(){
   dragFrame=0
   const tilt=swipe?.tilt||0
   const yaw=clamp(-37*swing+tilt,-59,59)
   art.style.transform='perspective(960px) rotateY('+yaw.toFixed(2)+'deg) translateX('+(swing*4-tilt*.16).toFixed(2)+'%)'
 }
 const step=(delta)=>{
  const n=mod((root._choice||0)+delta,6)
  jump(n)
 }
 const show=(i)=>{
   prev.disabled=i===0;next.disabled=i===5
   art.setAttribute('aria-label',chapters[i][0]+'，左右拖动或按方向键翻画卷')
   rail.style.setProperty('--mile',(i*20)+'%')
 }
 root._ink=show
 prev.onclick=()=>step(-1);next.onclick=()=>step(1)
 function rotate(x,y=0){
  art.style.setProperty('--yaw',x+'deg');art.style.setProperty('--bend',y+'deg')
  art.style.setProperty('--lean',(-x*.22)+'%')
 }
 function reset(){art.classList.remove('inHand');rotate(0)}
 art.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();(e.key==='ArrowRight'?next:prev).click()}
 }
 art.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return
  swipe={x:e.clientX,y:e.clientY,id:e.pointerId,t:e.timeStamp,width:Math.max(1,art.clientWidth),touch:compactView.matches&&e.pointerType!=='mouse'}
  art.setPointerCapture(e.pointerId)
 }
 art.onpointermove=e=>{
  if(lessMotion.matches)return
  if(swipe&&e.pointerId===swipe.id){
    let delta=e.clientX-swipe.x
    if(!swipe.tracking&&(Math.abs(delta)<=5||Math.abs(delta)<Math.abs(e.clientY-swipe.y)*1.15))return
    swipe.tracking=true
    if(swipe.touch){
      release?.cancel();release=null
      swipe.tilt=clamp(delta*146/swipe.width,-59,59)
      if(!dragFrame)dragFrame=requestAnimationFrame(drawTurn)
      return
    }
    art.classList.add('inHand')
    rotate(clamp(delta*125/swipe.width,-55,55),clamp((swipe.y-e.clientY)*.18,-10,10))
  }else if(!swipe&&e.pointerType==='mouse'){
    let r=art.getBoundingClientRect()
    rotate(((e.clientX-r.left)/r.width-.5)*38,(.5-(e.clientY-r.top)/r.height)*16)
  }
 }
 art.onpointerleave=()=>{if(!swipe)reset()}
 art.onpointerup=art.onpointercancel=art.onlostpointercapture=e=>{
  if(e.pointerId!==swipe?.id)return
  let dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,dt=e.timeStamp-swipe.t
  const {touch,width,tracking}=swipe
  swipe=null
  if(touch){
    cancelAnimationFrame(dragFrame);dragFrame=0
    if(tracking){
      const from=art.style.transform
      drawTurn()
      if(!lessMotion.matches&&from&&from!==art.style.transform)
        release=art.animate([{transform:from},{transform:art.style.transform}],{duration:130,easing:'ease-out'})
    }
  }else reset()
  if(e.type==='pointerup'&&Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>Math.min(68,width*(dt<240?.064:.115)))(dx<0?next:prev).click()
 }
 function sweep(a,low,h){
  const line=markerAt+.50*(h-markerAt)
  if(a.top>line+35)skip=false
  if(low||!a.active||a.top<markerAt-100||a.top>line+65){entrance?.cancel();entrance=null}
  if(!skip&&a.top<=line){
   skip=true
   if(!low&&lastTop!=null&&lastTop>line&&a.top>=markerAt-100&&a.active){
    entrance?.cancel()
    entrance=rush.animate([
     {transform:'translate3d(-17%,25%,0) scale(.16) rotate(-17deg)',opacity:0},
     {transform:'translate3d(-5%,12%,0) scale(.86) rotate(-7deg)',opacity:.91,offset:.34},
     {transform:'translate3d(7%,-4%,0) scale(1.65) rotate(9deg)',opacity:.82,offset:.58},
     {transform:'translate3d(27%,-23%,0) scale(3.2) rotate(20deg)',opacity:0}
    ],{duration:420,easing:'cubic-bezier(.27,.01,.46,1)'})
   }
  }
  lastTop=a.top
 }
 return {sweep,turn,pose(t){
   art.style.setProperty('--rolling',(-t*32)+'deg')
   root.style.setProperty('--breeze',t*7+'%')
 },close(){cancelAnimationFrame(dragFrame);release?.cancel();entrance?.cancel();root._ink=null;reset()}}
}


// Motion data never leaves the tab. Listen only after a gesture and only on a visible charm.
paths.motion='M8 3h8v18H8zM11 18h2M4 6Q1 12 4 18M20 6q3 6 0 12'
const handMotion=(()=>{
 let active=false,waiting=false,bound=false,timer,got=false,prevTilt,prevGravity,last=0,request=0,observer
 function update(){
  for(const b of $$('.motionBtn')){
   b.innerHTML=icon('motion')+(waiting?'正在开启…':active?'关闭体感':'开启体感')
   b.disabled=waiting;b.setAttribute('aria-pressed',String(active))
  }
 }
 function feed(value){
  if(!active||document.hidden||document.querySelector('dialog[open]'))return
  got=true
  let t=performance.now()
  if(!isFinite(value)||Math.abs(value)<.11||t-last<31)return
  const obj=$('.swingSet')||$('#figure.charm .still')
  if(!obj||!obj._tilt)return
  last=t
  obj._tilt(clamp(value,-3.3,3.3))
 }
 const side=()=>Number(screen.orientation?.angle||window.orientation||0)
 function tilt(e){
  let x=side()%180?e.beta:e.gamma
  if(x==null||!Number.isFinite(x))return
  let d=prevTilt==null?0:x-prevTilt
  prevTilt=x
  feed(d*(side()===90?.18:-.18))
 }
 function motion(e){
  const axis=side()%180?'y':'x'
  let a=e.acceleration?.[axis],g=e.accelerationIncludingGravity?.[axis]
  if(a==null&&g==null&&e.rotationRate?.beta==null)return
  const change=g==null||prevGravity==null?0:g-prevGravity
  prevGravity=g
  const spin=e.rotationRate?.[axis==='x'?'beta':'alpha']||0
  feed((Math.abs(a||0)>.55?-a*.245:Math.abs(change)>.33?-change*.28:spin*.007)*(side()===90?-1:1))
 }
 function listen(on){
   if(on===bound)return
   bound=on;prevTilt=prevGravity=null
   const op=on?'addEventListener':'removeEventListener'
   window[op]('deviceorientation',tilt);window[op]('devicemotion',motion)
   clearTimeout(timer)
   if(on&&!got)timer=setTimeout(()=>{if(!got&&bound){disable();tip('没有收到体感信号，仍可左右拖动。')}},4600)
 }
 function disable(){request++;active=waiting=false;observer?.disconnect();listen(false);update()}
 function watch(){
   observer?.disconnect();listen(false);update()
   if(!active||document.hidden)return
   const obj=$('.swingSet')||$('#figure.charm .still')
   if(!obj)return
   observer=new IntersectionObserver(entries=>{
    if(obj.isConnected&&active&&!document.hidden)listen(entries.some(e=>e.isIntersecting))
   },{threshold:.01});observer.observe(obj)
 }
 async function toggle(){
  if(waiting)return
  if(active){disable();tip('已关闭体感');return}
  if(lessMotion.matches){tip('已开启减少动态效果，可用按钮体验。');return}
  const sources=[window.DeviceOrientationEvent,window.DeviceMotionEvent].filter(Boolean)
  if(!window.isSecureContext||!sources.length){tip('请用支持体感的手机浏览器通过 HTTPS 打开。也可手动拖动。');return}
  const k=++request
  waiting=true;update()
  const answers=await Promise.all(sources.map(async api=>{
    try{return typeof api.requestPermission!=='function'||await api.requestPermission()==='granted'}catch{return false}
  }))
  if(k!==request)return
  waiting=false;active=answers.some(Boolean);got=false;watch()
  tip(active?'轻轻左右晃动手机试试':'未获得体感权限，仍可手动拖动。')
 }
 document.addEventListener('visibilitychange',watch)
 window.addEventListener('pagehide',()=>{observer?.disconnect();listen(false)})
 window.addEventListener('pageshow',watch)
 lessMotion.addEventListener('change',()=>{if(lessMotion.matches)disable()})
 return {toggle,watch}
})()
function motionButton(host){
 if(!host||!(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches))return
 const b=document.createElement('button')
 b.className='motionBtn secondary';b.onclick=handMotion.toggle
 host.append(b);handMotion.watch()
}
function pendulum(el,held){
 let a=0,v=0,t=0,raf=0
 function swing(now){
   raf=0
   if(!el.isConnected||held()||lessMotion.matches||zoom.open){a=v=0;el.style.rotate='';return}
   const d=clamp((now-t)*.001,.008,.033);t=now
   v+=(-44*Math.sin(a)-3.4*v)*d
   a=clamp(a+v*d,-.84,.84)
   el.style.rotate=-a+'rad'
   if(Math.abs(a)+Math.abs(v)>.012)raf=requestAnimationFrame(swing)
   else el.style.rotate=''
 }
 el._tilt=push=>{
   if(held()||zoom.open||lessMotion.matches)return
   el.getAnimations().forEach(x=>x.cancel())
   if(Math.abs(push)>.86)foley('charm',1.04,.85)
   v=clamp(v+push,-6,6)
   if(!raf)raf=requestAnimationFrame(swing)
 }
 return ()=>{cancelAnimationFrame(raf);el._tilt=null}
}


// 按功能批次记录更新。
const changes=[
 ['展厅开门','汇集礼盒、纸盒、瓶贴和手提袋，展开图与成品可以来回看。加入搜索、收藏与手机商城。'],
 ['文创动起来','转徽章、抽台历、看杯身、开雨伞、夹书签。手机壳、冰箱贴、杯垫、文具和钥匙扣也能上手试。'],
 ['转到另一面','增加 360° 模型、预设视角和缩放，补齐本地贴图与兼容显示。首页三位伙伴可以点按换姿势。'],
 ['走进桃乡','加入配送车、小店与市集。可在店内外切换视角，看店员工服和工牌，靠近展台看产品。'],
 ['纸上见面','宣传册、异形三折页、五张海报上线。会员卡、优惠券和价牌可以叠放、换张、翻面。'],
 ['白天与夜晚','增加轮播箭头、置顶、返回、夜间模式、音乐开关和人物对话。调整路牌背面与折页方向。'],
 ['逛到哪，看到哪','导航跟随滚动，返回保留位置，大图可拖动。小店与市集跟随昼夜，短片播放时背景音乐让位。'],
 ['桃园画卷','六幕绘本串起桃乡故事。下滑换瓶贴，悬停换角色，转盘切文创，钥匙扣可以互相碰撞。'],
 ['展品有回声','优化伞骨、瓶身衔接和挂钩冰箱贴。丰富展品背景，加入翻纸、转盘、开盒、开伞与金属碰响。'],
 ['桃乡来信','新增桌面和冰箱布置、流星、游园小票、试雨、书签与包装对比。集齐六枚印章，拆开游园礼物。'],
 ['指尖游园','画卷保留原图，六幕换远景，桃子掠过后退场。「日常有桃」与「纸上桃乡」换上荷岸和信笺背景。加强左右翻动、手机体感与音效。查看收藏会清掉红点。'],
 ['桃园寄信','点枝头的桃子，放飞纸飞机。集齐六枚章之前，游园礼物保持密封。'],
 ['桃乡游园护照','走近花枝惊起蝴蝶，在湖面点出鱼群，长按月亮许愿。游园护照记下足迹，集满六章亲手拆信。'],
 ['一人一本新护照','这一版用于轮流体验，刷新页面就能从头集章。'],
 ['接着逛桃园','首次打开从零开始。同一浏览器再次打开，收藏、印章、纪念卡和护照会接着上次的进度。书签、文创布置、昼夜和声音偏好也会保留。']
]
const discoveries=[
 ['和三只打招呼','点首页三位伙伴换动作，悬停角色卡看另一面。','轻点首页三位伙伴，再点角色卡换姿势。','.hero','art16'],
 ['花间蝶影','把鼠标轻轻移向首页花枝上的蝴蝶，停下来等它回来。','点一下花枝上的蝴蝶，等它落回花丛。','.hero','butterfly'],
 ['锦鲤戏水','点画卷下方或「日常有桃」荷塘的水面。','轻点画卷和荷塘的水面，看鱼群散开。','.journey','koi'],
 ['月下许愿','在「桃园三只」长按月亮，等金环合拢。','按住月亮许个愿，等金环合拢。','.friendsScene','wish'],
 ['游园护照','在集章册旁查看游园足迹，保存小票。','点集章册旁的护照，看看发现了几个彩蛋。','.stampBook','passport'],
 ['桃园流星雨','点「桃园三只」上方的月亮。','轻触「桃园三只」右上方的月亮。','.friendsScene','art27'],
 ['翻开画卷','来回滚过开头，按住主图左右拖或按方向键。','重新滑过开头，左右划主图翻幕。','.journey','art8'],
 ['藏在瓶后的画','下滑换瓶贴，拖动瓶身找背面。','上下滑动换款，横向拖动瓶身。','.cellar','vinegar0'],
 ['转盘和机关','拖唱片选一枚，点中心进详情，试着拆开徽章。','左右滑选款，点中间的徽章，试试转动与拆解。','.discScene',56],
 ['钥匙扣碰一碰','鼠标快速扫过，或把一只拖向旁边。','开启体感后轻晃手机，或用手指拨动钥匙扣。','.chime',139],
 ['一把晴雨伞','进开合页点「试试下雨」，上下拖动伞面。','在开合页点「试试下雨」，拖滑条收伞。','#show/umbrella/1','rainsilk1'],
 ['纸盒变成品','点「滑动对比」，拖动分界线。','点「滑动对比」，左右划过包装。','#show/gift/0','gift0'],
 ['夹一枚书签','在宣传册点「夹在这页」，换页后可以直接回来。','点「夹在这页」，换页后可以直接回来。','#show/book/0',43],
 ['台历里的风景','抽走月份卡，切到立体模式看叠景。','点「抽走一张」，再切到立体模式转着看。','#show/calendar',115],
 ['杯子藏了什么','拖动滑块看吸管、杯盖和杯底。','拖动部位滑条，点按切换正反面。','#show/cup',126],
 ['书里有桃','把书签插进故事页，再翻一页。','拖动书签，看看它藏进书页的样子。','#show/bookmark',49],
 ['冰箱贴的机关','点「试用冰箱贴」，换款看不同功能。','在试用模式点冰箱贴，试试挂钩和日历。','#show/magnet',90],
 ['我的文创角','点「布置书桌」，拖动文创，切到冰箱保存搭配。','点「布置书桌」，手指移动物件，下方能调角度。','.goods',115],
 ['找店员聊聊','进店点店员，或去市集打卡区找伙伴。','点进小店，轻触店员。市集打卡区也有伙伴。','.venue','art38'],
 ['翻看纸上桃乡','悬停作品预览，进读物翻页、开折页、翻卡背。','点小眼睛预览，轻触标题翻页、折叠、翻卡。','.prints','book0'],
 ['掌心里的桃园','点手机内的入口，或用方向键切换八屏。','在手机画面内左右轻划，也能直接点入口。','#show/app','ui2'],
 ['短片与海报','在首页看短片、跳章节，或从角落进入海报展。','点短片选章节，点海报展翻五张插画。','.hero','poster0'],
 ['摘一颗桃','点首页右上方枝头的桃子。','轻点首页枝头的桃子。','.hero','art8'],
 ['纸飞机','点「纸上桃乡」的飞机，看它沿虚线飞回来。','轻触「纸上桃乡」的纸飞机。','.prints','flight'],
 ['一封未拆的信','点还没盖的章，集齐六枚再拆信。','轻触还缺的章，集齐六枚再拆信。','.stampBook','giftLetter']
]
function visitAnchor(selector){
 if(selector.startsWith('#show/')){location.hash=selector;return}
 const go=()=>{
  const section=$(selector)
  if(!section)return
  if(selector==='.hero')showSlide(0)
  scrollTo({top:Math.max(0,scrollY+section.getBoundingClientRect().top-markerAt),behavior:'instant'})
 }
 if($('.hero'))go()
 else{window.addEventListener('hashchange',()=>requestAnimationFrame(()=>requestAnimationFrame(go)),{once:true});location.hash='home'}
}
function openGuide(){
 const view=deskDialog('fieldNotes','彩蛋/版本',
 '<div class="guideHead"><h2 class="display">彩蛋/版本</h2><div class="deskSwitch"><button>电脑端</button><button>手机端</button><button>版本记录</button></div></div><div class="guideSheet"></div>')
 const area=view.querySelector('.guideSheet'),tabs=Array.from(view.querySelectorAll('.deskSwitch button'))
 let current
 function display(n){
  if(current===n)return
  current=n
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
  area.innerHTML=n===2?'<div class="releaseList">'+changes.map(([title,copy],i)=>'<details '+(i===changes.length-1?'open':'')+'><summary><span>'+(i+1)+'.0</span>'+title+icon('right')+'</summary><p>'+copy+'</p></details>').reverse().join('')+'</div>':
    discoveries.map(([title,mouse,touch,to,img],i)=>{
     const gift=img==='giftLetter',opened=gift&&giftUnwrapped()
     const picture=gift?(opened?lazyArt('artSeason0'):sealedLetter()):img==='flight'?paperPlane():discoveryArt(img)
     const label=opened?'桃乡四时':title
     const copy=opened?'挑一张卡签名留念。':gift&&giftReady()?'六章已齐，点桃花火漆拆信。':(n===0?mouse:touch)
     return '<button data-explore="'+i+'">'+picture+'<span><b>'+label+'</b><small>'+copy+'</small></span>'+icon('right')+'</button>'
    }).join('')
  for(const row of area.querySelectorAll('[data-explore]'))row.onclick=()=>{view.close();visitAnchor(discoveries[+row.dataset.explore][3])}
  area.scrollTop=0
  if(!lessMotion.matches)area.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:165,easing:'ease-out'})
 }
 tabs.forEach((b,i)=>b.onclick=()=>display(i));display(matchMedia('(pointer:coarse)').matches||innerWidth<=750?1:0)
}
$('#discover').onclick=openGuide



// A small two-scene styling table. The image is composed locally at the print size.
function tableWorkshop(first=0){
 const sets=[
  [[115,'叠景台历',365],[126,'小满杯',416],[130,'桃桃杯',416],[134,'醋醋杯',416],[27,'小满手机壳',237],[33,'桃桃手机壳',237],[43,'小满书签',255],[137,'桃桃杯垫',202],[139,'采桃钥匙扣',172]],
  [[90,'小满挂钩',295],[92,'桃桃荷塘',292],[94,'醋醋日历',300],[96,'开瓶器',298],[140,'桃桃钥匙扣',193],[142,'醋醋钥匙扣',193],['paper2','贴纸组',262]]
 ]
 const defaults=[[[0,321,387,1,-4],[2,877,355,1,.5],[4,605,560,.95,13],[8,1040,616,.83,-13]],[[0,340,289,1,-6],[4,327,503,.86,-5],[2,858,379,1,7],[1,560,524,.82,8]]]
 const view=deskDialog('tableWorkshop','布置文创',
 '<div class="deskSwitch"><button>布置书桌</button><button>布置冰箱</button></div><div class="workSpace"><div><canvas width="1200" height="780" tabindex="0" aria-label="拖动物件，也可按左右上下方向键微调"></canvas><div class="boardActions"><button id="emptyOne">移除</button><button id="restoreAll">重新布置</button><button class="primary" id="snapDesk">'+icon('photo')+'保存图片</button></div></div><div class="toolShelf"><div class="objectList"></div><label>大小'+range('objectSize',50,155,100,'物件大小')+'</label><label>角度'+range('objectTurn',-75,75,0,'物件角度')+'</label><div class="deskStatus" role="status"></div></div></div>')
 const q=s=>view.querySelector(s),board=q('canvas'),g=board.getContext('2d'),size=q('#objectSize'),turn=q('#objectTurn'),status=q('.deskStatus')
 const setsDOM=view.querySelectorAll('.deskSwitch button'),loaded=new Map(),layers=[],scenes=[],bg=pageCanvas(1200,780)
 let index,focus,grab,ticket=0,frame=0,usable=false
 function drawBackground(i){
  const c=bg.getContext('2d')
  const solid=(color,x,y,w,h,r=0)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  const disk=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function wash(a,b,from=0,to=780){let shade=c.createLinearGradient(0,from,0,to);shade.addColorStop(0,a);shade.addColorStop(1,b);return shade}
  solid(wash('#a6dfd8','#fff5ca',0,437),0,0,1200,780)
  if(i===0){
   disk('#ffefb5',738,197,122)
   for(let [x,y,r] of [[-50,646,423],[380,780,508],[1096,681,465]])disk('#9ac9a0',x,y,r)
   for(let [x,y,r] of [[5,514,223],[638,879,570],[1154,612,333]])disk('#63ad8b',x,y,r)
   solid('#8fd7cd',0,365,1200,110)
   for(let j=0;j<20;j++)solid('#dbf0d7',(j*253)%1200,375+j*3,40+j*2,3,2)
   for(let x of [72,1085])solid('#fffbdf',x,0,35,460)
   solid('#fffae4',0,429,1200,32);solid('#b97846',0,461,1200,18)
   solid(wash('#e7a667','#ffdda8',475,780),0,475,1200,305)
   for(let y of [535,640,760])solid('#a966313d',0,y,1200,3)
   c.save();c.transform(1,0,-.64,1,430,0);solid('#fffdd435',370,475,450,310);solid('#fffdd435',852,475,68,310);c.restore()
   const branch=loaded.get('art7')
   c.save();c.translate(1210,5);c.scale(-1,1);c.drawImage(branch,0,0,400,400*branch.height/branch.width);c.restore()
  }else{
   solid('#bae5d2',0,0,1200,780)
   solid('#246658',58,-60,1084,838,38)
   solid(wash('#fffcdf','#ffcd97'),63,-100,1074,792,45)
   solid('#fdf4d5',63,710,1074,180,43)
   solid('#bb8152',108,165,36,367,28);solid('#93b2a1',93,160,40,362,20);solid('#eef6dc',94,164,18,356,24)
   solid('#d8b381',818,62,233,54,10);solid('#fff8e0',818,55,233,52,10)
   c.fillStyle='#105649';c.font='bold 22px Arial';c.fillText('PEACH   /   HOME',844,89)
   c.save();c.transform(1,0,-.64,1,0,0);solid('#fff8de59',628,0,253,650);solid('#fff8de44',918,0,57,650);c.restore()
  }
 }
 function paint(){
  frame=0;g.drawImage(bg,0,0)
  for(const a of layers){
   let im=loaded.get(sets[index][a.id][0])
   if(!im)continue
   const mult=sets[index][a.id][2]*a.s/Math.max(im.width,im.height)
   a.w=im.width*mult;a.h=im.height*mult
   const r=a.angle*Math.PI/180
   const dx=Math.abs(a.w*Math.cos(r)/2)+Math.abs(a.h*Math.sin(r)/2),dy=Math.abs(a.h*Math.cos(r)/2)+Math.abs(a.w*Math.sin(r)/2)
   a.x=clamp(a.x,dx+5,1195-dx);a.y=clamp(a.y,dy+5,775-dy)
   g.save();g.translate(a.x,a.y);g.rotate(r);g.shadowColor='#49251140';g.shadowOffsetX=4;g.shadowOffsetY=grab?.item===a?26:12;g.shadowBlur=grab?.item===a?33:15
   g.drawImage(im,-a.w/2,-a.h/2,a.w,a.h);g.restore()
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 function remember(){
  if(!usable)return
  scenes[index]=layers.map(a=>[a.id,a.x,a.y,a.s,a.angle])
  store('workshop'+index,scenes[index])
 }
 function select(a){
  focus=a;size.disabled=turn.disabled=q('#emptyOne').disabled=!a
  size.value=a?a.s*100:100;turn.value=a?a.angle:0
  for(const b of view.querySelectorAll('[data-object]'))b.setAttribute('aria-pressed',String(+b.dataset.object===a?.id))
  status.textContent=a?sets[index][a.id][1]+' · 拖动摆放，点右侧图案添加。':'点图案添加文创'
  if(innerWidth<800&&a)status.textContent=sets[index][a.id][1]+' · 拖动摆放，点图案添加。'
  schedule()
 }
 function restore(arr){
  layers.length=0
  for(const [id,x,y,s,angle] of arr)layers.push({id,x,y,s,angle})
  select(layers.at(-1))
 }
 async function toggle(i){
  const req=++ticket
  usable=false;index=i;grab=null;focus=null;layers.length=0
  setsDOM.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  q('#snapDesk').disabled=size.disabled=turn.disabled=q('#emptyOne').disabled=q('#restoreAll').disabled=true
  status.textContent='正在取出文创…'
  const list=q('.objectList')
  list.innerHTML=sets[i].map(([key,title],n)=>'<button disabled data-object="'+n+'" aria-label="添加'+title+'" title="'+title+'">'+art(key)+'</button>').join('')
  try{
   await Promise.all(['art7',...sets[i].map(a=>a[0])].map(async k=>{if(!loaded.has(k))loaded.set(k,await printable(k))}))
  }catch{if(req===ticket)status.textContent='图片未载入，点击上方场景重试。';return}
  if(req!==ticket||!view.open)return
  drawBackground(i);usable=true
  const saved=scenes[i]||readCache('workshop'+i,null)
  const valid=Array.isArray(saved)&&saved.length<=16&&saved.every(a=>Array.isArray(a)&&a.length===5&&a.every(Number.isFinite)&&sets[i][a[0]]&&a[3]>=.5&&a[3]<=1.55)
  restore(valid?saved:defaults[i])
  for(const b of list.children)b.onclick=()=>{
   if(!usable)return
   if(layers.length>=16){status.textContent='已经有 16 件了，先移除一件吧。';return}
   const item={id:+b.dataset.object,x:550+layers.length*163%191,y:360+layers.length*39%118,s:1,angle:0}
   layers.push(item);select(item);remember();foley('clasp',1.22,.57)
  }
  for(const b of list.children)b.disabled=false
  q('#restoreAll').disabled=q('#snapDesk').disabled=false
 }
 function local(e){
  const box=board.getBoundingClientRect()
  return [(e.clientX-box.left)*1200/box.width,(e.clientY-box.top)*780/box.height]
 }
 board.onpointerdown=e=>{
  if(!usable||!e.isPrimary||e.button)return
  let [x,y]=local(e),item=layers.slice().reverse().find(a=>{
   const dx=x-a.x,dy=y-a.y,r=-a.angle*Math.PI/180
   return Math.abs(dx*Math.cos(r)-dy*Math.sin(r))<=a.w/2+7&&Math.abs(dx*Math.sin(r)+dy*Math.cos(r))<=a.h/2+7
  })
  if(!item){select(null);return}
  board.setPointerCapture(e.pointerId);grab={id:e.pointerId,item,x:x-item.x,y:y-item.y}
  layers.splice(layers.indexOf(item),1);layers.push(item);select(item)
 }
 board.onpointermove=e=>{if(e.pointerId!==grab?.id)return;let [x,y]=local(e);grab.item.x=x-grab.x;grab.item.y=y-grab.y;schedule()}
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{if(grab?.id===e.pointerId){grab=null;paint();remember()}}
 board.onkeydown=e=>{
  if(!focus)return
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key]
  if(dir){e.preventDefault();focus.x+=dir[0]*9;focus.y+=dir[1]*9;paint();remember()}
 }
 size.oninput=turn.oninput=()=>{if(focus){focus.s=+size.value/100;focus.angle=+turn.value;schedule()}}
 size.onchange=turn.onchange=remember
 q('#emptyOne').onclick=()=>{if(!focus)return;layers.splice(layers.indexOf(focus),1);select(layers.at(-1));remember()}
 q('#restoreAll').onclick=()=>{restore(defaults[index]);remember()}
 q('#snapDesk').onclick=async()=>{if(usable){grab=null;paint();try{deliver(await canvasPNG(board),index?'桃作伴·我的冰箱.png':'桃作伴·我的书桌.png')}catch{status.textContent='保存失败，请重试。'}}}
 setsDOM.forEach((b,i)=>b.onclick=()=>{if(i!==index||!usable)toggle(i)})
 view.addEventListener('close',()=>{ticket++;cancelAnimationFrame(frame);loaded.clear()})
 toggle(first)
}


// Angled paper and labels use the same print as the selected item in the studio.
function compareSheet(id,v,label){
 const [paper,built]={gift:['giftface','gift'],bag:['bagnet','bag'],carton:['net','box'],bottle:['label','glass']}[id]
 const model=id==='bottle'?'<div class="glass">'+art('glass')+'<canvas width="600" height="570"></canvas></div>':art(built+v,'sheetImg',label+'成品')
 const view=deskDialog('showPair','展开图与成品对照','<h2 class="display">'+label+'</h2><div class="pairFrame"><div>'+art(paper+v,'sheetImg',label+'展开图')+'</div><div class="builtSheet">'+model+'</div><i>'+icon('compare')+'</i></div><div class="blendBar"><button>展开图</button>'+range('mixture',0,100,50,'展开图占比')+'<button>成品图</button></div>')
 const stage=view.querySelector('.pairFrame'),bar=view.querySelector('input')
 if(id==='bottle'){
  const source=stage.querySelector('.sheetImg'),g=stage.querySelector('canvas').getContext('2d')
  source.decode().then(()=>{
   for(let x=0;x<600;x++){
    let p=(x+.5)/300-1,q=.566+Math.asin(p)/(2*Math.PI),bend=Math.sqrt(1-p*p)
    g.drawImage(source,(q-.012)/.976*source.naturalWidth,0,Math.max(1.35,source.naturalWidth*.0008),source.naturalHeight,x,15*bend,1.3,543+11*bend)
   }
  }).catch(()=>{if(view.open)view.close()})
 }
 function set(x){
  const n=clamp(Math.round(x),0,100)
  bar.value=n;bar.setAttribute('aria-valuetext','展开图 '+n+'%，成品图 '+(100-n)+'%')
  stage.style.setProperty('--divide',n+'%')
 }
 const [l,r]=view.querySelectorAll('.blendBar button')
 l.onclick=()=>set(100);r.onclick=()=>set(0)
 bar.oninput=()=>set(+bar.value)
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button)return
  stage.setPointerCapture(e.pointerId)
  const rect=stage.getBoundingClientRect()
  stage.onpointermove=a=>{if(a.pointerId===e.pointerId)set((a.clientX-rect.x)*100/rect.width)}
  stage.onpointermove(e)
 }
 stage.onlostpointercapture=()=>stage.onpointermove=null
 set(50)
}
function detailTools(id,v,title,select){
 const info=$('#about')
 if(['gift','bottle','bag','carton'].includes(id)){
  info.insertAdjacentHTML('beforeend','<div class="additions">'+btn('seeBoth','滑动对比','compare','')+'</div>')
  handler('seeBoth',()=>compareSheet(id,v,title))
 }else if(id==='book'){
  const toolbar=document.createElement('div')
  toolbar.className='additions';info.append(toolbar)
  function sync(){
   const saved=readCache('page',-1),mark=Number.isInteger(saved)?saved:-1,active=mark===v
   toolbar.innerHTML=btn('clipPage',active?'取下书签':'夹在这页','ribbon','')+(mark>=0&&mark<catalog.book.variants.length&&!active?btn('turnBack','回第 '+(mark+1)+' 页','turn',''):'')
   $('#clipPage').setAttribute('aria-pressed',String(active));$('#figure').classList.toggle('hasRibbon',active)
   handler('clipPage',()=>{store('page',active?-1:v);foley('paper',1.25,.84);sync();$('#clipPage').focus({preventScroll:true})})
   handler('turnBack',()=>select(mark))
  }
  sync()
 }else if(id==='magnet'){
  info.insertAdjacentHTML('beforeend','<div class="additions">'+btn('wallArt','布置冰箱','photo','')+'</div>')
  handler('wallArt',()=>tableWorkshop(1))
 }
}
function shower(cv,initial){
 const stage=cv.parentNode,weather=pageCanvas(10,10),g=weather.getContext('2d')
 weather.className='shower';weather.setAttribute('aria-hidden','true')
 stage.append(weather)
 stage.insertAdjacentHTML('beforeend','<div class="additions rainToggle">'+btn('showRain','试试下雨','rain','')+'</div>')
 const button=$('#showRain')
 button.setAttribute('aria-pressed','false')
 let on=false,inView=false,spread=initial,width=0,height=0,frame=0,last=0,scale=0,alive=true
 const drops=Array.from({length:compactView.matches?58:123},(_,i)=>({x:Math.random(),y:Math.random(),v:.45+Math.random()*.68,l:5+i%13}))
 function setSize(){
  width=stage.clientWidth;height=stage.clientHeight;scale=cv.clientHeight/1450
  weather.width=width*1.5;weather.height=height*1.5
  g.setTransform(1.5,0,0,1.5,0,0);refresh()
 }
 function paint(t){
  if(!on||!alive||!inView||document.hidden)return
  frame=0;let dt=lessMotion.matches?0:Math.min(.045,(t-last)/1000);last=t
  g.clearRect(0,0,width,height)
  const m=spread/100,span=.107+.893*Math.sin(m*1.35)/Math.sin(1.35)
  const radius=636*span*scale,top=(height-1450*scale)/2+156*scale,fall=Math.sqrt(785**2-(625*span)**2)*scale
  g.lineCap='round'
  for(let i=0;i<drops.length;i++){
   let d=drops[i];d.y+=dt*d.v;d.x-=dt*.055
   if(d.y>1.04){d.y=-.04;d.x=Math.random()}
   if(d.x<0)d.x+=1
   const x=d.x*width,y=d.y*height,r=Math.abs(x-width/2)/radius
   const hit=r<1&&y>top+fall*(1-Math.sqrt(1-r*r))
   if(hit&&m>.22)continue
   g.beginPath();g.strokeStyle=i%3?'#fffef1b3':'#41879570';g.lineWidth=i%3?1.7:1.1;g.moveTo(x,y);g.lineTo(x-1.6,y+d.l);g.stroke()
  }
  if(!lessMotion.matches)frame=requestAnimationFrame(paint)
 }
 function refresh(){
  cancelAnimationFrame(frame);frame=0
  if(on&&inView&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 const bounds=new ResizeObserver(setSize),io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()})
 bounds.observe(stage);io.observe(stage)
 document.addEventListener('visibilitychange',refresh);lessMotion.addEventListener('change',refresh)
 button.onclick=()=>{
  on=!on;stage.classList.toggle('drizzling',on);button.setAttribute('aria-pressed',String(on))
  button.innerHTML=icon('rain')+(on?'停雨':'试试下雨');weather.hidden=!on;refresh()
 }
 return {set(x){spread=x;if(lessMotion.matches)refresh()},close(){alive=false;stage.classList.remove('drizzling');bounds.disconnect();io.disconnect();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',refresh);lessMotion.removeEventListener('change',refresh)}}
}

