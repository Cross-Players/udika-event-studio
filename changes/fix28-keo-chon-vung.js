
/* ===================== 26/11 21:20 – KÉO CHUỘT CHỌN CẢ VÙNG (3D và mặt bằng 2D) =====================
   Bật "⬚ Kéo chọn vùng" (hoặc giữ Shift rồi kéo trên chỗ trống) → kéo một khung → chọn MỌI THỨ có tâm nằm trong khung:
   đạo cụ, vật cố định (cổng, lều, sân khấu…), vật của địa điểm thật (nhà, cây, đường…), vật cảnh nền (nhà, cây, đèn…).
   Bảng chọn: 🗑 Xoá tất cả · 🙈 Ẩn · ✕. Một lần xoá = một bước Hoàn tác. Đối tượng đang khoá không bị xoá. */
var UDX_BOX=null, UDX_BOXMODE=false;
function udxBoxUI(){ const host=document.getElementById('vpwrap'); if(!host) return; let b=document.getElementById('udxBoxBtn');
  if(!b){ b=document.createElement('button'); b.id='udxBoxBtn'; b.type='button'; b.title='Kéo chuột vẽ khung để chọn mọi đối tượng trong vùng (giữ Shift + kéo cũng được)';
    b.style.cssText='position:absolute;right:8px;bottom:50px;z-index:7;border:1px solid #ff7a45;border-radius:10px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px #0003';
    b.addEventListener('click',e=>{ e.stopPropagation(); UDX_BOXMODE=!UDX_BOXMODE; udxBoxUI(); udxToast(UDX_BOXMODE?'Kéo chuột để khoanh vùng cần chọn (bấm lại nút để quay về xoay camera)':'Đã tắt kéo chọn vùng'); }); host.appendChild(b); }
  b.textContent=UDX_BOXMODE?'⬚ Đang kéo chọn vùng – bấm để tắt':'⬚ Kéo chọn vùng'; b.style.background=UDX_BOXMODE?'#ff7a45':'#fff'; b.style.color=UDX_BOXMODE?'#fff':'#1c2238';
  b.hidden=!(S.tab==='site'||S.tab==='props'||S.tab==='lib'); }
function udxBoxRect(){ let r=document.getElementById('udxBoxRect'); if(!r){ r=document.createElement('div'); r.id='udxBoxRect'; r.style.cssText='position:fixed;z-index:9990;border:2px dashed #ff7a45;background:rgba(255,122,69,.12);pointer-events:none;display:none'; document.body.appendChild(r); } return r; }
function udxBoxEmpty(){ return {items:[],fx:[],venue:[],env:[]}; }
const udxBoxN=B=>B?B.items.length+B.fx.length+B.venue.length+B.env.length:0;
/* chọn trong 3D: tâm khung bao của đối tượng chiếu lên màn hình nằm trong khung kéo */
function udxBoxCollect3D(x0,y0,x1,y1){ const out=udxBoxEmpty(); if(!R||!R.renderer) return out; const rc=R.renderer.domElement.getBoundingClientRect(), b=new THREE.Box3(), c=new THREE.Vector3();
  const inR=v=>{ v.project(R.camera); if(v.z>1||v.z<-1) return false; const sx=rc.left+(v.x+1)/2*rc.width, sy=rc.top+(1-v.y)/2*rc.height; return sx>=x0&&sx<=x1&&sy>=y0&&sy<=y1; };
  R.props.forEach(o=>{ if(!o.parent||o.visible===false) return; const u=o.userData||{}; b.setFromObject(o); if(b.isEmpty()) return; b.getCenter(c); if(!inR(c)) return;
    if(u.iid!==undefined){ if(!out.items.some(q=>q.id===u.iid&&q.k===u.k)) out.items.push({id:u.iid,k:u.k}); }
    else if(u.fx){ const f=String(u.fx); if(f.startsWith('v:')){ if(!out.venue.includes(f.slice(2))) out.venue.push(f.slice(2)); } else if(!out.fx.includes(f)) out.fx.push(f); } });
  (typeof UDX_ENV!=='undefined'?UDX_ENV:[]).forEach(en=>{ en.box.getCenter(c); if(inR(c)) out.env.push(en.id); });
  return out; }
/* chọn trên mặt bằng 2D (toạ độ mét) */
function udxBoxCollect2D(x0,z0,x1,z1){ const out=udxBoxEmpty(), inR=(x,z)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;
  (PLAN.items||[]).forEach(i=>{ if(!inR(i.cx,i.cz)) return; const r=i.ref||{}; if(r.id!==undefined){ if(!out.items.some(q=>q.id===r.id&&q.k===r.k)) out.items.push({id:r.id,k:r.k}); } else if(r.fx&&!out.fx.includes(r.fx)) out.fx.push(r.fx); });
  if(typeof vOn==='function'&&vOn()) S.venue.objs.forEach(o=>{ if(o.hid&&!o.rm) return; const c=vObjPoly(o).reduce((a,p,_,A)=>[a[0]+p[0]/A.length,a[1]+p[1]/A.length],[0,0]); if(inR(c[0],c[1])) out.venue.push(o.id); });
  const c=new THREE.Vector3(); (typeof UDX_ENV!=='undefined'?UDX_ENV:[]).forEach(en=>{ en.box.getCenter(c); if(inR(c.x,c.z)) out.env.push(en.id); });
  return out; }
