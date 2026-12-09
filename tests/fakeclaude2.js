(function(){
  const stores={}, subs={}; window.__stores=stores;
  const st=p=>stores[p]=stores[p]||{};
  function snap(p,changes){ const s=st(p); const docs=Object.keys(s).map(id=>({id,exists:true,data:()=>s[id],metadata:{fromCache:false,hasPendingWrites:false}}));
    return {docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false,hasPendingWrites:false},docChanges:()=>changes}; }
  const emit=(p,ch)=>(subs[p]||[]).forEach(f=>f(snap(p,ch)));
  const mk=(p,id,type)=>({type,doc:{id,exists:true,data:()=>st(p)[id],metadata:{hasPendingWrites:false}}});
  const db={collection(p){ return {
    doc(id){ return { set:async d=>{ await new Promise(r=>setTimeout(r,5)); st(p)[id]=JSON.parse(JSON.stringify(d)); emit(p,[mk(p,id,'modified')]); },
      get:async()=>({exists:id in st(p),data:()=>st(p)[id]}),
      delete:async()=>{ const old=st(p)[id]; delete st(p)[id]; emit(p,[{type:'removed',doc:{id,exists:true,data:()=>old,metadata:{}}}]); } }; },
    onSnapshot(next){ (subs[p]=subs[p]||[]).push(next); setTimeout(()=>next(snap(p,Object.keys(st(p)).map(id=>mk(p,id,'added')))),30); return ()=>{}; }
  };}};
  window.claude={use:async n=> n==='db'?db:n==='downloads'?{save:async()=>({status:'saved'})}:null};
})();
