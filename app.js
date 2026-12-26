const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),main=$('#main'),finder=$('#finder'),zoom=$('#zoom')
const compactView=matchMedia('(max-width: 800px), (pointer: coarse)')
function artSource(n){
 const key=typeof n==='number'?'g'+n:n
 return typeof images==='undefined'?'media/'+key+'.webp':images[key]
}
function previewKey(n){
 const key=typeof n==='number'?'g'+n:n
 if(!compactView.matches)return key
 if(window.mobileArt?.includes(key))return 'm-'+key
 return miniatures.has(key)?'thumb-'+key:key
}
const art=(n,cl='',alt='')=>'<img decoding="async" draggable="false" class="'+cl+'" alt="'+alt+'" src="'+artSource(n)+'">'
const paths={search:'M20.8 20.8l-5.5-5.5M17.4 10a7.4 7.4 0 1 1-14.8 0 7.4 7.4 0 1 1 14.8 0',heart:'M12 21S2 15 2 8.5C2 3 8 1 12 6c4-5 10-3 10 2.5C22 15 12 21 12 21Z',close:'M5 5l14 14M5 19L19 5',box:'M3 7l9-4 9 4v11l-9 4-9-4ZM3 7l9 4 9-4M12 11v11M7.5 5l9 4v4',cup:'M4 7h13l-2 14H6L4 7ZM16 10h3q5 3-1 6h-2M3 7h15M9 7l2-5h4',turn:'M3 9A9 9 0 1 1 4 17M3 4v5h5M12 9v3l3 1.5',calendar:'M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',spark:'M10 4C9 11 8 12 2 13c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9ZM18 2v6m-3-3h6',bag:'M4 8h16l1 13H3L4 8ZM8 10V6a4 4 0 0 1 8 0v4',umbrella:'M2 12a10 9 0 0 1 20 0q-3-2-5 0-5-2-10 0-2-2-5 0ZM12 11v8q-3 5-5 0M12 2V1',book:'M12 6Q8 3 2 5v15q5-2 10 0 5-2 10 0V5q-6-2-10 1v14',phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM10 18h4',zoom:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',hand:'M9 12V4a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v2a1.6 1.6 0 1 1 3.2 0v1a1.6 1.6 0 0 1 3.2 0v4q0 7-7 7h-2q-4 0-7-5l-3-4q0-4 3-2L9 14Z'}
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
$$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
// Stable storage schema, independent of the release number. Never import legacy tao_* test data.
const profilePrefix='taozuoban:visitor:v1:'
const visitCache=new Map(),temporaryFields=new Set(['memo','food','date'])
let saveUnavailable=false
function showSaveStatus(){
 const note=$('.visitHint'),status=$('.passBottom small')
 if(note)note.textContent=saveUnavailable?'浏览器无法保存进度，请在离开前下载纪念卡和小票。':'进度自动保存在此浏览器，下次打开可以继续集章。'
 if(status)status.textContent=saveUnavailable?'此浏览器无法保存进度':'进度已保存在此浏览器'
}
function readCache(k,d){
 if(visitCache.has(k))return visitCache.get(k)
 if(temporaryFields.has(k))return d
 try{
  const raw=localStorage.getItem(profilePrefix+k)
  if(raw===null)return d
  const value=JSON.parse(raw)
  return value!=null&&(d===null||typeof value===typeof d)?value:d
 }catch{return d}
}
function store(k,value){
 if(temporaryFields.has(k)){visitCache.set(k,value);return}
 try{
  if(value===null)localStorage.removeItem(profilePrefix+k)
  else localStorage.setItem(profilePrefix+k,JSON.stringify(value))
  visitCache.delete(k)
 }catch{
  visitCache.set(k,value)
  if(!saveUnavailable){saveUnavailable=true;showSaveStatus()}
 }
}
const faves=new Set(),unseenFav=new Set()
function loadFaves(){
 faves.clear();unseenFav.clear()
 for(const id of Object.keys(catalog)){
  const state=readCache('fav:'+id,'')
  if(state==='new'||state==='saved')faves.add(id)
  if(state==='new')unseenFav.add(id)
 }
}
loadFaves()
let slide=0,toastTimer,stopView=()=>{}
function tip(msg){let t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),1850)}
function heart(id){let on=faves.has(id);return '<button data-fav="'+id+'" aria-label="'+(on?'取消收藏':'收藏')+catalog[id].title+'" aria-pressed="'+on+'" class="float fav">'+icon('heart')+'</button>'}
function likes(){
 if(location.hash==='#saved'&&unseenFav.size){
  for(const id of unseenFav)if(readCache('fav:'+id,'')==='new')store('fav:'+id,'saved')
  unseenFav.clear()
 }
 $$('.saved').forEach(t=>{t.classList.toggle('dot',!!unseenFav.size);t.setAttribute('aria-label',unseenFav.size?'我的收藏，有新增收藏':'我的收藏')})
}
const miniatures=new Set(["gift0","vinegar0","art8","g130","g134","g126","g64","g72","g56","g115","box4","box2","box0","vinegar1","vinegar2","bag2","bag0","g90","g96","g92","rainsilk1","g43","g46","g49","g27","g33","g36","g7","g139","g140","g142","g137","g138","g136","paper2","ui4","ui5","ui3","place7","place17","place15","book0","fold2","poster0","member0","coupon1","price2","rainhandle1","raintop1","poster2"])
function thumb(n){
 let key=typeof n==='number'?'g'+n:n
 return art(miniatures.has(key)?'thumb-'+key:key).replace('<img ','<img loading="lazy" ')
}
function collage(item){let s=item.id==='umbrella'?['rainhandle1','rainsilk1','raintop1']:item.art;return '<div class="collage co-'+item.id+' n'+s.length+'">'+s.map(thumb).join('')+'</div>'}
const all=Object.values(catalog)
const tag=t=>'<span class="tag">'+icon(t.icon)+t.action+'</span>'
function cards(arr){return '<div class="cards">'+arr.map(t=>'<article><a class="tile" href="#show/'+t.id+'" style="--bg:'+t.color+'">'+tag(t)+collage(t)+'<div class="cardfoot"><b>'+t.title+'</b><span>'+t.variants.length+(t.id==='book'?' 页':t.id==='fold'?' 步':t.group==='decks'||t.id==='poster'?' 张':t.id==='truck'?' 款':t.group==='spaces'?' 幅':t.id==='app'?' 屏':t.id==='calendar'?' 张':' 款')+'</span></div></a>'+heart(t.id)+'</article>').join('')+'</div>'}
const bloom='<svg class="bud" aria-hidden="true" viewBox="0 0 36 36">'+Array.from({length:5},(_,i)=>'<ellipse cx="18" cy="10.5" rx="7.3" ry="9" transform="rotate('+i*72+' 18 18)" fill="#ff8475"/>').join('')+'<circle fill="#ffda79" cx="18" cy="18" r="4.5"/></svg>'
const title=s=>'<h2>'+bloom+s+'</h2>'
function scenery(){return '<div class="scenery"><div class="petals"></div><div class="sun"></div><div class="canopy">'+art(previewKey('art7'),'branch')+'<button type="button" class="fruit" aria-label="摘下枝头的桃子">'+art('art8')+'</button></div><div class="bunch">'+art('art8')+art(previewKey('art6'))+'</div><i></i><i></i><i></i><i></i><i></i><i></i></div>'}
const poses=[
 ['dog','桃桃',['art26','吐舌头'],['art27','趴下打盹'],['art28','开心跃起']],
 ['kid','小满',['kid','抱着醋坛'],['art16','挥手打招呼'],['art17','踮脚摘桃']],
 ['jar','醋醋',['art37','吐舌头'],['art38','招手'],['art42','抱坛大笑']]
]
const currentPoses=[0,0,0]
function friendsMarkup(){
 return poses.map(([cl,name,...frames],i)=>'<button type="button" data-friend="'+i+'" class="friend '+cl+'" title="点一点，和'+name+'打招呼">'+frames.map(([file,label],j)=>art(previewKey(file),'pose p'+j,name+label)).join('')+'<i aria-hidden="true"></i></button>').join('')
}
function enableFriends(pane){
 pane.querySelectorAll('.friend').forEach(el=>{
 let i=+el.dataset.friend,pending=currentPoses[i],motion
 const layers=el.querySelectorAll('img')
 function show(n){
 currentPoses[i]=n;el.dataset.pose=n
 layers.forEach((img,j)=>img.classList.toggle('present',j===n))
 el.setAttribute('aria-label',poses[i][1]+'，'+poses[i][n+2][1]+'，点击换个动作')
 }
 show(currentPoses[i])
 el.onclick=()=>{
 const n=pending=(pending+1)%3,img=layers[n]
 img.loading='eager'
 img.decode().catch(()=>{}).then(()=>{
   if(n!==pending||!el.isConnected||!img.naturalWidth||currentPoses[i]===n)return
   show(n);meetCast(i);popFX(i)
   motion?.cancel()
   if(!lessMotion.matches)motion=img.animate([{transform:'translateY(0)'},{transform:'translateY(-4%)',offset:.38},{transform:'translateY(0)'}],{duration:300,easing:'ease-out'})
 })
 }
 })
}
const productLink=(id,cls,pic,name)=>'<a class="productLink '+cls+'" href="#show/'+id+'" aria-label="查看'+name+'" title="查看'+name+'">'+art(previewKey(pic),'',name)+'</a>'
const heroes=[
 ['衡水桃醋 · 品牌交互展厅','<img class="slogan dayTitle" src="media/headline.svg" alt="好味道，桃作伴"><img class="slogan nightTitle" src="media/headline-night.svg" alt="好味道，桃作伴">','跟着小满、桃桃和醋醋，逛一逛桃乡好物。','翻开画卷','#collection','grid',friendsMarkup()],
 ['桃醋包装 · 双瓶礼盒','打开一盒<span>桃乡好礼</span>','揭开盒盖，看看两瓶桃醋怎样装进桃园里。','打开礼盒','#show/gift','box',productLink('gift/0','biggift','gift0','桃意相赠双瓶礼盒')+productLink('bottle/0','tall','vinegar0','家常桃醋与瓶贴')+art('art8','two')],
 ['文创周边 · 旋转徽章','今天，<span>什么状态？</span>','拨一拨徽章，把想说的话转到小窗前。','转动徽章','#show/badge','turn',productLink('badge/1','b1',64,'桃桃旋转徽章')+productLink('badge/2','b2',72,'醋醋旋转徽章')+productLink('badge/0','b3',56,'小满旋转徽章')]]
