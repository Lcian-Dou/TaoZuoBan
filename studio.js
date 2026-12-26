// A classic script can supply the images on file: without cross-origin canvas reads.
let localLibrary
window.peachSource=async n=>{
 if(typeof images!=='undefined')return images[n]
 if(location.protocol!=='file:')return 'media/'+n+'.webp'
 if(!window.peachFiles){
  if(!localLibrary)localLibrary=new Promise((resolve,reject)=>{
   const el=document.createElement('script')
   el.onload=()=>{if(window.peachFiles)resolve();else el.onerror()}
   el.onerror=()=>{localLibrary=null;el.remove();reject(new Error('offline library'))}
   el.src='local-art.js';document.head.append(el)
  })
  await localLibrary
 }
 return window.peachFiles[n]
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const mod=(a,b)=>(a%b+b)%b
const btn=(id,text,ic='',cl='primary')=>'<button id="'+id+'" class="'+cl+'">'+(ic?icon(ic):'')+text+'</button>'
const range=(id,a,b,value,name)=>'<input type="range" aria-label="'+name+'" min="'+a+'" max="'+b+'" value="'+value+'" id="'+id+'">'
function handler(id,f){let el=document.getElementById(id);if(el)el.onclick=f}
function bindDrag(el,fn,up=()=>{}){
 el.onpointerdown=e=>{if(e.button!==0)return;e.stopPropagation();el.setPointerCapture(e.pointerId)
 let x=e.clientX,y=e.clientY,b=el.getBoundingClientRect()
 el.onpointermove=f=>fn((f.clientX-x)/b.width,(f.clientY-y)/b.height,f,b)
 el.onpointercancel=el.onpointerup=f=>{
   el.onpointermove=null;el.onpointercancel=el.onpointerup=null
   if(f.type==='pointercancel'){fn(0,0,f,b);return}
   up((f.clientX-x)/b.width,(f.clientY-y)/b.height)
 }
 }
}
let level=1,ox=0,oy=0,held
const pan=$('#panSurface'),touchPoints=new Map()
function moveZoom(z=level,x=ox,y=oy){
 level=clamp(z,1,5)
 let w=pan.clientWidth*(level-1)/2,h=pan.clientHeight*(level-1)/2
 ox=clamp(x,-w,w);oy=clamp(y,-h,h)
 $('#percent').textContent=Math.round(level*100)+'%'
 pan.classList.toggle('canPan',level>1)
 if(held){
  if(held.querySelector('.still,.readingPage')){
    held.style.width=held.style.height=(level*100)+'%'
    held.style.transform='translate('+Math.round(ox-w)+'px,'+Math.round(oy-h)+'px)'
  }else held.style.transform='translate('+ox+'px,'+oy+'px) scale('+level+')'
 }
}
function magnify(z,x,y,dx=0,dy=0){
 const rect=pan.getBoundingClientRect(),ratio=clamp(z,1,5)/level
 let mx=x-rect.left-rect.width/2,my=y-rect.top-rect.height/2
 moveZoom(z,mx+(ox-mx)*ratio+dx,my+(oy-my)*ratio+dy)
}
function big(){
 held=$('#figure');$('#view').prepend(held)
 zoom.style.background=getComputedStyle($('#stage')).backgroundColor
 zoom.showModal();moveZoom(1,0,0);pan.focus({preventScroll:true})
}
function restoreFigure(){
 touchPoints.clear();pan.classList.remove('dragging')
 if(held){
   held.style.transform=held.style.width=held.style.height=''
   if($('#stage')&&!$('#stage #figure'))$('#stage').insertBefore(held,$('#stage > .fav'))
   else held.remove()
   held=null
 }
}
zoom.onclose=()=>{if(!zoom.open)restoreFigure()}
function fingers(){
 const [a,b]=touchPoints.values()
 return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))]:[a.x,a.y,1]
}
pan.onpointerdown=e=>{
 if(e.button!==0||touchPoints.size>=2)return
 pan.setPointerCapture(e.pointerId)
 touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY});pan.classList.add('dragging')
}
pan.onpointermove=e=>{
 if(!touchPoints.has(e.pointerId))return
 let [x,y,d]=fingers()
 touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY})
 let [nx,ny,nd]=fingers()
 if(touchPoints.size===1)moveZoom(level,ox+nx-x,oy+ny-y)
 else magnify(level*nd/d,x,y,nx-x,ny-y)
}
pan.onpointerup=pan.onpointercancel=pan.onlostpointercapture=e=>{
 touchPoints.delete(e.pointerId)
 if(!touchPoints.size)pan.classList.remove('dragging')
}
pan.onwheel=e=>{
 e.preventDefault()
 let dy=e.deltaY*(e.deltaMode===1?16:1)
 magnify(level*Math.exp(-clamp(dy*(e.ctrlKey?.008:.002),-.35,.35)),e.clientX,e.clientY)
}
pan.ondblclick=e=>magnify(level>1?1:2.2,e.clientX,e.clientY)
zoom.onkeydown=e=>{
 const dir={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
 if(dir){e.preventDefault();moveZoom(level,ox+dir[0]*64,oy+dir[1]*64)}
 else if(['+','=','-','0'].includes(e.key)){
   e.preventDefault();moveZoom(e.key==='0'?1:level*(e.key==='-'?.8:1.25))
 }
}
zoom.ondragstart=e=>e.preventDefault()
const zoomClose=zoom.querySelector('.float')
zoomClose.addEventListener('touchend',e=>{
 e.preventDefault();if(zoom.open)zoom.close()
},{passive:false})
window.addEventListener('resize',()=>{if(zoom.open)moveZoom()})
$$('[data-factor]').forEach(t=>t.onclick=()=>moveZoom(level*+t.dataset.factor));$('#percent').onclick=()=>moveZoom(1,0,0)
function studio(t,start,saved){
 const {id,group,variants:names,views,title,info,desc,color}=t
 let journey=id==='shop'||id==='market',three=(id==='market'&&!location.hash.endsWith('/album'))||(id==='shop'&&location.hash.endsWith('/tour')),v=clamp(start,0,names.length-1),u=0,turn=0,bagDetail=0,opened=false,part=0,rot=0,umbrella=100,book=100,bookpg=0,cup=0,working=false,visibleUI=true,cleanup=()=>{},frame
 let locationState=saved?.location||(location.hash.endsWith('/tour')?{zone:0,guided:true}:{}),foldPos=v*50
 if(saved){
   ;({v,u,three,turn,bagDetail,opened,part,rot,umbrella,book,bookpg,cup,foldPos}=saved)
 }
 trail.capture=()=>({v,u,three,turn,bagDetail,opened,part,rot,umbrella,book,bookpg,cup,foldPos,location:{zone:locationState.zone,guided:locationState.guided,camera:locationState.track?.()||locationState.camera}})
 main.dataset.product=id
 let siblings=all.filter(a=>a.group===group),index=siblings.indexOf(t)
 let back=group==='app'?'home':group,other=siblings[(index+1)%siblings.length]
 main.innerHTML=exhibitLandscape(group)+'<section class="wrap space"><div class="crumb"><a href="#home">展厅首页</a>'+icon('right')+(group==='app'?'':'<a href="#'+back+'">'+sections[group]+'</a>'+icon('right'))+'<b>'+title+'</b></div><div class="studio"><div class="panel"><div id="stage" style="--bg:'+color+'">'+(!['shop','market','truck'].includes(id)?stageScene(id):'')+'<div id="figure"></div>'+heart(id)+'<button class="float expand" aria-label="放大查看" id="big">'+icon('zoom')+'</button></div><div id="orbitSwitch"></div><div id="controls"></div></div><section class="copy"><div class="kicker">'+bloom+sections[group]+'</div><h1>'+title+'</h1><div id="choices"></div><div id="modes"></div><div id="about"></div></section></div><div class="steps"><a class="more" href="#all">'+icon('grid')+' 全部展品</a>'+(siblings.length>1?'<a class="more" href="#show/'+other.id+'">下一件 · '+other.title+icon('right')+'</a>':'<a class="more" href="#home">回到展厅</a>')+'</div></section>'
 handler('big',big)
 function tabs(labels,chosen,k){return '<div class="pills">'+labels.map((n,i)=>'<button class="'+(chosen===i?'sel':'')+'" data-'+k+'="'+i+'" aria-pressed="'+(i===chosen)+'">'+n+'</button>').join('')+'</div>'}
 function select(i){
 if(i===v)return
 if(['book','calendar','poster','member','price','coupon','fold'].includes(id))foley('paper',id==='calendar'?1:1.15,id==='calendar'?1:.71)
 if(id==='charm')foley('charm',1+i*.06,.9)
 v=i;if(id==='fold')foldPos=v*50;opened=false;working=false;bagDetail=0
 if(id==='tote'&&i!==0&&u===2)u=0
 refresh()
 }
 function tween(from,to,fn,d=580){
 cancelAnimationFrame(frame);let start=performance.now()
 const step=now=>{let a=clamp((now-start)/d);fn(from+(to-from)*(.5-.5*Math.cos(Math.PI*a)));if(a<1)frame=requestAnimationFrame(step)}
 frame=requestAnimationFrame(step)
 }
 function stepper(text,left='上一款',right='下一款'){
 return btn('prev',left,'','secondary')+'<b class="counter">'+text+'</b>'+btn('next',right)
 }
 function shift(step){select(mod(v+step,names.length))}
 if(id==='charm'){
   // Keep one listener set across switches between variants and models.
   const mount=$('#figure')
   let spin=null
   mount.addEventListener('pointerdown',e=>{
    spin=three&&e.isPrimary&&!e.button&&e.target.matches('canvas')?{pointer:e.pointerId,x:e.clientX,y:e.clientY}:null
   })
   mount.addEventListener('pointermove',e=>{
    if(!three||!spin||e.pointerId!==spin.pointer||!e.buttons)return
    if(Math.hypot(e.clientX-spin.x,e.clientY-spin.y)>14){foley('charm',1+v*.06,.86);spin=null}
   })
   for(const name of ['pointerup','pointercancel','lostpointercapture'])mount.addEventListener(name,()=>spin=null)
   $('#modes').addEventListener('click',e=>{if(three&&e.target.closest('[data-angle]'))foley('clink',1+v*.04,.64)})
 }
 function refresh(){
 cleanup();cleanup=()=>{};cancelAnimationFrame(frame)
 let valid=id==='tote'&&v!==0?views.slice(0,2):views
 $('#choices').innerHTML='<h3>'+(id==='app'?'界面导航':id==='calendar'?'选择月份':id==='bottle'||id==='carton'?'选择系列':'选择款式')+'</h3>'+tabs(names,v,'variant')
 $('#modes').innerHTML=valid.length<2?'':'<h3>展示方式</h3>'+tabs(valid,u,'mode')
 $('#about').innerHTML='<h3>'+names[v]+'</h3><p>'+(Array.isArray(desc)?desc[v]:desc)+'</p><div class="spec">'+info+'</div>'
 $$('[data-variant]').forEach(b=>b.onclick=()=>select(+b.dataset.variant))
 $$('[data-mode]').forEach(b=>b.onclick=()=>{u=+b.dataset.mode;refresh()})
 let fig=$('#figure'),c=$('#controls')
 fig.className=id+' mode'+u;fig.innerHTML='';c.innerHTML=''
 detailTools(id,v,names[v],select)
 if(id==='charm')handMotion.watch()
 const draw=n=>fig.innerHTML=art(n,'still',title+' · '+names[v]+' · '+valid[u])
 function modes(a,b){
 c.innerHTML=btn('switchMode',u?b:a,'turn')
 handler('switchMode',()=>{u=+!u;refresh()})
 }
 let sw=$('#orbitSwitch')
 if(id==='book'){
 $('#choices').innerHTML='<h3>目录</h3><select class="indexSelect" aria-label="选择宣传册页面">'+names.map((a,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+String(i+1).padStart(2,'0')+'　'+a+'</option>').join('')+'</select>'
 $('.indexSelect').onchange=e=>select(+e.target.value)
 }
 if(group==='decks'||id==='fold')$('#choices h3').textContent=id==='fold'?'折叠方式':'选择款式'
 if(journey){
 $('#choices h3').textContent='空间图集'
 if(three)$('#choices').innerHTML=''
 }

 sw.innerHTML='<button class="modelToggle '+(three?'sel':'')+'" aria-pressed="'+three+'">'+icon(three?'grid':'box')+(journey?(three?'返回图集':id==='shop'?'走进小店':'3D 逛市集'):three?'返回平面体验':'360° 实体模型')+'</button>'
 sw.firstChild.onclick=()=>{three=!three;refresh()}
 if(three&&journey){
 fig.className='modelStage walking';$('#big').hidden=true
 cleanup=startTour(fig,c,id,refresh,()=>{three=false;refresh()},locationState)
 return
 }
 if(three){
 $('#modes').innerHTML='<h3>快速查看</h3><div class="pills">'+['正面','背面','左侧','右侧','顶部','底部'].map((n,i)=>'<button data-angle="'+i+'">'+n+'</button>').join('')+'</div><p class="hint">左右拖动看四周，上下拖动看顶底。用滚轮或双指缩放。</p>'
 if(id==='badge')$('#modes').insertAdjacentHTML('beforeend',btn('tickDial','转动状态盘','turn','secondary'))
 if(id==='calendar'||id==='app')$('#modes').insertAdjacentHTML('beforeend',btn('orbitNext',id==='app'?'下一屏':v===5?'重新叠放':'抽走一张','right','secondary'))
 $('#about').insertAdjacentHTML('beforeend','<p class="modelNote">根据设计稿搭建的三维示意。未绘制的背面、底面和内部结构以简化材质呈现。</p>')
 fig.className='modelStage';$('#big').hidden=true
 c.innerHTML=btn('auto','自动旋转')+'<div class="slide">'+range('scale',55,240,100,'缩放模型')+'</div>'+btn('origin','回正','','secondary')
 cleanup=window.peachOrbit(fig,id,v,{turn,u,spread:umbrella,retry:refresh},$('#scale'),$('#auto'),$('#origin'))
 if(id==='umbrella'){
   $('#modes').insertAdjacentHTML('beforeend','<div class="canopyBar">'+btn('canopyMove','','umbrella','secondary')+range('canopyDial',0,100,umbrella,'立体雨伞开合幅度')+'</div>')
   const lever=$('#canopyDial'),button=$('#canopyMove')
   let goal=null
   function tilt(x){umbrella=x;lever.value=x;button.innerHTML=icon('umbrella')+(x>50?'收起雨伞':'撑开雨伞')}
   tilt(umbrella)
   function spread(x){tilt(x);cleanup.spread?.(x)}
   lever.oninput=()=>{cancelAnimationFrame(frame);goal=null;spread(+lever.value)}
   lever.onchange=()=>foley('canopy',umbrella>50?1.12:.9)
   button.onclick=()=>{
    const end=(goal??umbrella)>50?0:100;goal=end;foley('canopy',end?1:.86)
    tween(umbrella,end,x=>{spread(x);if(Math.abs(end-x)<.01)goal=null},lessMotion.matches?1:760)
   }
 }
 $$('[data-angle]').forEach(b=>b.onclick=()=>cleanup.angle?.(+b.dataset.angle))
 handler('tickDial',()=>{if(cleanup.tickDial){foley('dial');cleanup.tickDial(++turn)}})
 handler('orbitNext',()=>shift(1))
 return
 }
 $('#big').hidden=false
 if(journey||id==='truck'){
 let img=id==='shop'?[10,7,5,8,4,11][v]:id==='market'?[17,19,18,21,6,22][v]:u?[12,14][v]:[15,13][v]
 draw('place'+img)
 c.innerHTML=btn('prev','上一张','','secondary')+btn('visit',journey?id==='shop'?'进店探索':'探索市集':u?'看实景':'看四视图',journey?'grid':'turn')+btn('next','下一张','','secondary')
 handler('prev',()=>shift(-1));handler('next',()=>shift(1))
 handler('visit',()=>{if(journey)three=true;else u=1-u;refresh()})
 if(journey)fig.querySelector('img').onclick=()=>$('#visit').click()
 }
 if(group==='decks'){
 let pile=Array.from({length:3},(_,i)=>mod(v+i,names.length))
 fig.innerHTML='<button class="deck" aria-label="换下一张">'+pile.reverse().map((j,i)=>'<span class="cardLayer l'+i+'">'+art(id+j+(u?'b':''),'',names[j])+'</span>').join('')+'</button>'
 c.innerHTML=btn('prev','上一张','','secondary')+btn('reverse',u?'看正面':'看背面','turn')+btn('next','下一张','','secondary')
 let swap=i=>{
 const b=$('.deck .l2').cloneNode(true);shift(i);$('.deck').appendChild(b)
 let a=b.animate([{opacity:1,transform:'none'},{opacity:.8,transform:'translateX('+(40*i)+'%) rotate('+(10*i)+'deg)'},{opacity:0,transform:'translateX('+(67*i)+'%) scale(.95)'}],{duration:330,easing:'ease-out'})
 a.onfinish=()=>b.remove()
 }
 $('.deck').onclick=()=>swap(1)
 handler('prev',()=>swap(-1));handler('next',()=>swap(1))
 handler('reverse',()=>{let a=$('.deck .l2').cloneNode(true);u=+!u;refresh();$('.deck').append(a)
 a.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:145,fill:'both'}).onfinish=()=>a.remove()
 $('.deck .l2').animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],{delay:145,duration:165,fill:'backwards'})})
 $$('[data-mode]').forEach(b=>b.onclick=()=>{if(+b.dataset.mode!==u)$('#reverse').click()})
 }
 if(id==='book'||id==='poster'){
 let book=id==='book'
 fig.innerHTML='<button class="readingPage" aria-label="点击左侧往前翻，右侧往后翻">'+art(id+v,'',names[v])+'</button>'
 c.innerHTML=stepper(v+1+' / '+names.length,book?'上一页':'上一张',v===names.length-1?'回到开头':book?'下一页':'下一张')
 let change=dir=>{
 let el=fig.querySelector('img').cloneNode();shift(dir)
 let now=fig.querySelector('.readingPage');el.className='leaflet';now.append(el)
 let a=el.animate([{transform:'perspective(1200px) rotateY(0)',opacity:1},{transform:'perspective(1200px) rotateY('+(-dir*88)+'deg)',opacity:.15}],{duration:book?390:270,easing:'ease-in-out'})
 el.style.transformOrigin=dir>0?'left center':'right center';a.onfinish=()=>el.remove()
 }
 handler('prev',()=>change(-1));handler('next',()=>change(1))
 let page=$('.readingPage'),init=0,moved=false
 page.onclick=e=>{if(!moved)change(e.detail&&e.clientX<page.getBoundingClientRect().left+page.clientWidth*.4?-1:1);moved=false}
 page.onpointerdown=e=>{init=e.clientX;moved=false;page.setPointerCapture(e.pointerId)}
 page.onpointerup=e=>{if(Math.abs(init-e.clientX)>38){moved=true;change(Math.sign(init-e.clientX))}}
 }
 if(id==='fold'){
 // Crop at the printed hinges on each sheet. A folded wing reveals the opposite outer panel.
 const cuts=[[0,.364,.688,1],[0,.325,.645,1]]
 let p=cuts[u],mid=p[2]-p[1],left=p[1],right=1-p[2]
 function face(f,i){
   let a=cuts[f][i],width=cuts[f][i+1]-a
   return '<span class="paperFace f'+f+'"><span style="width:'+100/width+'%;left:'+(-100*a/width)+'%">'+art('fold'+f)+'</span></span>'
 }
 function wing(i){
   return '<span class="wing '+(i?'last':'first')+'" style="width:'+((i?right:left)*100/mid)+'%">'+face(u,i)+face(1-u,2-i)+'</span>'
 }
 fig.innerHTML='<button class="foldWrap" aria-label="点击逐扇展开三折页" style="aspect-ratio:'+(u?'2050/953':'2050/980')+'"><span class="trifold" style="left:'+p[1]*100+'%;width:'+mid*100+'%">'+face(u,1)+wing(0)+wing(2)+'</span><span class="fullSheet paperFace f'+u+'">'+art('fold'+u)+'</span><span class="closedFold">'+(u?'<span class="rearSheets">'+face(0,0)+face(1,1)+'</span>':art('fold2'))+'</span></button>'
 c.innerHTML=btn('prev','收一扇','','secondary')+btn('reverse',u?'看内面':'看外面','turn','secondary')+btn('next','展开一扇')+'<label class="foldRange"><span>合拢</span>'+range('unfoldPaper',0,100,foldPos,'展开三折页')+'<span>摊平</span></label>'
 let wrap=fig.firstChild,sheet=wrap.querySelector('.trifold'),slider=$('#unfoldPaper')
 wrap.prepend(wrap.querySelector('.fullSheet'))
 let notes=['点一下折页打开第一扇，也可以拖动下方滑条，慢慢展开桃园。','沿第二道折线继续展开，看看藏在折页里面的内容。',u?'从左到右是品牌封面、酸甜正好和桃乡风味。点击「看内面」阅读食用搭配。':'从左到右是食用搭配、品牌故事和产品系列。点击「看外面」翻看另一侧。']
 function label(i){
   v=i
   let labels=foldPos===0?['封面','封底']:['内面','外面']
   $('#reverse').innerHTML=icon('turn')+'看'+labels[1-u]
   $$('[data-mode]').forEach((el,i)=>el.textContent=labels[i])
   wrap.className='foldWrap foldStep'+v
   $('#prev').disabled=foldPos===0
   $('#next').textContent=foldPos===100?'合拢':foldPos>=50?'再展开一扇':'展开一扇'
   wrap.setAttribute('aria-label',$('#next').textContent)
   let partial=foldPos%50!==0
   $('#about h3').textContent=partial?'展开 '+foldPos+'%':names[v]
   $('#about p').textContent=partial?'继续拖动滑条调整折角，或点击「'+$('#next').textContent+'」。':notes[v]
   $$('[data-variant]').forEach((b,j)=>{b.classList.toggle('sel',j===v);b.setAttribute('aria-pressed',String(j===v))})
 }
 function pose(amount){
   let a=clamp(amount/50),b=clamp((amount-50)/50),l=u?b:a,r=u?a:b
   let closed=amount<=.01,open=amount>=99.99
   sheet.style.visibility=closed||open?'hidden':'visible'
   wrap.querySelector('.fullSheet').style.opacity=open?1:0
   wrap.querySelector('.closedFold').style.opacity=closed?1:0
   const folded=(1-a)*.26+(1-b)*.05
   let center=-(left-right)/2+(left*l-right*r)/2
   sheet.style.transform='translateX('+(100*center/mid)+'%) scale('+(1+folded)+')'
   for(let [name,t,sign] of [['.first',l,1],['.last',r,-1]]){
     const pane=sheet.querySelector(name)
     pane.style.transform='rotateY('+((u?-1:1)*sign*(1-t)*178.3)+'deg)'
     pane.style.setProperty('--shade',Math.sin(t*Math.PI)*.2+.04*(1-t))
   }
   slider.value=Math.round(amount)
   slider.setAttribute('aria-valuetext',closed?'已合拢':open?'已摊平':'展开 '+slider.value+'%')
 }
 function fold(i){
   if(i*50!==foldPos)foley('paper',1.1,.8)
   let before=+slider.value
   foldPos=i*50;label(i)
   if(lessMotion.matches||before===foldPos){cancelAnimationFrame(frame);pose(foldPos)}
   else tween(before,foldPos,pose,Math.abs(before-foldPos)>50?840:510)
 }
 function reverse(side){
   if(side===u)return
   u=side;refresh()
   if(!lessMotion.matches)fig.firstChild.animate([{transform:'perspective(850px) rotateY('+(side?-83:83)+'deg)'},{transform:'none'}],{duration:360,easing:'ease-out'})
 }
 slider.onchange=()=>foley('paper',1.16,.65)
 slider.oninput=()=>{cancelAnimationFrame(frame);foldPos=+slider.value;label(Math.round(foldPos/50));pose(foldPos)}
 handler('prev',()=>fold(foldPos>50?1:0));handler('next',()=>fold(foldPos===100?0:foldPos>=50?2:1))
 handler('reverse',()=>reverse(1-u))
 wrap.onclick=()=>{if(!zoom.open)$('#next').click()}
 $$('[data-mode]').forEach(b=>b.onclick=()=>reverse(+b.dataset.mode))
 $$('[data-variant]').forEach(b=>b.onclick=()=>fold(+b.dataset.variant))
 label(v);pose(foldPos)
 }
 if(id==='gift'){
 if(u){draw((u===1?'giftface':'giftrear')+v);c.innerHTML=btn('netFlip',u==1?'翻到背面':'翻到正面','turn');handler('netFlip',()=>{u=3-u;refresh()})}
 else{
 fig.innerHTML='<div class="lift '+(opened?'open':'')+'">'+art('tray'+v,'tray','内托与双瓶')+art('gift'+v,'lid',names[v])+'</div>'
 c.innerHTML=btn('lid',opened?'合上礼盒':'打开礼盒','box')+btn('flat','查看展开图','','secondary')
 handler('flat',()=>{u=1;refresh()})
 handler('lid',()=>{foley('box',opened?1.18:.95);opened=!opened;$('.lift').classList.toggle('open',opened);$('#lid').innerHTML=icon('box')+(opened?'合上礼盒':'打开礼盒')})
 $('.lift').onclick=()=>$('#lid').click()
 }
 }
 if(id==='carton'||id==='bottle'){
 if(id==='carton'){draw((u?'net':'box')+v);modes('展开纸盒','查看实体')}
 else if(u){draw('label'+v);modes('展开瓶贴','回到瓶身')}
 else{
 fig.innerHTML='<div class="glass">'+art('glass','','玻璃瓶')+'<canvas width="600" height="570"></canvas></div>'
 c.innerHTML='<div class="slide"><span>转动瓶身</span>'+range('rot',-180,180,rot,'转动瓶身')+'<output>'+rot+'°</output></div>'+btn('reset','回正','','secondary')
 const a=new Image(),cv=$('.glass canvas'),g=cv.getContext('2d'),paper=document.createElement('canvas')
 let scheduled=0
 function queuePaint(r){rot=clamp(Math.round(r),-180,180);if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;paint(rot)})}
 function paint(r){
 rot=clamp(Math.round(r),-180,180);$('#rot').value=rot;$('output').textContent=rot+'°'
 if(!a.naturalWidth)return
 g.clearRect(0,0,600,570)
 for(let x=0;x<600;x++){
 let p=(x+.5)/300-1,angle=Math.asin(p),q=mod(.566+angle/(2*Math.PI)+rot/360,1),bend=Math.sqrt(1-p*p)
 if(q>.988||q<.012)continue
 let sx=(q-.012)/.976*paper.width
 g.drawImage(paper,sx,0,1.6,paper.height,x,15*bend,1.2,543+11*bend)
 }
 let shade=g.createLinearGradient(0,0,600,0);[[0,'#773a2566'],[.14,'#67320e11'],[.27,'#ffffff55'],[.42,'#ffffff00'],[.73,'#ffffff00'],[1,'#70321d77']].forEach(k=>shade.addColorStop(...k));g.globalCompositeOperation='source-atop';g.fillStyle=shade;g.fillRect(0,0,600,570);g.globalCompositeOperation='source-over'
 }
 a.onload=()=>{
   paper.width=Math.min(a.naturalWidth,1860);paper.height=560
   paper.getContext('2d').drawImage(a,0,0,paper.width,paper.height);queuePaint(rot)
 };a.src='media/label'+v+'.webp';cleanup=()=>{a.onload=null;cancelAnimationFrame(scheduled)}
 $('#rot').oninput=e=>queuePaint(+e.target.value);handler('reset',()=>tween(rot,0,paint))
 let init=rot;bindDrag($('.glass'),x=>queuePaint(init-x*180),()=>init=rot)
 $('.glass').addEventListener('pointerdown',()=>{cancelAnimationFrame(frame);init=rot})
 }
 let cross=id==='carton'?'bottle':'carton'
 $('#about').insertAdjacentHTML('beforeend','<a class="more related" href="#show/'+cross+'/'+v+'">查看配套'+(u||id==='bottle'?catalog[cross].title:'瓶贴与瓶身')+icon('right')+'</a>')
 }
 if(id==='bag'){
 draw(['bag','bagback','bagnet'][u]+v)
 c.innerHTML=btn('flipBag',u===0?'翻到背面':'回到正面','turn')+btn('other','同款礼盒','box','secondary')
 handler('flipBag',()=>{u=u===0?1:0;refresh()});handler('other',()=>location.hash='show/gift/'+v)
 }
 if(id==='badge'){
 let front=[58,66,74,81][v]
 if(u===1){draw(front-1);modes('看背面','翻到正面')}
 else if(u===2){fig.innerHTML='<div class="parts">'+[front,88,front+1,front+2].map((a,i)=>'<div>'+art(a)+'<b>'+['镂空面片','四档转盘','背板','夹扣'][i]+'</b></div>').join('')+'</div>';c.innerHTML=btn('join','组装徽章','turn');handler('join',()=>{u=0;refresh()})}
 else{
 fig.innerHTML='<div class="medal">'+art(88,'wheel','状态转盘')+art(front,'face',names[v])+'</div>'
 c.innerHTML='<div class="statebar"></div>'+btn('go','转一格','turn')
 let el=$('.medal'),wheel=$('.wheel')
 function spin(i,move=true){if(move&&i!==turn)foley('dial',Math.abs(i-turn)>1?.84:1);turn=i;wheel.style.transition=move?'transform .43s cubic-bezier(.2,.78,.28,1.25)':'none';wheel.style.transform='rotate('+i*90+'deg)';$('.statebar').innerHTML=tabs(states,mod(i,4),'state');$$('[data-state]').forEach(b=>b.onclick=()=>{let d=mod(+b.dataset.state-turn,4);spin(turn+(d===3?-1:d))})}
 spin(turn,false);handler('go',()=>spin(turn+1))
 let delta=0,ang
 el.onpointerdown=e=>{let b=el.getBoundingClientRect(),angle=f=>Math.atan2(f.clientY-b.top-b.height/2,f.clientX-b.left-b.width/2);ang=angle(e);el.setPointerCapture(e.pointerId);delta=0
 el.onpointermove=f=>{let a=angle(f);delta+=Math.atan2(Math.sin(a-ang),Math.cos(a-ang))*180/Math.PI;ang=a;wheel.style.transition='none';wheel.style.transform='rotate('+(turn*90+delta)+'deg)'}
 el.onpointerup=el.onpointercancel=f=>{el.onpointermove=null;el.onpointerup=el.onpointercancel=null;spin(f.type==='pointercancel'?turn:turn+(Math.abs(delta)<7?1:Math.round(delta/90)))}
 }
 }
 }
 if(id==='calendar'){
 draw((u===0?115:u===1?103:109)+v)
 c.innerHTML=btn('prev',v?'放回一张':'末张','','secondary')+btn('next',v===5?'重新叠放':u===0?'抽走一张':'下一张','calendar')+btn('flip',u===2?'回到叠景':'翻到背面','turn','secondary')
 function card(d){let el=$('.still').cloneNode();el.className='still fly';shift(d);fig.append(el);let a=el.animate([{transform:'none',opacity:1},{transform:'translateY(-75%) rotate(9deg)',opacity:0}],{duration:460});a.onfinish=()=>el.remove()}
 handler('prev',()=>shift(-1));handler('next',()=>card(1));handler('flip',()=>{u=u===2?0:2;refresh();fig.animate([{transform:'rotateY(-85deg)'},{transform:'rotateY(0)'}],360)})
 bindDrag($('.still'),(x,y)=>$('.still').style.transform='translateY('+clamp(y,-.48,.48)*100+'%)',(x,y)=>{if(y<-.1)card(1);else if(y>.1)shift(-1);else $('.still').style.transform=''})
 }
 if(id==='cup'){
 if(u>1){draw(124+4*v+u-2);c.innerHTML=btn('flat','查看杯身','cup');handler('flat',()=>{u=0;refresh()})}
 else{
 let labels=['整杯','吸管与杯盖','杯身印花','手柄','杯底'],reasons=['拖动滑块，依次放大杯身各个部位。','桃形小装饰连着吸管，杯盖用同色系收边。','正面看角色，背面看连续图案。','大开口手柄从杯盖下方延伸至杯腰。','杯身向下收窄，底部单独绕一圈桃子图案。']
 fig.innerHTML='<div class="drink">'+art(126+v*4+u,'',names[v])+'</div>'
 c.innerHTML=btn('flipcup',u?'看正面':'看背面','turn','secondary')+'<div class="slide">'+range('detail',0,4,part,'杯身分区')+'</div>'+btn('part','下一部位')
 $('#about').insertAdjacentHTML('beforeend','<div id="parts"></div><p id="reason"></p>')
 function focus(i){
 part=i;$('#detail').value=i;$('#parts').innerHTML=tabs(labels,i,'piece')
 $$('[data-piece]').forEach(b=>b.onclick=()=>focus(+b.dataset.piece))
 $('#reason').textContent=reasons[i]
 let [s,x,y]=[[1,0,0],[2.15,6,34],[1.94,8,0],[2.3,-32,2],[2.2,9,-32]][i]
 $('.drink img').style.transform='scale('+s+') translate('+(u?-x:x)+'%,'+y+'%)'
 }
 focus(part);$('#detail').oninput=e=>focus(+e.target.value);handler('part',()=>focus((part+1)%5));handler('flipcup',()=>{u=+!u;refresh()})
 }
 }
 if(id==='case'||id==='tote'||id==='paper'){
 if(id==='case'){draw([27,33,36,30][v]+u);c.innerHTML=btn('swap',u?'装上配件':'取下配件','phone')+btn('single','单看配件','','secondary');handler('swap',()=>{u=+!u;refresh()});handler('single',()=>{u=2;refresh()})}
 if(id==='tote'){if(u==2){draw([19,18,17][bagDetail]);c.innerHTML=tabs(['双瓶分隔','蜜桃收纳袋','收纳步骤'],bagDetail,'detail');$$('[data-detail]').forEach(b=>b.onclick=()=>{bagDetail=+b.dataset.detail;refresh()})}else{draw(7+3*v+u);modes('翻到背面','翻到正面')}}
 if(id==='paper'){draw('paper'+v);c.innerHTML=btn('full','放大细看','zoom');handler('full',big)}
 }
 if(id==='charm'){draw(139+v);c.innerHTML=btn('shake','摇一摇','turn')
 let swing=()=>{if(!lessMotion.matches)fig.querySelector('.still').animate([0,-33,25,-17,12,-8,4,-2,0].map((n,i)=>({transform:'rotate('+n+'deg)',easing:'ease-in-out',offset:i/8})),{duration:2200})}
 const pendant=fig.querySelector('.still')
 let hang
 function flick(){foley('charm',1+v*.06);swing()}
 handler('shake',flick)
 pendant.style.touchAction='pan-y'
 pendant.onpointerdown=e=>{if(!e.isPrimary||zoom.open)return;pendant.setPointerCapture(e.pointerId);pendant.getAnimations().forEach(a=>a.cancel());hang=[e.clientX,e.timeStamp,0,0]}
 pendant.onpointermove=e=>{if(!hang||lessMotion.matches)return;let a=clamp((hang[0]-e.clientX)*.27,-42,42);hang[3]=(a-hang[2])/Math.max(9,e.timeStamp-hang[1]);hang[2]=a;hang[1]=e.timeStamp;pendant.style.transform='rotate('+a+'deg)'}
 pendant.onpointercancel=pendant.onlostpointercapture=pendant.onpointerup=e=>{
   if(!hang)return
   const [,t,a,vx]=hang;hang=null;pendant.style.transform=''
   if(Math.abs(a)<3){if(e.type==='pointerup')flick();return}
   if(e.type==='pointerup')foley('charm',1+v*.06,clamp(.56+Math.abs(a)/75,.56,1.05))
   const end=clamp(a+(e.timeStamp-t<80?vx*60:0),-52,52)
   if(!lessMotion.matches)pendant.animate([a,end,-end*.67,end*.41,-end*.2,end*.09,0].map(r=>({transform:'rotate('+r+'deg)',easing:'ease-in-out'})),{duration:1420})
 };swing()
 cleanup=pendulum(pendant,()=>!!hang)
 motionButton(c)
 }
 if(id==='mat'){
 if(!u){draw(136+v);modes('搭配吸管杯','回到平面图')}
 else{fig.innerHTML='<div class="pair">'+art(136+v,'matbottom')+art(126+cup*4,'matcup')+'</div>';c.innerHTML=tabs(friends.map(n=>n+'杯'),cup,'pair');$$('[data-pair]').forEach(b=>b.onclick=()=>{cup=+b.dataset.pair;refresh()})}
 }

 if(id==='umbrella'){
 if(u){draw(99+2*v);modes('查看伞面','回到开合')}
 else{
 fig.innerHTML='<canvas class="parasol" width="1440" height="1440" aria-label="雨伞开合"></canvas>'
 c.innerHTML='<div class="slide"><span>收起</span>'+range('spread',0,100,umbrella,'雨伞开合幅度')+'<span>撑开</span></div>'+btn('unfold','','umbrella')
 let cv=$('.parasol'),paint=drawParasol(cv,v,umbrella),weather=shower(cv,umbrella)
 let openState
 function open(r){
   umbrella=r;$('#spread').value=r
   if(openState!==(r>50)){openState=r>50;$('#unfold').innerHTML=icon('umbrella')+(openState?'收起雨伞':'撑开雨伞')}
   paint(r);weather.set(r)
 }
 cleanup=()=>{paint.close();weather.close()}
 open(umbrella)
 let target=null,prev=umbrella
 function stopUmbrella(){cancelAnimationFrame(frame);target=null}
 function foldTo(end){
  if(Math.abs(end-umbrella)<.1)return
  target=end;foley('canopy',end?1.06:.86)
  tween(umbrella,end,value=>{open(value);if(Math.abs(end-value)<.01)target=null},lessMotion.matches?1:Math.round(235+490*Math.abs(umbrella-end)/100))
 }
 $('#spread').oninput=e=>{stopUmbrella();open(+e.target.value)}
 $('#spread').onchange=()=>foley('canopy',umbrella>50?1.1:.88)
 handler('unfold',()=>foldTo((target??umbrella)>50?0:100))
 bindDrag(cv,(x,y)=>open(clamp(prev-190*y,0,100)),(x,y)=>{
   if(Math.hypot(x,y)<.018)$('#unfold').click()
   else foldTo(umbrella>50?100:0)
 })
 cv.addEventListener('pointerdown',()=>{prev=umbrella;stopUmbrella()})
 }
 }
 if(id==='bookmark'){
 if(u){draw(u===3?41:43+3*v+u-1);c.innerHTML=btn('read','回到夹页体验','book');handler('read',()=>{u=0;refresh()})}
 else{
 let stories=[['桃园初晴','清晨，桃枝上还挂着露水。小满踮起脚，摘下今天第一颗熟透的桃子。','art17'],['衡湖午后','荷叶随着涟漪轻轻起伏。阴凉的叶子下面，桃桃正做着甜甜的梦。','art27'],['晚饭开席','一盘热饺子端上桌，醋醋捧来小醋坛。忙了一天，大家终于坐在一起。','art42']]
 let [name,story,pic]=stories[bookpg]
 const slip=art(43+v*3,'slip',names[v]+'书签')
 fig.innerHTML='<div class="reading"><div class="openbook"></div>'+slip+'<div class="leaf leftpage"><b>'+name+'</b><p>'+story+'</p>'+art(pic)+'<small>— '+(bookpg*2+1)+' —</small></div><div class="leaf rightpage"><div></div><small>— '+(bookpg*2+2)+' —</small></div><div class="tongue">'+slip+'</div><div class="grip"></div></div>'
 c.innerHTML='<div class="slide"><span>抽出</span>'+range('insert',0,100,book,'书签插入深度')+'<span>夹入</span></div>'+btn('add','','book')+btn('readnext','翻页','','secondary')
 function place(z){book=z;$('#insert').value=z;$('.reading').style.setProperty('--pos',(0.6+.197*z)+'%');$('.reading').style.setProperty('--len',(38+.27*z)+'%');$('#add').innerHTML=icon('book')+(z>=50?'抽出书签':'插入书签')}
 place(book)
 $('#insert').oninput=e=>{cancelAnimationFrame(frame);place(+e.target.value)}
 $('#insert').onchange=()=>foley('paper',1.35,.74)
 handler('add',()=>tween(book,book>=50?0:100,place));handler('readnext',()=>{bookpg=(bookpg+1)%3;refresh();$('.leftpage').animate([{transform:'rotateY(145deg)'},{transform:'none'}],{duration:560,easing:'ease-out'})})
 let prev;bindDrag($('.grip'),(x,y)=>place(clamp(prev+y*185,0,100)),(x,y)=>{if(Math.abs(y)<.025)$('#add').click()});$('.grip').addEventListener('pointerdown',()=>{prev=book;cancelAnimationFrame(frame)})
 }
 }
 if(id==='magnet'){
 if(u!==1){draw(90+v*2-(u===2?1:0));c.innerHTML=btn('try','试用冰箱贴','spark');handler('try',()=>{u=1;refresh()})}
 else{
 fig.innerHTML='<div class="fridge m'+v+'"><div class="steel"></div><div class="mag">'+art(90+2*v,'piece',names[v])+[
 '<div class="mitt"><div></div></div>',
 '<div class="memo"></div>',
 '<span class="food"></span><span class="mm"></span><span class="dd"></span><span class="dd2"></span>',
 '<div class="pop"><div class="neck"></div><div class="cap"></div></div>'][v]+'</div></div>'
 if(v===0||v===3){
 let labels=v===0?['挂上隔热垫','取下隔热垫']:['撬开瓶盖','复位']
 function update(){ $('.fridge').classList.toggle('using',working);c.innerHTML=btn('try',labels[+working],'hand');handler('try',()=>{working=!working;update()}) }
 update();$('.mag').onclick=()=>$('#try').click()
 }else if(v===1){
 $('.fridge').classList.add('using')
 c.innerHTML='<input id="note" aria-label="购物便签" maxlength="24" placeholder="写下购物清单">'+btn('post','夹好便签')
 let inp=$('#note');inp.value=readCache('memo','买牛奶、桃子和饺子皮')
 function post(){let value=inp.value.trim();store('memo',value);$('.memo').textContent=value||'购物清单';$('.memo').animate([{transform:'translateY(40%) rotate(-5deg)',opacity:0},{transform:'rotate(-4deg)',opacity:1}],400)}
 post();handler('post',post);inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)post()}
 }else{
 c.innerHTML='<input id="food" aria-label="食物名称" maxlength="6" placeholder="食物名称"><input id="date" type="date" aria-label="开封日期">'+btn('today','今天')
 let f=$('#food'),date=$('#date'),today=new Date(),day=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-')
 f.value=readCache('food','桃醋');date.value=readCache('date',day)
 function update(){if(!date.value)return;let [,m,d]=date.value.split('-')
 $('.food').textContent=f.value;$('.mm').textContent=m;$('.dd').textContent=d[0];$('.dd2').textContent=d[1];store('food',f.value);store('date',date.value)}
 update();f.oninput=date.oninput=update;handler('today',()=>{date.value=day;update()})
 }
 }
 }
 if(id==='app'){
 fig.innerHTML='<div class="device">'+art('ui'+(v+1),'',names[v])+'</div>'
 c.innerHTML=stepper(v+1+' / 8','上一页',v===7?'回到引导页':'下一页')
 let screen=$('.device')
 function pageTo(k){if(k===v)return;let dir=k<v?-1:1;select(k);$('.device img').animate([{transform:'translateX('+dir*30+'%)',opacity:.45},{transform:'translateX(0)',opacity:1}],280)}
 handler('prev',()=>pageTo(mod(v-1,8)));handler('next',()=>pageTo(mod(v+1,8)))
 const links=[[[0,80,100,20,1]],[[73,0,27,18,2],[0,20,100,80,2]],[[0,12,100,36,3],[0,51,100,39,4]],[[22,20,78,67,4]],[[0,80,100,20,5]],[[0,75,100,17,6]],[[0,80,100,20,7]],[]]
 let targets=links[v].slice()
 if([2,3,5,7].includes(v))targets.push(...[2,3,5,7].map((n,i)=>[i*25,90,25,10,n]))
 if([4,6].includes(v))targets.push([0,4,21,10,v-1])
 targets.forEach(([x,y,w,h,k])=>{if(k===v)return;let b=document.createElement('button');b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';b.title='查看'+names[k];b.setAttribute('aria-label',b.title);b.onclick=()=>pageTo(k);screen.append(b)})
 $('#about').insertAdjacentHTML('beforeend','<p>点击屏幕中的入口，或用左右方向键翻页。</p>')
 screen.addEventListener('touchstart',e=>screen.x=e.touches[0].clientX);screen.addEventListener('touchend',e=>{let d=screen.x-e.changedTouches[0].clientX;if(Math.abs(d)>42)pageTo(mod(v+Math.sign(d),8))})
 }
 if(!c.innerHTML)c.innerHTML=stepper((v+1)+' / '+names.length)
 }
 const key=e=>{if(e.altKey||e.metaKey||e.ctrlKey||three&&journey||$('dialog.peachTool[open]')||zoom.open||finder.open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){let d=e.key==='ArrowRight'?1:-1
 if($('#next'))$(d===1?'#next':'#prev').click();else shift(d)}}
 document.addEventListener('keydown',key);stopView=()=>{cleanup();cancelAnimationFrame(frame);document.removeEventListener('keydown',key)}
 refresh()
}


