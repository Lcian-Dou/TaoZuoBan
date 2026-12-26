import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function populate({id,scene,model,texture,add,mat,box,cyl,plate,maps,ring}){
const P=Math.PI,wood='#c2834e',maple='#ebb982',teak='#8c5536',dark='#293239',white='#fff5de',green='#006457',peach='#ff775c',red='#f44845',amber='#ffb129',mint='#9bc79e'
const shop=id==='shop',cache=new Map(),roofs=[],zones=[],walls=[],targets=[]
function tx(k,crop){
 let name=k+JSON.stringify(crop)
 if(!cache.has(name))cache.set(name,texture(k,crop))
 return cache.get(name)
}
function image(key,w,h,x,y,z,rot=0,crop){
 // Each side faces the viewer with its own upright UVs, including the reverse of the wayfinding sign.
 let plane=new T.PlaneGeometry(w,h),reverse=plane.clone().rotateY(P)
 let paint=k=>new T.MeshBasicMaterial({map:tx(k,crop),alphaTest:.38})
 let m=add(mergeGeometries([plane,reverse],true),[paint(key),paint(key==='placecut20'?'placecut20back':key)],x,y,z)
 m.rotation.y=rot;return m
}
function canvasTex(w,h,fn){
 let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 let a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;maps.push(a);return a
}
function text(str,w,h,bg,fg,x,y,z,rot=0){
 let cw=Math.floor(w/h*128),a=canvasTex(cw,128,(g,W,H)=>{
 g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.font='bold 77px Microsoft YaHei, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(str,W/2,H*.53,W*.92)
 })
 let o=plate(w,h,new T.MeshBasicMaterial({map:a}),x,y,z);o.rotation.y=rot;return o
}
const glow=new T.MeshBasicMaterial({color:'#fff4ca'})
const shadow=canvasTex(120,120,g=>{let a=g.createRadialGradient(60,60,0,60,60,60);a.addColorStop(0,'#45200099');a.addColorStop(.63,'#45200045');a.addColorStop(1,'#45200000');g.fillStyle=a;g.fillRect(0,0,120,120)})
function foot(x,z,w,d,y=.004){
 let a=add(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),x,y,z);a.rotation.x=-P/2
}
function block(x,z,w,d){walls.push([x-w/2-.19,x+w/2+.19,z-d/2-.19,z+d/2+.19])}
function round(x,y,z,w,h,d,c){
 let o=add(new T.SphereGeometry(1,14,10),c,x,y,z);o.scale.set(w,h,d);return o
}
function rod(a,b,r,color){
 let p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),m=p.lerp(q,.5)
 let o=cyl(r,r,d.length(),color,m.x,m.y,m.z,10)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o
}
function link(fn,key,label){
 let i=model.children.length;fn()
 for(let o of model.children.slice(i)){o.userData.action=[key,label];targets.push(o)}
}
function pot(x,y,z){
 cyl(.092,.061,.205,white,x,y+.105,z,20)
 for(let i=0;i<5;i++){
 let a=i*2.4,r=.1+(i%3)*.047,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,Y=y+.38+.16*(i%2)
 rod([x,y+.15,z],[X,Y,Z],.009,'#975637')
 round(X,Y,Z,.043,.039,.044,i%2?'#ffd8b9':'#ff9580')
 round(X-.04,Y-.053,Z,.056,.025,.024,'#809941').rotation.z=a
 }
}
function bottle(x,y,z,i=0,rot=0){
 link(()=>{
 const c='#f5a223'
 cyl(.062,.062,.22,c,x,y+.11,z,18)
 cyl(.026,.062,.1,c,x,y+.27,z,18);cyl(.024,.024,.057,c,x,y+.34,z,16);cyl(.032,.032,.051,white,x,y+.39,z,16)
 let o=cyl(.063,.063,.144,[tx('label'+i),white,white],x,y+.125,z,28);o.rotation.y=rot-1.15
 },'bottle/'+i,'查看桃醋瓶贴')
}
function gift(x,y,z,i=0,rot=0){
 link(()=>{
 let c=[peach,amber,'#56a5cb',green][i]
 let o=box(.66,.421,.15,[c,c,c,c,tx('giftface'+i,[.14,.173,.72,.65]),c],x,y+.213,z);o.rotation.y=rot
 },'gift/'+i,'打开双瓶礼盒')
}
function staff(x,z,yaw,index){
 const first=model.children.length
 const host=index===0,manager=index===1,designer=index===2
 const shirt=manager?'#f6e7cd':'#006458',trim=manager?'#00645b':'#fff4da'
 const hair=['#503128','#322627','#60362d'][index],skin=['#ffcfac','#efb087','#ffcfac'][index]
 const trousers=manager?'#374344':'#283e3a',shoe='#492c24',ink='#372421'
 const soft=(width,height,depth,color,x,y,z,r)=>box(width,height,depth,color,x,y,z,r)
 function bead(x,y,z,a,b,c,paint){return round(x,y,z,a,b,c,paint)}
 function line(points,r,c){
   for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c)
 }
 function arm(a,b,c,open){
   const mix=(k)=>a.map((n,i)=>n+(b[i]-n)*k)
   rod(a,mix(.79),.079,shirt);bead(...a,.081,.081,.08,shirt)
   rod(mix(.64),mix(.77),.081,trim);rod(mix(.69),mix(.724),.082,peach)
   rod(mix(.79),b,.052,skin);bead(...b,.053,.053,.054,skin)
   rod(b,c,.048,skin)
   if(open){
     bead(...c,.062,.074,.042,skin)
     for(let j=0;j<4;j++){
       let offset=(j-1.5)*.026,h=c[1]+.103-Math.abs(j-1.4)*.014
       rod([c[0]+offset,c[1]+.026,c[2]],[c[0]+offset*1.47,h,c[2]],.014,skin)
       bead(c[0]+offset*1.47,h,c[2],.014,.015,.014,skin)
     }
     rod([c[0]-.03,c[1],c[2]],[c[0]-.094,c[1]+.038,c[2]],.021,skin)
   }else{
     bead(...c,.065,.053,.07,skin)
     bead(c[0]+(c[0]<0?.033:-.033),c[1]+.039,c[2]+.017,.029,.026,.045,skin)
   }
 }
 // Slightly staggered stance, cuffed trousers and two-tone shoes.
 for(let k of [-1,1]){
   let f=k*.103,z0=k*(host?.018:.041)
   cyl(.099,.071,.665,trousers,f,.46,z0/2,12).rotation.x=-z0/.665
   cyl(.079,.079,.061,trousers,f,.174,z0,12)
   soft(.169,.114,.263,shoe,f,.093,z0+.03,.048).rotation.y=k*.073
   soft(.176,.036,.27,white,f,.03,z0+.03,.016).rotation.y=k*.073
 }
 soft(.396,.196,.274,trousers,0,.77,0,.069)
 soft(.436,.558,.277,shirt,0,1.06,0,.089)
 soft(.43,.046,.277,trim,0,.813,0,.019)
 cyl(.082,.079,.152,skin,0,1.36,0,16)
 // Polo collar, placket, and the original uniform artwork.
 for(let k of [-1,1]){
   soft(.122,.086,.032,trim,k*.058,1.315,.113,.014).rotation.z=.44*k
   soft(.116,.012,.019,manager?green:peach,k*.058,1.276,.129,.005).rotation.z=.44*k
 }
 if(!manager)image('staff0',.304,.167,0,1.198,.14,0,[.32,.203,.37,.21])
 else{
   for(let i=0;i<3;i++)bead(0,1.252-.058*i,.14,.011,.011,.005,green)
   for(let k of [-1,1])rod([k*.133,1.316,.117],[k*.142,.895,.136],.021,green)
 }
 if(host){
   image('placecuta',.453,.692,0,.986,.152)
   arm([-.191,1.247,0],[-.27,1.002,.081],[-.16,1.08,.32])
   arm([.191,1.247,0],[.282,1.012,.086],[.16,1.08,.32])
   cyl(.236,.226,.025,teak,0,1.139,.328,26)
   for(let j of [-1,1]){
     cyl(.06,.043,.09,white,.095*j,1.194,.327,16)
     cyl(.053,.053,.004,amber,.095*j,1.24,.327,16)
   }
 }else if(manager){
   arm([-.191,1.247,0],[-.265,.987,.04],[-.09,1.023,.258])
   arm([.191,1.247,0],[.318,1.092,.1],[.402,1.331,.193],true)
 }else{
   for(let k of [-1,1])rod([.099*k,1.334,.143],[0,1.127,.159],.009,'#eba64d')
   image('staff2',.091,.141,0,1.062,.166)
   arm([-.191,1.247,0],[-.284,1.016,.062],[-.145,.962,.269])
   arm([.191,1.247,0],[.296,1.043,.077],[.426,1.11,.299])
   soft(.198,.271,.029,'#da8760',-.15,1.053,.226,.012).rotation.z=.09
   image('book0',.18,.18,-.15,1.072,.244,.005).rotation.z=.09
 }
 image('staff'+[5,4,3][index],.147,.053,-.098,1.218,.166)
 // Sculpted hair silhouettes with a side part, a bun or a short bob.
 const headStart=model.children.length
 bead(0,1.589,-.014,.209,.231,.196,hair)
 bead(0,1.56,.054,.191,.204,.17,skin)
 bead(0,1.708,.036,.206,.122,.17,hair)
 if(host){
   bead(.055,1.795,-.108,.113,.113,.112,hair)
   bead(.055,1.756,-.113,.121,.048,.117,peach)
 }
 if(designer)bead(0,1.499,-.048,.224,.173,.169,hair)
 for(let k of [-1,1]){
   bead(k*.187,1.55,.042,.036,.051,.033,skin)
   bead(k*.193,1.552,.067,.019,.031,.014,'#ed937a')
   let side=bead(k*.181,1.618,.086,.034,designer?.162:.091,.047,hair)
   side.rotation.z=-k*.142
   if(designer)bead(k*.192,1.504,.065,.063,.135,.078,hair).rotation.z=k*.09
   if(host)bead(k*.197,1.505,.069,.014,.021,.013,amber)
   bead(.077*k,1.554,.211,.017,.025,.011,ink)
   bead(.077*k-.005,1.563,.222,.005,.006,.003,white)
   bead(.112*k,1.516,.189,.028,.013,.009,'#f39882').rotation.y=k*.47
   line([[.053*k,1.599,.218],[.077*k,1.607,.207],[.101*k,1.601,.196]],.0055,hair)
   if(manager){
    let circle=add(new T.TorusGeometry(.052,.0045,5,24),ink,.077*k,1.552,.225)
    circle.rotation.y=k*.277
    rod([k*.125,1.552,.211],[k*.191,1.568,.074],.004,ink)
   }
 }
 if(manager)rod([-.026,1.56,.24],[.026,1.56,.24],.004,ink)
 if(designer){
   for(let i=-2;i<=2;i++)bead(i*.059,1.712,.164-i*i*.007,.061,.071,.04,hair).rotation.z=.13
   bead(.16,1.66,.157,.042,.013,.016,'#ffb433').rotation.z=-.5
 }else{
   bead(-.064,1.723,.154,.136,.063,.054,hair).rotation.z=.33
   bead(.116,1.721,.149,.088,.056,.05,hair).rotation.z=-.61
 }
 bead(.001,1.526,.22,.014,.012,.012,'#ed9e7d')
 line([[-.038,1.499,.214],[-.02,1.486,.212],[0,1.483,.213],[.02,1.486,.212],[.038,1.499,.214]],.005,'#943b32')
 const head=new T.Group()
 for(let o of model.children.slice(headStart)){o.position.y-=1.52;head.add(o)}
 head.position.y=1.52;head.rotation.z=host?-.05:designer?.084:0;head.rotation.y=host?-.084:designer?.12:-.11
 model.add(head)
 const group=new T.Group()
 for(let o of model.children.slice(first))group.add(o)
 group.traverse(o=>{if(o.isMesh){o.userData.action=['staff'+index,['试味顾问','门店店长','品牌设计师'][index]];targets.push(o)}})
 group.position.set(x,0,z);group.rotation.y=yaw;model.add(group)
 foot(x,z,.86,.69);block(x,z,.44,.37)
}
function flooring(w,d){
 let a=canvasTex(1440,1200,(g,W,H)=>{
 g.fillStyle=shop?'#ca9666':'#cfbdaa';g.fillRect(0,0,W,H)
 for(let j=0;j<20;j++)for(let i=-1;i<12;i++){
 let x=i*147+(j%2)*73,y=j*60
 g.fillStyle=shop?['#edc497','#edbf91','#f1c99e','#edc095'][(i+j*3+5)%4]:['#e9d9cc','#ebdcd1','#ecd9ce','#e6d5c9'][(i+j*3+5)%4]
 g.fillRect(x,y,146,59)
 if(shop){g.fillStyle='#b873431a';for(let k=0;k<5;k++)g.fillRect(x+k*12,y+((i+j+k*7)*17)%57,70,1.3)}
 }
 })
 box(w,.22,d,[wood,wood,a,wood,wood,wood],0,-.11,0)
}
function shopRoom(){
 flooring(7.35,6.14)
 box(7.34,3.2,.14,'#edc89b',0,1.6,-3.05)
 for(let k of [-1,1]){
 box(.15,3.2,6.07,'#e8b980',3.66*k,1.6,0)
 box(.08,.17,5.96,teak,3.55*k,.088,0)
 for(let i=0;i<5;i++)box(.066,2.94,.027,wood,3.55*k,1.64,-2.52+i*1.25)
 }
 roofs.push(box(7.35,.1,6.3,'#ffecd7',0,3.23,0))
 for(let i of [-2.68,2.67]){
 roofs.push(box(.07,.05,5.8,dark,i,3.161,0))
 for(let j=0;j<6;j++)roofs.push(cyl(.063,.07,.083,glow,i,3.102,-2.43+j,12))
 }
 // Window frames and transom form the entrance.
 for(let i of [-1,1]){
 for(let w of [.88,2.21,3.53])roofs.push(box(.067,2.94,.081,teak,i*w,1.47,2.98))
 roofs.push(box(2.58,.4,.103,maple,i*2.2,.2,2.98))
 }
 roofs.push(box(7.32,.68,.19,green,0,2.81,2.98))
 roofs.push(image('place10',7.23,.71,0,2.79,3.09,0,[.043,.094,.918,.26]))
 roofs.push(text('谢谢光临　·　桃作伴',3.2,.36,green,white,0,2.78,2.875,P))
 roofs.push(image('place17',13,5.9,0,1.78,6,P))
 box(3.66,2.95,.1,green,1.47,1.59,-2.93)
 image('place11',3.62,1.59,1.47,2.128,-2.869,0,[.119,.154,.755,.43])
 for(let i=0;i<12;i++)box(.043,3.1,.12,wood,-.41-i*.072,1.55,-2.92)
 function counter(x,z,w,d,h){
 box(w-.07,h,d-.055,wood,x,h/2,z)
 box(w,.068,d,white,x,h,z);box(w-.13,.068,d-.1,teak,x,.037,z)
 for(let i=.08;i<w;i+=.098)box(.017,h-.14,.02,maple,x-w/2+i,h/2,z+d/2-.022)
 block(x,z,w,d);foot(x,z,w*1.58,d*2)
 }
 counter(1.72,-1.56,2.47,.72,.96)
 pot(.745,1,-1.6)
 box(.38,.272,.05,dark,2.55,1.196,-1.54,.018).rotation.x=-.24
 box(.08,.18,.06,dark,2.55,1.076,-1.57)
 text('收银台',.676,.18,green,white,1.75,.69,-1.182)
 link(()=>image('member0',.38,.247,1.9,1.132,-1.285),'member','看看会员卡')
 staff(1.41,-2.18,0,1)
 // Bottle wall and gift wall.
 box(.46,2.8,3.82,wood,-3.34,1.4,-.06)
 for(let i=0;i<4;i++){
 let y=.47+i*.555
 box(.46,.058,3.85,teak,-3.065,y,-.06);box(.014,.025,3.8,glow,-2.83,y-.018,-.06)
 for(let j=0;j<10;j++)bottle(-3.001,y+.03,-1.69+j*.36,(i*3+j)%10,P/2)
 }
 block(-3.15,-.06,.68,3.86)
 text('衡水桃醋　 /　 瓶装系列',2.3,.238,green,white,-3.083,2.579,-.13,P/2)
 box(2.01,2.63,.31,wood,-2.31,1.315,-2.76)
 for(let i=0;i<4;i++){
 let y=.39+i*.55;box(2.09,.057,.46,teak,-2.31,y,-2.52);box(2.04,.023,.013,glow,-2.31,y-.018,-2.285)
 for(let j=0;j<2;j++)gift(-2.76+j*.89,y+.034,-2.45,(i+j)%4)
 }
 block(-2.3,-2.65,2.1,.69)
 text('桃乡有礼',1.43,.21,green,white,-2.3,2.49,-2.576)
 counter(-1.268,.224,1.87,.835,.854);pot(-1.974,.891,.216)
 for(let i=0;i<4;i++){let x=-1.48+i*.277;cyl(.068,.035,.086,white,x,.939,.491,18);cyl(.064,.06,.006,'#e48117',x,.983,.491,18)}
 bottle(-1.52,.89,.088,2);bottle(-1.275,.89,.078,5)
 text('欢迎试味',.8,.19,green,white,-1.268,.57,.657)
 staff(-.859,-.527,.05,0)
 rod([-1.29,3.2,.17],[-1.29,2.54,.17],.014,teak)
 round(-1.29,2.506,.17,.49,.22,.49,glow)
 for(let i of [-1,1])cyl(.188,.16,.03,wood,-1.29,2.506+i*.2,.17,25)
 // Merchandise wall, hanging apparel and countertop.
 box(.19,2.7,3.19,teak,3.459,1.414,-.075)
 for(let i=0;i<3;i++){
 let z=-1.046+i*.976
 link(()=>image('g'+(7+i*3),.537,.587,3.345,2.23,z,-P/2),'tote/'+i,'查看托特包')
 image('staff'+[6,0,7][i],.76,.77,3.345,1.408,z,-P/2,i===1?undefined:[0,0,.5,1])
 }
 counter(2.48,1.238,1.37,.8,.855)
 for(let i=0;i<3;i++)link(()=>image('g'+(126+4*i),.244,.404,2.04+i*.33,1.096,1.455),'cup/'+i,'查看吸管杯')
 pot(2.972,.89,1.11);text('桃园文创',.8,.18,green,white,2.48,.534,1.649)
 staff(1.926,.437,-.57,2)
 for(let i=0;i<3;i++)link(()=>image('poster'+i,.548,.775,-3.532,1.592,2.46-i*.67,P/2),'poster/'+i,'看主题海报')
}

