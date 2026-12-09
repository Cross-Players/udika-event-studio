/* KIỂM ĐỊNH LIỀN KHỐI / LIÊN THÔNG KHÍ ĐỒ HƠI – chạy trên three.js THẬT (r128) trong trang ứng dụng.
   Dựng mẫu KHÔNG gộp lưới (udxDeferBuild), lấy mẫu điểm trên bề mặt từng bộ phận, 2 bộ phận "nối" khi có điểm bề mặt cách nhau ≤ TOL
   (hoặc bộ phận này nằm trọn trong bộ phận kia). Bộ phận PVC (vật liệu có vân bạt pvcTex) = phần chứa khí / bạt.
   Kết quả mỗi mẫu: số cụm khối hơi, cụm rời (KHỐI_RỜI_TRÊN_ĐẤT / KHỐI_LƠ_LỬNG / GẮN_QUA_DÂY_KHUNG / MÓN_RỜI_CÓ_VAN), mối nối hờ (<4 cặp điểm),
   hộp cạnh vuông, trụ đầu phẳng cạnh sắc, khai báo khí.  udxInflPlan() tính thêm véc-tơ nối liền hoặc danh sách món rời. */
(function(){
const TOL=.035, STEP=.045, CELL=TOL;
function analyze(g,opt){ opt=opt||{}; let sd=12345; const rng=()=>((sd=(sd*16807)%2147483647)/2147483647); const ms=udxMeshList(g);
  const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), e1=new THREE.Vector3(), e2=new THREE.Vector3(); let areaP=0, areaT=0; const P=[];
  ms.forEach((o,mi)=>{ const pvc=(opt.allPVC&&!/Line|Points/.test(o.type))||[].concat(o.material).some(udxIsPVC), ge=o.geometry, PA=ge.attributes.position, I=ge.index, nt=(I?I.count:PA.count)/3, pts=[]; let ar=0; const mw=o.matrixWorld;
    const gv=(i,t)=>t.fromBufferAttribute(PA,I?I.getX(i):i).applyMatrix4(mw);
    for(let f=0;f<nt;f++){ gv(3*f,a); gv(3*f+1,b); gv(3*f+2,c); const A2=e1.subVectors(b,a).cross(e2.subVectors(c,a)).length()/2; ar+=A2;
      let m=Math.max(pvc?3:1,Math.ceil(A2/(STEP*STEP)*(pvc?1.6:.8))); pts.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
      while(m--){ let u=rng(), w=rng(); if(u+w>1){ u=1-u; w=1-w; } pts.push(a.x+(b.x-a.x)*u+(c.x-a.x)*w, a.y+(b.y-a.y)*u+(c.y-a.y)*w, a.z+(b.z-a.z)*u+(c.z-a.z)*w); } }
    const bb=new THREE.Box3().setFromObject(o); areaT+=ar; if(pvc) areaP+=ar; const gt=ge.type||'', p=ge.parameters||{}; let hard=null; const s=bb.getSize(new THREE.Vector3()), mn=Math.min(s.x,s.y,s.z);
    if(pvc&&/^Box/.test(gt)&&mn>=.04) hard='HỘP_CẠNH_VUÔNG';
    if(pvc&&/^Extrude/.test(gt)&&p.options&&p.options.bevelEnabled===false&&mn>=.04) hard='KHỐI_ÉP_KHÔNG_BO';
    if(pvc&&/^Cylinder/.test(gt)&&!p.openEnded&&Math.min(p.radiusTop,p.radiusBottom)>=.06&&Math.max(p.radiusTop,p.radiusBottom)>=.12&&p.height>=.12) hard='TRỤ_ĐẦU_PHẲNG';
    P.push({mi,o,pvc,pts:new Float32Array(pts),bb,ar,hard,name:gt.replace(/Buffer|Geometry/g,'')}); });
  const frac=areaT?areaP/areaT:0, nP=P.filter(q=>q.pvc).length, rec={pvcFrac:+frac.toFixed(2),parts:nP,meshes:ms.length,sig:udxMeshSig(ms)};
  if(frac<(opt.minFrac==null?.45:opt.minFrac)||!nP){ rec.skip='không phải đồ hơi'; return {rec}; }
  const H=new Map(), key=(x,y,z)=>x+','+y+','+z;
  P.forEach((q,pi)=>{ const s=q.pts; for(let i=0;i<s.length;i+=3){ const kk=key(Math.floor(s[i]/CELL),Math.floor(s[i+1]/CELL),Math.floor(s[i+2]/CELL)); let L=H.get(kk); if(!L) H.set(kk,L=[]); L.push(pi,i); } });
  const n=P.length, cnt=new Map(), T2=TOL*TOL;
  P.forEach((q,pi)=>{ const s=q.pts; for(let i=0;i<s.length;i+=3){ const cx=Math.floor(s[i]/CELL),cy=Math.floor(s[i+1]/CELL),cz=Math.floor(s[i+2]/CELL); const hit=new Set();
      for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++) for(let dz=-1;dz<=1;dz++){ const L=H.get(key(cx+dx,cy+dy,cz+dz)); if(!L) continue;
        for(let t=0;t<L.length;t+=2){ const pj=L[t]; if(pj<=pi||hit.has(pj)) continue; const r=P[pj].pts, j=L[t+1]; const ex=r[j]-s[i], ey=r[j+1]-s[i+1], ez=r[j+2]-s[i+2]; if(ex*ex+ey*ey+ez*ez<=T2) hit.add(pj); } }
      hit.forEach(pj=>{ const kk=pi+'_'+pj; cnt.set(kk,(cnt.get(kk)||0)+1); }); } });
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) if(i!==j&&P[j].bb.containsBox(P[i].bb)){ const kk=Math.min(i,j)+'_'+Math.max(i,j); cnt.set(kk,(cnt.get(kk)||0)+99); }
  const par=[...Array(n).keys()], f=i=>par[i]===i?i:(par[i]=f(par[i])), parF=[...Array(n).keys()], fF=i=>parF[i]===i?i:(parF[i]=fF(parF[i])), weak=[];
  cnt.forEach((c2,kk)=>{ const [i,j]=kk.split('_').map(Number); parF[fF(i)]=fF(j); if(P[i].pvc&&P[j].pvc){ par[f(i)]=f(j); if(c2<4) weak.push([P[i].name,P[j].name,c2]); } });
  const comp={}; P.forEach((q,i)=>{ if(q.pvc) (comp[f(i)]=comp[f(i)]||[]).push(i); });
  const cs=Object.values(comp).map(ix=>({ix,ar:ix.reduce((s2,i)=>s2+P[i].ar,0),bb:ix.reduce((B,i)=>B.union(P[i].bb),new THREE.Box3())})).sort((x,y)=>y.ar-x.ar);
  const all=cs.reduce((B,q)=>B.union(q.bb),new THREE.Box3()), sz=all.getSize(new THREE.Vector3()), main=cs[0];
  const gap=(B1,B2)=>Math.hypot(...['x','y','z'].map(k1=>Math.max(0,B1.min[k1]-B2.max[k1],B2.min[k1]-B1.max[k1])));
  const A=g.userData&&g.userData.air, inCh=q=>{ if(!A||!A.ch) return null; const c0=q.bb.getCenter(new THREE.Vector3()); for(const id in A.ch){ const C=A.ch[id]; if([0,1,2].every(i=>c0.getComponent(i)>=C.min[i]-.05&&c0.getComponent(i)<=C.max[i]+.05)) return (A.indep&&A.indep[id]?'VAN:':'KHOANG:')+id; } return null; };
  cs.forEach((q,ci)=>{ if(!ci) return; q.via=fF(q.ix[0])===fF(main.ix[0]); q.onG=q.bb.min.y<.06; q.ch=inCh(q); q.kind=q.via?'GẮN_QUA_DÂY_KHUNG':q.onG?(q.ch&&/^VAN:/.test(q.ch)?'MÓN_RỜI_CÓ_VAN':'KHỐI_RỜI_TRÊN_ĐẤT'):'KHỐI_LƠ_LỬNG';
    q.gap=gap(q.bb,main.bb); q.grp=P.map((_,i)=>i).filter(i=>fF(i)===fF(q.ix[0])); });
  Object.assign(rec,{size:[+sz.x.toFixed(2),+sz.z.toFixed(2),+sz.y.toFixed(2)],comps:cs.length,floating:cs.filter(q=>q.bb.min.y>.06).length,weak:weak.length,weakPairs:weak.slice(0,4),minY:+all.min.y.toFixed(3)});
  rec.loose=cs.slice(1).map(q=>({kind:q.kind,ar:+q.ar.toFixed(2),gap:+q.gap.toFixed(3),c:['x','y','z'].map(k1=>+((q.bb.min[k1]+q.bb.max[k1])/2).toFixed(2)),air:q.ch,mesh:q.ix.map(i=>P[i].name).slice(0,3)}));
  rec.hard={}; P.forEach(q=>{ if(q.hard) rec.hard[q.hard]=(rec.hard[q.hard]||0)+1; });
  if(A){ const r=udxAirCheck(A); rec.air=r.ok?'ĐẠT':r.err.slice(0,4).join('; '); } else rec.air='CHƯA_KHAI_BÁO';
  return {rec,P,cs,main,fF}; }
