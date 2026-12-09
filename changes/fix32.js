/* ===================== ĐỢT 32 (26/11 22:31) – CHỌN NHIỀU, SHIFT, KÉO VÙNG, SAO CHÉP HÀNG LOẠT, NHÓM =====================
   Chọn nhiều = danh sách tạm (R.multi), KHÔNG tạo nhóm. Nhóm (Ctrl+G) = lưu trong dự án (inst.g; nhóm lồng nhau: inst.gs là ngăn xếp nhóm cũ).
   Có sẵn từ trước: Shift/Ctrl + nhấp (3D) để thêm/bỏ, kéo 1 vật đang chọn để kéo cả cụm (3D), nhấp đúp chọn 1 thành phần trong nhóm, kéo vùng (đợt 28).
   Thêm: Shift + nhấp trên mặt bằng 2D; kéo vùng chọn "trọn trong khung" / "giao với khung" + Shift để cộng thêm; Ctrl+C / Ctrl+V / Ctrl+D (cả giữa 2 dự án);
   Shift + kéo để tạo bản sao; dịch chính xác; xoay cụm quanh tâm (hoặc tâm tự chọn); đổi tỷ lệ cụm (khoá tỷ lệ); Ctrl+G / Ctrl+Shift+G; thêm vào nhóm. Mọi thao tác Hoàn tác được. */
var UDX_SHIFT=false; window.addEventListener('keydown',e=>{ if(e.key==='Shift') UDX_SHIFT=true; },true); window.addEventListener('keyup',e=>{ if(e.key==='Shift') UDX_SHIFT=false; },true); window.addEventListener('blur',()=>{ UDX_SHIFT=false; });
/* danh sách đang chọn (mở rộng cả nhóm, trừ khi đang chọn 1 thành phần trong nhóm) */
function udxSelList(){ if(!R) return []; let L=[];
  if(R.multi&&R.multi.length) L=R.multi.slice(); else if(typeof UDX_BOX!=='undefined'&&UDX_BOX&&UDX_BOX.items.length) L=UDX_BOX.items.slice(); else if(R.sel&&R.sel.id!==undefined) L=[{id:R.sel.id,k:R.sel.k}];
  const out=[], has=(id,k)=>out.some(s=>s.id===id&&s.k===k), child=R.sel&&R.sel.child;
  L.forEach(s=>{ const q=instOf(s.id,s.k); if(!q) return; if(!has(s.id,s.k)) out.push({id:s.id,k:s.k}); const g=(!child||!(R.sel.id===s.id&&R.sel.k===s.k))?q.g:null;
    if(g) S.items.forEach(it=>it.place&&it.place.inst&&it.place.inst.forEach((x,k)=>{ if(x.g===g&&!has(it.id,k)) out.push({id:it.id,k}); })); });
  if(R.sel&&R.sel.g&&!child) S.items.forEach(it=>it.place&&it.place.inst&&it.place.inst.forEach((x,k)=>{ if(x.g===R.sel.g&&!has(it.id,k)) out.push({id:it.id,k}); }));
  return out; }
function udxSelSet(L){ if(!R) return; R.multi=L.length>1?L.map(s=>({id:s.id,k:s.k})):null; R.sel=L.length?{id:L[0].id,k:L[0].k}:null; if(typeof UDX_BOX!=='undefined') UDX_BOX=null; try{ udxBoxHilite(); }catch(e){} scheduleBuild(true); try{ refreshSel(); }catch(e){} try{ plan2dRefresh(); }catch(e){} }
function udxSelCenter(L){ const P=L.map(s=>instOf(s.id,s.k)).filter(Boolean); if(!P.length) return {x:0,z:0}; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; P.forEach(q=>{ x0=Math.min(x0,q.x); x1=Math.max(x1,q.x); z0=Math.min(z0,q.z); z1=Math.max(z1,q.z); }); return {x:(x0+x1)/2,z:(z0+z1)/2}; }
function udxTouchSel(L){ const ids=new Set(L.map(s=>s.id)); ids.forEach(id=>{ try{ PCACHE.delete(id); }catch(e){} const it=S.items.find(i=>i.id===id); if(it&&it.place) it.place.mode=S.mode; }); }

