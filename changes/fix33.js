/* ===================== ĐỢT 33 (26/11 22:23 – Master Prompt phần A mục 6) – NHIỀU ẢNH CÙNG ĐỊA ĐIỂM: ĐO CHIỀU CAO TỪ ẢNH MẶT ĐỨNG =====================
   Ảnh vệ tinh / drone nhìn từ trên xuống KHÔNG cho chiều cao → chiều cao mặc định là "tham khảo". Thêm ảnh mặt đứng / ảnh thực địa của cùng địa điểm,
   bấm 4 điểm (chân – đỉnh vật chuẩn đã biết chiều cao, vd cửa 2,1 m / người 1,7 m; chân – đỉnh công trình) → chiều cao công trình = chiều dài chuẩn × tỷ lệ điểm ảnh.
   Mỗi công trình lưu mọi lần đo (ảnh nào, bao nhiêu m); ≥ 2 ảnh lệch ≤ 10 % → "đã đối chiếu nhiều ảnh"; lệch > 10 % → cảnh báo không nhất quán.
   Giả định: vật chuẩn và công trình cùng khoảng cách tới máy ảnh, ảnh chụp gần chính diện → ghi rõ là ĐO TỪ ẢNH, không phải số đo khảo sát. */
function udxVPhotos(){ const v=S.venue; if(!v) return []; if(!Array.isArray(v.photos)) v.photos=[]; return v.photos; }
const VPH={img:{},url:{}};
async function udxVPhotoAdd(file,kind){ const url=await udxBdReadFile(file), im=await udxBdLoadImg(url), id='P'+uid().slice(0,6), key='vph_'+S.venue.id+'_'+id;
  const P={id,key,name:file.name||'ảnh',kind:kind||'mặt đứng / thực địa',w:im.naturalWidth,h:im.naturalHeight,at:Date.now(),chunks:0,thumb:udxBdThumb(im,im.naturalWidth,im.naturalHeight)};
  VPH.url[key]=url; VPH.img[key]=im; udxVPhotos().push(P);
  if(typeof DBX!=='undefined'&&DBX&&!(VEN&&VEN.noPersist)){ const n=Math.ceil(url.length/CHUNK); for(let i=0;i<n;i++) await DBX.collection('modelfiles').doc(key+'_'+i).set({d:url.slice(i*CHUNK,(i+1)*CHUNK)}); P.chunks=n; }
  save(); return P; }
async function udxVPhotoImg(P){ if(VPH.img[P.key]) return VPH.img[P.key]; let s=VPH.url[P.key]; if(!s){ if(!DBX||!P.chunks) return null; s=''; for(let i=0;i<P.chunks;i++){ const sn=await DBX.collection('modelfiles').doc(P.key+'_'+i).get(); if(!sn.exists) return null; s+=sn.data().d; } VPH.url[P.key]=s; } return VPH.img[P.key]=await udxBdLoadImg(s); }
/* chiều cao từ 4 điểm ảnh: chuẩn (a,b) dài L mét; công trình (c,d) */
function udxFacadeH(a,b,c,d,L){ const rp=Math.hypot(b[0]-a[0],b[1]-a[1]), bp=Math.hypot(d[0]-c[0],d[1]-c[1]); return rp>0?L*bp/rp:0; }
/* nhất quán giữa các ảnh */
function udxHCheck(o){ const M=(o.hm||[]).map(m=>m.h).filter(h=>h>0); if(!M.length) return {st:'none',txt:'chưa đo từ ảnh – chiều cao tham khảo'}; const mean=M.reduce((a,b)=>a+b,0)/M.length, spread=(Math.max(...M)-Math.min(...M))/mean;
  if(M.length===1) return {st:'one',mean,txt:`đo từ 1 ảnh: ${mean.toFixed(2)} m – nên đo thêm ảnh khác để đối chiếu`};
  return spread<=.1?{st:'ok',mean,spread,txt:`${M.length} ảnh nhất quán (lệch ${(spread*100).toFixed(1)} %) → ${mean.toFixed(2)} m`}:{st:'bad',mean,spread,txt:`⚠ ${M.length} ảnh KHÔNG nhất quán (lệch ${(spread*100).toFixed(0)} %) – kiểm tra lại điểm bấm / vật chuẩn`}; }