function nearest(P,q,main){ const pick=(ix,max)=>{ const out=[]; let tot=0; ix.forEach(i=>tot+=P[i].pts.length/3); const st=Math.max(1,Math.floor(tot/max)); let c=0; ix.forEach(i=>{ const s=P[i].pts; for(let j=0;j<s.length;j+=3){ if((c++)%st===0) out.push(s[j],s[j+1],s[j+2]); } }); return out; };
  const A=pick(q.ix,2500), B=pick(main.ix,20000); let best=1e9, bi=0, bj=0; for(let i=0;i<A.length;i+=3) for(let j=0;j<B.length;j+=3){ const dx=B[j]-A[i], dy=B[j+1]-A[i+1], dz=B[j+2]-A[i+2], d=dx*dx+dy*dy+dz*dz; if(d<best){ best=d; bi=i; bj=j; } }
  return {d:Math.sqrt(best),v:[B[bj]-A[bi],B[bj+1]-A[bi+1],B[bj+2]-A[bi+2]]}; }
function baseOf(k){ return (M3[k+'__v2']&&M3[k+'__v2'].pending===k)?M3[k+'__v2'].b:M3[k].b; }
window.udxInflAudit=function(keys,opt){ const out=[]; for(const k of keys){ const M=M3[k]; if(!M||!M.b) continue; const g=new THREE.Group();
    try{ udxDeferBuild(M.b,g); }catch(e){ out.push({k,err:'BUILD '+e.message}); continue; } const r=analyze(g,opt).rec; r.k=k; r.n=M.n; out.push(r); } return out; };
