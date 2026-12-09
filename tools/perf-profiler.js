/* Bộ đo phân rã hiệu năng UDIKA (chạy trong khung iframe bản thử, không đụng dữ liệu thật) */
(function(){
const PF=window.PF={};
const gl=()=>R.renderer.getContext();
const sync=()=>{ const g=gl(), px=new Uint8Array(4); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); };
PF.pause=()=>{ PERF.until=0; PERF.force=false; PERF.last=1e15; };
PF.resume=()=>{ PERF.last=0; wake3D(300); };
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* thời gian khung = thông lượng: vẽ N khung liên tiếp rồi chờ GPU xong (readPixels) */
PF.frame=(N=24,shadow=false)=>{ const r=R.renderer, a=[];
  for(let rep=0;rep<5;rep++){ sync(); const t0=performance.now(); for(let i=0;i<N;i++){ if(shadow) r.shadowMap.needsUpdate=true; r.render(R.scene,R.camera); } sync(); a.push((performance.now()-t0)/N); }
  a.sort((x,y)=>x-y); return +a[2].toFixed(2); };
/* CPU: thời gian lệnh render() trả về (gửi lệnh vẽ), đồng bộ từng khung để không bị dồn hàng đợi */
PF.cpu=(N=12)=>{ const r=R.renderer, a=[]; for(let i=0;i<N;i++){ sync(); const t0=performance.now(); r.render(R.scene,R.camera); a.push(performance.now()-t0); } a.sort((x,y)=>x-y); return +a[N>>1].toFixed(2); };
PF.info=()=>{ const r=R.renderer; r.info.autoReset=true; r.render(R.scene,R.camera); const i=r.info; return {calls:i.render.calls,tris:i.render.triangles,geo:i.memory.geometries,tex:i.memory.textures,prog:(i.programs||[]).length}; };
/* phân loại toàn bộ lưới trong cảnh */
PF.cat=o=>{ const env=ENVC&&ENVC.objs, grp=GRPC&&GRPC.objs; let top=o; while(top.parent&&top.parent!==R.world) top=top.parent;
  if(top.parent!==R.world) return 'khac';
  const inEnv=env&&env.includes(top), inGrp=grp&&grp.includes(top);
  if(inEnv){ if(o===R.outer) return 'nen_ngoai'; let g=o; while(g){ if(g===R.ground) return 'mat_san'; g=g.parent; }
    const p=o.geometry&&o.geometry.parameters; if(p&&p.width>=1800) return 'bien';
    const m=Array.isArray(o.material)?o.material[0]:o.material; if(o.userData.keep&&o.userData.nomerge) return 'vanh_nen';
    if(m&&(m.alphaTest>0||m.map&&m.transparent&&m.side===2)) return 'la_cay';
    return 'canh_khac'; }
  if(inGrp) return 'tram_game_luoi';
  return 'dao_cu'; };
PF.groups=()=>{ const G={}; R.world.traverse(o=>{ if(!(o.isMesh||o.isLine||o.isPoints||o.isSprite)) return; const c=PF.cat(o); (G[c]=G[c]||[]).push(o); }); return G; };
const triOf=o=>{ const g=o.geometry; if(!g) return 0; const n=g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0); return (o.isMesh?n/3:0)*(o.isInstancedMesh?o.count:1); };
PF.inventory=()=>{ const G=PF.groups(), out={}; for(const [k,L] of Object.entries(G)){ let tris=0, cast=0, inst=0; const mats=new Set(); L.forEach(o=>{ tris+=triOf(o); if(o.castShadow) cast++; if(o.isInstancedMesh) inst++; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m&&mats.add(m.type+(m.alphaTest>0?'/alpha':'')+(m.transparent?'/trans':''))); });
  out[k]={meshes:L.length,tris:Math.round(tris),castShadow:cast,instanced:inst,mats:[...mats].slice(0,6)}; } return out; };
