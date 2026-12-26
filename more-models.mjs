import * as T from 'three'
export function otherModel({id,v,opt,box,add,plate,mat,cyl,texture,ring,cream,metal,sticker}){
 const pi=Math.PI
 if(['price','member','coupon','poster','book'].includes(id)){
 const depth=id==='book'?.13:.034,w=3.75,
 h=w*({price:2/3,member:1192/1824,coupon:700/1800,poster:402/284,book:1})[id]
 const other=id==='book'?'book'+Math.min(23,v+1):id==='poster'?null:id+v+'b'
 box(w,h,depth,[cream,cream,cream,cream,texture(id+v),other?texture(other):cream])
 if(id==='book')box(.06,h+.006,depth+.01,'#00685e',-w/2)
 }else if(id==='fold'){
 // Match the die cuts on both printed sheets and keep each fold on its hinge.
 const sides=[[0,.364,.688,1],[0,.325,.645,1]],w0=1.64,h=2.44
 function paper(face,i,w,x,z,angle){
   let edges=sides[face],a=edges[i]
   let m=plate(w,h,new T.MeshBasicMaterial({map:texture('fold'+face,[a,0,edges[i+1]-a,1]),alphaTest:.39}),x,0,z)
   m.rotation.y=angle
 }
 if(!v){
   let front=plate(2.23,3.81,new T.MeshBasicMaterial({map:texture('fold2'),alphaTest:.39}),0,0,.007)
   // The taller orchard tab still projects above the middle sheet on the rear.
   paper(0,0,2.23,0,0,pi)
   paper(1,1,2.23,0,-.009,pi)
   return
 }
 for(let i=0;i<3;i++){
   let k=i-1,w=w0*(sides[0][i+1]-sides[0][i])/.324
   let yaw=i===2?(v===1?-2.93:-.24):i===0?.24:0
   let x=k*(w0/2+w/2*Math.cos(yaw)),z=-k*w*.5*Math.sin(yaw)
   paper(0,i,w,x,z,yaw);paper(1,2-i,w,x,z,yaw+pi)
 }
 }else if(id==='truck'){
 let van=!!v,green='#00574c',dark='#293737',body='#fff9eb',glass='#406266',h=van?1.57:2.14
 const view=texture.bind(null,'place'+(van?14:12))
 function panel(x,y,z,w,h,tex,ry=0){let o=plate(w,h,tex,x,y,z);o.rotation.y=ry;return o}
 function custom(points,z,depth,color){
 let s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return add(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),color,0,0,z)
 }
 box(5.48,.23,1.89,'#3b4645',0,.52,0,.05)
 const start=van?-.56:-1.29,len=2.78-start
 box(len,h,1.98,van?body:'#e6e9e2',start+len/2,.65+h/2,0,van?.084:.027)
 const shell=[[-2.83,.6],[-2.83,1.05],[-2.7,1.2],[start-.963,1.43],[start-.598,2.05],[start-.18,2.12],[start+.04,2.12],[start+.04,.6]]
 if(van){shell[3]=[-2.15,1.4];shell[4]=[-1.57,2.11];shell[5]=[-1.33,2.22];shell[6]=[start+.04,2.22]}
 custom(shell,-.89,1.78,body)
 let A=shell[3],B=shell[4],d=Math.hypot(B[0]-A[0],B[1]-A[1])
 let window=box(.036,d*.9,1.65,glass,(A[0]+B[0])/2-.014,(A[1]+B[1])/2,0)
 window.rotation.z=-Math.atan2(B[0]-A[0],B[1]-A[1])
 box(.09,.125,1.87,dark,-2.84,.655,0,.035)
 for(let side of [-1,1]){
 let crop=van?(side>0?[.308,.267,.217,.129]:[.172,.662,.216,.129]):(side>0?[.247,.218,.286,.211]:[.165,.614,.286,.21])
 panel(start+len/2,van?1.54:1.717,.996*side,len-.073,van?1.19:h-.07,view(crop),side===1?0:pi)
 custom([[A[0]+.09,1.44],[B[0]+.03,B[1]-.075],[start-.07,B[1]-.075],[start-.07,1.54]],side*.901-.007,.014,glass)
 box(.15,.035,.03,dark,start-.2,1.35,side*.9)
 box(.09,.135,.41,'#ffe0a1',-2.82,.94,side*.58)
 box(.09,.19,.18,'#e6574c',2.78,.771,side*.82)
 box(.09,.21,.12,dark,A[0]+.03,1.54,side*.96,.03)
 for(let x of [-2.08,1.82]){
 function wheel(r,t,color,z){cyl(r,r,t,color,x,.38,z*side,36).rotation.x=pi/2}
 wheel(.393,.29,'#202825',.912);wheel(.245,.038,metal,1.059);wheel(.125,.025,'#4b5753',1.083)
 for(let j=0;j<6;j++){let q=j*pi/3;cyl(.026,.026,.014,dark,x+.18*Math.cos(q),.38+.18*Math.sin(q),1.084*side,8).rotation.x=pi/2}
 }
 }
 panel(2.786,van?1.47:1.72,0,1.86,van?1:2,view(van?[.779,.698,.099,.093]:[.773,.612,.107,.191]),pi/2)
 panel(-2.841,1.042,0,.72,.164,view([.797,.356,.067,.026]),-pi/2)
 box(.046,.11,.73,dark,-2.86,.842,0)
 }
}

