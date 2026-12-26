import * as T from 'three'
// A depth-buffer renderer sharing the same meshes and UVs when hardware acceleration is unavailable.
export function cpuRenderer(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true})
 let color,depth,pixels,W,H,fx,fy,night=false
 const maps=new WeakMap(),white=new T.Color(0xffffff),base=new T.Matrix4(),temp=new T.Matrix4(),normal=new T.Matrix3()
 let verts=new Float32Array(48000)
 function size(w,h){
 const compact=matchMedia('(max-width:800px), (pointer:coarse)').matches
 let k=compact?Math.min(1,420/Math.max(w,h)):Math.min(1.5,795/Math.max(w,h))
 W=Math.max(1,Math.round(k*w));H=Math.max(1,Math.round(k*h))
 if(!color||canvas.width!==W||canvas.height!==H){
 canvas.width=W;canvas.height=H;color=ctx.createImageData(W,H);pixels=color.data;depth=new Float32Array(W*H)
 }
 }
 function material(m){
 let c=m.color||white
 let t=m.map?.image,im
 if(t){
 im=maps.get(t)
 if(!im){
 let A=document.createElement('canvas'),scale=Math.min(1,1100/Math.max(t.width,t.height))
 A.width=Math.max(1,t.width*scale);A.height=Math.max(1,t.height*scale)
 let g=A.getContext('2d',{willReadFrequently:true});g.drawImage(t,0,0,A.width,A.height)
 im=g.getImageData(0,0,A.width,A.height);maps.set(t,im)
 }
 }
 let x=c.getHex(),lit=m.isMeshBasicMaterial
 return [x>>16,(x>>8)&255,x&255,im,m.side,lit,night?(lit?1:.94):1,night?(lit?.91:.81):1,night?(lit?.81:.91):1]
 }
 function near(a,b){
 let p=(.045-a[2])/(b[2]-a[2])
 return [a[0]+p*(b[0]-a[0]),a[1]+p*(b[1]-a[1]),.045,a[3]+p*(b[3]-a[3]),a[4]+p*(b[4]-a[4]),a[5]+p*(b[5]-a[5])]
 }
 function tri(a,b,c,paint){
 if(a[2]<.044||b[2]<.044||c[2]<.044){
 let poly=[],prev=c
 for(let cur of [a,b,c]){
 if((cur[2]<.044)!==(prev[2]<.044))poly.push(near(prev,cur))
 if(cur[2]>=.044)poly.push(cur)
 prev=cur
 }
 for(let i=2;i<poly.length;i++)tri(poly[0],poly[i-1],poly[i],paint)
 return
 }
 let za=1/a[2],zb=1/b[2],zc=1/c[2]
 let ax=W*.5+a[0]*fx*za,ay=H*.5-a[1]*fy*za,bx=W*.5+b[0]*fx*zb,by=H*.5-b[1]*fy*zb,cx=W*.5+c[0]*fx*zc,cy=H*.5-c[1]*fy*zc
 let area=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
 if(Math.abs(area)<.00001||paint[4]===0&&area>0||paint[4]===1&&area<0)return
 let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(W-1,Math.max(ax,bx,cx)|0),t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bt=Math.min(H-1,Math.max(ay,by,cy)|0)
 if(l>r||t>bt)return
 let x1=(by-cy)/area,y1=(cx-bx)/area,x2=(cy-ay)/area,y2=(ax-cx)/area
 let im=paint[3],ia=im?.data,w=im?.width,h=im?.height
 for(let y=t;y<=bt;y++){
 let A=(l-cx)*x1+(y-cy)*y1,B=(l-cx)*x2+(y-cy)*y2,off=y*W+l
 for(let x=l;x<=r;x++,A+=x1,B+=x2,off++){
 let C=1-A-B
 if(A<-.00001||B<-.00001||C<-.00001)continue
 let i=A*za,j=B*zb,k=C*zc,z=i+j+k
 if(depth[off]>z)continue
 let light=paint[5]?1:A*a[5]+B*b[5]+C*c[5]
 let pos=off*4
 if(im){
 let u=Math.max(0,Math.min(w-1,((i*a[3]+j*b[3]+k*c[3])*w/z)|0)),v=Math.max(0,Math.min(h-1,(h-(i*a[4]+j*b[4]+k*c[4])*h/z)|0)),n=(u+v*w)*4
 if(ia[n+3]<105)continue
 pixels[pos]=ia[n]*light*paint[6];pixels[pos+1]=ia[n+1]*light*paint[7];pixels[pos+2]=ia[n+2]*light*paint[8]
 }else{pixels[pos]=paint[0]*light*paint[6];pixels[pos+1]=paint[1]*light*paint[7];pixels[pos+2]=paint[2]*light*paint[8]}
 pixels[pos+3]=255;depth[off]=z
 }
 }
 }
 function render(scene,cam){
 if(!color)return
 night=!!scene.userData.dusk
 depth.fill(0);pixels.fill(0);scene.updateMatrixWorld();cam.updateMatrixWorld()
 fx=cam.projectionMatrix.elements[0]*W*.5;fy=cam.projectionMatrix.elements[5]*H*.5
 base.copy(cam.matrixWorldInverse)
 scene.traverseVisible(o=>{
 if(!o.isMesh)return
 let g=o.geometry,index=g.index?.array,p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,
 matrix=temp.multiplyMatrices(base,o.matrixWorld).elements,m=normal.getNormalMatrix(temp).elements
 if(verts.length<p.count*6)verts=new Float32Array(p.count*6)
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),j=i*6
 verts[j]=matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12]
 verts[j+1]=matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13]
 verts[j+2]=-matrix[2]*x-matrix[6]*y-matrix[10]*z-matrix[14]
 verts[j+3]=uv?uv.getX(i):0;verts[j+4]=uv?uv.getY(i):0
 x=n.getX(i);y=n.getY(i);z=n.getZ(i)
 let X=m[0]*x+m[3]*y+m[6]*z,Y=m[1]*x+m[4]*y+m[7]*z,Z=m[2]*x+m[5]*y+m[8]*z
 verts[j+5]=(night?.51:.77)+.26*Math.max(0,(Y*.64-X*.28+Z*.73)/(Math.sqrt(X*X+Y*Y+Z*Z)||1))
 }
 if(night){
 const a=o.matrixWorld.elements
 let strength=Math.max(0,1-Math.abs(a[13]-1.25)*.83)
 if(strength>.001)for(let j=5;j<p.count*6;j+=6)verts[j]+=strength*.23
 }
 function point(i){let at=6*(index?index[i]:i);return verts.subarray(at,at+6)}
 let groups=Array.isArray(o.material)?g.groups:[{start:0,count:index?index.length:p.count}]
 for(let {start,count,materialIndex} of groups){
 let mat=material(Array.isArray(o.material)?o.material[materialIndex]:o.material)
 for(let i=start;i<start+count;i+=3)tri(point(i),point(i+1),point(i+2),mat)
 }
 })
 ctx.putImageData(color,0,0)
 }
 return {domElement:canvas,render,setSize:size,setPixelRatio(){},setClearColor(){},renderLists:{dispose(){}}}
}