/* ---------- kéo vùng: "trọn trong khung" / "giao với khung" (hoặc tâm như cũ) + Shift cộng thêm vào vùng chọn hiện tại ---------- */
function udxBoxMode(){ return S.boxSel||'cross'; }
udxBoxCollect3D=(function(_c){ return function(x0,y0,x1,y1){ const out=_c.apply(this,arguments); if(!R||!R.renderer||udxBoxMode()==='center') return out;
  const rc=R.renderer.domElement.getBoundingClientRect(), b=new THREE.Box3(), v=new THREE.Vector3(); out.items=[];
  R.props.forEach(o=>{ const u=o.userData||{}; if(!o.parent||o.visible===false||u.iid===undefined) return; b.setFromObject(o); if(b.isEmpty()) return; let sx0=1e9,sx1=-1e9,sy0=1e9,sy1=-1e9,ok=true;
    for(let i=0;i<8;i++){ v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(R.camera); if(v.z>1){ ok=false; break; } const sx=rc.left+(v.x+1)/2*rc.width, sy=rc.top+(1-v.y)/2*rc.height; sx0=Math.min(sx0,sx); sx1=Math.max(sx1,sx); sy0=Math.min(sy0,sy); sy1=Math.max(sy1,sy); }
    if(!ok) return; const hit=udxBoxMode()==='inside'?(sx0>=x0&&sx1<=x1&&sy0>=y0&&sy1<=y1):(sx1>=x0&&sx0<=x1&&sy1>=y0&&sy0<=y1);
    if(hit&&!out.items.some(q=>q.id===u.iid&&q.k===u.k)) out.items.push({id:u.iid,k:u.k}); }); return out; }; })(udxBoxCollect3D);
udxBoxCollect2D=(function(_c){ return function(x0,z0,x1,z1){ const out=_c.apply(this,arguments); if(udxBoxMode()==='center') return out; const xa=Math.min(x0,x1), xb=Math.max(x0,x1), za=Math.min(z0,z1), zb=Math.max(z0,z1); out.items=[];
  (PLAN.items||[]).forEach(i=>{ const r=i.ref||{}; if(r.id===undefined) return; const c=Math.cos(i.ry), s=Math.sin(i.ry), C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{ const lx=a*i.w/2, lz=b*i.d/2; return [i.cx+lx*c+lz*s,i.cz-lx*s+lz*c]; });
    const X=C.map(p=>p[0]), Z=C.map(p=>p[1]), in_=Math.min(...X)>=xa&&Math.max(...X)<=xb&&Math.min(...Z)>=za&&Math.max(...Z)<=zb, cr=Math.max(...X)>=xa&&Math.min(...X)<=xb&&Math.max(...Z)>=za&&Math.min(...Z)<=zb;
    if((udxBoxMode()==='inside'?in_:cr)&&!out.items.some(q=>q.id===r.id&&q.k===r.k)) out.items.push({id:r.id,k:r.k}); }); return out; }; })(udxBoxCollect2D);
udxBoxSet=(function(_s){ return function(B){ const prev=UDX_SHIFT?udxSelList():[]; if(prev.length&&B){ prev.forEach(s=>{ if(!B.items.some(q=>q.id===s.id&&q.k===s.k)) B.items.push(s); }); }
  const r=_s.apply(this,arguments); if(R&&UDX_BOX&&UDX_BOX.items.length>1){ R.multi=UDX_BOX.items.map(s=>({id:s.id,k:s.k})); scheduleBuild(true); } return r; }; })(udxBoxSet);
/* ---------- Shift + nhấp trên mặt bằng 2D: thêm / bỏ khỏi vùng chọn ---------- */
document.addEventListener('click',e=>{ if(!e.shiftKey||!R) return; const cv=e.target.closest&&e.target.closest('#plan2d canvas'); if(!cv||!PLAN.tf) return;
  const r=cv.getBoundingClientRect(), dpr=cv.width/r.width, x=((e.clientX-r.left)*dpr-PLAN.tf.ox)/PLAN.tf.sc, z=((e.clientY-r.top)*dpr-PLAN.tf.oz)/PLAN.tf.sc;
  const hit=(PLAN.items||[]).filter(i=>{ const c=Math.cos(i.ry), s=Math.sin(i.ry), dx=x-i.cx, dz=z-i.cz, lx=dx*c-dz*s, lz=dx*s+dz*c; return Math.abs(lx)<=i.w/2&&Math.abs(lz)<=i.d/2; }).sort((a,b)=>a.w*a.d-b.w*b.d)[0];
  if(!hit||!hit.ref||hit.ref.id===undefined) return; e.preventDefault(); e.stopImmediatePropagation();
  const L=udxSelList(), i=L.findIndex(s=>s.id===hit.ref.id&&s.k===hit.ref.k); if(i>=0) L.splice(i,1); else L.push({id:hit.ref.id,k:hit.ref.k}); udxSelSet(L); },true);