function fair(){
 flooring(11.68,10.77)
 for(let i=0;i<4;i++){
 let x=(i===0||i===2?1:-1)*3.1,z=i<2?1.59:-2.64,c=[peach,amber,'#ffe5c9',green][i]
 box(4.015,.052,3.37,c,x,.018,z,.022)
 text(['01   桃醋试味区','02   产品展示区','03   品牌文化区','04   互动打卡区'][i],2.48,.369,green,white,x,.057,z+1.32).rotation.x=-P/2
 if(i<2){
 let art=i?'placecut6':'placecut21'
 let panel=(w,h,y,a,b)=>image(art,w,h,x,y,z+.561,0,[0,a,1,b])
 box(3.04,1.039,1.007,i?green:peach,x,.565,z)
 box(3.19,.097,1.14,'#ffc42f',x,1.063,z)
 panel(3.164,1.074,.571,.615,.375)
 for(let k of [-1,1])for(let j of [-1,1])box(.104,1.33,.105,green,x+k*1.312,1.711,z+j*.44)
 for(let j=0;j<9;j++){
 let col=j%2?white:i?amber:peach
 let aw=box(.353,.077,1.338,col,x+(j-4)*.353,2.37,z-.028)
 aw.rotation.x=.153
 round(x+(j-4)*.353,2.209,z+.61,.174,.142,.055,col)
 }
 panel(3.15,.772,2.746,0,.235)
 box(2.84,.48,.058,i?amber:peach,x,2.715,z+.51,.025)
 if(i){
 for(let j=0;j<3;j++)gift(x+.52-j*.72,1.113,z-.095,j)
 for(let j=0;j<6;j++)bottle(x-1.11+j*.424,1.113,z+.369,j)
 }else{
 for(let j=0;j<5;j++)cyl(.076,.046,.108,white,x-.611+j*.26,1.166,z+.335,16)
 bottle(x-1.056,1.113,z+.15,2);bottle(x+.96,1.113,z+.195,5)
 staff(x,z-.929,-.18,0)
 }
 block(x,z,3.21,1.255)
 }else if(i===2){
 box(3.46,.21,1.23,peach,x,.135,z)
 for(let j=-1;j<=1;j++){
 let X=x+j*1.047,Z=z+Math.abs(j)*.195,t=-j*.38
 box(1.18,2.178,.099,white,X,1.31,Z).rotation.y=t
 link(()=>image('poster'+(j+3),1.012,1.427,X+Math.sin(t)*.074,1.415,Z+.075,t),'poster/'+(j+3),'看主题海报')
 }
 text('桃作伴  ·  品牌故事',2.45,.304,green,white,x,.468,z+.529)
 block(x,z,3.36,1.27)
 }else{
 box(3.55,.197,1.13,green,x,.141,z)
 link(()=>image('placecut22',3.51,2.37,x,1.405,z+.326),'friends','打卡区')
 link(()=>image('kid',1.193,1.75,x,1.058,z-.04),'xiaoman','小满')
 block(x,z,3.49,.9)
 }
 foot(x,z,4.24,2.67,.066)
 }
 image('placecut18',4.61,3.46,0,1.624,4.656)
 image('placecut20',.941,1.414,-2.947,.725,4.42)
 for(let a of [-1,1]){
 box(.92,1.893,.23,a===1?green:'#ef5852',1.68*a,.962,4.512)
 block(1.68*a,4.5,1.124,.29)
 for(let j=0;j<=4;j++){
 let z=3.72-j*2.079
 cyl(.038,.053,2.8,green,5.3*a,1.4,z,12)
 if(j===4)continue
 rod([5.3*a,2.721,z],[5.3*a,2.721,z-2.079],.014,teak)
 for(let k=0;k<5;k++){
 let d=z-k*.388-.223
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.153,0,0,.153,0,-.286,0],3))
 geo.computeVertexNormals();add(geo,mat([white,peach,amber][(j+k)%3],{side:T.DoubleSide}),5.3*a,2.72,d)
 }
 }
 }
 text('出 口',1.64,.45,green,white,0,2.34,-4.717)
 for(let k of [-1,1])box(.078,2.57,.08,green,.788*k,1.285,-4.749)
 for(let j=0;j<4;j++)text('↑',.49,.61,'#ead9cb',green,0,.054,3.39-j*2.02).rotation.x=-P/2
}
if(shop)shopRoom();else fair()
// Lamps stay in the scene when the visitor changes theme, keeping the camera and textures.
const lamps=[],nightOnly=[],warm=new T.MeshBasicMaterial({color:0xffd278})
function lamp(x,y,z,power,reach){
 const l=new T.PointLight(0xffc07b,0,reach,1.48)
 l.position.set(x,y,z);scene.add(l);lamps.push([l,power])
}
if(shop){
 lamp(-1.29,2.21,.17,4,4.55);lamp(1.48,2.55,-1,5.1,5);lamp(2.4,2.41,1.62,3.4,4)
 for(let x of [-2.59,2.6])for(let z of [-2.42,-.42,1.58]){
   let ring=cyl(.068,.068,.019,warm,x,3.051,z,12)
   roofs.push(ring)
 }
 for(let z of [-1.17,-.17,.83])nightOnly.push(box(.016,.027,.87,warm,3.322,2.623,z))
}else{
 for(let x of [-3.1,3.1]){
   lamp(x,2.095,2.332,4.5,4.2);lamp(x,2.56,-1.53,4.3,4.31)
   for(let i=0;i<9;i++){
    let x0=x+.35*(i-4)
    nightOnly.push(round(x0,2.175,2.286,.036,.043,.036,warm))
   }
 }
 for(let s of [-1,1])for(let i=0;i<8;i++){
  let x=5.30*s,z=3.21-i*1.0395
  nightOnly.push(round(x,2.52,z,.085,.105,.085,i%2?warm:glow))
 }
}
const painted=[]
model.traverse(o=>{
 if(!o.isMesh)return
 for(let mat of [].concat(o.material))if(mat.isMeshBasicMaterial&&mat.map&&mat.map!==shadow)painted.push(mat)
})
function lighting(dark){
 scene.userData.dusk=dark
 for(const [l,power] of lamps)l.intensity=dark?power:0
 for(const m of nightOnly)m.visible=dark
 glow.color.set(dark?0xffd68c:0xfff4ca)
 for(const m of painted)m.color.set(dark?0xffe4cc:0xffffff)
}
return {roofs,zones,walls,targets,lighting}
}

