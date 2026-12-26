// Load the 3D viewer only when a live model is requested.
;(()=>{
 let loading
 function viewer(){
   if(!loading)loading=new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src='engine.js?v=film3'
     script.onload=()=>window.peachOrbit===pending?reject():resolve(window.peachOrbit)
     script.onerror=reject
     document.head.append(script)
   })
   return loading
 }
 function pending(...args){
   const [el,,,opt]=args,queue=new Map()
   let disposed=false,instance,retry
   if(!opt.sequence)el.classList.add('building')
   function stop(){
     disposed=true
     retry?.remove()
     instance?.()
     el.classList.remove('building')
   }
   for(const key of ['angle','spread','tickDial','scrub'])stop[key]=(...values)=>{
     if(instance)instance[key]?.(...values)
     else queue.set(key,values)
   }
   viewer().then(create=>{
     if(disposed||!el.isConnected)return
     el.classList.remove('building')
     instance=create(...args)
     for(const [k,v] of queue)instance[k]?.(...v)
     queue.clear()
   },()=>{
     loading=null
     if(disposed||!el.isConnected||opt.sequence)return
     el.classList.remove('building')
     retry=document.createElement('button')
     retry.textContent='重新加载立体模型'
     retry.className='secondary'
     retry.onclick=opt.retry
     el.append(retry)
   })
   return stop
 }
 window.peachOrbit=pending
})();
