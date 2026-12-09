window.PF={}; (function(){ const sync=()=>{ const g=R.renderer.getContext(), px=new Uint8Array(4); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); };
PF.pause=()=>{ PERF.until=0; PERF.force=false; PERF.last=1e15; }; PF.resume=()=>{ PERF.last=0; wake3D(300); };
PF.frame=(N=24,sh=false)=>{ const r=R.renderer, a=[]; for(let rep=0;rep<5;rep++){ sync(); const t0=performance.now(); for(let i=0;i<N;i++){ if(sh) r.shadowMap.needsUpdate=true; r.render(R.scene,R.camera); } sync(); a.push((performance.now()-t0)/N); } a.sort((x,y)=>x-y); return +a[2].toFixed(2); };
PF.cpu=(N=12)=>{ const r=R.renderer, a=[]; for(let i=0;i<N;i++){ sync(); const t0=performance.now(); r.render(R.scene,R.camera); a.push(performance.now()-t0); } a.sort((x,y)=>x-y); return +a[N>>1].toFixed(2); };
PF.info=()=>{ const r=R.renderer; r.render(R.scene,R.camera); return {calls:r.info.render.calls,tris:r.info.render.triangles}; };
PF.mem=()=>{ const i=R.renderer.info; let ug=new Set(), um=new Set(); R.scene.traverse(x=>{ if(x.isMesh){ ug.add(x.geometry); um.add(x.material); } }); return {geo:i.memory.geometries,tex:i.memory.textures,prog:i.programs.length,uniqGeo:ug.size,uniqMat:um.size,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null}; };
PF.step=(full)=>{ BUILD_FULL=!!full; const t=performance.now(); buildInner(); const b=performance.now()-t; R.renderer.render(R.scene,R.camera); sync(); const e=performance.now()-t; flushGrave(); return [b,e]; };
const med=a=>{ a=a.slice().sort((x,y)=>x-y); return +a[a.length>>1].toFixed(1); }, p95=a=>{ a=a.slice().sort((x,y)=>x-y); return +a[Math.min(a.length-1,Math.floor(a.length*.95))].toFixed(1); };
PF.KEYS=['roundtable','chair','tent','banner','longtable','speaker','deck','truss','ledcab','flag','umbrella','sofa','arch','balloon','podium','plant','lamp','bar','cooler','fan'];
PF.setN=(n)=>{ const keys=PF.KEYS.filter(k=>M3[k]); const extra=Object.keys(M3).filter(k=>!M3[k].custom&&!keys.includes(k)); while(keys.length<20&&extra.length) keys.push(extra.shift());
  if(!PF.keep) PF.keep=S.items.slice(); S.items=PF.keep.slice(); const {w,d}=S.site, cols=Math.ceil(Math.sqrt(n)), sx=(w-8)/cols, sz=(d-8)/Math.ceil(n/cols);
  for(let i=0;i<n;i++){ const key=keys[i%keys.length]; const it={id:'pf'+i,name:M3[key].n,spec:'',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:key,owner:'',note:'',done:false,src:''};
    const x=-w/2+4+sx*(i%cols+.5), z=-d/2+4+sz*(Math.floor(i/cols)+.5); it.place={mode:S.mode,inst:makeInst(it,+x.toFixed(2),+z.toFixed(2))}; S.items.push(it); } return keys; };
/* một cấu hình: plain/full, N đạo cụ */
PF.run=(plain,n)=>{ PF.pause(); S.plain=plain; invalidateEnv(); PF.setN(n); PF.step(true); PF.step(false); PF.frame(4);
  const i=PF.info(); const o={plain,n,khung:PF.frame(24),cpu:PF.cpu(),calls:i.calls,tris:i.tris,bong:+(PF.frame(16,true)-PF.frame(16)).toFixed(2)};
  /* chọn / thả đạo cụ = dựng một phần + vẽ + chờ GPU */ const pb=[], pe=[]; for(let k=0;k<15;k++){ R.sel={id:'pf'+(k%n),k:0}; const [b,e]=PF.step(false); pb.push(b); pe.push(e); }
  R.sel=null; const fb=[]; for(let k=0;k<3;k++) fb.push(PF.step(true)[0]);
  Object.assign(o,{dung_phan_ms:med(pb),dung_phan_p95:p95(pb),chon_tha_ms:med(pe),chon_tha_p95:p95(pe),dung_toan_ms:med(fb)},PF.mem()); PF.resume(); return o; };
/* rò rỉ: 30 lần dựng một phần + 20 lần dựng toàn bộ */
PF.leak=(plain,n)=>{ PF.pause(); S.plain=plain; invalidateEnv(); PF.setN(n); PF.step(true); const a=PF.mem(); for(let k=0;k<30;k++){ R.sel={id:'pf'+(k%n),k:0}; PF.step(false); } const b=PF.mem(); for(let k=0;k<20;k++) PF.step(true); const c=PF.mem(); R.sel=null; PF.resume(); return {plain,n,dau:a,sau30phan:b,sau20toan:c}; };
/* kéo: dời vị trí đối tượng như khi kéo chuột (không dựng lại), đo khung vẽ */
PF.drag=(n)=>{ PF.pause(); const objs=R.props.filter(o=>o.userData.iid==='pf0'); const x0=objs.map(o=>o.position.x); const a=[]; PERF.hold=true;
  for(let s=0;s<40;s++){ const t=performance.now(); objs.forEach((o,i)=>o.position.x=x0[i]+Math.sin(s/6)*2); R.renderer.render(R.scene,R.camera); sync(); a.push(performance.now()-t); }
  objs.forEach((o,i)=>o.position.x=x0[i]); PERF.hold=false; PF.resume(); return {keo_ms:med(a),keo_p95:p95(a),fps_tuong_duong:Math.round(1000/med(a))}; };
})();