function showSlide(i){
 const stage=$('#slider')
 const old=stage.querySelector('.slidePane:not([inert])')
 const next=(i+3)%3,direction=(next-slide+3)%3===1?1:-1
 if(old&&next===slide)return
 slide=next
 let [label,heading,copy,btn,link,ico,fig]=heroes[next]
 if(next===0&&compactView.matches)heading='<img class="slogan mobileTitle" src="media/headline'+(document.documentElement.classList.contains('night')?'-night':'')+'.svg" alt="好味道，桃作伴">'
 const filmEntry=slide?'':'<button class="filmEntry" aria-label="播放桃作伴品牌短片，时长两分钟"><svg viewBox="0 0 24 24" aria-hidden="true" width="21" height="21"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M10 7.8l6 4.2-6 4.2Z" fill="currentColor"/></svg>品牌短片 <span>02:00</span></button>'
 const pane=document.createElement('div');pane.className='slidePane'
 pane.innerHTML='<div class="heroText"><h1>'+(slide?heading:'<span class="openingLogo">'+heading+'</span><span class="wordLine" aria-hidden="true">'+heading+'<em>衡水桃醋</em></span>')+'</h1><p>'+copy+'</p><div class="heroActions"><a href="'+link+'" class="primary">'+icon(ico)+btn+'</a>'+filmEntry+'</div></div><div class="cast cast'+slide+'">'+fig+'</div>'
 if(!slide)enableFriends(pane)
 stage.querySelector('[inert]')?.remove()
 stage.append(pane)
 if(old){
   old.inert=true;old.setAttribute('aria-hidden','true')
   if(lessMotion.matches)old.remove()
   else{
     old.getAnimations({subtree:true}).forEach(a=>a.cancel())
     old.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX('+(-direction*5)+'%)'}],{duration:240,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove()
     pane.animate([{opacity:0,transform:'translateX('+(direction*7)+'%)'},{opacity:1,transform:'none'}],{duration:490,easing:'cubic-bezier(.2,.72,.24,1)'})
   }
 }
 $$('.dotbtn').forEach((el,j)=>el.setAttribute('aria-pressed',slide===j))
}
let homeCache=null
function home(){
 if(homeCache){
  main.replaceChildren(homeCache);homeCache=null
  for(const title of $$('.mobileTitle'))title.src='media/headline'+(document.documentElement.classList.contains('night')?'-night':'')+'.svg'
  if(!$('.slidePane:not([inert]) .cast'+slide)){$('#slider').replaceChildren();showSlide(slide)}
  $$('[data-fav]').forEach(b=>{if(b.getAttribute('aria-pressed')!==String(faves.has(b.dataset.fav)))b.outerHTML=heart(b.dataset.fav)})
  return
 }
 main.innerHTML='<section class="hero" aria-label="展厅轮播">'+scenery()+'<button class="slideArrow prior" aria-label="上一页" onclick="showSlide(slide-1)">'+icon('right')+'</button><button class="slideArrow after" aria-label="下一页" onclick="showSlide(slide+1)">'+icon('right')+'</button><div class="framing">'+art('art7')+'</div><div class="wrap inward"><a href="#show/poster" class="posterEntry" aria-label="打开五张系列主题海报"><b>'+thumb("poster2")+thumb("poster0")+'</b>海报展 · 05 '+icon("right")+'</a><div id="slider" aria-live="polite"></div><a class="skipIndex" href="#all">'+icon('grid')+' 作品目录</a><div class="pips">'+heroes.map((a,i)=>'<button aria-label="'+a[0]+'" class="dotbtn" onclick="showSlide('+i+')"></button>').join('')+'</div></div></section>'+orchardPages()
 showSlide(slide);let x,y
 $('.hero').ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 $('.hero').ontouchend=e=>{
  if(e.touches.length)return
  let dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)showSlide(slide+Math.sign(dx))
 }
}
function indexPage(which,saved){
 let tab=which==='saved',arr=all.filter(t=>tab?faves.has(t.id):which==='all'||which===t.group||(which==='spaces'&&['print','decks'].includes(t.group)))
 main.innerHTML='<section class="wrap shelf list"><div class="row">'+title(tab?'我的收藏':which==='spaces'?'空间与读物':sections[which]||'全部展品')+'<button class="more" onclick="find()">'+icon('search')+' 搜索展品</button></div>'+(tab?'':'<div class="pills">'+Object.entries({all:'全部',...sections,spaces:'空间与读物'}).map(([k,v])=>'<a class="'+(which===k?'sel':'')+'" href="#'+k+'">'+v+'</a>').join('')+'</div>')+(arr.length?(which==='all'?'<div class="listSwitch"><button id="toggleGrid" class="inkLink">'+icon('grid')+' 切换到图片</button></div><div id="listBody">'+archive(arr)+'</div>':cards(arr)):'<div class="empty">'+art('art27')+'<h3>收藏夹还是空的</h3><p>点一下展品右上角的爱心，就能在这里找到它。</p><a href="#all" class="primary">浏览全部展品</a></div>')+'</section>'
 if(which==='all'){
  const board=$('#listBody')
    let selected=saved?.selected
    const pick=()=>board.querySelector('.picked')?.dataset.work||selected
    trail.capture=()=>({grid:!!board.querySelector('.cards'),selected:pick()})
    previewList(board,selected)
  $('#toggleGrid').onclick=()=>{
    selected=pick()
      const grid=!!board.querySelector('.archive')
    board.innerHTML=grid?cards(arr):archive(arr)
    $('#toggleGrid').innerHTML=icon('grid')+(grid?' 切换到目录':' 切换到图片')
    if(!grid)previewList(board,selected)
    }
    if(saved?.grid)$('#toggleGrid').click()
 }
}
function searchList(){
 let q=$('#q').value.trim().toLowerCase()
 let html=all.flatMap(t=>{
 let base=[t.title,sections[t.group],t.action,t.info].join(' ').toLowerCase().includes(q)
 let matches=base?[-1]:t.variants.map((v,i)=>v.includes(q)?i:-1).filter(i=>i>=0)
 if(!matches.length&&String(t.desc).includes(q))matches=[-1]
 return matches.map(v=>'<a href="#show/'+t.id+(v>=0?'/'+v:'')+'"><div style="background:'+t.color+'">'+thumb(t.art.at(-1))+'</div><b>'+t.title+(v>=0?' · '+t.variants[v]:'')+'</b>'+icon('right')+'</a>')
 }).join('')
 $('#result').innerHTML=html||'<p>没有找到，试试「小满」「礼盒」或「台历」。</p>'
}
function find(){$('#q').value='';searchList();finder.showModal();$('#q').focus()}
$('#q').oninput=searchList;$('#search').onclick=find
$('#q').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#result a')?.click()}
$('#result').onclick=e=>{if(e.target.closest('a'))finder.close()}
$('#up').onclick=()=>scrollTo({top:0,behavior:'smooth'})
finder.onclick=e=>{if(e.target===finder)finder.close()}
document.addEventListener('click',e=>{
 if(e.target.closest('.hero a[href="#collection"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault()
   $('#collection').scrollIntoView({behavior:lessMotion.matches?'instant':'smooth'})
   return
 }
 let b=e.target.closest('[data-fav]')
 if(b){let id=b.dataset.fav,was=faves.has(id)
 store('fav:'+id,was?null:'new');loadFaves();likes()
 $$('[data-fav="'+id+'"]').forEach(t=>t.outerHTML=heart(id));tip(was?'已取消收藏':'已加入我的收藏');if(location.hash==='#saved')indexPage('saved')}
 if(e.target.closest('a')?.hash===location.hash&&location.hash){
   e.preventDefault()
   if(location.hash==='#collection')$('#collection')?.scrollIntoView()
   else if(location.hash==='#home')$('#up').click()
   else route()
 }
})
function route(initial=false){
 delete main.dataset.starting
 // Keep the hero and the complete first scroll track interactive on the first paint.
 // Let the browser lay out the other sections in small batches, only on fresh visits.
 if(initial&&compactView.matches&&(!location.hash||location.hash==='#home')){
   main.dataset.starting='top'
   requestAnimationFrame(()=>requestAnimationFrame(function reveal(){
     if(!main.dataset.starting)return
     if(scrollY>innerHeight||main.dataset.starting==='goods'){delete main.dataset.starting;return}
     main.dataset.starting=main.dataset.starting==='top'?'cellar':'goods'
     requestAnimationFrame(reveal)
   }))
 }
 for(const d of $$('dialog.peachTool[open]'))d.close()
 const previous=trail.arrive()
 stopView();stopView=()=>{};trail.capture=null;delete main.dataset.product
 if(finder.open)finder.close();if(zoom.open){zoom.close();restoreFigure()}
 if(cinema.open)closeFilm()
 let goingHome=['','#home','#collection'].includes(location.hash)
 if($('.hero')&&!goingHome){
   orchardSleep()
   homeCache=document.createDocumentFragment()
   homeCache.append(...main.childNodes)
 }
 let [k,id,v]=location.hash.slice(1).split('/');let active=k,product
 if(k==='app'){id='app';k='show'}
 if(k==='show'&&catalog[id]){product=catalog[id];active=product.group;studio(product,+v||0,previous?.screen)}
 else if(['all','pack','craft','spaces','print','decks','saved'].includes(k))indexPage(k,previous?.screen)
 else{slide=previous?.screen?.slide??slide;if(!$('.hero'))home();active='home';trail.capture=()=>({slide})}
 document.title=(product?.title||sections[k]||(k==='saved'?'我的收藏':'衡水桃醋交互展厅'))+' · 桃作伴'
 watchSections(active);likes()
 trail.restore(previous,k)
 if($('.hero'))orchardStart();else if(product&&!initial)visitedPiece(product)
 else if(product&&giftReady())afterSeal()
 handMotion.watch()
}
window.addEventListener('hashchange',()=>route())
// Loading an old detail URL by itself must not award a stamp.
window.addEventListener('DOMContentLoaded',()=>route(true))
// A second tab can add a stamp or remove a favorite without overwriting the first tab's work.
function syncVisitor(key=''){
 if(!key||key.startsWith('fav:')){
  loadFaves();likes()
  if(location.hash==='#saved')indexPage('saved')
  else for(const b of $$('[data-fav]')){
   if(b.getAttribute('aria-pressed')!==String(faves.has(b.dataset.fav)))b.outerHTML=heart(b.dataset.fav)
  }
 }
 if(!key||key.startsWith('seal:')||key==='unwrapped'){
  loadSeals()
  if($('.stampBook'))updateStamps()
  else if($('.steps')){$('.steps .openReward')?.remove();afterSeal()}
 }
 if(!key||key.startsWith('stop:')||key.startsWith('friend:'))loadStops()
 if(!key||key.startsWith('egg:'))loadEggs()
}
window.addEventListener('storage',e=>{
 if(e.key===null||e.key.startsWith(profilePrefix))syncVisitor(e.key?.slice(profilePrefix.length))
})
window.addEventListener('pageshow',e=>{if(e.persisted)syncVisitor()})