function udxApplyHM(o){ const c=udxHCheck(o); if(c.mean>0){ o.h=+c.mean.toFixed(2); o.hs='user'; o.hsrc=c.st==='ok'?'photo-multi':'photo'; } return c; }
function udxVPhotoModal(){ const v=S.venue; if(!v) return; const bl=(v.objs||[]).filter(o=>o.t==='building'&&!o.rm);
  const md=modal(`<h2>📷 Ảnh bổ sung của địa điểm · đo chiều cao từ ảnh mặt đứng</h2><p class="note">Ảnh vệ tinh / drone từ trên xuống không cho chiều cao. Thêm ảnh mặt đứng / thực địa của cùng địa điểm rồi đo. Kết quả ghi là <b>đo từ ảnh</b> (giả định vật chuẩn và công trình cùng khoảng cách tới máy ảnh), không phải số đo khảo sát.</p>
    <div class="btns"><label class="btn">⬆ Thêm ảnh (nhiều ảnh)<input id="vphFile" type="file" accept="image/*" multiple hidden></label><select id="vphKind"><option>mặt đứng / thực địa</option><option>drone chéo</option><option>vệ tinh / trên xuống</option></select></div>
    <div id="vphList" style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div>
    <div id="vphTool" style="display:none"><p class="note" id="vphHint"></p><canvas id="vphCv" style="width:100%;max-height:52vh;background:#222;border-radius:8px;cursor:crosshair"></canvas>
      <div class="r2"><label>Chiều dài vật chuẩn <input id="vphL" type="number" step=".05" value="2.1" style="width:70px"> m</label> <span class="note">(cửa đi 2,1 m · người 1,7 m · tầng nhà ~3,3 m · cột đã đo…)</span>
      <label>Công trình <select id="vphObj">${bl.map(o=>`<option value="${o.id}">${esc(o.name||'Nhà '+o.id)} – hiện ${f2(o.h)} m${o.hs!=='user'?' (tham khảo)':''}</option>`).join('')}</select></label>
      <button class="btn pri" id="vphSave" disabled>✓ Ghi chiều cao đo được</button><button class="btn" id="vphReset">↺ Bấm lại</button></div></div>
    <div id="vphRes" style="margin-top:6px"></div><div class="btns"><button class="btn" id="vphClose">Đóng</button></div>`);
  let cur=null, pts=[], img=null; const names=['CHÂN vật chuẩn','ĐỈNH vật chuẩn','CHÂN công trình (mặt đất)','ĐỈNH công trình (mái / đỉnh tường)'], cv=md.querySelector('#vphCv');
  const res=()=>{ md.querySelector('#vphRes').innerHTML=bl.length?bl.map(o=>{ const c=udxHCheck(o); return `<div style="font-size:12px;padding:2px 0"><b>${esc(o.name||'Nhà '+o.id)}</b>: ${f2(o.h)} m – <span style="color:${c.st==='ok'?'#2b8a3e':c.st==='bad'?'#c92a2a':c.st==='one'?'#e67700':'#868e96'}">${esc(c.txt)}</span>${(o.hm||[]).map(m=>` <em title="${esc(m.photo)}">· ${m.h.toFixed(2)} m</em>`).join('')}</div>`; }).join(''):'<p class="note">Chưa có công trình – dùng "Tách cây, nhà thành đối tượng" trước.</p>'; };
  const list=()=>{ md.querySelector('#vphList').innerHTML=udxVPhotos().map(P=>`<div style="text-align:center;font-size:11px;cursor:pointer;${cur===P?'outline:2px solid #ff7a45;':''}border-radius:6px;padding:2px" data-vph="${P.id}"><img src="${P.thumb}" style="width:96px;height:64px;object-fit:cover;border-radius:4px"><br>${esc(P.kind)}</div>`).join('')||'<span class="note">Chưa có ảnh bổ sung.</span>'; };
  const draw=()=>{ if(!img) return; const W=Math.min(1600,img.naturalWidth), H=Math.round(W*img.naturalHeight/img.naturalWidth); cv.width=W; cv.height=H; const x=cv.getContext('2d'); x.drawImage(img,0,0,W,H);
    const f=W/img.naturalWidth; pts.forEach((p,i)=>{ x.fillStyle=i<2?'#36c':'#f60'; x.beginPath(); x.arc(p[0]*f,p[1]*f,8,0,7); x.fill(); }); x.lineWidth=4; [[0,1,'#36c'],[2,3,'#f60']].forEach(([a,b,c])=>{ if(pts[b]){ x.strokeStyle=c; x.beginPath(); x.moveTo(pts[a][0]*f,pts[a][1]*f); x.lineTo(pts[b][0]*f,pts[b][1]*f); x.stroke(); } });
    md.querySelector('#vphHint').textContent=pts.length<4?`Bấm điểm ${pts.length+1}/4: ${names[pts.length]}`:`Chiều cao đo được: ${udxFacadeH(...pts,+md.querySelector('#vphL').value||0).toFixed(2)} m`; md.querySelector('#vphSave').disabled=pts.length<4; };
  cv.addEventListener('click',e=>{ if(!img||pts.length>=4) return; const r=cv.getBoundingClientRect(); pts.push([(e.clientX-r.left)/r.width*img.naturalWidth,(e.clientY-r.top)/r.height*img.naturalHeight]); draw(); });
  md.addEventListener('click',async e=>{ const t=e.target, ph=t.closest('[data-vph]'); if(ph){ cur=udxVPhotos().find(P=>P.id===ph.dataset.vph); pts=[]; img=await udxVPhotoImg(cur); md.querySelector('#vphTool').style.display=''; list(); draw(); return; }
    if(t.id==='vphReset'){ pts=[]; draw(); } if(t.id==='vphClose'){ md.remove(); vRefresh&&vRefresh(); }
    if(t.id==='vphSave'&&pts.length===4){ const o=(S.venue.objs||[]).find(x=>x.id===md.querySelector('#vphObj').value); if(!o) return; const h=udxFacadeH(...pts,+md.querySelector('#vphL').value||0); if(!(h>0.5&&h<300)){ udxToast('Chiều cao đo được không hợp lý – bấm lại'); return; }
      o.hm=(o.hm||[]).filter(m=>m.photo!==cur.id).concat({photo:cur.id,h:+h.toFixed(3),ref:+md.querySelector('#vphL').value,pts:pts.map(p=>p.map(Math.round)),at:Date.now()}); const c=udxApplyHM(o); save(); try{ vRefresh(); }catch(_){} pts=[]; draw(); res(); udxToast(`${o.name||'Công trình'}: ${c.txt}`); } });
  md.addEventListener('change',async e=>{ if(e.target.id==='vphFile'){ for(const f of e.target.files){ try{ await udxVPhotoAdd(f,md.querySelector('#vphKind').value); }catch(err){ udxToast('⚠ '+err.message); } } list(); } if(e.target.id==='vphL') draw(); });
  list(); res(); return md; }
vCard=(function(_c){ return function(){ const h=_c.apply(this,arguments); if(!S.venue) return h; const bl=(S.venue.objs||[]).filter(o=>o.t==='building'&&!o.rm), meas=bl.filter(o=>(o.hm||[]).length).length, ok=bl.filter(o=>udxHCheck(o).st==='ok').length;
  return h+`<div class="card"><b>📷 Nhiều ảnh cùng địa điểm</b><p class="note" style="margin:4px 0">${udxVPhotos().length} ảnh bổ sung · ${meas}/${bl.length} công trình đã đo chiều cao từ ảnh${ok?` (${ok} đã đối chiếu ≥ 2 ảnh)`:''} · còn lại là chiều cao <b>tham khảo</b>.</p><button class="btn" data-act="vphotos">📷 Thêm ảnh · đo chiều cao từ ảnh mặt đứng</button></div>`; }; })(vCard);
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act="vphotos"]'); if(b){ e.preventDefault(); e.stopImmediatePropagation(); udxVPhotoModal(); } },true);