/* tô viền mọi vật đang chọn trên mặt bằng 2D + số lượng */
window.udxVenuePlan=(function(_v){ return function(ctx,X,Z,sc,k){ if(_v) try{ _v.apply(this,arguments); }catch(e){} try{ const L=udxSelList(); if(L.length<2) return; ctx.save(); ctx.strokeStyle='#ff7a45'; ctx.lineWidth=2.5*k; ctx.setLineDash([6*k,4*k]);
  (PLAN.items||[]).forEach(i=>{ const r=i.ref||{}; if(!L.some(s=>s.id===r.id&&s.k===r.k)) return; ctx.save(); ctx.translate(X(i.cx),Z(i.cz)); ctx.rotate(-i.ry); ctx.strokeRect(-i.w/2*sc-3*k,-i.d/2*sc-3*k,i.w*sc+6*k,i.d*sc+6*k); ctx.restore(); }); ctx.restore(); }catch(e){} }; })(window.udxVenuePlan);

/* ---------- sao chép / dán / nhân bản (giữ vị trí tương đối, chọn sẵn bản sao) ---------- */
function udxClipMake(L){ const by={}; L.forEach(s=>{ (by[s.id]=by[s.id]||[]).push(s.k); }); const items=Object.entries(by).map(([id,ks])=>{ const it=S.items.find(i=>i.id===id); if(!it) return null; ensurePlaced(it);
    const tpl=clone(it); delete tpl.place; return {tpl,inst:ks.map(k=>clone(it.place.inst[k])).filter(Boolean)}; }).filter(Boolean); return {v:1,from:(S.project&&S.project.name)||'',at:Date.now(),items}; }
function udxClipCopy(L){ L=L||udxSelList(); if(!L.length) return 0; const c=udxClipMake(L); try{ localStorage.setItem('udika_clip',JSON.stringify(c)); }catch(e){ udxToast('Không lưu được bộ nhớ tạm (quá lớn)'); return 0; } window.__udxPasteN=0; udxToast(`Đã sao chép ${L.length} đối tượng – Ctrl+V để dán (dán được sang dự án khác)`); return L.length; }
function udxClipPaste(c,off){ if(!c){ try{ c=JSON.parse(localStorage.getItem('udika_clip')||'null'); }catch(e){ c=null; } } if(!c||!c.items||!c.items.length){ udxToast('Bộ nhớ tạm trống – chọn đối tượng rồi Ctrl+C'); return []; }
  if(off==null){ window.__udxPasteN=(window.__udxPasteN||0)+1; off=1.5*window.__udxPasteN; }
  const gmap={}, ng=g=>g?(gmap[g]=gmap[g]||'g'+uid()):g, out=[];
  c.items.forEach(({tpl,inst})=>{ const it=clone(tpl); it.id=uid(); it.done=false; it.calc='fixed'; it.qty=inst.length;
    if(it.bd){ it.bd.aid=udxBdAid(); it.note='Asset ID '+it.bd.aid+' · dán từ '+(tpl.bd&&tpl.bd.aid||''); it.spec=udxBdSpec(it.bd); }
    it.place={mode:S.mode,inst:inst.map(q=>{ const n={...q,id:uid(),x:+(q.x+off).toFixed(2),z:+(q.z+off).toFixed(2)}; delete n.lock; if(n.g) n.g=ng(n.g); if(n.gs) n.gs=n.gs.map(ng); return n; })};
    S.items.push(it); it.place.inst.forEach((_,k)=>out.push({id:it.id,k})); });
  save(); udxSelSet(out); udxToast(`Đã dán ${out.length} đối tượng${c.from&&c.from!==(S.project&&S.project.name)?' từ dự án “'+c.from+'”':''} – đang chọn sẵn, kéo để đặt`); return out; }
