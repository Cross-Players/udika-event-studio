(function(){
  function mk(){ const f=function(){}; return new Proxy(f,{get(t,k){ if(k===Symbol.toPrimitive) return ()=>1; if(k==='then') return undefined; if(k==='length') return 0; if(k==='domElement'){ if(!t._c) t._c=document.createElement('canvas'); return t._c;} if(k==='getElapsedTime') return ()=>1; if(!(k in t)) t[k]=mk(); return t[k]; }, set(t,k,v){t[k]=v;return true;}, apply(){return mk();}, construct(){return mk();}}); }
  window.THREE=mk();
})();