window.udxInflPlan=function(k,mode,opt){ opt=opt||{}; const g=new THREE.Group(); window.__udxV2=(window.__udxV2||0)+1; try{ udxDeferBuild(baseOf(k),g); } finally{ window.__udxV2--; }
  const ms=udxMeshList(g); const soft=udxSoften(ms); g.updateMatrixWorld(true); const A=analyze(g,{minFrac:0}); if(!A.cs) return {k,err:'không phân tích được'};
  const out={k,sig:A.rec.sig,soft,comps:A.cs.length};
  if(mode==='snap'){ out.snap=[]; A.cs.forEach((q,ci)=>{ if(!ci||q.via) return; if(opt.only&&!opt.only.includes(ci)) return; const nr=nearest(A.P,q,A.main), isBl=q.grp.some(i=>{ let o=A.P[i].o; while(o){ if(o.userData&&o.userData.blower) return true; o=o.parent; } return false; });
      if(isBl){ /* quạt thổi: chỉ dời ngang trên mặt đất tới khi ống gió cắm vào cửa nạp */ const h=Math.hypot(nr.v[0],nr.v[2])||1, s=(h+.04)/h; if(h>.9){ out.skip=(out.skip||[]).concat({ci,d:+h.toFixed(3),blower:1}); return; } out.snap.push([q.grp.map(i=>A.P[i].mi),[+(nr.v[0]*s).toFixed(4),0,+(nr.v[2]*s).toFixed(4)]]); return; }
      if(nr.d>(opt.max||.36)){ out.skip=(out.skip||[]).concat({ci,d:+nr.d.toFixed(3)}); return; }
      const L=Math.hypot(...nr.v)||1, s=(nr.d+.025)/L, v=nr.v.map(x=>x*s); if(q.bb.min.y+v[1]< -.005) v[1]=Math.max(v[1],-q.bb.min.y); /* không dìm bộ phận xuống dưới mặt đất */ out.snap.push([q.grp.map(i=>A.P[i].mi),v.map(x=>+x.toFixed(4))]); }); }
  if(mode==='set'){ const roots=new Map(); A.P.forEach((p,i)=>{ const r=A.fF(i); (roots.get(r)||roots.set(r,[]).get(r)).push(i); });
    out.items=[...roots.values()].map(ix=>{ const B=ix.reduce((bb,i)=>bb.union(A.P[i].bb),new THREE.Box3()), s=B.getSize(new THREE.Vector3()), c=B.getCenter(new THREE.Vector3());
      return {ix:ix.map(i=>A.P[i].mi),c:[+c.x.toFixed(2),+c.z.toFixed(2)],s:[+s.x.toFixed(2),+s.z.toFixed(2),+s.y.toFixed(2)],ar:+ix.reduce((t,i)=>t+A.P[i].ar,0).toFixed(2),pvc:ix.some(i=>A.P[i].pvc)}; }).sort((x,y)=>x.c[0]-y.c[0]||x.c[1]-y.c[1]); }
  return out; };
window.udxInflRun=function(keys,opt){ const st=window.__IA={done:0,total:keys.length,res:[],t0:performance.now(),fin:false}; let i=0; const ch=new MessageChannel();
  ch.port1.onmessage=()=>{ const t=performance.now(); while(i<keys.length&&performance.now()-t<300){ try{ st.res.push(...udxInflAudit([keys[i]],opt)); }catch(e){ st.res.push({k:keys[i],err:String(e.message)}); } i++; st.done=i; }
    if(i<keys.length) ch.port2.postMessage(0); else { st.fin=true; st.ms=Math.round(performance.now()-st.t0); } }; ch.port2.postMessage(0); return keys.length; };
})();