function udxDuplicate(L){ L=L||udxSelList(); if(!L.length) return []; return udxClipPaste(udxClipMake(L),1); }
/* ---------- biến đổi cả cụm ---------- */
function udxMoveSel(dx,dz,L){ L=L||udxSelList(); L.forEach(s=>{ const q=instOf(s.id,s.k); if(q&&!q.lock){ q.x=+(q.x+dx).toFixed(3); q.z=+(q.z+dz).toFixed(3); } }); udxTouchSel(L); save(); scheduleBuild(true); try{ plan2dRefresh(); }catch(e){} }
function udxRotateSel(deg,piv,L,base){ L=L||udxSelList(); const p=piv||udxSelCenter(L), a=deg*PI/180, c=Math.cos(a), s=Math.sin(a);
  L.forEach((t,i)=>{ const q=instOf(t.id,t.k); if(!q||q.lock) return; const b=base?base[i]:{x:q.x,z:q.z,r:q.r||0}, dx=b.x-p.x, dz=b.z-p.z; q.x=+(p.x+dx*c+dz*s).toFixed(3); q.z=+(p.z-dx*s+dz*c).toFixed(3); q.r=+(((b.r||0)+a)%(2*PI)).toFixed(4); });
  udxTouchSel(L); save(); scheduleBuild(true); try{ plan2dRefresh(); }catch(e){} }
function udxScaleSel(fx,fz,withObj,L){ L=L||udxSelList(); const p=udxSelCenter(L);
  if(withObj){ const risky=[...new Set(L.map(s=>{ const it=S.items.find(i=>i.id===s.id); if(!it) return null; const q=typeof UDX_QA!=='undefined'&&UDX_QA[modelOf(it)]; return it.bd||(q&&q.dims==='verified')?it.name:null; }).filter(Boolean))];
    if(risky.length&&!confirm(`Các đạo cụ sau có kích thước kỹ thuật cố định (theo bản vẽ / số đo thật): ${risky.slice(0,6).join('; ')}${risky.length>6?'…':''}.\nĐổi tỷ lệ sẽ khác sản phẩm thật. Vẫn đổi?`)) return false; }
  L.forEach(s=>{ const q=instOf(s.id,s.k); if(!q||q.lock) return; q.x=+(p.x+(q.x-p.x)*fx).toFixed(3); q.z=+(p.z+(q.z-p.z)*fz).toFixed(3); if(withObj){ const f=Math.sqrt(fx*fz); q.sx=+((q.sx||1)*f).toFixed(4); q.sy=+((q.sy||1)*f).toFixed(4); q.sz=+((q.sz||1)*f).toFixed(4); } });
  udxTouchSel(L); save(); scheduleBuild(true); try{ plan2dRefresh(); }catch(e){} return true; }
/* ---------- nhóm: Ctrl+G / Ctrl+Shift+G, nhóm lồng nhau, thêm vào nhóm ---------- */
function udxGroup(L){ L=L||udxSelList(); if(L.length<2){ udxToast('Chọn ít nhất 2 đối tượng để nhóm'); return null; } const g='g'+uid();
  L.forEach(s=>{ const q=instOf(s.id,s.k); if(!q) return; if(q.g){ q.gs=(q.gs||[]).concat(q.g); } q.g=g; }); save(); R.multi=null; R.sel={id:L[0].id,k:L[0].k,g}; scheduleBuild(true); refreshSel(); udxToast(`Đã nhóm ${L.length} đối tượng (Ctrl+Shift+G để bỏ nhóm)`); return g; }
function udxUngroup(){ if(!R||!R.sel) return 0; const q0=instOf(R.sel.id,R.sel.k), g=R.sel.g||(q0&&q0.g); if(!g) return 0; let n=0;
  S.items.forEach(it=>it.place&&it.place.inst&&it.place.inst.forEach(x=>{ if(x.g!==g) return; n++; if(x.gs&&x.gs.length){ x.g=x.gs.pop(); if(!x.gs.length) delete x.gs; } else delete x.g; }));
  R.sel={id:R.sel.id,k:R.sel.k}; save(); scheduleBuild(true); refreshSel(); udxToast(`Đã bỏ nhóm ${n} đối tượng – giữ nguyên vị trí, góc xoay, kích thước, màu`); return n; }
