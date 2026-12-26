// 桃乡四时 · All rendering and downloads run in the current browser.
const seasonNames=['桃花来信','荷风小憩','秋酿初香','雪夜相伴']
const visitBook=new Set(),meetBook=new Set()
function loadStops(){
 visitBook.clear();meetBook.clear()
 const stops=all.map(t=>[t.id,readCache('stop:'+t.id,0)]).filter(([,at])=>at>0)
 for(const [id] of stops.sort((a,b)=>a[1]-b[1]))visitBook.add(id)
 for(const i of poses.keys())if(readCache('friend:'+i,false))meetBook.add(i)
}
loadStops()
function meetCast(i){
 if(!meetBook.has(i)){meetBook.add(i);store('friend:'+i,true)}
}
Object.assign(paths,{
 save:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 sign:'M3 21l4-1L21 6l-3-3L4 17zM14 7l3 3m-6 10h10',
 receipt:'M5 3l2 1.5L9 3l3 1.5L15 3l2 1.5L19 3v18l-2-1.5-2 1.5-3-1.5L9 21l-2-1.5L5 21zM9 9h6m-6 4h6',
 rain:'M6 14a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3 3 0 1 1 0 6M8 13l-2 5m7-5-3 8m8-5-2 5',
 compare:'M12 2v20M8 6H3v12h5m8-12h5v12h-5M5 12h3m8 0h3',
 ribbon:'M6 3h12v18l-6-4-6 4z',
 photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0'
})
function deskDialog(cls,title,html){
 const el=document.createElement('dialog')
 el.className='peachTool '+cls
 el.setAttribute('aria-label',title)
 el.innerHTML='<button class="float dismiss" aria-label="关闭'+title+'">'+icon('close')+'</button>'+html
 el.querySelector('.dismiss').onclick=()=>el.close()
 el.addEventListener('click',e=>{
   if(e.target!==el)return
   const r=el.getBoundingClientRect()
   if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)el.close()
 })
 el.addEventListener('close',()=>el.remove(),{once:true})
 document.body.append(el);el.showModal()
 return el
}
async function printable(key){
 const im=new Image()
 im.src=await window.peachSource(typeof key==='number'?'g'+key:key)
 await im.decode()
 return im
}
function pageCanvas(w,h){
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 return cv
}
function canvasPNG(canvas){
 return new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(new Error('PNG export')),'image/png'))
}
function deliver(blob,file){
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=url;a.download=file
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
// Uncompressed UTF-8 ZIP entries. Each card is already a compressed PNG.
async function cardArchive(files){
 const chunks=[],directory=[],u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 let offset=0,size=0
 const table=new Uint32Array(256)
 for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=c&1?(c>>>1)^0xedb88320:c>>>1;table[i]=c}
 for(const [name,blob] of files){
  const n=new TextEncoder().encode(name),bytes=new Uint8Array(await blob.arrayBuffer())
  let sum=-1
  for(const x of bytes)sum=table[(x^sum)&255]^(sum>>>8)
  const common=[20,0,0,8,0,0,0,0,33,0,...u32(~sum),...u32(bytes.length),...u32(bytes.length),...u16(n.length),0,0]
  const head=new Uint8Array([80,75,3,4,...common,...n])
  const meta=new Uint8Array([80,75,1,2,20,0,...common,0,0,0,0,0,0,0,0,0,0,...u32(offset),...n])
  chunks.push(head,bytes);directory.push(meta);offset+=head.length+bytes.length;size+=meta.length
 }
 return new Blob([...chunks,...directory,new Uint8Array([80,75,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(size),...u32(offset),0,0])],{type:'application/zip'})
}
function seasonCard(initial=0){
 if(!giftUnwrapped())return
 foley('paper',1.05,.82)
 const view=deskDialog('reward','四季签名卡',`
  <div class="seasonWindow">
   <div class="seasonSheet"><img alt="桃花来信"><canvas width="720" height="132" aria-label="卡片签名区"></canvas></div>
  </div>
  <div class="seasonForm">
   <small>桃乡四时　／　六枚印章已集齐</small>
   <h2 class="display" id="cardTitle" aria-live="polite"></h2>
   <div class="seasonChoices" role="group" aria-label="挑选季节">${seasonNames.map((name,i)=>'<button data-season="'+i+'" title="'+name+'" aria-label="'+name+'">'+['春','夏','秋','冬'][i]+'</button>').join('')}</div>
   <div class="signatureTools">
    <div class="inkMode"><button aria-pressed="true" data-pen="0">手写签名</button><button aria-pressed="false" data-pen="1">输入名字</button>
     <div class="inkSet">${['#005449','#bc402c','#363665'].map((col,i)=>'<button data-ink="'+col+'" style="--inkColor:'+col+'" aria-label="'+['湖绿','朱红','靛蓝'][i]+'" aria-pressed="'+(i===0)+'"></button>').join('')}</div>
    </div>
    <div id="writePad"><canvas width="720" height="132" aria-label="用鼠标、触笔或手指签名"></canvas><span>在这里签名</span></div>
    <input id="typeName" hidden placeholder="写下名字或一句祝福" maxlength="18" aria-label="名字或祝福" autocomplete="off">
    <div class="penTools"><button id="undoInk">撤销</button><button id="cleanInk">清空</button><span>签名仅在本次窗口保留</span></div>
   </div>
   <div class="seasonActions"><button class="primary" id="saveCard">${icon('save')}保存本张</button><button class="secondary" id="saveFour">打包四张</button></div>
   <p role="status" id="paperStatus">可以留白，也可以签好名字再带走。</p>
  </div>`)
 const q=s=>view.querySelector(s),pad=q('#writePad canvas'),sheet=q('.seasonSheet canvas'),prompt=q('#writePad span'),name=q('#typeName'),status=q('#paperStatus'),photo=q('.seasonSheet img')
 let chosen=0,mode=0,ink='#005449',stroke=null,lines=[],active,busy=false
 const origins=[1292,1297,1291,1259]
 function redraw(){
   const ctx=pad.getContext('2d')
   ctx.clearRect(0,0,720,132);ctx.lineJoin='round';ctx.lineCap='round'
   ctx.fillStyle=ctx.strokeStyle=ink
   if(mode){
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold 80px "STKaiti","KaiTi","STZhongsong","SimSun",serif'
    ctx.fillText(name.value.trim(),360,69,692)
   }else{
    ctx.lineWidth=5.8
    for(const a of lines){
     const first=a[0];ctx.beginPath()
     if(a.length===1){ctx.arc(first[0],first[1],3,0,Math.PI*2);ctx.fill();continue}
     ctx.moveTo(...first)
     for(let i=1;i<a.length-1;i++){
      const [x,y]=a[i],[xx,yy]=a[i+1];ctx.quadraticCurveTo(x,y,(x+xx)*.5,(y+yy)*.5)
     }
     ctx.lineTo(...a.at(-1));ctx.stroke()
    }
   }
   const out=sheet.getContext('2d')
   out.clearRect(0,0,720,132);out.drawImage(pad,0,0)
   prompt.hidden=!!lines.length
   q('#undoInk').disabled=!lines.length;q('#undoInk').hidden=!!mode
   q('#cleanInk').disabled=mode?!name.value:!lines.length
 }
 const choose=i=>{
   chosen=i;view.dataset.chosen=i
   photo.src=artSource('artSeason'+i);photo.alt=seasonNames[i]+'签名纪念卡'
   q('#cardTitle').textContent=seasonNames[i]
   sheet.style.top=origins[i]/1536*100+'%'
   for(let b of view.querySelectorAll('[data-season]'))b.setAttribute('aria-pressed',String(+b.dataset.season===i))
   if(!lessMotion.matches)q('.seasonSheet').animate([{transform:'perspective(850px) rotateY(-11deg)',opacity:.6},{transform:'none',opacity:1}],{duration:280,easing:'ease-out'})
 }
 for(const b of view.querySelectorAll('[data-season]'))b.onclick=()=>{if(+b.dataset.season!==chosen){choose(+b.dataset.season);foley('paper',1.09,.75)}}
 function setMode(i){
   mode=i;q('#writePad').hidden=!!mode;name.hidden=!mode;sheet.style.touchAction=mode?'auto':'none'
   for(let b of view.querySelectorAll('[data-pen]'))b.setAttribute('aria-pressed',String(+b.dataset.pen===i))
   redraw();if(mode)name.focus()
 }
 for(let b of view.querySelectorAll('[data-pen]'))b.onclick=()=>setMode(+b.dataset.pen)
 for(let b of view.querySelectorAll('[data-ink]'))b.onclick=()=>{
  ink=b.dataset.ink
  for(let sw of view.querySelectorAll('[data-ink]'))sw.setAttribute('aria-pressed',String(sw===b))
  redraw()
 }
 name.oninput=redraw
 for(let surface of [sheet,pad]){
   const point=e=>{const r=surface.getBoundingClientRect();return [clamp(720*(e.clientX-r.left)/r.width,3,717),clamp(132*(e.clientY-r.top)/r.height,3,129)]}
   surface.onpointerdown=e=>{
    if(mode||e.button||!e.isPrimary||stroke)return
    e.preventDefault();surface.setPointerCapture(e.pointerId)
    active=e.pointerId;stroke=[point(e)];lines.push(stroke);redraw()
   }
   surface.onpointermove=e=>{
    if(!stroke||active!==e.pointerId)return
    for(const event of e.getCoalescedEvents?.()||[])stroke.push(point(event))
    stroke.push(point(e));redraw()
   }
   surface.onpointerup=surface.onlostpointercapture=surface.onpointercancel=e=>{if(active===e.pointerId){stroke=null;active=null}}
 }
 q('#undoInk').onclick=()=>{lines.pop();redraw()}
 q('#cleanInk').onclick=()=>{if(mode)name.value='';else lines=[];redraw()}
 view.onkeydown=e=>{
  if(e.target===name)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();choose(mod(chosen+(e.key==='ArrowRight'?1:-1),4));foley('paper',1.12,.7)}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!mode){e.preventDefault();lines.pop();redraw()}
 }
 async function save(full){
  if(busy)return
  busy=true
  const i=chosen,sig=pageCanvas(720,132)
  sig.getContext('2d').drawImage(sheet,0,0)
  const files=[]
  q('#saveFour').disabled=q('#saveCard').disabled=true
  try{
   for(let idx of full?[0,1,2,3]:[i]){
    status.textContent='正在装入「'+seasonNames[idx]+'」…'
    const im=await printable('artSeason'+idx),cv=pageCanvas(1024,1536),c=cv.getContext('2d')
    c.drawImage(im,0,0);c.drawImage(sig,152,origins[idx])
    files.push(['桃乡四时·0'+(idx+1)+' '+seasonNames[idx]+'.png',await canvasPNG(cv)])
   }
   const pack=full?await cardArchive(files):files[0][1]
   deliver(pack,full?'桃乡四时·四季纪念卡.zip':files[0][0])
   status.textContent=full?'四张卡片已打包，请查看浏览器下载。':'已生成高清 PNG，请查看浏览器下载。'
  }catch(e){status.textContent='卡片未能导出，请重新打开离线展厅再试。'}
  finally{q('#saveCard').disabled=q('#saveFour').disabled=busy=false}
 }
 q('#saveCard').onclick=()=>save(false);q('#saveFour').onclick=()=>save(true)
 choose(Number.isInteger(initial)&&initial>=0&&initial<4?initial:0);setMode(0)
}