function startTour(fig,c,id,retry,leave,locationState){
 const small=id==='shop',spots=small?
 [['入口','从门口向左看瓶装桃醋，沿中央通道可到收银台。'],['瓶装货架','点选瓶子，近看瓶贴。'],['试味台','小杯里装着不同口味的桃醋。'],['礼盒区','点选包装，了解每一款双瓶礼盒。'],['收银台','点店员看工牌，点柜台上的会员卡翻看卡面。'],['文创区','墙上挂着托特包，台面陈列着三款吸管杯。']]:
 [['入口','穿过“酸甜正好”拱门，开始逛市集。'],['试味区','先试一口，再挑自己喜欢的味道。'],['展示区','点击展台上的礼盒或单瓶桃醋看包装。'],['文化区','点选海报，了解桃醋搭配和送礼场景。'],['打卡区','点一下相框里的小满，或是左右两边的桃桃和醋醋，听听他们在说什么。']]
 let text='<h3>前往</h3><div class="pills">'+spots.map((s,i)=>'<button data-spot="'+i+'">'+s[0]+'</button>').join('')+'</div>'
 $('#modes').innerHTML='<div class="tourMode"><button id="guideMode" aria-pressed="false">沿途导览</button><button id="freeMode" aria-pressed="true">自由探索</button></div><div class="tourStops"><button id="guideBack" aria-label="上一站">'+icon('right')+'</button><b id="tourCount"></b><button id="guideNext">下一站 '+icon('right')+'</button></div>'+text+'<p class="hint">拖动画面环顾四周，按方向键或下方按钮移动。点人物聊聊天，点商品看详情。</p>'
 let info=$('#about')
 c.innerHTML=btn('aerial',small?'俯瞰小店':'走入市集','grid','secondary')+'<div class="walkPad">'+['←','↑','↓','→'].map((s,i)=>'<button data-walk="'+i+'" aria-label="'+['向左','前进','后退','向右'][i]+'">'+s+'</button>').join('')+'</div>'+btn('walkHome','回入口','','secondary')
 function status(i){
 let aerial=i<0,view=aerial?[small?'门店全景':'市集全景','拖动旋转，滚轮或双指缩放。点击场景中的区域名称即可前往。']:spots[i]
 $('#aerial').innerHTML=icon('grid')+(aerial?(small?'进店':'进场'):'俯瞰')
 $$('.walkPad button').forEach(el=>el.disabled=aerial)
 $$('[data-spot]').forEach(el=>el.classList.toggle('sel',+el.dataset.spot===i))
 info.innerHTML='<h3>'+view[0]+'</h3><p>'+view[1]+'</p>'+(small?'<p class="modelNote">根据门店平面图和效果图还原，未展示的部分与店员造型为补充设计。</p>':'<p class="modelNote">按“酸甜正好”市集导览图搭建。</p>')+'<button id="returnPlan" class="more">'+(small?'门店图集':'市集图集')+icon('right')+'</button>'
 $('#returnPlan').onclick=leave
 const contact=(small?{2:'staff0',4:'staff1',5:'staff2'}:{1:'staff0',4:'xiaoman'})[i]
 if(contact){
   const person=people[contact]
   info.querySelector('p').insertAdjacentHTML('afterend',btn('talk','和'+person.name+'聊聊','chat','secondary'))
   handler('talk',()=>showItem(contact,person.name))
   if(contact==='xiaoman'){
     $('#talk').insertAdjacentHTML('afterend',btn('talkT','桃桃','','secondary')+btn('talkC','醋醋','','secondary'))
     handler('talkT',()=>showItem('taotao','桃桃'));handler('talkC',()=>showItem('cucu','醋醋'))
   }
 }
 locationState.zone=i
 }
 function showItem(key,label){
 const el=document.createElement('dialog')
 el.className='itemDialog'
 let [pid,k]=key.split('/'),i=+k||0,t=catalog[pid],detail
 if(people[pid]){
   return conversation(el,pid,small)
 }else{
 let file=pid==='gift'?'gift'+i:pid==='bottle'?'label'+i:pid==='cup'?'g'+(126+4*i):pid==='tote'?'g'+(7+3*i):pid+i
 detail='<h2>'+t.variants[i]+'</h2>'+art(file,'sample')+'<p>'+(Array.isArray(t.desc)?t.desc[i]:t.desc)+'</p><a class="primary" href="#show/'+pid+'/'+i+'">'+label+icon('right')+'</a>'
 }
 el.innerHTML='<button class="float" aria-label="关闭详情">'+icon('close')+'</button>'+detail
 el.onclick=e=>{if(e.target===el||e.target.closest('button,a'))el.close()}
 el.onclose=()=>el.remove();document.body.append(el);el.showModal()
 }
 status(locationState.zone??(small?0:-1))
 let cleanup=window.peachOrbit(fig,id,0,{status,spots,showItem,retry,location:locationState,track:get=>locationState.track=get},null,null,null)
 return ()=>{cleanup();document.querySelector('.itemDialog')?.close()}
}