function udxAddToGroup(){ const L=udxSelList(), gs=[...new Set(L.map(s=>(instOf(s.id,s.k)||{}).g).filter(Boolean))]; if(gs.length!==1){ udxToast('Chọn 1 nhóm và các vật cần thêm (Shift + nhấp)'); return 0; } let n=0;
  L.forEach(s=>{ const q=instOf(s.id,s.k); if(q&&q.g!==gs[0]){ if(q.g) q.gs=(q.gs||[]).concat(q.g); q.g=gs[0]; n++; } }); save(); R.multi=null; R.sel={id:L[0].id,k:L[0].k,g:gs[0]}; scheduleBuild(true); refreshSel(); udxToast(`Đã thêm ${n} đối tượng vào nhóm`); return n; }
function udxDeleteSel(L){ L=L||udxSelList(); if(!L.length) return; UDX_BOX={items:L.map(s=>({id:s.id,k:s.k})),fx:[],venue:[],env:[]}; R.multi=null; R.sel=null; udxBoxDelete(); }

/* ---------- bàn phím ---------- */
document.addEventListener('keydown',e=>{ const t=e.target, tag=(t&&t.tagName)||''; if(/INPUT|TEXTAREA|SELECT/.test(tag)||(t&&t.isContentEditable)||document.querySelector('.modal')) return; if(!(e.ctrlKey||e.metaKey)||!R||S.tab==='lib'&&false) return;
  const k=e.key.toLowerCase();
  if(k==='c'&&!e.shiftKey){ if(udxSelList().length){ e.preventDefault(); udxClipCopy(); } return; }
  if(k==='v'&&!e.shiftKey){ e.preventDefault(); udxClipPaste(); return; }
  if(k==='d'){ if(udxSelList().length){ e.preventDefault(); udxDuplicate(); } return; }
  if(k==='g'&&e.shiftKey){ e.preventDefault(); udxUngroup(); return; }
  if(k==='g'){ e.preventDefault(); udxGroup(); return; } },true);

/* ---------- Shift + kéo một vật / cụm đang chọn (3D) = tạo bản sao ở vị trí cũ, vật đang kéo sang chỗ mới ---------- */
(function(){ let snap=null; window.addEventListener('pointerdown',e=>{ snap=null; if(!e.shiftKey||e.button!==0||!R||!R.renderer||e.target!==R.renderer.domElement) return;
    snap=S.items.filter(i=>i.place&&i.place.inst).map(i=>[i.id,i.place.inst.map(q=>[q.x,q.z])]); },true);
  window.addEventListener('pointerup',e=>{ if(!snap) return; const sn=snap; snap=null; setTimeout(()=>{ const moved=[];
    sn.forEach(([id,P])=>{ const it=S.items.find(i=>i.id===id); if(!it||!it.place) return; it.place.inst.forEach((q,k)=>{ const o=P[k]; if(o&&(Math.abs(o[0]-q.x)>.01||Math.abs(o[1]-q.z)>.01)) moved.push({id,k,ox:o[0],oz:o[1]}); }); });
    if(!moved.length) return; const by={}; moved.forEach(m=>{ (by[m.id]=by[m.id]||[]).push(m); });
    /* bản sao đặt đúng vị trí CŨ của từng vật */
    const c={v:1,from:'',items:Object.entries(by).map(([id,ms])=>{ const it=S.items.find(i=>i.id===id), tpl=clone(it); delete tpl.place; return {tpl,inst:ms.map(m=>({...clone(it.place.inst[m.k]),x:m.ox,z:m.oz}))}; })};
    const keep=udxSelList(); udxClipPaste(c,0); udxSelSet(keep); udxToast(`Shift + kéo: đã tạo ${moved.length} bản sao ở vị trí cũ`); },60); },true); })();

