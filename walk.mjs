import * as T from 'three'
export function tour({id,host,canvas,cam,scene,renderer,opt,layout,applyLight}){
 applyLight(document.documentElement.classList.contains('night'))
 const onTheme=e=>{applyLight(e.detail);draw()}
 window.addEventListener('gallery-light',onTheme)
 const shop=id==='shop',ray=new T.Raycaster(),vector=new T.Vector3()
 const places=shop?[
 [0,2.79,0,-1.8,1.31],[-1.29,1.47,-3,.07,1.39],[-.69,1.83,-1.164,.01,1.25],[-1.29,-.905,-2.19,-2.56,1.49],[.734,-.015,1.64,-1.763,1.41],[1.022,2.274,2.43,.961,1.33]
 ]:[
 [0,5.1,0,1.42,1.64],[1.423,3.942,3.166,1.65,1.453],[-1.639,3.92,-3.09,1.633,1.458],[1.12,-.209,3.108,-2.65,1.41],[-1.292,-.307,-3.1,-2.373,1.4]
 ]
 const points=shop?[[0,.19,2.63],[-2.742,2.143,-.506],[-1.318,1.293,.777],[-2,2.039,-2.476],[1.787,1.282,-1.339],[2.5,1.299,1.778]]:
 [[0,.54,4.72],[3.09,2.2,2],[-3.09,2.2,2],[3.16,1.38,-2.31],[-3.11,1.48,-2.53]]
 let x=0,z=0,yaw=0,pitch=0,bird=false,range=1,az=0,tilt=.773,raf,dead=false,stepTimer
 const pins=opt.spots.map(([label],i)=>{
 let el=document.createElement('button')
 el.textContent=label;el.className='spot';el.onclick=()=>go(i);host.append(el)
 return el
 })
 function scheduleDraw(){
   if(!dead&&!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})
 }
 function draw(){
 if(dead)return
 let a=cam.aspect
 if(bird){
 let r=(shop?12.4:17.44)*range/Math.min(1.29,a),k=Math.cos(tilt)*r
 cam.fov=53
 cam.position.set(k*Math.sin(az),Math.sin(tilt)*r+1,k*Math.cos(az));cam.lookAt(0,.87,0)
 }else{
 cam.fov=Math.min(94,Math.max(70,92/a))
 cam.position.set(x,1.53,z)
 cam.rotation.order='YXZ';cam.rotation.set(pitch,yaw,0)
 }
 cam.updateProjectionMatrix()
 renderer.render(scene,cam)
 pins.forEach((b,j)=>{
 if(!bird){b.hidden=true;return}
 let pt=vector.set(...points[j]).project(cam)
 b.hidden=Math.abs(pt.x)>.91||Math.abs(pt.y)>.922
 b.style.left=50*(1+pt.x)+'%';b.style.top=50*(1-pt.y)+'%'
 })
 }
 let station=0,flight=0,lastWheel=-1000
 const ui=id=>document.getElementById(id)
 let guided=!!opt.location.guided
 const stops=places.map(([x,z,a,b,c])=>[x,z,Math.atan2(x-a,z-b),Math.atan2(c-1.53,Math.hypot(x-a,z-b))])
 const instructions=ui('modes').querySelector('.hint'),originalHint=instructions.textContent
 const group=ui('modes').querySelector('.tourStops')
 function mode(value){
  opt.location.guided=guided=value
  group.hidden=!value
  ui('guideMode').setAttribute('aria-pressed',String(value))
  ui('freeMode').setAttribute('aria-pressed',String(!value))
  instructions.textContent=value?'在画面上滚动，或用上下站按钮前进和返回。拖动可环顾，点店员或展品可互动。':originalHint
  if(!value)cancelAnimationFrame(flight)
 }
 function update(i){
   station=i;opt.status(i)
   ui('tourCount').textContent=(i+1)+' / '+places.length+'　'+(opt.spots[i]?.[0]||'全景')
   ui('guideBack').disabled=i<=0
   ui('guideNext').firstChild.textContent=i===places.length-1?'回入口 ':'下一站 '
 }
 function glide(i){
   if(bird||!guided||matchMedia('(prefers-reduced-motion: reduce)').matches)return go(i)
   cancelAnimationFrame(flight)
   const start=performance.now(),[X,Z,Y,P]=stops[i],from=[x,z,yaw,pitch],delta=Math.atan2(Math.sin(Y-yaw),Math.cos(Y-yaw))
   let via=shop&&((z>1.08&&Z<.92)||(Z>1.08&&z<.92))?[.04,1.05]:!shop&&((z>2.95&&Z<1)||(Z>2.95&&z<1))?[0,1.92]:null
   const dur=clampTime(540+Math.hypot(X-x,Z-z)*115)
   function clampTime(t){return Math.min(1150,t)}
   update(i)
   function step(t){
    if(dead)return
    let p=Math.max(0,Math.min(1,(t-start)/dur)),s=p*p*(3-2*p),h=1-s
    if(via){
     let a=s<.5?from:via,b=s<.5?via:[X,Z],q=s<.5?s*2:s*2-1
     x=a[0]+(b[0]-a[0])*q;z=a[1]+(b[1]-a[1])*q
    }else{x=h*from[0]+s*X;z=h*from[1]+s*Z}
    yaw=from[2]+s*delta;pitch=h*from[3]+s*P
    draw();if(p<1)flight=requestAnimationFrame(step)
   }
   flight=requestAnimationFrame(step)
 }
 ui('guideMode').onclick=()=>{mode(true);if(bird)go(0);else glide(station)}
 ui('freeMode').onclick=()=>mode(false)
 ui('guideBack').onclick=()=>glide(Math.max(0,station-1))
 ui('guideNext').onclick=()=>glide((station+1)%places.length)
 mode(guided)
 function go(i){
 cancelAnimationFrame(flight)
 if(i<0)mode(false)
 bird=i<0
 layout.roofs.forEach(o=>o.visible=!bird)
 if(bird){az=.16;tilt=shop?.901:.738;range=1}
 else{
 let [X,Z,a,b,c]=places[i];x=X;z=Z
 yaw=Math.atan2(x-a,z-b);pitch=Math.atan2(c-1.53,Math.hypot(x-a,z-b))
 }
 update(i);draw()
 }
 function size(){
 if(!host.clientWidth||!host.clientHeight||dead)return
 cam.aspect=host.clientWidth/host.clientHeight
 renderer.setSize(host.clientWidth,host.clientHeight,false);scheduleDraw()
 }
 let down,pts=new Map()
 function pinch(){let [a,b]=pts.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{cancelAnimationFrame(flight);canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)
 down=pts.size===1?[e.clientX,e.clientY]:null}
 // The photo frame has two printed mascots and an open window onto Xiaoman.
 function pick(e){
   let b=canvas.getBoundingClientRect()
   ray.setFromCamera({x:(e.clientX-b.x)/b.width*2-1,y:1-2*(e.clientY-b.y)/b.height},cam)
   for(const hit of ray.intersectObjects(layout.targets,false)){
     let action=hit.object.userData.action
     if(!bird&&hit.distance>=7)break
     if(action[0]==='friends'){
       let {x,y}=hit.uv
       if(x<.274&&x>.034&&y>.17&&y<.56)return ['taotao','桃桃']
       if(x>.66&&x<.963&&y>.17&&y<.59)return ['cucu','醋醋']
       continue
     }
     if(!bird||/^(staff|xiaoman)/.test(action[0]))return action
   }
 }
 canvas.onpointermove=e=>{
 let prev=pts.get(e.pointerId)
 if(!prev){if(e.pointerType==='mouse')canvas.style.cursor=pick(e)?'pointer':'grab';return}
 let dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
 let dist=pts.size===2?pinch():0;pts.set(e.pointerId,e)
 if(bird){
 if(dist)range=Math.min(1.65,Math.max(.54,range*dist/Math.max(16,pinch())))
 else{az-=dx*.009;tilt=Math.max(.23,Math.min(1.5,tilt+dy*.008))}
 }else{yaw+=dx*.006;pitch=Math.max(-1.25,Math.min(1.2,pitch+dy*.006))}
 scheduleDraw()
 }
 canvas.onpointerup=e=>{
 pts.delete(e.pointerId)
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return
 let action=pick(e)
 if(action)opt.showItem(...action)
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>pts.delete(e.pointerId)
 canvas.onwheel=e=>{
 if(guided&&!bird&&!e.ctrlKey){
  let dir=Math.sign(e.deltaY),t=performance.now()
  if(!dir||station+dir<0||station+dir>=places.length)return
  e.preventDefault()
  if(t-lastWheel>760&&Math.abs(e.deltaY)>=1){lastWheel=t;glide(station+dir)}
  return
 }
 if(!bird)return;e.preventDefault();range=Math.min(1.65,Math.max(.54,range*Math.exp(e.deltaY*.0013)));scheduleDraw()}
 function legal(a,b){
 if(Math.abs(a)>(shop?3.255:5.254)||Math.abs(b)>(shop?2.804:5.146))return false
 return !layout.walls.some(([l,r,u,d])=>a>l&&a<r&&b>u&&b<d)
 }
 function move(i,len=.144){
 if(dead||bird)return
 if(guided)mode(false)
 let angle=yaw+[Math.PI/2,0,Math.PI,-Math.PI/2][i]
 let X=x-Math.sin(angle)*len,Z=z-Math.cos(angle)*len
 if(legal(X,z))x=X;if(legal(x,Z))z=Z
 draw()
 }
 function keys(e){
 if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return
 const i=['arrowleft','arrowup','arrowdown','arrowright','a','w','s','d'].indexOf(e.key.toLowerCase())
 if(i<0)return;e.preventDefault()
 if(guided){glide(Math.min(stops.length-1,Math.max(0,station+([-1,1,-1,1][i%4]))));return}
 if(bird){if(i%4===1||i%4===2)tilt=Math.max(.2,Math.min(1.53,tilt+(i%4===1?.08:-.08)));else az+=i%4===0?-.125:.125;draw()}
 else move(i%4)
 }
 const off=()=>clearInterval(stepTimer)
 const observer=new ResizeObserver(size)
 document.querySelectorAll('[data-spot]').forEach((b,i)=>b.onclick=()=>glide(i))
 document.querySelectorAll('[data-walk]').forEach((b,i)=>{
 b.onpointerdown=e=>{off();b.setPointerCapture(e.pointerId);move(i);stepTimer=setInterval(()=>move(i,.091),65)}
 b.onclick=e=>{if(!e.detail)move(i)}
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=off
 })
 document.getElementById('aerial').onclick=()=>go(bird?0:-1)
 document.getElementById('walkHome').onclick=()=>go(0)
 document.addEventListener('keydown',keys);window.addEventListener('blur',off)
 observer.observe(host);size();cancelAnimationFrame(raf);raf=0;go(opt.location?.zone??(shop?0:-1))
 if(opt.location?.camera){
  ;[x,z,yaw,pitch,az,tilt,range]=opt.location.camera
  draw()
 }
 opt.track?.(()=>[x,z,yaw,pitch,az,tilt,range])
 return ()=>{dead=true;cancelAnimationFrame(flight);off();cancelAnimationFrame(raf);window.removeEventListener('gallery-light',onTheme);observer.disconnect();document.removeEventListener('keydown',keys);window.removeEventListener('blur',off);pins.forEach(b=>b.remove())}
}