function udxBoxHilite(){ if(!R||!R.scene) return; (R.__boxH||[]).forEach(h=>R.scene.remove(h)); R.__boxH=[]; const B=UDX_BOX; if(!B) return; const add=box=>{ if(R.__boxH.length>300||box.isEmpty()) return; const h=new THREE.Box3Helper(box,0xff7a45); h.material.depthTest=false; h.renderOrder=999; R.scene.add(h); R.__boxH.push(h); };
  R.props.forEach(o=>{ const u=o.userData||{}; if((u.iid!==undefined&&B.items.some(q=>q.id===u.iid&&q.k===u.k))||(u.fx&&(B.fx.includes(u.fx)||B.venue.includes(String(u.fx).slice(2))))) add(new THREE.Box3().setFromObject(o)); });
  (typeof UDX_ENV!=='undefined'?UDX_ENV:[]).forEach(en=>{ if(B.env.includes(en.id)) add(en.box.clone()); }); try{ wake3D(600); }catch(e){} }
function udxBoxSet(B){ UDX_BOX=udxBoxN(B)?B:null; if(R){ R.sel=null; R.multi=null; } udxBoxHilite(); refreshSel(); try{ plan2dRefresh(); }catch(e){} if(UDX_BOX) udxToast(`Đã chọn ${udxBoxN(UDX_BOX)} đối tượng – 🗑 Xoá tất cả hoặc phím Delete`); }
function udxBoxPanel(){ const el=$('#seltool'); if(!el||!UDX_BOX) return false; const B=UDX_BOX, parts=[];
  if(B.items.length) parts.push(`${B.items.length} đạo cụ`); if(B.fx.length) parts.push(`${B.fx.length} vật cố định`); if(B.venue.length) parts.push(`${B.venue.length} vật của địa điểm`); if(B.env.length) parts.push(`${B.env.length} vật cảnh nền`);
  el.hidden=false; el.innerHTML=`<div class="r1"><b>Đã chọn ${udxBoxN(B)} đối tượng</b><span>${parts.join(' · ')}</span><button data-act="boxdel" class="del">🗑 Xoá tất cả</button>${B.items.length||B.venue.length?'<button data-act="boxhide">🙈 Ẩn</button>':''}<button data-act="boxclear">✕ Bỏ chọn</button></div><div class="r2"><em>Xoá xong vẫn Hoàn tác được (↶). Vật cảnh nền đã xoá khôi phục trong ☰ Cảnh. Đối tượng đang khoá 🔒 không bị xoá.</em></div>`; return true; }
function udxBoxDelete(){ const B=UDX_BOX; if(!B) return; let n=0, locked=0; const by={};
  B.items.forEach(q=>(by[q.id]=by[q.id]||[]).push(q.k));
  Object.entries(by).forEach(([id,ks])=>{ const it=S.items.find(i=>i.id===id); if(!it) return; try{ ensurePlaced(it); }catch(e){}
    const inst=it.place&&it.place.inst; if(!inst){ S.items=S.items.filter(i=>i!==it); n++; return; }
    const shown=inst.length, tot=Math.round(itemTotal(it)), del=ks.filter(k=>inst[k]&&!inst[k].lock); locked+=ks.length-del.length;
    if(del.length>=shown&&!locked){ S.items=S.items.filter(i=>i!==it); n+=del.length; return; }   /* khoanh hết mọi cái đang hiện → bỏ cả loại */
    del.sort((a,b)=>b-a).forEach(k=>{ inst.splice(k,1); n++; }); if(!inst.length){ S.items=S.items.filter(i=>i!==it); return; } it.calc='fixed'; it.qty=Math.max(inst.length,tot-del.length); });
  S.fx=S.fx||{}; B.fx.forEach(f=>{ (S.fx[f]=S.fx[f]||{}).del=true; n++; });
  if(B.venue.length&&typeof vDelObjs==='function'){ vDelObjs(B.venue); n+=B.venue.length; }
  if(B.env.length){ S.envDel=S.envDel||{}; B.env.forEach(id=>{ S.envDel[id]=1; n++; }); }
  UDX_BOX=null; udxBoxHilite(); if(R) R.sel=null; save(); if(B.venue.length&&typeof vRefresh==='function') vRefresh(); scheduleBuild(); try{ render(); }catch(e){} refreshSel();
  udxToast(`Đã xoá ${n} đối tượng${locked?` · bỏ qua ${locked} đối tượng đang khoá`:''} – bấm ↶ để hoàn tác`); }
