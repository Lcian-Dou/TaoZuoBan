import {cpuRenderer} from './cpu.mjs'
import {populate} from './places.mjs'
import {tour} from './walk.mjs'
import {otherModel} from './more-models.mjs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const PI=Math.PI, tau=2*PI
function makeCanvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function simplify(a,epsilon){
 if(a.length<=2)return a
 let p=a[0],q=a.at(-1),max=0,j=0
 for(let i=1;i<a.length-1;i++){
  let b=a[i],dx=q.x-p.x,dy=q.y-p.y,x=b.x-p.x,y=b.y-p.y,t=Math.min(1,Math.max(0,(x*dx+y*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-dx*t,y-dy*t)
  if(d>max){max=d;j=i}
 }
 return max<=epsilon?[p,q]:[...simplify(a.slice(0,j+1),epsilon).slice(0,-1),...simplify(a.slice(j),epsilon)]
}
function contours(src,w,h,threshold=120){
 let X=Math.max(84,Math.round(345*w/Math.max(w,h))),Y=Math.round(X*h/w),c=makeCanvas(X,Y),ctx=c.getContext('2d')
 ctx.drawImage(src,0,0,X,Y)
 let pix=ctx.getImageData(0,0,X,Y).data,edges=new Map(),pt=(x,y)=>y*(X+1)+x,
 on=(x,y)=>x>=0&&x<X&&y>=0&&y<Y&&pix[(y*X+x)*4+3]>threshold
 let push=(i,j)=>{let a=edges.get(i)||[];a.push(j);edges.set(i,a)}
 for(let y=0;y<Y;y++)for(let x=0;x<X;x++)if(on(x,y)){
 if(!on(x,y-1))push(pt(x,y),pt(x+1,y))
 if(!on(x+1,y))push(pt(x+1,y),pt(x+1,y+1))
 if(!on(x,y+1))push(pt(x+1,y+1),pt(x,y+1))
 if(!on(x-1,y))push(pt(x,y+1),pt(x,y))
 }
 let loops=[]
 while(edges.size){
 let first=edges.keys().next().value,points=[],n=first,prev=0
 while(edges.has(n)){
 points.push(new T.Vector2((n%(X+1)/X-.5)*w,(.5-Math.floor(n/(X+1))/Y)*h))
 let a=edges.get(n),next=prev===1?X+1:prev===X+1?-1:prev===-1?-X-1:1
 let m=a.splice(Math.max(0,a.indexOf(n+next)),1)[0]
 if(!a.length)edges.delete(n)
 prev=m-n;n=m;if(n===first)break
 }
 if(points.length>16){
 let pts=simplify(points.concat(points[0]),Math.max(w,h)*.0025).slice(0,-1)
 if(pts.length>2)loops.push(pts)
 }}
 loops.sort((a,b)=>Math.abs(T.ShapeUtils.area(b))-Math.abs(T.ShapeUtils.area(a)))
 let shapes=[],outlines=[]
 function includes(loop,p){
 let inside=false
 for(let j=loop.length-1,i=0;i<loop.length;j=i++){
 let a=loop[i],b=loop[j]
 if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside
 }
 return inside
 }
 for(let loop of loops){
 if(T.ShapeUtils.isClockWise(loop)){shapes.push(new T.Shape(loop));outlines.push(loop)}
 else {let k=outlines.length-1;while(k>=0&&!includes(outlines[k],loop[0]))k--;if(k>=0)shapes[k].holes.push(new T.Path(loop))}
 }
 return shapes
}
let renderer,software=false
function acquire(){
 if(renderer&&(!software||!renderer.getContext)&&(!renderer.getContext||!renderer.getContext().isContextLost()))return renderer
 if(!software){
 try{
 let canvas=document.createElement('canvas')
 let flags={antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true}
 let context=canvas.getContext('webgl2',flags)
 if(context&&!context.isContextLost())return renderer=new T.WebGLRenderer({canvas,context,...flags})
 }catch{}
 }
 software=true
 return renderer=cpuRenderer()
}
window.peachOrbit=function(host,id,v,opt,slider,auto,reset){
 let setSpread,sequenceTurn,layout,removeWalk,touring=id==="shop"||id==="market",dial,stopped=false,raf,spin=false,pending=[],maps=[],model=new T.Group(),scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.01,120),dx=.36,dy=.18,scale=1
 acquire()
 function lost(e){
 e?.preventDefault()
 if(stopped||software)return
 queueMicrotask(()=>{if(stopped)return;let old=renderer;software=true;opt.retry?.();old?.dispose?.()})
 }
 let canvas=renderer.domElement;canvas.className='orbit';canvas.setAttribute('aria-label','三维模型，拖动旋转，滚轮或双指缩放');canvas.tabIndex=0
 canvas.dataset.mode=software?'software':'webgl'
 canvas.addEventListener('webglcontextlost',lost)
 host.append(canvas);host.classList.add('building')
 const compact=matchMedia('(max-width: 800px), (pointer: coarse)').matches
 const lightBottle=!!opt.sequence&&(compact||software)
 renderer.setPixelRatio(Math.min(devicePixelRatio,compact?(touring?1.15:opt.sequence?1.25:1.5):opt.sequence?1.5:2));renderer.setClearColor(0,0)
 scene.add(model)
 let hemi=new T.HemisphereLight(0xfffdfa,0xffebd7,1.84),light=new T.DirectionalLight(0xfff5ec,1.63),rim=new T.DirectionalLight(0xfffdfa,1.2)
 light.position.set(-3,6,5);rim.position.set(3,1,-4);let fill=new T.DirectionalLight(0xfffffe,.81);fill.position.set(4,2,7);scene.add(hemi,light,rim,fill)

 const sources=new Map(),surfaceMaps=new Map()
 function decode(n){
 let key=typeof n==='number'?'g'+n:n
 if(!sources.has(key))sources.set(key,window.peachSource(key).then(src=>new Promise((resolve,reject)=>{
   if(!src){reject(Error('Missing '+key));return}
   let img=new Image(),timeout=setTimeout(()=>{img.src='';reject(Error('Timeout '+key))},15000)
   img.onload=()=>{clearTimeout(timeout);resolve(img)}
   img.onerror=()=>{clearTimeout(timeout);reject(Error('Image '+key))}
   img.src=src
 })))
 return sources.get(key)
 }
 function texture(n,crop,adjust){
 let key=touring&&!adjust?n+'|'+(crop||[]).join(','):''
 if(key&&surfaceMaps.has(key))return surfaceMaps.get(key)
 let tx=new T.Texture();if(key)surfaceMaps.set(key,tx);maps.push(tx);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 pending.push(decode(n).then(img=>{
 if(stopped)return
 let [x,y,w,h]=crop||[0,0,1,1],W=img.naturalWidth,H=img.naturalHeight
 let max=compact?(opt.sequence?896:touring?768:1280):id==='calendar'?1350:(touring?1250:2048),scale=Math.min(1,max/Math.max(w*W,h*H))
 let c=makeCanvas(Math.round(W*w*scale),Math.round(H*h*scale)),g=c.getContext('2d',{willReadFrequently:true})
 g.imageSmoothingQuality='high';g.drawImage(img,x*W,y*H,w*W,h*H,0,0,c.width,c.height)
 if(adjust)adjust(c,g);tx.image=c;tx.needsUpdate=true
 }))
 return tx
 }
 const mat=(val,extra={})=>val?.isMaterial?val:new T.MeshStandardMaterial({roughness:.67,metalness:.025,...(val?.isTexture?{map:val}:{color:val}),...extra})
 function add(geo,paint,x=0,y=0,z=0){let m=new T.Mesh(geo,Array.isArray(paint)?paint.map(a=>mat(a)):mat(paint));model.add(m);m.position.set(x,y,z);return m}
 function box(w,h,d,c,x=0,y=0,z=0,r=0){return add(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
 function plate(w,h,c,x=0,y=0,z=0){return add(new T.PlaneGeometry(w,h),mat(c,{alphaTest:.3}),x,y,z)}
 function cyl(rt,rb,h,c,x=0,y=0,z=0,s=96){return add(new T.CylinderGeometry(rt,rb,h,s),c,x,y,z)}
 function ball(x,y,z,a,b,c,color){let m=add(new T.SphereGeometry(1,40,24),color,x,y,z);m.scale.set(a,b,c);return m}
 function tube(points,r,color){return add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),56,r,12),color)}
 function ring(x,y,z,r,b,c,flat=false){let o=add(new T.TorusGeometry(r,b,lightBottle?6:18,lightBottle?36:80),c,x,y,z);if(flat)o.rotation.x=PI/2;return o}
 function sticker(n,h,d,color,back=null,x=0,y=0,z=0,sizing=0,threshold=108,crop){
 let a=texture(n,crop),b=back===null?null:texture(back),piece=new T.Group();piece.position.set(x,y,z);model.add(piece)
 pending.push(pending[pending.length-(b?2:1)].then(()=>{
 if(stopped)return
 let w=sizing||h*a.image.width/a.image.height,shapes=contours(a.image,w,h,threshold)
 if(!shapes.length)throw Error('outline '+n)
 let geo=new T.ExtrudeGeometry(shapes,{depth:d,bevelEnabled:false,curveSegments:3}),p=geo.attributes.position,no=geo.attributes.normal,uv=geo.attributes.uv
 for(let i=0;i<p.count;i++){let u=p.getX(i)/w+.5;uv.setXY(i,no.getZ(i)<0&&b?1-u:u,p.getY(i)/h+.5)}
 let side=mat(color)
 geo.groups.slice().forEach(g=>{if(!g.materialIndex){g.count/=2;g.materialIndex=2;geo.addGroup(g.start+g.count,g.count,0)}})
 let o=new T.Mesh(geo,[mat(a),side,b?mat(b):side]);piece.add(o);o.position.z=-d/2
 }));return piece
 }
 const greens=['#007866','#f38574','#2c6770'],red=['#f05247','#f4b437','#037365','#ff7960'],cream='#fff3df',gold=mat('#e6a23b',{metalness:.5,roughness:.34}),metal=mat('#b0bfbb',{metalness:.52,roughness:.26})
 async function build(){
 let tools={id,v,opt,scene,model,texture,add,mat,box,cyl,plate,maps,ring,cream,metal,sticker}
 if(touring)layout=populate(tools);else
 if(id==='carton'||id==='gift'||id==='bag'){
 let is=id==='carton',gift=id==='gift',n=(is?'net':gift?'giftface':'bagnet')+v
 let cut=(x,y,w,h,src=n)=>texture(src,[x,y,w,h])
 if(is){
 let a=[.003,.218,.476,.698,.951],face=i=>cut(a[i],.147,a[i+1]-a[i]-.002,.729)
 box(1.76,3.8,1.52,[face(2),face(0),cream,cream,face(1),face(3)])
 for(let k of [-1,1])box(1.756,.01,1.49,'#f6e6cd',0,k*1.9,.008)
 }else if(gift){
 let sides=[cut(.866,.206,.129,.583),cut(.004,.205,.125,.59),cut(.178,.02,.64,.15),cut(.178,.831,.64,.151)]
 dx=.51;dy=.3;box(4,2.56,.69,[...sides,cut(.139,.173,.72,.65),cream])
 let band=['#c94244','#e0841b','#2791ae','#006951'][v];box(3.99,2.55,.09,[band,band,band,band,band,cut(.14,.174,.72,.647,'giftrear'+v)],0,0,-.37)
 }else{
 let c=['#d95450','#ed7c20','#138366','#036754'][v],w=3.9,h=2.38,d=.94
 let wall=(z,b)=>box(w,h,.04,[c,c,cream,cream,b?cream:cut(.014,.147,.369,.665),b?cut(.494,.145,.372,.669):cream],0,0,z)
 wall(d/2,false);wall(-d/2,true)
 box(.035,h,d,c,-w/2);box(.035,h,d,c,w/2);box(w,.035,d,cream,0,-h/2)
 for(let t of [1,-1]){
 let z=t*(d/2+.034)
 tube([[-.82,.95,z],[-.78,1.59,z],[-.5,2.17,z],[0,2.36,z],[.5,2.17,z],[.78,1.59,z],[.82,.95,z]],.055,c)
 for(let j of [-1,1])ring(.82*j,.95,z,.066,.015,gold)
 }
 }
 }else if(id==='bottle'){
 let glass=mat('#f19c18',{roughness:.18,metalness:.2})
 let arr=[[0,-1.7],[.465,-1.7],[.54,-1.675],[.57,-1.59],[.57,-.23],[.55,-.08],[.49,.14],[.34,.56],[.245,.95],[.217,1.15],[.217,1.52],[0,1.52]]
 add(new T.LatheGeometry(arr.map(a=>new T.Vector2(...a)),lightBottle?42:108),glass)
 // Keep transparent export margins off the opaque paper material.
   const wraps=(opt.sequence||[v]).map(n=>texture('label'+n,[0,0,1,n===7?540/584:1],(paper,ink)=>{
     ink.globalCompositeOperation='destination-over'
     ink.fillStyle='#fff7ef';ink.fillRect(0,0,paper.width,paper.height)
   }))
 const skin=add(new T.CylinderGeometry(.574,.574,1.12,lightBottle?48:128,1,true,-PI-1.64,tau),wraps[0],0,-.82)
 if(opt.sequence){
   dx=0;dy=.06;scale=1.09
   sequenceTurn=(i,angle)=>{if(stopped)return;skin.material.map=wraps[i];dx=angle;paint()}
   // Rely on continuous specular reflections across the entire lathed surface.
 }
 cyl(.26,.26,.305,cream,0,1.55,0,lightBottle?36:96)
 if(!lightBottle)for(let i=0;i<65;i++)cyl(.008,.008,.258,'#ede2d3',.259*Math.sin(tau*i/65),1.56,.259*Math.cos(tau*i/65),6)
 ring(0,1.365,0,.235,.019,gold,true);ring(0,-1.64,0,.528,.022,'#fff3c3',true)
 }else if(id==='cup'){
 const dark=['#fb594f','#239c94','#ff9814'][v],light=['#ffb4a1','#95e4d0','#ffdc78'][v],print=124+4*v
 cyl(.8,.8,1.87,[texture(print),light,light],0,.14).rotation.y=PI*.52
 cyl(.8,.59,.265,light,0,-.925)
 cyl(.59,.57,.73,light,0,-1.415)
 cyl(.59,.585,.32,[texture(print+1),light,light],0,-1.64)
 cyl(.598,.574,.112,dark,0,-1.81)
 ring(0,-1.79,0,.565,.035,dark,true)
 cyl(.84,.84,.195,dark,0,1.17)
 cyl(.806,.84,.08,light,0,1.30)
 tube([[.03,1.31,0],[.03,1.69,0],[-.018,1.795,0],[-.22,2.01,0]],.062,dark)
 for(let k of [-1,1])ball(.033+k*.077,1.54,.075,.115,.148,.056,dark).rotation.z=-k*.61
 tube([[.73,.97,0],[1.25,.97,0],[1.4,.81,0],[1.41,-.32,0],[1.29,-.52,0],[.72,-.52,0]],.112,dark)
 }else if(id==='badge'){
 let n=[56,64,72,79][v],c=red[v]
 cyl(1.6,1.6,.13,c).rotation.x=PI/2
 function disc(i,z,k){let o=add(new T.PlaneGeometry(3.24,3.24),mat(texture(i),{transparent:true,alphaTest:.44}),0,0,z);o.rotation.z=k;return o}
 dial=disc(88,.078,-opt.turn*PI/2);disc(n+2,.087,0)
 let back=disc(n+1,-.072,0);back.rotation.y=PI
 box(.34,1.35,.11,c,0,.14,-.15,.05);box(.38,1.31,.1,cream,0,.12,-.24,.045)
 }else if(id==='calendar'){
 for(let i=v;i<6;i++){
 let a=texture(103+i),b=texture(109+i)
 pending.push(pending[pending.length-2].then(()=>{
 if(stopped)return;let h=a.image.height/a.image.width*3.65
 let z=(3-i)*.072
 plate(3.65,h,a,0,h/2,z);plate(3.65,h,b,0,h/2,z-.01).rotation.y=PI
 }))
 }
 box(2.13,.37,.84,'#ffa70c',0,.002,0,.075)
 let c=makeCanvas(540,110),g=c.getContext('2d');g.fillStyle='#ffa70c';g.fillRect(0,0,540,110);g.fillStyle='#fffaf0';g.font='bold 74px Arial';g.textAlign='center';g.fillText('·  2027  ·',270,80)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;maps.push(tex);plate(1.34,.28,tex,0,0,.422)
 }else if(id==='umbrella'){
   // An eight-panel canopy follows curved ribs of constant length. A sliding collar and
   // eight rigid stays connect the rib midpoints to the pole at every opening angle.
   const fabric=texture(v?101:99,undefined,(c,g)=>{
    g.globalCompositeOperation='destination-over';g.fillStyle=v?'#12685b':'#fce5c5';g.fillRect(0,0,c.width,c.height)
   })
   const rows=20,pleats=6,cols=8*pleats,step=PI/4,offset=PI/8,L=2.65
   const mesh=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array((rows+1)*(cols+1)*3),3)
   const uv=[],idx=[],links=[],staff=mat('#a2875b',{metalness:.6,roughness:.36}),trim=v?'#bd984c':'#ac6238'
   function radial(j){
    const phi=offset+Math.floor(j/pleats)*step,q=j%pleats/pleats
    return [Math.sin(phi)*(1-q)+Math.sin(phi+step)*q,Math.cos(phi)*(1-q)+Math.cos(phi+step)*q]
   }
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const [x,z]=radial(j),n=i*(cols+1)+j
    uv.push(.5+x*.539*i/rows,.5-z*.539*i/rows)
    if(i&&j)idx.push(n-cols-2,n-1,n,n-cols-2,n,n-cols-1)
   }
   mesh.setAttribute('position',vertices);mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mesh.setIndex(idx)
   add(mesh,mat(fabric,{side:T.FrontSide,roughness:.93}))
   add(mesh,mat(v?'#85b9a2':'#ecd6ac',{side:T.BackSide,roughness:.94}))
   cyl(.032,.032,3.04,metal,0,.25);cyl(.042,.083,.19,staff,0,1.76)
   tube([[0,-1.05,0],[0,-1.67,0],[-.12,-1.95,0],[-.38,-2,0],[-.6,-1.87,0],[-.64,-1.64,0]],.082,'#794427')
   cyl(.084,.084,.085,gold,-.64,-1.605)
   const runner=cyl(.075,.067,.185,staff)
   const up=new T.Vector3(0,1,0),dir=new T.Vector3()
   function rod(a,b,r,color){
    const m=links[cursor]??=cyl(r,r,1,color,0,0,0,7);cursor++
    dir.subVectors(b,a);m.scale.y=dir.length()
    m.position.lerpVectors(a,b,.5);m.quaternion.setFromUnitVectors(up,dir.normalize())
   }
   const tips=Array.from({length:8},()=>ball(0,0,0,.032,.048,.032,trim))
   let cursor
   setSpread=value=>{
    const f=Math.min(1,Math.max(0,value/100)),bend=.012+.498*f,a=.084+.993*f
    function arc(t){
     let crown=a+bend,u=crown-2*bend*t
     return [L*(Math.cos(u)-Math.cos(crown))/(2*bend),L*(Math.sin(crown)-Math.sin(u))/(2*bend)]
    }
    const [reach,drop]=arc(.5)
    runner.position.y=1.69-drop-Math.sqrt(Math.max(.01,1.41**2-reach**2))
    cursor=0
    for(let i=0;i<=rows;i++){
     let t=i/rows,[R,D]=arc(t)
     for(let j=0;j<=cols;j++){
      const [x,z]=radial(j),q=j%pleats/pleats
      let crease=Math.sin(PI*q),r=R*(1-.39*(1-f)**2*crease)
      vertices.setXYZ(i*(cols+1)+j,x*r,1.69-D+(.018-.06*(1-f))*crease*t,z*r)
     }
    }
    vertices.needsUpdate=true;mesh.computeVertexNormals();mesh.computeBoundingSphere()
    for(let k=0;k<8;k++){
     let [x,z]=radial(k*pleats)
     function node(t){
      const [R,D]=arc(t)
      return new T.Vector3(x*R,1.672-D,z*R)
     }
     rod(runner.position,node(.5),.013,staff)
     let end=node(0)
     for(let s=1;s<=10;s++){let prev=end;end=node(s/10);rod(prev,end,.011,'#764831')}
     tips[k].position.copy(end)
    }
   }
   setSpread(100)
   const frame=new T.Group()
   frame.add(...model.children.slice());model.add(frame)
   dy=.31;dx=.06
   }else if(id==='case'){
 let n=[27,33,36,30][v],c=['#ff8777','#00725b','#ffb900','#006558'][v]
 sticker(n+1,3.6,.20,c)
 if(v!==1)sticker(n+2,v===3?1.81:1.05,.095,c,null,0,v===3?-.57:-.17,.15)
 else{tube([[.85,-1.38,0],[1.28,-1.31,0],[1.56,.6,0],[1.42,.81,0],[1.2,.59,0],[1.16,-.53,.06],[.85,-1.38,0]],.042,c)
 ball(1.24,-.58,.03,.13,.2,.08,'#ff9479')}
 box(.055,.62,.12,c,-.906,.66,0,.025)
 }else if(id==='app'){
 box(1.87,3.7,.19,'#163937',0,0,0,.094)
 plate(1.775,3.46,texture('ui'+(v+1)),0,0,.096)
 for(let i=0;i<2;i++){cyl(.165,.165,.083,'#051915',.61,1.51-i*.39,-.116).rotation.x=PI/2;ring(.61,1.51-i*.39,-.153,.16,.014,metal)}
 box(.046,.33,.075,metal,.95,.71,0,.02)
 }else if(id==='bookmark'){
 sticker(43+v*3,4,.037,cream,44+v*3)
 }else if(id==='magnet'){
 if(v===0){
    // Separate the upper plaque and peach finial from the printed perspective hook.
    sticker(90,2.7,.19,'#eb5147',null,0,.448,0,0,120,[0,0,1,861/1150])
    const glaze=mat('#f45545',{roughness:.36,metalness:.08})
    tube([[-.345,-.842,-.061],[-.345,-1.037,-.014],[-.345,-1.19,.016],[-.31,-1.4,.046],[-.17,-1.56,.19],[.13,-1.56,.55],[.274,-1.465,.708],[.327,-1.295,.787],[.327,-1.2,.796]],.148,glaze)
    ball(.321,-1.262,.787,.154,.146,.119,glaze)
    sticker(90,.554,.14,'#dc433a',null,.343,-1.198,.871,0,128,[348/644,866/1150,187/644,175/1150])
    dx=-.42;dy=.13
   }else sticker(90+v*2,3.6,.19,['#e54e34','#108772','#ebb146','#006c64'][v])
 cyl(.6,.6,.11,'#3c4141',0,.35,-.14).rotation.x=PI/2
 if(v===1)box(.53,.93,.2,'#145b4d',0,-.99,-.16,.08)
 if(v===3)box(1.36,.08,.18,metal,0,-1.22,.13,.025)
 }else if(id==='tote'){
 let n=7+3*v,c=greens[v],w=[3.2,3.28,2.45][v],h=[2.38,2.46,2.73][v],d=.91,y=[.328,.264,.277][v]
 let face=texture(n,[0,y,1,.982-y]),back=texture(n+1,[0,y,1,.982-y])
 box(w,h,d,c,0,0,0,.177);plate(w,h,face,0,0,d/2+.004);plate(w,h,back,0,0,-d/2-.004).rotation.y=PI
 box(w-.45,.024,.53,'#564633',0,h/2,0,.011)
 for(let k of [-1,1]){let z=k*.431,b=h/2;tube([[-.655,b-.15,z],[-.63,b+.51,z],[-.51,b+.96,z],[.012,b+1.1,z],[.51,b+.96,z],[.63,b+.51,z],[.655,b-.15,z]],.086,c)}
 }else if(id==='mat'){sticker(136+v,3.3,.1,'#eed49a');dy=.44}
 else if(id==='charm'){sticker(139+v,3.9,.075,'#ffdf97',null,0,0,0,0,72)}
 else if(id==='paper'){
 let a=texture('paper'+v)
 pending.push(pending.at(-1).then(()=>{if(stopped)return;let w=a.image.width/a.image.height*3.25
 box(w,3.25,.048,cream);plate(w,3.25,a,0,0,.026)}))
 }
 else{ if(id==="truck")dx=-.53;if(id==="fold"){dx=(opt.u?PI:0)+.21;dy=.075}otherModel(tools)}
 await Promise.all(pending);sources.clear()
 }

 let radius=3,home,baseDist=10,last=0,oldWidth,oldHeight,dragFrame=0
 function size(){
 if(stopped||!host.clientWidth||!host.clientHeight)return
 let w=host.clientWidth,h=host.clientHeight
 if(w===oldWidth&&h===oldHeight)return
 oldWidth=w;oldHeight=h
 cam.aspect=w/h;cam.updateProjectionMatrix()
 renderer.setSize(w,h,false);baseDist=radius*4.17/Math.min(cam.aspect*(opt.sequence?2.35:1),1);paint()
 }
 function paint(){
 if(stopped)return
 if(!home)return
 cam.position.z=baseDist/scale
 model.rotation.order='XYZ';model.rotation.set(dy,dx,0)
 renderer.render(scene,cam)
 }
 const fit=x=>Math.max(.55,Math.min(2.4,x))
 function queueDrag(){
   if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;paint()})
 }
 function zoom(x){scale=fit(x);slider.value=Math.round(scale*100);queueDrag()}
 function tick(now){if(stopped||!spin)return
 if(last)dx+=Math.min(48,now-last)*.00058
 last=now;paint();raf=requestAnimationFrame(tick)}
 function play(yes){cancelAnimationFrame(orbitMotion?.id);spin=yes;last=0;auto.textContent=yes?'停止旋转':'自动旋转';auto.setAttribute('aria-pressed',yes);cancelAnimationFrame(raf);if(yes)raf=requestAnimationFrame(tick)}
 let pts=new Map(),distance=()=>{let [a,b]=[...pts.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);play(false)}
 canvas.onpointermove=e=>{
 let prev=pts.get(e.pointerId);if(!prev)return
 let old=pts.size===2?distance():0
 pts.set(e.pointerId,e)
 if(old>0){zoom(scale*distance()/old);return}
 dx+=(e.clientX-prev.clientX)*.012;dy+=(e.clientY-prev.clientY)*.012
 queueDrag()}
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>pts.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.0015))}
 canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();e.stopPropagation();play(false)
 dx+=({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*PI/8;dy+=({ArrowUp:-1,ArrowDown:1}[e.key]||0)*PI/8;paint()}}
 if(!touring){
 slider.oninput=()=>zoom(+slider.value/100)
 auto.onclick=()=>play(!spin)
 reset.onclick=()=>{play(false);dx=home?.x||0;dy=home?.y||0;zoom(1)}
 }
 const observer=new ResizeObserver(size)
 build().then(()=>{
 if(stopped)return
 if(touring){
   function applyLight(dark){
     hemi.color.set(dark?0x98bdfa:0xfffdfa);hemi.groundColor.set(dark?0x9b747d:0xffebd7);hemi.intensity=dark?.82:1.84
     light.color.set(dark?0xffe0bd:0xfff5ec);light.intensity=dark?.54:1.63
     rim.color.set(dark?0x98bcff:0xfffdfa);rim.intensity=dark?.57:1.2
     fill.intensity=dark?.19:.81
     layout.lighting(dark)
   }
   removeWalk=tour({id,host,canvas,cam,scene,renderer,opt,layout,applyLight});host.classList.remove("building");return}
 let bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),dim=bounds.getSize(new T.Vector3())
 radius=setSpread?2.54:Math.max(Math.max(dim.x,dim.y,dim.z)*.535,dim.length()*.446)
 for(let o of model.children)o.position.sub(center)
 home={x:dx,y:dy}
 if(setSpread)setSpread(opt.spread??100)
 size();observer.observe(host);host.classList.remove('building')
 if(opt.sequence){canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');canvas.onwheel=null;opt.ready?.()}
 }).catch(e=>{console.error('模型加载异常',e);if(!stopped&&!software){lost();return}if(!stopped){host.classList.remove('building');host.innerHTML='<div class="no3d">贴图未能完整载入，请检查文件是否已解压。<br><button class="secondary">重新加载</button></div>';host.querySelector('button').onclick=()=>opt.retry?.()}})
 function dispose(){stopped=true;canvas.removeEventListener('webglcontextlost',lost);removeWalk?.();sources.clear();cancelAnimationFrame(dialMotion?.id);cancelAnimationFrame(orbitMotion?.id);observer.disconnect();host.classList.remove('building');cancelAnimationFrame(raf)
 cancelAnimationFrame(dragFrame)
 canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=canvas.onwheel=canvas.onkeydown=null
 model.traverse(o=>{if(!o.geometry)return;o.geometry.dispose();for(let m of [].concat(o.material))m.dispose()})
 for(let a of maps)a.dispose()
 renderer.renderLists.dispose();canvas.remove()
 }
 function ease(fn){
 let t=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:460
 function step(stamp){
 if(stopped)return
 let p=Math.max(0,Math.min(1,(stamp-t)/duration));fn(.5-.5*Math.cos(p*PI));paint()
 if(p<1)step.id=requestAnimationFrame(step)
 }
 step.id=requestAnimationFrame(step)
 return step
 }
 let orbitMotion,dialMotion
 dispose.scrub=(i,angle)=>sequenceTurn?.(i,angle)
 dispose.angle=i=>{
 if(!home)return
 play(false);cancelAnimationFrame(orbitMotion?.id)
 let [h,v]=[[0,0],[PI,0],[PI/2,0],[-PI/2,0],[0,PI/2],[0,-PI/2]][i],x=dx,y=dy,
 arc=a=>Math.atan2(Math.sin(a),Math.cos(a))
 orbitMotion=ease(p=>{dx=x+p*arc(h-x);dy=y+p*arc(v-y)})
 }
 dispose.spread=value=>{opt.spread=value;if(home&&setSpread){setSpread(value);paint()}}
 dispose.tickDial=i=>{
 if(!dial)return
 cancelAnimationFrame(dialMotion?.id)
 let orig=dial.rotation.z
 dialMotion=ease(p=>{dial.rotation.z=orig+p*(-i*PI/2-orig)})
 }
 return dispose
}