// The receipt counts exhibits actually opened on this device. Existing seals remain valid.
function receipt(){
 const view=deskDialog('receiptPaper','游园小票','<div class="till"></div><div class="tillRoll"></div><button class="primary" id="keepBill">'+icon('save')+'保存小票</button>')
 const d=new Date(),date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('.')
 const rows=[['看过的展品',visitBook.size+' / '+all.length],['收进收藏夹',faves.size+' 件'],['遇见的伙伴',meetBook.size?[...meetBook].map(i=>poses[i][1]).join('、'):'去首页打个招呼'],['收集的印章',collected.size+' / 6']]
 const trip=passportStats()
 rows.push(['首次到访',trip.first],['累计来访',trip.visits+' 次'],['展品探索',trip.percent+'%'],['画面彩蛋',trip.count+' / '+gardenEggs.length])
 const items=[...visitBook].reverse().slice(0,4)
 let cv=pageCanvas(720,950+(rows.length-4)*62+items.length*52),c=cv.getContext('2d')
 c.fillStyle='#fffbec';c.fillRect(0,0,720,cv.height)
 function line(y){c.save();c.setLineDash([9,7]);c.beginPath();c.strokeStyle='#c1a47d';c.lineWidth=2;c.moveTo(67,y);c.lineTo(653,y);c.stroke();c.restore()}
 function put(s,y,size=28,x=360,align='center',color='#15463b',font='Microsoft YaHei'){
  c.fillStyle=color;c.font='bold '+size+'px "'+font+'",sans-serif';c.textAlign=align;c.fillText(s,x,y,align==='center'?636:380)
 }
 put('衡 水 桃 醋   ·   桃 作 伴',78,26)
 put('桃乡游园小票',161,58,360,'center','#12483e','SimSun')
 put(date+'     '+d.toTimeString().slice(0,5),214,28,360,'center','#a74428','Consolas');line(253)
 rows.forEach(([a,b],i)=>{put(a,316+i*62,29,70,'left');put(b,316+i*62,29,650,'right')})
 line(551+(rows.length-4)*62)
 let y=617+(rows.length-4)*62
 if(items.length){
  put('最近看过',y,31,70,'left','#bd4a2d')
  items.forEach((id,i)=>{y+=52;put('0'+(i+1)+'   '+catalog[id].title,y,28,70,'left');put(sections[catalog[id].group],y,23,650,'right')})
 }else put('第一站，去找一份喜欢的作品吧。',y,26)
 line(y+38);put('带走一份桃香，留下今天的好心情。',y+198,31,360,'center','#ac4426','SimSun')
 put('衡水湖　·　深州蜜桃　·　逗号不方',y+261,23)
 cv.setAttribute('role','img');cv.setAttribute('aria-label','桃乡游园小票，'+rows.map(a=>a.join(' ')).join('，'))
 view.querySelector('.tillRoll').append(cv)
 let btn=view.querySelector('#keepBill')
 btn.disabled=true;foley('paper',.94)
 Promise.allSettled(['art26','kid','art37'].map(printable)).then(arr=>{
   arr.forEach((r,i)=>{
    if(r.status!=='fulfilled')return
    const im=r.value,s=Math.min(108/im.width,110/im.height)
    c.drawImage(im,244+116*i-im.width*s*.5,y+157-im.height*s,im.width*s,im.height*s)
   })
   btn.disabled=false
 })
 btn.onclick=async()=>{try{deliver(await canvasPNG(cv),'桃乡游园小票-'+date+'.png')}catch{btn.textContent='请重新打开离线展厅'}}
}
function recordStop(t){
 visitBook.delete(t.id);visitBook.add(t.id);store('stop:'+t.id,Date.now())
}
function afterSeal(){
 if(!giftReady())return
 const bar=$('.steps')
 if(!bar||bar.querySelector('.openReward'))return
 const b=document.createElement('button');b.className='openReward inkLink'
 b.innerHTML=giftUnwrapped()?icon('sign')+'选一张四季卡':icon('heart')+'去拆信'
 b.onclick=()=>giftUnwrapped()?seasonCard():visitAnchor('.stampBook');bar.append(b)
}