function udxBoxHide(){ const B=UDX_BOX; if(!B) return; B.items.forEach(q=>{ const it=S.items.find(i=>i.id===q.id), x=it&&it.place&&it.place.inst&&it.place.inst[q.k]; if(x) x.hid=1; });
  if(B.venue.length) B.venue.forEach(id=>{ const o=vObj(id); if(o) o.hid=1; }); UDX_BOX=null; udxBoxHilite(); save(); if(B.venue.length) vRefresh(); scheduleBuild(true); refreshSel(); udxToast('Đã ẩn – hiện lại trong ☰ Cảnh / thẻ Địa điểm'); }
refreshSel=(function(_r){ return function(){ if(UDX_BOX&&R&&!R.sel){ if(udxBoxPanel()) return; } if(R&&R.sel&&UDX_BOX){ UDX_BOX=null; udxBoxHilite(); } return _r.apply(this,arguments); }; })(refreshSel);
deleteSel=(function(_d){ return function(){ if(UDX_BOX&&R&&!R.sel){ udxBoxDelete(); return; } return _d.apply(this,arguments); }; })(deleteSel);
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act="boxdel"],[data-act="boxhide"],[data-act="boxclear"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const a=b.dataset.act;
  if(a==='boxdel') udxBoxDelete(); if(a==='boxhide') udxBoxHide(); if(a==='boxclear'){ UDX_BOX=null; udxBoxHilite(); refreshSel(); try{ plan2dRefresh(); }catch(_){} } },true);
document.addEventListener('keydown',e=>{ if(!UDX_BOX||(R&&R.sel)) return; const t=e.target; if(t&&/INPUT|SELECT|TEXTAREA/.test(t.tagName)) return; if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); e.stopImmediatePropagation(); udxBoxDelete(); } if(e.key==='Escape'){ UDX_BOX=null; udxBoxHilite(); refreshSel(); } },true);
/* kéo khung: 3D (canvas) và mặt bằng 2D. Bắt ở pha capture để không xoay camera / kéo đạo cụ khi đang khoanh vùng */
(function(){ let D=null, swallow=0; const r=()=>udxBoxRect();
  document.addEventListener('pointerdown',e=>{ if(e.button!==0) return; const cv3=R&&R.renderer&&e.target===R.renderer.domElement, cv2=e.target.closest&&e.target.closest('#plan2d canvas'); if(!cv3&&!cv2) return;
    let go=UDX_BOXMODE; if(!go&&e.shiftKey&&cv3){ /* Shift + kéo trên chỗ trống (không trúng đạo cụ) */ try{ const rc=e.target.getBoundingClientRect(), v=new THREE.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1), ray=new THREE.Raycaster(); ray.setFromCamera(v,R.camera); go=!ray.intersectObjects(R.props,true).length; }catch(_){ go=false; } }
    if(!go) return; e.preventDefault(); e.stopImmediatePropagation(); D={x:e.clientX,y:e.clientY,cv:cv3?'3d':'2d',el:e.target}; const el=r(); Object.assign(el.style,{display:'block',left:e.clientX+'px',top:e.clientY+'px',width:'0px',height:'0px'}); },true);
  document.addEventListener('pointermove',e=>{ if(!D) return; e.preventDefault(); e.stopImmediatePropagation(); const el=r(), x0=Math.min(D.x,e.clientX), y0=Math.min(D.y,e.clientY); Object.assign(el.style,{left:x0+'px',top:y0+'px',width:Math.abs(e.clientX-D.x)+'px',height:Math.abs(e.clientY-D.y)+'px'}); },true);
  document.addEventListener('pointerup',e=>{ if(!D) return; e.preventDefault(); e.stopImmediatePropagation(); const d=D; D=null; r().style.display='none'; swallow=Date.now();
    const x0=Math.min(d.x,e.clientX), x1=Math.max(d.x,e.clientX), y0=Math.min(d.y,e.clientY), y1=Math.max(d.y,e.clientY); if(x1-x0<6&&y1-y0<6) return;
    if(d.cv==='3d') udxBoxSet(udxBoxCollect3D(x0,y0,x1,y1));
    else { const rc=d.el.getBoundingClientRect(), dpr=d.el.width/rc.width, tf=PLAN.tf; if(!tf) return; const W=(cx,cy)=>[((cx-rc.left)*dpr-tf.ox)/tf.sc,((cy-rc.top)*dpr-tf.oz)/tf.sc], a=W(x0,y0), b=W(x1,y1); udxBoxSet(udxBoxCollect2D(a[0],a[1],b[0],b[1])); } },true);
  /* nhấp chuột thường (không kéo) sau khi chọn vùng → bỏ chọn vùng như cũ */
  document.addEventListener('click',e=>{ if(D||Date.now()-swallow<400){ swallow=0; e.preventDefault(); e.stopImmediatePropagation(); } },true);   /* cú nhấp sinh ra sau khi thả chuột không được bỏ / đổi vùng vừa chọn */
})();
setInterval(()=>{ try{ udxBoxUI(); }catch(e){} },800);
