// Site controls are persistent across the hash routes.
Object.assign(paths,{
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
 sun:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0 M12 1v2M12 21v2M1 12h2M21 12h2M4.2 4.2l1.5 1.5M18.3 18.3l1.5 1.5M19.8 4.2l-1.5 1.5M5.7 18.3l-1.5 1.5',
 playSound:'M3 9h4l5-4v14l-5-4H3z M16 8.5a5 5 0 0 1 0 7 M19 5a9 9 0 0 1 0 14',
 silence:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6M16 15l6-6',
 up:'M5 11l7-7 7 7M12 4v16',back:'M10 5l-7 7 7 7M3 12h18',
 chat:'M21 11.5a9 8.5 0 0 1-9 8.5 10 10 0 0 1-4-.9L3 21l1.5-5a8 8 0 0 1-1.5-4.5 9 8.5 0 1 1 18 0M8 11.5h.1m3.9 0h.1m3.9 0h.1'
})
const lessMotion=matchMedia('(prefers-reduced-motion:reduce)')
function markControl(button,key,label,on){
 button.innerHTML=icon(key);button.title=label
 button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(on))
}
function lightMode(dark){
 document.documentElement.classList.toggle('night',dark)
 for(const title of $$('.mobileTitle'))title.src='media/headline'+(dark?'-night':'')+'.svg'
 window.dispatchEvent(new CustomEvent('gallery-light',{detail:dark}))
 $('meta[name=theme-color]').content=dark?'#102921':'#fffdf7'
 markControl($('#theme'),dark?'sun':'moon',dark?'切换到白天模式':'切换到夜间模式',dark)
}
lightMode(readCache('night',false))
$('#theme').onclick=()=>{
 let dark=!document.documentElement.classList.contains('night')
 lightMode(dark);store('night',dark)
}
const score=$('#orchard')
let soundOn=false,engaged=false,starting=false
score.volume=.55
function speakerState(){
 let on=soundOn&&!score.paused
 markControl($('#speaker'),on?'playSound':'silence',on?'关闭音乐和音效':'播放音乐和音效',on)
}
function perform(){
 if(!engaged||!soundOn||document.hidden||!score.paused||starting||cinema.open||!storyFilm.paused)return
 starting=true
 score.play().catch(e=>{if(e.name!=='NotAllowedError'&&e.name!=='AbortError'){soundOn=false;tip('无法播放配乐，请检查音频文件。')}}).finally(()=>{starting=false;speakerState()})
}
for(const event of ['play','pause','playing'])score.addEventListener(event,speakerState)
speakerState()
$('#speaker').onclick=()=>{
 engaged=true;soundOn=score.paused&&!starting
 store('music',soundOn)
 if(soundOn){unlockFX();primeFX();perform()}else {score.pause();silenceEffects()}
 speakerState();tip(soundOn?'背景音乐已开启':'背景音乐已关闭')
}
function engage(e){
 if(!e.isTrusted||e.target.closest?.('#speaker,.filmEntry,#cinema')||cinema.open||e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return
 engaged=true;perform()
}
document.addEventListener('click',engage,true)
document.addEventListener('keydown',engage,true)
document.addEventListener('visibilitychange',()=>document.hidden?score.pause():perform())
window.addEventListener('pagehide',()=>score.pause())
window.addEventListener('pageshow',perform)

const cinema=$('#cinema'),storyFilm=$('#storyFilm')
let resumeScore=false,filmSource
async function localFilmURL(){
 const embedded=$('#filmBytes')
 if(!embedded)return 'peach-film.mp4'
 // Decode only on first play, yielding between chunks, not on the navigation path.
 const data=embedded.textContent,parts=[]
 let yielded=performance.now()
 for(let i=0;i<data.length;i+=524288){
  const chunk=data.slice(i,i+524288)
  parts.push(Uint8Array.fromBase64?Uint8Array.fromBase64(chunk):Uint8Array.from(atob(chunk),c=>c.charCodeAt(0)))
  if(performance.now()-yielded>9){await new Promise(r=>setTimeout(r,0));yielded=performance.now()}
 }
 const src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
 embedded.remove()
 return src
}
async function playFilm(){
 silenceEffects()
 if(cinema.open)return
 cinema.classList.remove('filmProblem')
 const retry=!!storyFilm.error
 if(retry)storyFilm.removeAttribute('src')
 resumeScore=soundOn&&(!score.paused||starting)
 score.pause()
 storyFilm.poster=artSource(previewKey('moviePoster'))
 cinema.showModal()
 cinema.classList.add('loadingFilm')
 try{
   if(!storyFilm.getAttribute('src')){
    // Keep the first play inside the tap handler on mobile browsers.
    const src=$('#filmBytes')?await (filmSource??=localFilmURL()):
     compactView.matches&&window.mobileFilm&&!retry?window.mobileFilm:'peach-film.mp4'
    if(!cinema.open)return
    storyFilm.src=src
   }
   if(storyFilm.ended)storyFilm.currentTime=0
   if(cinema.open)await storyFilm.play()
 }catch(e){
   if(e.name!=='AbortError'&&e.name!=='NotAllowedError')cinema.classList.add('filmProblem')
 }finally{cinema.classList.remove('loadingFilm')}
}
// A finished screening returns to the selected cover. Reload only the local media element.
function restoreFilmCover(){
 storyFilm.preload='metadata'
 storyFilm.load()
 $$('.filmChapters button').forEach(b=>b.classList.toggle('at',b.dataset.time==='0'))
}
storyFilm.addEventListener('ended',restoreFilmCover)
function closeFilm(){
 storyFilm.pause()
 if(storyFilm.currentTime>0&&storyFilm.duration-storyFilm.currentTime<5)restoreFilmCover()
 if(cinema.open)cinema.close()
 if(resumeScore){resumeScore=false;perform()}
}
storyFilm.addEventListener('play',()=>{if(!cinema.open)storyFilm.pause();else score.pause()})
score.addEventListener('play',()=>{if(cinema.open||!storyFilm.paused)score.pause()})
storyFilm.addEventListener('error',()=>cinema.classList.add('filmProblem'))
storyFilm.addEventListener('timeupdate',()=>{
 let choices=$$('.filmChapters button'),at=choices.findLast(b=>+b.dataset.time<=storyFilm.currentTime)
 choices.forEach(b=>b.classList.toggle('at',b===at))
})
cinema.addEventListener('close',()=>{if(!cinema.open)closeFilm()})
cinema.oncancel=e=>{e.preventDefault();closeFilm()}
cinema.onclick=e=>{
 if(e.target===cinema||e.target.closest('.filmTitle button'))closeFilm()
 const chapter=e.target.closest('[data-time]')
 if(chapter&&storyFilm.readyState>0){storyFilm.currentTime=+chapter.dataset.time;storyFilm.play().catch(()=>{})}
}
document.addEventListener('click',e=>{if(e.target.closest('.filmEntry'))playFilm()})

const navItems=$$('nav a,.saved')
let sectionsOnPage=[],highlighted='',markerAt=0,sectionTops=null,lastArc=-1,pageHeight=0
function setActive(key){
 if(key===highlighted)return
 highlighted=key
 for(let a of navItems){
  const active=a.hash==='#'+key
  a.classList.toggle('active',active)
  if(active)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 }
}
function watchSections(key){
 sectionTops=null;pageHeight=0
 sectionsOnPage=key==='home'?$$('#main>[data-nav]'):[]
 markerAt=$('header').offsetHeight;document.documentElement.style.setProperty('--headerH',markerAt+'px')
 setActive(['print','decks'].includes(key)?'spaces':key)
}
function checkSection(bottom){
 if(!sectionsOnPage.length)return
 const boundary=markerAt+Math.min(215,(innerHeight-markerAt)*.22)
 let current='home'
 sectionTops??=sectionsOnPage.map(s=>s.getBoundingClientRect().top+scrollY)
 for(const [i,s] of sectionsOnPage.entries()){
   let y=sectionTops[i]-scrollY
   if(y<=boundary||s.dataset.nav==='app'&&(bottom||y<innerHeight*.58))current=s.dataset.nav
   else break
 }
 setActive(current)
}
const rise=$('#toTop')
rise.innerHTML=icon('up')
rise.onclick=$('#up').onclick=()=>scrollTo({top:0,behavior:lessMotion.matches?'instant':'smooth'})
function ringProgress(){
 if(!pageHeight)pageHeight=document.documentElement.scrollHeight
 const max=pageHeight-innerHeight
 checkSection(max>0&&scrollY>=max-2)
 const hide=max<2||scrollY<Math.min(100,max*.19)
 if(hide!==rise.hidden)rise.hidden=hide
 const arc=Math.round(Math.min(1,scrollY/Math.max(1,max))*100)
 if(!hide&&lastArc!==arc){lastArc=arc;rise.style.setProperty('--arc',arc*3.6+'deg')}
}
const trail=(()=>{
 const pages=new Map()
 let active=null
 history.scrollRestoration='manual'
 function arrive(){
  const last=active
  if(last)last.screen=trail.capture?.()
  let previous=pages.get(history.state?.gallery)
  if(previous&&previous.hash===location.hash){active=previous;return previous}
  active={id:pages.size+1,hash:location.hash,parent:last?.id,y:0}
  pages.set(active.id,active)
  history.replaceState({gallery:active.id},'')
 }
 const back=$('.backBtn')
 back.innerHTML=icon('back')
 function showButton(){
   const title=active?.parent?'返回上一页':'返回展厅首页'
   back.hidden=!!$('.hero')
   back.title=title;back.setAttribute('aria-label',title)
 }
 document.addEventListener('click',e=>{
  if(!e.target.closest('.backBtn'))return
  if(active.parent)history.back()
  else location.hash='home'
 })
 let progressFrame=0
 function position(){
   if(active&&active.hash===location.hash)active.y=scrollY
   if(!progressFrame)progressFrame=requestAnimationFrame(()=>{progressFrame=0;ringProgress()})
 }
 window.addEventListener('scroll',position,{passive:true})
 const measureHeader=new ResizeObserver(()=>{
   sectionTops=null;pageHeight=0
   const height=$('header').offsetHeight
   if(height!==markerAt){
     markerAt=height
     document.documentElement.style.setProperty('--headerH',height+'px')
   }
   position()
 })
 measureHeader.observe($('header'))
 measureHeader.observe(document.body)
 function restore(previous,k){
  showButton()
  if(!previous&&k==='collection')$('#collection').scrollIntoView({behavior:'instant'})
  else scrollTo({top:previous?.y||0,behavior:'instant'})
  position()
 }
 return {arrive,restore,capture:null}
})()

const people={
 taotao:{name:'桃桃',role:'合影伙伴',face:'art26',hello:'我在相框左边，刚好还能给你留个位置！要不要猜猜，我最喜欢躲在哪儿？',topics:[
  ['在荷花旁','猜对啦！我和荷花一起藏在薄荷绿的吸管杯上。沿着杯身找找我吧。','去看衡水湖那一款','cup/1'],
  ['在桃园里','是个好主意！桃园里能藏得下我们三个，你可以把整座桃园折起来带走。','去折一座桃园','fold']]},
 cucu:{name:'醋醋',role:'合影伙伴',face:'art37',hello:'我闻到饺子香了！咱们拍完照，去哪儿逛逛？',topics:[
  ['先找饺子','先去文化区找「初见桃香」。那一盘热腾腾的饺子，配桃醋正好。','看看这张海报','poster/1'],
  ['想去小店','去试味台找我吧。进门后点「走进小店」，再点「试味台」，就能看到我穿围裙的样子。','去桃作伴小店','shop'] ]},
 staff0:{name:'醋醋',role:'试味顾问',face:'art38',hello:'刚拌好一盘黄瓜，等你来尝！想试一口清爽的，还是来碟热饺子？',topics:[
  ['清爽一点','把黄瓜拍开再切段，吃之前拌入蒜末和几滴桃醋。你看，海报里这盘就是我拌的。','海报上的拍黄瓜','poster/2'],
  ['想吃热饺子','先咬一口原味，再用饺子角轻蘸桃醋。你喜欢蘸多少，自己拿主意。','去看饺子海报','poster/1'],
  ['想带一瓶回去','转一转瓶子，能看到瓶贴上的果园和小桥。你能找到躲在桃树旁的那位小伙伴吗？','转一转瓶身','bottle/0']]},
 staff1:{name:'桃桃',role:'门店店长',face:'art26',hello:'嗨，我是桃桃！今天是来给自己挑点好吃的，还是给朋友选份礼物？',topics:[
  ['给朋友送礼','我喜欢桃粉色的双瓶礼盒。打开盒盖，两瓶桃醋一上一下，正好一人一瓶。','打开这份礼盒','gift/0'],
  ['看看会员卡','三张卡叠在一起。点一下换一张，翻到背面还可以看看会员信息放在哪儿。','翻看会员卡','member/0'],
  ['我想逛市集','进拱门后先找试味区，再去打卡区和小满合影。入口的彩色路牌能给你指路。','去逛市集','market']]},
 staff2:{name:'小满',role:'品牌设计师',face:'art16',hello:'来找找看，我把桃园和衡水湖藏进了哪些日常用品里？',topics:[
  ['看看桃园','在桃园随行包里，我给两瓶桃醋各留了一个位置。背后那颗桃子还能把包收起来。','打开托特包','tote/0'],
  ['看看衡水湖','找那只薄荷绿的杯子！沿着杯身转一圈，就能看到桃桃和荷花。','看吸管杯','cup/1'],
  ['有会动的吗','试试旋转徽章。把外圈拨到合适的位置，就能告诉大家你现在的心情。','转一转徽章','badge']]},
 xiaoman:{name:'小满',role:'市集向导',face:'kid',hello:'你找到我啦！这里是打卡区。站到相框前，跟我一起喊「酸甜正好」！',topics:[
  ['桃帽有什么秘密','帽尖上那一片绿叶是我的小标记。回到首页，点点我，就能看到我去摘桃子啦。','去找小满','home'],
  ['再逛哪里','文化区有五张海报。我和桃桃、醋醋都在第一张，猜猜我们围着什么？','去看海报','poster/0'],
  ['带什么纪念品','我会选一张异形三折页。把桃树一扇扇展开，就能把一座小桃园装进口袋。','看看三折页','fold']]}
}
function conversation(el,pid,small){
 const person=people[pid],j=+pid.at(-1)
 const clothes=!pid.startsWith('staff')?'':'<details><summary>查看服饰与工牌</summary><div class="uniform">'+art('staff0')+(j===0?art('placecuta'):j===2?art('staff2'):'')+'</div>'+art('staff'+[5,4,3][j],'badgeDetail',person.name+'的工牌')+'</details>'
 el.classList.add('talkBox')
 el.setAttribute('aria-labelledby','talkTitle')
 el.innerHTML='<button class="float" aria-label="结束对话">'+icon('close')+'</button><div class="greeting"><div>'+art(person.face)+'</div><h2 id="talkTitle">'+person.name+'<small>'+(small?'桃作伴小店':'酸甜正好市集')+' · '+person.role+'</small></h2></div><div class="answer" aria-live="polite">'+person.hello+'</div><div class="pills">'+person.topics.map(([title],i)=>'<button data-topic="'+i+'" aria-pressed="false">'+title+'</button>').join('')+'</div><div id="talkLink"></div>'+clothes
 el.onclick=e=>{
  if(e.target===el||e.target.closest('.float,a')){el.close();return}
  let option=e.target.closest('[data-topic]')
  if(!option)return
  let [,text,label,link]=person.topics[+option.dataset.topic]
  for(let b of el.querySelectorAll('[data-topic]')){
   b.setAttribute('aria-pressed',String(b===option));b.classList.toggle('sel',b===option)
  }
  el.querySelector('.answer').textContent=text
  $('#talkLink').innerHTML='<a class="more" href="#'+(link==='home'?'':'show/')+link+'">'+label+icon('right')+'</a>'
 }
 el.onclose=()=>el.remove();document.body.append(el);el.showModal()
}