/* ước lượng bộ nhớ GPU: bộ đệm hình học + ảnh (có mipmap) */
PF.vram=()=>{ const geos=new Set(), texs=new Set(); R.scene.traverse(o=>{ if(o.geometry) geos.add(o.geometry); (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(!m) return; for(const k in m){ const v=m[k]; if(v&&v.isTexture) texs.add(v); } }); if(o.customDepthMaterial&&o.customDepthMaterial.map) texs.add(o.customDepthMaterial.map); });
  if(R.scene.environment) texs.add(R.scene.environment); if(R.scene.background&&R.scene.background.isTexture) texs.add(R.scene.background);
  let gb=0; geos.forEach(g=>{ for(const a of Object.values(g.attributes)) gb+=a.array?a.array.byteLength:0; if(g.index) gb+=g.index.array.byteLength; });
  let tb=0; texs.forEach(t=>{ const im=t.image; let w=0,h=0; if(im){ w=im.width||(im.data&&im.width)||0; h=im.height||0; } if(t.isCubeTexture&&Array.isArray(im)){ w=im[0]&&im[0].width||0; h=w; tb+=w*h*4*6*1.33; return; } tb+=w*h*4*1.33*(t.isDataTexture&&t.type===1016?2:1); });
  const sm=R.sun&&R.sun.shadow&&R.sun.shadow.mapSize; const sb=sm?sm.x*sm.y*4:0; const cv=R.renderer.domElement;
  return {geomMB:+(gb/1048576).toFixed(1),texMB:+(tb/1048576).toFixed(1),shadowMB:+(sb/1048576).toFixed(1),fbMB:+(cv.width*cv.height*8/1048576).toFixed(1),geos:geos.size,texs:texs.size}; };
PF.ram=()=>performance.memory?{usedMB:+(performance.memory.usedJSHeapSize/1048576).toFixed(0),totalMB:+(performance.memory.totalJSHeapSize/1048576).toFixed(0)}:null;
/* đo một nhóm: chỉ bật nhóm (cô lập) và tắt riêng nhóm (trừ) */
PF.breakdown=(N=24)=>{ const G=PF.groups(), all=Object.values(G).flat(), vis=new Map(all.map(o=>[o,o.visible])); const setAll=v=>all.forEach(o=>o.visible=v); const restore=()=>all.forEach(o=>o.visible=vis.get(o));
  const res={}; restore(); const total=PF.frame(N); const totalInfo=PF.info(); setAll(false); const empty=PF.frame(N); restore();
  for(const [k,L] of Object.entries(G)){ setAll(false); L.forEach(o=>o.visible=vis.get(o)); const iso=PF.frame(N); const ii=PF.info(); restore(); L.forEach(o=>o.visible=false); const wo=PF.frame(N); restore();
    res[k]={rieng:+(iso-empty).toFixed(2),tru:+(total-wo).toFixed(2),calls:ii.calls,tris:ii.tris}; }
  const sumIso=Object.values(res).reduce((s,x)=>s+x.rieng,0), sumSub=Object.values(res).reduce((s,x)=>s+x.tru,0);
  return {khung:total,nen_trong:empty,calls:totalInfo.calls,tris:totalInfo.tris,nhom:res,tong_rieng:+sumIso.toFixed(2),tong_tru:+sumSub.toFixed(2),phan_cong:+(total-empty).toFixed(2)}; };
/* bóng: chi phí vẽ lại bản đồ bóng mỗi khung */
PF.shadow=(N=16)=>{ const a=PF.frame(N,false), b=PF.frame(N,true); return {khong_bong:a,ve_lai_bong:b,chi_phi_bong:+(b-a).toFixed(2),mapSize:R.sun.shadow.mapSize.x}; };
/* bóng theo nhóm đổ bóng: tắt castShadow của nhóm */
PF.shadowBy=(N=16)=>{ const G=PF.groups(), out={}; const base=PF.frame(N,true);
  for(const [k,L] of Object.entries(G)){ const cs=L.map(o=>o.castShadow); if(!cs.some(Boolean)) continue; L.forEach(o=>o.castShadow=false); const t=PF.frame(N,true); L.forEach((o,i)=>o.castShadow=cs[i]); out[k]=+(base-t).toFixed(2); } return {ve_lai_bong:base,theo_nhom:out}; };
/* lá cây: thử tắt alphaTest và đổi DoubleSide để xem chi phí overdraw/shader */
PF.leafTest=(N=24)=>{ const L=PF.groups().la_cay||[]; if(!L.length) return null; const mats=[...new Set(L.map(o=>o.material))]; const keep=mats.map(m=>[m.alphaTest,m.side]);
  const base=PF.frame(N); mats.forEach(m=>{ m.side=0; m.needsUpdate=true; }); PF.frame(4); const single=PF.frame(N); mats.forEach((m,i)=>{ m.side=keep[i][1]; m.alphaTest=0; m.needsUpdate=true; }); PF.frame(4); const noAlpha=PF.frame(N);
  mats.forEach((m,i)=>{ m.alphaTest=keep[i][0]; m.side=keep[i][1]; m.needsUpdate=true; }); PF.frame(4);
  return {base,mot_mat:single,khong_alphaTest:noAlpha,so_vat_lieu:mats.length}; };