// In front view keep the original ink, with the ribs, sliding collar and pole
// drawn independently so that none of the metal parts folds like fabric.
// Decode one sheet once. A change of opening angle only copies a single frame.
function drawParasol(cv,v,rate=100){
 if(!window.mobileFrames||!compactView.matches)return drawLiveParasol(cv,v,rate)
 const preview=!cv.classList.contains('parasol')
 const cols=preview?5:6,count=cols*5,w=preview?256:528
 cv.width=cv.height=w
 const ctx=cv.getContext('2d'),sheet=new Image()
 let dead=false,loaded=false,last=-1,level=rate,fallback
 function draw(value){
   level=clamp(value,0,100)
   if(dead)return
   if(fallback)return fallback(level)
   const n=Math.round((count-1)*level/100)
   if(!loaded||n===last)return
   ctx.globalCompositeOperation='copy'
   ctx.drawImage(sheet,n%cols*w,Math.floor(n/cols)*w,w,w,0,0,w,w)
   last=n
 }
 sheet.src=artSource(preview?'seq-rain-small':'seq-rain'+v)
 sheet.decode().then(()=>{
   if(dead)return
   loaded=true;draw(level);cv.classList.add('paintedSilk')
 }).catch(()=>{if(!dead)fallback=drawLiveParasol(cv,v,level)})
 draw.close=()=>{dead=true;fallback?.close()}
 return draw
}
function drawLiveParasol(cv,v,rate=100){
 if(cv.classList.contains('parasol')&&compactView.matches)cv.width=cv.height=780
 const ctx=cv.getContext('2d'),layers=['handle','silk','top'].map(name=>{
   const img=new Image();img.src=artSource('rain'+name+v);return img
 })
 let previous=-1,ready=false,level=rate,dead=false
 const draw=val=>{
   level=clamp(val,0,100)
   if(!ready||dead||previous===level)return
   previous=level
   const m=level/100,fold=1-m,span=.107+.893*Math.sin(m*1.35)/Math.sin(1.35)
   const W=cv.width,s=W/1450,center=725,crown=156
   const [shaft,silk,cap]=layers
   ctx.setTransform(s,0,0,s,0,0)
   ctx.clearRect(0,0,1450,1450)
   const collar=766+222*Math.pow(1-span,.82)
   const w=636*span,drop=Math.sqrt(785**2-(625*span)**2),stretch=drop/475
   ctx.drawImage(shaft,0,0,1450,726,0,0,1450,726)
   ctx.drawImage(shaft,0,806,1450,644,0,806,1450,644)
   ctx.drawImage(shaft,680,600,90,120,680,718,90,95)
   ctx.lineCap='round'
   // Struts pivot towards the shaft as the cloth wraps over them.
   ctx.save()
   const reveal=clamp((m-.12)/.24,0,1)
   ctx.globalAlpha=reveal*reveal*(3-2*reveal)
   for(let dir of [-1,1])for(let z of [.34,.77,.937]){
     const x=dir*610*span*z*(.47+.53*span*span),h=Math.sqrt((z>.8?613:524)**2-x*x)
     // A brace ends under its panel, never above the dome at mid-stroke.
     const y=Math.max(collar-h,crown+drop*(.19+.7*(x/w)**2))
     ctx.beginPath();ctx.moveTo(center,collar);ctx.lineTo(center+x,y)
     ctx.lineWidth=z>.8?4:6;ctx.strokeStyle='#654127';ctx.stroke()
     ctx.lineWidth=2;ctx.strokeStyle='#ba9160';ctx.stroke()
   }
   ctx.restore()
   ctx.drawImage(shaft,673,726,104,80,673,collar-40,104,80)
   const bands=Math.round((W>=1000?454:W<=480?90:210)*(.24+.76*span))
   const edge=u=>626+Math.min(16,.00023*u*u)-Math.max(0,u-260)*.15
   for(let i=0;i<bands;i++){
     let u=2*i/bands-1,x=u*636,abs=Math.abs(x)
     const end=edge(abs)-3,tension=Math.abs(Math.sin(u*Math.PI*5)),pleat=fold*fold*(tension*26-14)
     const hem=crown+(end-crown)*stretch+fold*(abs/636)*44+pleat
     const dh=hem-crown
     ctx.drawImage(silk,center+x,148,1272/bands+.4,end-148,center+w*u,crown-8*stretch,2*w/bands+1.18,dh+8*stretch)
   }
   if(fold>.001){
     ctx.save();ctx.globalCompositeOperation='source-atop'
     for(let j=0;j<10;j++){
       const sx=center-w+2*w*j/10,n=2*w/10
       let tone=ctx.createLinearGradient(sx,0,sx+n,0)
       tone.addColorStop(0,'rgba(49,25,11,'+(.34*fold)+')')
       tone.addColorStop(.42,'rgba(255,244,218,'+(.17*fold)+')')
       tone.addColorStop(1,'rgba(49,25,11,'+(.34*fold)+')')
       ctx.fillStyle=tone;ctx.fillRect(sx,crown,n+.3,drop+24)
     }
     ctx.restore()
   }
   if(m<.13){
    ctx.save()
    ctx.globalAlpha=clamp(1-m/.13)
    const belt=ctx.createLinearGradient(center-w,0,center+w,0)
    belt.addColorStop(0,v?'#064a45':'#b68357');belt.addColorStop(.38,v?'#339686':'#ffefd2');belt.addColorStop(1,v?'#063e3c':'#d7aa82')
    ctx.fillStyle=belt;ctx.beginPath();ctx.roundRect(center-w*.923,735,w*1.846,59,12);ctx.fill()
    ctx.fillStyle='#be7f32';ctx.beginPath();ctx.arc(center+17,764,13,0,2*Math.PI);ctx.fill()
    ctx.fillStyle='#ffde9e';ctx.beginPath();ctx.arc(center+16,762,9,0,2*Math.PI);ctx.fill()
    ctx.restore()
   }
   ctx.drawImage(cap,0,0,1450,1450)
 }
 Promise.all(layers.map(img=>img.decode())).then(()=>{ready=true;draw(level);cv.classList.add('paintedSilk')}).catch(()=>{if(!dead)cv.replaceWith(layers[1])})
 draw.close=()=>{dead=true}
 return draw
}