/* ---------- thanh công cụ khi chọn nhiều ---------- */
refreshSel=(function(_r){ return function(){ _r.apply(this,arguments); try{ const el=$('#seltool'); if(!el||!R) return; const L=udxSelList(); if(L.length<2&&!(R.sel&&R.sel.g)) return; if(el.querySelector('#udxMulti')) return; if(el.hidden){ el.hidden=false; el.innerHTML=''; }
    const n=L.length, c=udxSelCenter(L), gs=[...new Set(L.map(s=>(instOf(s.id,s.k)||{}).g).filter(Boolean))], row=document.createElement('div'); row.id='udxMulti'; row.className='r2'; row.style.cssText='flex-wrap:wrap;gap:6px;border-top:1px solid #8884;padding-top:4px';
    row.innerHTML=`<b style="color:#ff7a45">Đang chọn ${n} đối tượng</b>${R.multi?'<span class="note">(chọn tạm – chưa nhóm)</span>':''}
      <button data-mx="dup" title="Ctrl+D">⧉ Nhân bản</button><button data-mx="copy" title="Ctrl+C">⎘ Sao chép</button><button data-mx="paste" title="Ctrl+V">📋 Dán</button>
      <button data-mx="group" title="Ctrl+G">⛓ Nhóm</button>${gs.length?'<button data-mx="ungroup" title="Ctrl+Shift+G">⛓ Bỏ nhóm</button>':''}${gs.length===1&&L.some(s=>(instOf(s.id,s.k)||{}).g!==gs[0])?'<button data-mx="addgrp">＋ Thêm vào nhóm</button>':''}<button data-mx="del" class="del">🗑 Xoá ${n}</button>
      <details id="mxMore" ${window.__mxOpen?'open':''} style="flex-basis:100%"><summary style="cursor:pointer;font-size:12px">⚙ Dịch chính xác · xoay cụm · tỷ lệ cụm</summary><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px">
      <label>Dịch X<input id="mxDx" type="number" step=".1" value="0" style="width:58px"></label><label>Z<input id="mxDz" type="number" step=".1" value="0" style="width:58px"></label><em>m</em><button data-mx="move">↦ Dịch</button>
      <label>Xoay cụm<input id="mxRot" type="range" min="-180" max="180" step="1" value="0" style="width:110px"></label><input id="mxRotN" type="number" step="5" value="0" style="width:52px"><em>°</em><button data-mx="rl">⟲15°</button><button data-mx="rr">⟳15°</button>
      <label title="Tâm xoay (m)">Tâm <input id="mxPx" type="number" step=".1" value="${f2(c.x)}" style="width:58px"><input id="mxPz" type="number" step=".1" value="${f2(c.z)}" style="width:58px"></label>
      <label>Tỷ lệ cụm<input id="mxSc" type="number" step=".05" min=".1" value="1" style="width:58px"></label><label class="chk"><input type="checkbox" id="mxLock" checked> Khoá tỷ lệ</label><label class="chk"><input type="checkbox" id="mxObj"> Đổi cỡ cả đạo cụ</label><button data-mx="scale">⤢ Áp dụng</button></div></details>
      <span style="font-size:11px;color:var(--mut)">Kéo 1 vật đang chọn để kéo cả cụm · Shift + kéo = tạo bản sao · Ctrl+C/V/D/G</span>`;
    el.appendChild(row); const dt=row.querySelector('#mxMore'); if(dt) dt.addEventListener('toggle',()=>{ window.__mxOpen=dt.open; }); }catch(e){ console.warn(e); } }; })(refreshSel);
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-mx]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const a=b.dataset.mx, L=udxSelList(), v=id=>parseFloat(String(($('#'+id)||{}).value||'0').replace(',','.'))||0;
  if(a==='dup') udxDuplicate(L); if(a==='copy') udxClipCopy(L); if(a==='paste') udxClipPaste(); if(a==='group') udxGroup(L); if(a==='ungroup') udxUngroup(); if(a==='addgrp') udxAddToGroup(); if(a==='del') udxDeleteSel(L);
  if(a==='move') udxMoveSel(v('mxDx'),v('mxDz'),L);
  if(a==='rl'||a==='rr') udxRotateSel(a==='rl'?15:-15,{x:v('mxPx'),z:v('mxPz')},L);
  if(a==='scale'){ const f=Math.max(.05,v('mxSc')||1), lock=$('#mxLock').checked; udxScaleSel(f,lock?f:1,$('#mxObj').checked,L); } },true);