/* mặt sân/nền: thử vật liệu không chiếu sáng để tách chi phí shader với số đa giác */
PF.groundTest=(N=24)=>{ const G=PF.groups(), out={}; for(const k of ['mat_san','nen_ngoai','vanh_nen']){ const L=G[k]; if(!L) continue; let tris=0; L.forEach(o=>tris+=triOf(o)); const keep=L.map(o=>o.material); const base=PF.frame(N);
    L.forEach(o=>{ const m=Array.isArray(o.material)?o.material[0]:o.material; o.material=new THREE.MeshBasicMaterial({color:m.color?m.color.clone():0x888888,map:m.map||null}); }); PF.frame(4); const basic=PF.frame(N); L.forEach((o,i)=>o.material=keep[i]); PF.frame(4);
    out[k]={tris:Math.round(tris),pbr:base,basic,chenh:+(base-basic).toFixed(2)}; } return out; };
PF.cam=(name)=>{ const P={tong:[0.85,0.62,1.0],gan:[0.3,0.35,0.45],thap:[0.2,0.12,0.55]}[name]||[0.85,0.62,1.0]; const {w,d}=S.site, big=Math.max(w,d);
  orbit.tx=0; orbit.tz=0; orbit.r=big*P[2]; orbit.phi=P[1]; orbit.theta=P[0]; if(typeof placeCamera==='function') placeCamera(); else if(typeof updCam==='function') updCam(); R.camera.updateMatrixWorld(); };
/* dựng dự án thử: N đạo cụ trải đều trên sân */
PF.KEYS=['roundtable','chair','tent','banner','longtable','speaker','deck','truss','ledcab','flag','umbrella','sofa','arch','balloon','podium','plant','lamp','bar','cooler','fan'];
PF.makeProject=async(n,opts={})=>{ const keys=PF.KEYS.filter(k=>M3[k]); const extra=Object.keys(M3).filter(k=>!M3[k].custom&&!keys.includes(k)); while(keys.length<20&&extra.length) keys.push(extra.shift());
  S.items=S.items.filter(i=>!i.place); const {w,d}=S.site, cols=Math.ceil(Math.sqrt(n)), sx=(w-8)/cols, sz=(d-8)/Math.ceil(n/cols);
  for(let i=0;i<n;i++){ const key=keys[i%keys.length]; const it={id:'pf'+i,name:M3[key].n,spec:'',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:key,owner:'',note:'',done:false,src:''};
    const x=-w/2+4+sx*(i%cols+.5), z=-d/2+4+sz*(Math.floor(i/cols)+.5); it.place={mode:S.mode,inst:makeInst(it,+x.toFixed(2),+z.toFixed(2))}; S.items.push(it); }
  scheduleBuild(); await sleep(1500); for(let k=0;k<60;k++){ await sleep(500); if(!PF.pending()) break; } return {items:S.items.filter(i=>i.place).length,keys:keys.length}; };
PF.pending=()=>{ try{ return (typeof GLB!=='undefined'&&Object.values(GLB).some(v=>v&&v.then))||(typeof buildTimer!=='undefined'&&false); }catch(e){ return false; } };
/* thao tác: kéo 1 đạo cụ 30 bước, đo thời gian dựng (CPU) + vẽ (đồng bộ GPU) mỗi bước */
PF.drag=async(steps=30)=>{ const it=S.items.find(i=>i.place); if(!it) return null; const p0=it.place.inst[0], x0=p0.x, a=[], b=[];
  for(let s=0;s<steps;s++){ p0.x=x0+Math.sin(s/5)*3; const t0=performance.now(); if(typeof movePlaced==='function') movePlaced(it); else { BUILD_FULL=false; buildInner(); } const t1=performance.now(); R.renderer.render(R.scene,R.camera); sync(); const t2=performance.now(); a.push(t1-t0); b.push(t2-t0); }
  p0.x=x0; scheduleBuild(true); const med=v=>{ v=v.slice().sort((x,y)=>x-y); return +v[v.length>>1].toFixed(2); }; const p95=v=>{ v=v.slice().sort((x,y)=>x-y); return +v[Math.floor(v.length*.95)].toFixed(2); };
  return {cap_nhat_canh_ms:med(a),cap_nhat_canh_p95:p95(a),tong_buoc_ms:med(b),tong_buoc_p95:p95(b)}; };
PF.full=async()=>{ const o={size:[R.renderer.domElement.width,R.renderer.domElement.height],pr:R.renderer.getPixelRatio(),plain:plainOn(),lite:liteOn(),sur:surrOf(),mode:S.mode};
  o.inv=PF.inventory(); o.vram=PF.vram(); o.ram=PF.ram(); o.cpu=PF.cpu(); o.br=PF.breakdown(); o.shadow=PF.shadow(); o.shadowBy=PF.shadowBy(); o.leaf=PF.leafTest(); o.ground=PF.groundTest(); return o; };
})();