(function(){ let base=null, L0=null, piv=null; const start=()=>{ L0=udxSelList(); base=L0.map(s=>{ const q=instOf(s.id,s.k); return q?{x:q.x,z:q.z,r:q.r||0}:{x:0,z:0,r:0}; }); piv={x:parseFloat(($('#mxPx')||{}).value)||0,z:parseFloat(($('#mxPz')||{}).value)||0}; };
  document.addEventListener('pointerdown',e=>{ if(e.target&&e.target.id==='mxRot') start(); },true);
  document.addEventListener('input',e=>{ const t=e.target; if(!t||(t.id!=='mxRot'&&t.id!=='mxRotN')) return; e.stopImmediatePropagation(); if(!base) start(); const d=parseFloat(t.value)||0; udxRotateSel(d,piv,L0,base); const o=$(t.id==='mxRot'?'#mxRotN':'#mxRot'); if(o) o.value=d; },true);
  document.addEventListener('change',e=>{ if(e.target&&(e.target.id==='mxRot'||e.target.id==='mxRotN')){ e.stopImmediatePropagation(); base=null; } },true); })();
/* thanh công cụ kéo vùng: chọn kiểu "giao khung" / "trọn trong khung" */
setInterval(()=>{ try{ const b=document.getElementById('udxBoxBtn'); if(!b||document.getElementById('udxBoxMode')) return; const s=document.createElement('select'); s.id='udxBoxMode'; s.title='Kiểu chọn khi kéo vùng';
  s.style.cssText='position:absolute;right:8px;bottom:84px;z-index:7;font-size:12px;border-radius:8px;padding:2px 4px;width:auto;max-width:260px'; s.innerHTML='<option value="cross">Kéo vùng: chọn vật GIAO với khung</option><option value="inside">Kéo vùng: chọn vật NẰM TRỌN trong khung</option><option value="center">Kéo vùng: theo tâm vật</option>'; s.value=udxBoxMode();
  s.addEventListener('change',()=>{ S.boxSel=s.value; try{ saveUI(); }catch(e){} }); b.parentNode.appendChild(s); }catch(e){} },900);

/* 22:48: bảng "kéo vùng chọn" có sẵn 2 nút chính: 🗑 Xoá và ⧉ Nhân đôi */
udxBoxPanel=(function(_p){ return function(){ const r=_p.apply(this,arguments); try{ const el=$('#seltool'), d=el&&el.querySelector('[data-act="boxdel"]'); if(d&&UDX_BOX&&UDX_BOX.items.length&&!el.querySelector('[data-mx="dup"]')){ const b=document.createElement('button'); b.dataset.mx='dup'; b.textContent='⧉ Nhân đôi '+UDX_BOX.items.length; b.title='Nhân đôi các đạo cụ đang khoanh (Ctrl+D)'; d.after(b); } }catch(e){} return r; }; })(udxBoxPanel);
/* Shift + kéo trên chỗ trống của mặt bằng 2D cũng là kéo vùng (trước chỉ có ở 3D hoặc khi bật nút) */
window.addEventListener('pointerdown',e=>{ if(e.button!==0||!e.shiftKey||UDX_BOXMODE) return; const cv=e.target.closest&&e.target.closest('#plan2d canvas'); if(!cv||!PLAN.tf) return;
  const r=cv.getBoundingClientRect(), dpr=cv.width/r.width, x=((e.clientX-r.left)*dpr-PLAN.tf.ox)/PLAN.tf.sc, z=((e.clientY-r.top)*dpr-PLAN.tf.oz)/PLAN.tf.sc;
  const on=(PLAN.items||[]).some(i=>{ const c=Math.cos(i.ry), s=Math.sin(i.ry), dx=x-i.cx, dz=z-i.cz, lx=dx*c-dz*s, lz=dx*s+dz*c; return Math.abs(lx)<=i.w/2&&Math.abs(lz)<=i.d/2; }); if(on) return;
  UDX_BOXMODE=true; window.__udxTmpBox=true; const off=()=>{ setTimeout(()=>{ if(window.__udxTmpBox){ UDX_BOXMODE=false; window.__udxTmpBox=false; try{ udxBoxUI(); }catch(_){} } },0); document.removeEventListener('pointerup',off,true); }; document.addEventListener('pointerup',off,true); },true);
/* nhấp 1 thành phần của nhóm trên mặt bằng 2D → chọn cả nhóm (như 3D) */
document.addEventListener('click',e=>{ if(e.shiftKey||!(e.target.closest&&e.target.closest('#plan2d canvas'))) return; setTimeout(()=>{ if(!R||!R.sel||R.sel.child||R.sel.id===undefined) return; const q=instOf(R.sel.id,R.sel.k); if(q&&q.g&&R.sel.g!==q.g){ R.sel.g=q.g; scheduleBuild(true); try{ refreshSel(); }catch(_){} } },0); });
