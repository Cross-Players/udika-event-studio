/* ===================== ĐỢT 29 (26/11 21:47–22:00) – KHO KHÔNG CÒN "TRỐNG" · BỘ XẾP HÌNH HƠI 3 KHUNG THEO ẢNH ANH GỬI =====================
   21:47 "bộ xếp hình hơi này tôi nhớ bạn đã làm cho tôi bản 3d rồi sao tôi tìm không thấy"
   21:49 "những cái vừa tối tôi gửi bạn để làm 3D bạn cũng xoá hết rồi hay sao"   21:53 "kho nào tôi thấy kho trống mà"
   Nguyên nhân (không mẫu nào bị xoá): (1) ô tìm kiếm bị dòng chữ của ô lọc bóp còn ~30 px → không gõ được;
   (2) mẫu dựng từ ảnh anh gửi nằm rải ở UDIKA / UDIKA GAME / Chờ duyệt, còn "Kho của tôi" chỉ chứa mẫu tự ghép/nhập → thấy 0;
   (3) ô lọc kho chính thức (20:30) ẩn mẫu chưa có tờ so sánh cùng góc mà không báo.
   Sửa: ô tìm kiếm 1 dòng riêng; nhóm "Dựng từ ảnh của tôi" luôn hiện (nhãn Chính thức / Chờ so sánh cùng góc – KHÔNG tính vào kho chính thức);
   tìm khớp mẫu đang ẩn → báo số mẫu + nút hiện. Bộ xếp hình hơi 3 khung dựng mới theo ảnh 21:47 (bộ cũ dm_tetris giữ nguyên cho dự án cũ). */

/* ---------- 1) BỘ XẾP HÌNH HƠI 3 KHUNG (ảnh 00639c8e, 21:47) ----------
   Ảnh: 3 khung hơi vuông liền khối (cam, xanh dương, đỏ), mỗi khung có bạt nền cùng màu căng phía sau, dựng ngả ra sau tựa hàng rào;
   các khối xếp hình là ỐNG HƠI TRÒN đầu bo (thanh 2 ô, 4 ô, chữ T, L, Z, U) nhiều màu xếp trong khung; vài khối rơi ra, chân chạm cỏ.
   Toạ độ từng ống lấy theo điểm ảnh của chính ảnh này (đường tâm ống), quy ra mét theo bề ngang khung.
   KÍCH THƯỚC ƯỚC TÍNH: khung 2,4 × 2,4 m, bản khung ~0,32 m, ống khối Ø ~0,28 m (chưa có số đo NSX). Góc ngả ~10° (khung tựa hàng rào như ảnh).
   Mặt sau: chưa có ảnh → KHÔNG tự thêm chân chống. Không đưa logo / hotline trong ảnh vào mô hình. */
const UDX_T3={S:2.4,b:.32,d:.34,w:.28,tilt:-.17,gap:.04,
  F:[
   {id:'o',name:'cam',col:'#f46a22',cx:290,by:530,ppm:233,P:[
     ['#f2f2ee','trắng','thanh 2 ô',[[[125,107],[265,107]]]],
     ['#e3263a','đỏ','thanh 4 ô',[[[128,140],[128,395]]]],
     ['#f6bf10','vàng','chữ T',[[[170,165],[368,165]],[[272,165],[272,258]]]],
     ['#fa7232','cam','chữ U',[[[200,208],[200,298],[333,298],[333,205]]]],
     ['#1462d6','xanh dương','chữ L',[[[378,142],[463,142],[463,310]]]],
     ['#e3263a','đỏ','chữ Z',[[[397,262],[397,350],[455,350],[455,455]]]],
     ['#1462d6','xanh dương','chữ L',[[[325,330],[325,430],[420,430]]]],
     ['#f6bf10','vàng','chữ T',[[[195,345],[195,435]],[[90,435],[285,435]]]],
     ['#e055b0','hồng','thanh 2 ô',[[[150,412,.1],[72,530,.5]]],1],
     ['#45c84a','xanh lá','chữ Z',[[[278,375,.1],[188,430,.25],[252,492,.38],[160,537,.55]]],1]]},
   {id:'b',name:'xanh dương',col:'#1478ee',cx:292,by:545,ppm:231,P:[
     ['#e3263a','đỏ','thanh 4 ô',[[[130,175],[343,135]]]],
     ['#f2f2ee','trắng','thanh 2 ô',[[[100,238],[225,238]]]],
     ['#e055b0','hồng','thanh 2 ô',[[[292,232],[415,232]]]],
     ['#e3263a','đỏ','chữ Z',[[[258,205],[258,300],[325,300],[325,392]]]],
     ['#f6bf10','vàng','chữ T',[[[455,190],[455,385]],[[372,288],[455,288]]]],
     ['#1462d6','xanh dương','chữ L',[[[100,305],[190,305],[190,345]]]],
     ['#fa7232','cam','chữ U',[[[118,362],[118,450],[255,450],[255,352]]]],
     ['#f6bf10','vàng','chữ L',[[[405,348],[405,445],[490,445]]]],
     ['#1462d6','xanh dương','chữ L',[[[128,368,.15],[232,385,.2],[180,560,.55]]],1],
     ['#45c84a','xanh lá','chữ Z',[[[357,350,.12],[357,425,.2],[295,440,.28],[295,555,.55]]],1]]},
   {id:'r',name:'đỏ',col:'#e3262f',cx:327,by:560,ppm:265,ry:0,P:[
     ['#1462d6','xanh dương','chữ L',[[[85,97],[185,97],[185,250]]]],
     ['#f2f2ee','trắng','thanh 2 ô',[[[118,150],[118,255]]]],
     ['#45c84a','xanh lá','chữ Z',[[[335,112],[335,195],[255,195],[255,270]]]],
     ['#e3263a','đỏ','thanh 4 ô',[[[470,148],[470,405]]]],
     ['#e055b0','hồng','thanh 2 ô',[[[292,258],[435,258]]]],
     ['#1462d6','xanh dương','chữ L',[[[100,305],[215,305],[215,398]]]],
     ['#f6bf10','vàng','chữ T',[[[242,318],[450,318]],[[350,318],[350,398]]]],
     ['#fa7232','cam','chữ U',[[[133,362],[133,455],[275,455],[275,362]]]],
     ['#f6bf10','vàng','chữ T',[[[330,455],[555,455]],[[430,365],[430,455]]]],
     ['#e3263a','đỏ','chữ Z',[[[225,470,.1],[345,470,.15],[345,540,.25],[478,540,.3]]],1]]}]};
UDX_T3.fx=i=>(i-1)*(UDX_T3.S+UDX_T3.gap);
/* điểm ảnh → mét (x ngang, y cao, z ra trước) */
function udxT3pt(F,fx,p,loose){ const T=UDX_T3, X=(p[0]-F.cx)/F.ppm*(F.ppm/(F.ppx||F.ppm)), Y=(F.by-p[1])/F.ppm, st=Math.sin(T.tilt), ct=Math.cos(T.tilt), ry=F.ry||0;
  const yaw=(x,y,z)=>[fx+x*Math.cos(ry)+z*Math.sin(ry),y,-x*Math.sin(ry)+z*Math.cos(ry)];   /* khung xoay nhẹ như ảnh (khung đỏ chéo về phía máy ảnh) */
  if(loose){ const y=Math.max(T.w/2+.005,Y); return yaw(X,y,Math.max(p[2]||0,y*st+T.d/2+T.w/2+.01)); }   /* khối rơi ra: không xuyên vào khung */
  const Zl=-T.d/2+.015+T.w/2+.012; return yaw(X,Y*ct-Zl*st,Y*st+Zl*ct); }
function udxT3piece(F,fx,pc){ const loose=!!pc[4], segs=[], pts=[]; pc[3].forEach(line=>{ const L=line.map(p=>udxT3pt(F,fx,p,loose)); L.forEach(q=>pts.push(q)); for(let i=1;i<L.length;i++) segs.push([L[i-1],L[i]]); });
  const st=Math.sin(UDX_T3.tilt), ct=Math.cos(UDX_T3.tilt); let n=[0,-st,ct];
  if(loose&&pts.length>=3){ const a=pts[0],b=pts[1],c=pts[2], u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[c[0]-b[0],c[1]-b[1],c[2]-b[2]]; let m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; const l=Math.hypot(...m);
    if(l>1e-4){ m=m.map(x=>x/l); if(m[2]+m[1]<0) m=m.map(x=>-x); n=m; } }
  const an=[pts.reduce((s,q)=>s+q[0],0)/pts.length, Math.max(0,Math.min(...pts.map(q=>q[1]))-UDX_T3.w/2), pts.reduce((s,q)=>s+q[2],0)/pts.length];
  return {segs,n,an,pts}; }
function udxT3bar(g,A,B,w,mat,n){ const v=[B[0]-A[0],B[1]-A[1],B[2]-A[2]], L=Math.hypot(v[0],v[1],v[2])||1e-3, x=v.map(c=>c/L), dt=n[0]*x[0]+n[1]*x[1]+n[2]*x[2];
  let z=n.map((c,i)=>c-dt*x[i]); const zl=Math.hypot(z[0],z[1],z[2])||1; z=z.map(c=>c/zl); const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  const m=new THREE.Mesh(udxPuffBar(L+w,w,w,w*.46),mat); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x),new THREE.Vector3(...y),new THREE.Vector3(...z)));
  m.position.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2); g.add(m); return m; }
/* 1 khối: dựng quanh gốc an (đặt lên sân bằng x/y/z của món trong bộ) */
function udxT3pieceBuild(g,F,fx,pc,origin,A,id){ const P=udxT3piece(F,fx,pc), o=origin?P.an:[0,0,0], sh=q=>[q[0]-o[0],q[1]-o[1],q[2]-o[2]], mat=udxPVC(pc[0],.32);
  P.segs.forEach(([a,b])=>udxT3bar(g,sh(a),sh(b),UDX_T3.w,mat,P.n));
  const ps=P.pts.map(sh), w=UDX_T3.w/2+.02, mn=[0,1,2].map(i=>Math.min(...ps.map(q=>q[i]))-w), mx=[0,1,2].map(i=>Math.max(...ps.map(q=>q[i]))+w);
  if(A){ A.box(id,mn,mx); A.own(id,'khối xếp hình hơi rời – 1 túi khí kín, bơm qua van',[ps[0][0],ps[0][1],ps[0][2]+UDX_T3.w/2]); } return P; }
/* 1 khung: khung ống hơi vuông liền khối + bạt nền nhăn cùng màu, ngả ra sau */
function udxT3frameBuild(g,F,fx,A,id){ const T=UDX_T3, p=new THREE.Group(); p.position.set(fx,0,0); p.rotation.order='YXZ'; p.rotation.set(T.tilt,F.ry||0,0); g.add(p);
  const ring=new THREE.Mesh(udxPuffRing(T.S,T.b,T.d),udxPVC(F.col,.3)); ring.position.set(0,T.S/2,0); p.add(ring);
  const tp=new THREE.Mesh(udxTarp(T.S-2*T.b+.12,T.S-2*T.b+.12,{o:3,b:7,r:11}[F.id],.014),new THREE.MeshStandardMaterial({color:LIN(F.col),roughness:.4,metalness:0,side:THREE.DoubleSide,envMapIntensity:.8}));
  tp.position.set(0,T.S/2,-T.d/2+.015); p.add(tp);
  if(A){ const st=Math.sin(T.tilt); A.box(id,[fx-T.S/2,0,T.S*st-T.d/2],[fx+T.S/2,T.S,T.d/2+.03]); A.own(id,'khung + bạt nền: 1 túi khí kín, bơm qua van (ước tính – ảnh không thấy quạt)',[fx+T.S/2-.2,.1,T.d/2]); } }
const UDX_T3KEYS={frames:[],pieces:[]};
UDX_T3.F.forEach((F,i)=>{ const fx=UDX_T3.fx(i), fk='ud_tetris3_khung_'+F.id;
  defNew(fk,'Khung xếp hình hơi '+F.name+' (≈2,4 × 2,4 m, có bạt nền – ước tính theo ảnh)',['khung xep hinh hoi','khung tetris hoi'],(g,h)=>{ const A=udxAirRec(); udxT3frameBuild(g,F,0,A,'khung'); g.userData.air=A; udxLift(g); });
  M3[fk].alias=true; UDX_T3KEYS.frames.push({k:fk,x:fx});
  F.P.forEach((pc,j)=>{ const k='ud_tetris3_'+F.id+(j+1);
    defNew(k,'Khối xếp hình hơi '+pc[2]+' – '+pc[1]+' (khung '+F.name+(pc[4]?', rơi ra trước khung':'')+')',['khoi xep hinh hoi','khoi tetris hoi'],(g,h)=>{ const A=udxAirRec(); udxT3pieceBuild(g,F,fx,pc,true,A,'khối'); g.userData.air=A; });
    M3[k].alias=true; const P=udxT3piece(F,fx,pc); UDX_T3KEYS.pieces.push({k,x:+P.an[0].toFixed(3),y:+P.an[1].toFixed(3),z:+P.an[2].toFixed(3),size:pc[2]+' Ø ~0,28 m'}); }); });
defNew('ud_tetris3_set','Bộ xếp hình hơi 3 khung cam – xanh – đỏ (khung ≈2,4 × 2,4 m, 30 khối ống hơi – ước tính theo ảnh)',['bo xep hinh hoi','xep hinh hoi','tetris hoi','khung xep hinh','tetris','xep hinh 3 khung','lego hoi'],(g,h)=>{
  const A=udxAirRec(); UDX_T3.F.forEach((F,i)=>{ const fx=UDX_T3.fx(i); udxT3frameBuild(g,F,fx,A,'khung '+F.name); F.P.forEach((pc,j)=>udxT3pieceBuild(g,F,fx,pc,false,A,'khối '+F.id+(j+1))); }); g.userData.air=A; });
UDX_COLL.ud_tetris3_set={piece:'ud_tetris3_khung_o',base:null,unit:'món',size:'3 khung + 30 khối',type:'kit',
  m:[...UDX_T3KEYS.frames.map(f=>({piece:f.k,c:null,x:+f.x.toFixed(3),z:0,y:0,size:'khung ≈2,4 × 2,4 m (ước tính)'})),...UDX_T3KEYS.pieces.map(p=>({piece:p.k,c:null,x:p.x,z:p.z,y:p.y,size:p.size}))]};
UDX_QA.ud_tetris3_set={status:'PENDING_PHOTO_COMPARE',ver:'21:58',dims:'estimated',ref:['audit/tetris3-2200/anh-goc-00639c8e.jpg'],checks:'dựng theo toạ độ ống trong ảnh 21:47 · so CÙNG GÓC trên three.js thật: IoU 0,868 (khung cam 0,85 · xanh 0,90 · đỏ 0,87) < 0,95 – audit/tetris3-2200/so-sanh-cung-goc.jpg; chờ anh duyệt / số đo NSX'};

/* ---------- 2) KHO: nhóm "Dựng từ ảnh của tôi" + ô tìm kiếm rộng + báo mẫu khớp đang ẩn ---------- */
const UDX_TONIGHT=['ud_airball_50','ud_airhammer','ud_airpins4_set','ud_airstool_gate','ud_airstool_set','ud_animaltarp','ud_balldrop7','ud_bowlball_soft','ud_bowlinglane','ud_bowlinglane_set','ud_bowlpins10','ud_buttonpillar7','ud_clawsnack_giant','ud_costume_ballerina','ud_costume_shark','ud_costume_trexride','ud_crawlframe_camo','ud_hammertarp_set','ud_helmet_ballcup','ud_horsehop_tube','ud_kidsslide_palm','ud_obst10_frame','ud_obst13_rainbow','ud_obst18','ud_obst8_climb','ud_rainbowtunnel_6','ud_stickball_tower','ud_stool_plastic','ud_teamtube_5','ud_tosswall_12','ud_wallclimb_rope','ud_wallclimb_set5','ud_waterslide2_white','ud_waterslide2_yellow','ud_welcomearch_candy','ud_welcomearch_castle','ud_welcomearch_forest','ud_welcomearch_geo','ud_welcomearch_space','ud_welcomearch_v','ud_airpin_orange','ud_airpin_yellow','ud_airpin_red','ud_airpin_pink','ud_tetris3_set'];
function udxMyPhotoKeys(){ return Object.keys(M3).filter(k=>{ const c=M3[k]; if(!c||c.alias||c.custom) return false; const q=UDX_QA[k];
  return UDX_TONIGHT.includes(k)||!!(q&&q.ref&&q.ref.length&&!/chưa gắn mã/.test(q.ref[0]+'')); }); }
function udxQMatch(k){ const q=norm(S.libq||'').trim(); return !q||norm(M3[k].n+' '+M3[k].kw.join(' ')).includes(q); }
libCats=(function(_c){ return function(){ const C=_c.apply(this,arguments), i=C.findIndex(c=>c[0]==='mine'); C.splice(i+1,0,['myphoto','Dựng từ ảnh của tôi – mẫu em dựng theo ảnh anh gửi (luôn hiện, có nhãn Chính thức / Chờ so sánh cùng góc)',udxMyPhotoKeys()]); return C; }; })(libCats);
(function(){ try{ const st=document.createElement('style'); st.textContent=`.libbar{flex-wrap:wrap!important;gap:6px 10px}.libbar #libq{flex:1 1 100%!important;width:100%!important;min-width:0;font-size:15px;padding:9px 12px}
.udxph{display:inline-block;margin:2px 0;padding:1px 6px;border-radius:999px;font-size:11px;font-weight:600}.udxph.ok{background:#1f9d55;color:#fff}.udxph.wait{background:#ffb020;color:#1b1b1b}
.udxhid{margin:6px 0;padding:7px 9px;border-radius:8px;background:#fff4dc;color:#4a3200;border:1px solid #f1c26b}.udxhid button{margin-left:6px}`; document.head.appendChild(st); }catch(e){} })();
vLib=(function(_v){ return function(){ let h=_v.apply(this,arguments);
  /* (a) nhóm "Dựng từ ảnh của tôi": luôn hiện khi khớp từ khoá, gắn nhãn */
  const mk='<h3 class="libh"', a=h.indexOf('Dựng từ ảnh của tôi – mẫu em');
  if(a>0){ const s=h.lastIndexOf(mk,a), e0=h.indexOf(mk,a), e=e0<0?h.indexOf('<div id="libtoast"',a):e0; let sec=h.slice(s,e);
    const any=udxMyPhotoKeys().some(udxQMatch);
    sec=sec.replace(/^<h3 class="libh" style="display:none">/,'<h3 class="libh">').replace(/<div class="pcard" draggable="true" data-lib="([^"]+)" style="display:none">/g,(m,k)=>udxQMatch(k)?`<div class="pcard" draggable="true" data-lib="${k}">`:m)
      .replace(/(<div class="pcard"[^>]*data-lib="([^"]+)"[^>]*><img data-thumb="[^"]+" alt=""><b>[^<]*<\/b>)/g,(m,all,k)=>all+(udxOfficial(k)?'<span class="udxph ok">✔ Chính thức – đã so ảnh cùng góc</span>':'<span class="udxph wait">⏳ Dựng từ ảnh – chờ so sánh cùng góc</span>'));
    if(!any&&!S.libq) sec=sec.replace('<h3 class="libh">','<h3 class="libh" style="display:none">');
    h=h.slice(0,s)+sec+h.slice(e); }
  /* (b) tìm khớp mẫu đang bị ô lọc ẩn → báo + nút hiện */
  if(S.libq&&udxLibQaOnly()){ const hid=Object.keys(M3).filter(k=>!M3[k].alias&&!M3[k].custom&&udxQMatch(k)&&!libMatch(k)&&!udxMyPhotoKeys().includes(k));
    if(hid.length) h=h.replace('<div class="cats"',`<div class="udxhid">Có <b>${hid.length}</b> mẫu khớp “${esc(S.libq)}” đang ẩn vì chưa vào kho chính thức (chưa có tờ so sánh cùng góc).<button class="btn" id="udxShowHid">Hiện các mẫu này</button></div><div class="cats"`); }
  /* (c) "Kho của tôi" trống → chỉ đường */
  h=h.replace('<p class="note">Chưa có mẫu riêng.','<p class="note">Mẫu em dựng từ ảnh anh gửi nằm ở nhóm <b>“Dựng từ ảnh của tôi”</b> ngay dưới. Chưa có mẫu riêng tự ghép/nhập.');
  return h; }; })(vLib);
VIEWS.lib=vLib;
document.addEventListener('click',e=>{ if(e.target&&e.target.id==='udxShowHid'){ S.libQaOnly=false; try{ saveUI(); }catch(_){} try{ render(); }catch(_){} } });
/* gõ tìm kiếm lọc trực tiếp (libFilter, không dựng lại tab) → giữ đúng quy tắc của nhóm "Dựng từ ảnh của tôi" + cập nhật dòng báo mẫu ẩn */
libFilter=(function(_f){ return function(){ _f.apply(this,arguments);
  try{ const h=[...document.querySelectorAll('#panel .libh')].find(x=>x.textContent.includes('Dựng từ ảnh của tôi')), g=h&&h.nextElementSibling;
    if(g&&g.classList.contains('libgrid')){ [...g.children].forEach(c=>{ if(c.dataset.lib) c.style.display=udxQMatch(c.dataset.lib)?'':'none'; }); h.style.display=[...g.children].some(c=>c.style.display!=='none')?'':'none'; }
    document.querySelectorAll('#panel .udxhid').forEach(x=>x.remove());
    if(S.libq&&udxLibQaOnly()){ const my=udxMyPhotoKeys(), hid=Object.keys(M3).filter(k=>!M3[k].alias&&!M3[k].custom&&udxQMatch(k)&&!libMatch(k)&&!my.includes(k)), cats=document.querySelector('#panel .cats');
      if(hid.length&&cats){ const d=document.createElement('div'); d.className='udxhid'; d.innerHTML=`Có <b>${hid.length}</b> mẫu khớp “${esc(S.libq)}” đang ẩn vì chưa vào kho chính thức (chưa có tờ so sánh cùng góc).<button class="btn" id="udxShowHid">Hiện các mẫu này</button>`; cats.parentNode.insertBefore(d,cats); } }
  }catch(e){ console.warn(e); } }; })(libFilter);

/* ---------- 3) 22:01 "tự đổi tên các đạo cụ" + "kích thước khung tự điền số tham chiếu" ----------
   Thanh chọn vật (3D/2D): ô Tên (đổi tên món – lưu dự án, hiện ở danh sách hậu cần và nhãn tên);
   kích thước thật Rộng/Cao/Sâu tự điền số tham chiếu (m) + "Giữ tỷ lệ" + (món lấy từ bộ) "Cả bộ" – đổi cỡ cả khung lẫn các khối, giữ vị trí tương đối;
   số đã điền ghi vào cột quy cách (spec) của món để in danh sách hậu cần. */
udxCollAdd=(function(_a){ return function(key){ const n0=S.items.length, r=_a.apply(this,arguments), bid='B'+uid(); S.items.slice(n0).forEach(it=>{ if(it.coll===key) it.collBatch=bid; }); if(S.items.length>n0) save(); return r; }; })(udxCollAdd);
refreshSel=(function(_r){ return function(){ _r.apply(this,arguments); try{ const el=$('#seltool'); if(!el||el.hidden||!R||!R.sel||R.sel.fx||R.sel.st) return; const it=selItem(); if(!it||!el.querySelector('#sz_x')||el.querySelector('#udxRename')) return;
    const r1=el.querySelector('.r1'), row=document.createElement('div'); row.className='r2 udxnm';
    row.innerHTML=`<label style="flex:1;min-width:220px">✎ Tên<input id="udxRename" type="text" maxlength="120" value="${esc(it.name)}" style="flex:1;min-width:160px" title="Đổi tên món – Enter để lưu"></label>`;
    r1&&r1.after(row);
    const sz=el.querySelector('#sz_x').closest('.r2'), cap=document.createElement('div'); cap.className='r2 udxszcap';
    cap.innerHTML=`<span style="font-size:12px;color:var(--mut)">📏 Kích thước thật – tự điền số tham chiếu (m):</span><label class="chk"><input type="checkbox" id="udxKeep" ${S.udxKeep?'checked':''}> Giữ tỷ lệ</label>${it.collBatch&&S.items.filter(x=>x.collBatch===it.collBatch).length>1?`<label class="chk" title="Đổi cỡ cả bộ (khung + các khối), giữ đúng vị trí tương đối"><input type="checkbox" id="udxBatch" ${S.udxBatch?'checked':''}> Cả bộ</label>`:''}${it.refSize?`<em style="font-size:12px">đã điền: ${esc(it.refSize)}</em>`:''}`;
    sz&&sz.before(cap); }catch(e){ console.warn(e); } }; })(refreshSel);
function udxRefNote(it){ try{ const b=baseSize(modelOf(it)), q=it.place.inst[Math.min(R.sel.k,it.place.inst.length-1)], s=`${f2(b.x*(q.sx||1))} × ${f2(b.z*(q.sz||1))} × ${f2(b.y*(q.sy||1))} m (R × S × C, số tham chiếu nhập tay)`;
  it.refSize=s; if(!it.spec||/số tham chiếu nhập tay|^$/.test(it.spec)||it.coll) it.spec=s; }catch(e){} }
window.addEventListener('change',e=>{ const t=e.target; if(!t||!t.id) return;
  if(t.id==='udxRename'){ if(typeof udxCan==='function'&&!udxCan('inst')){ e.stopImmediatePropagation(); udxToast('Quyền "Chỉ xem" không được đổi tên món trong dự án'); try{ refreshSel(); }catch(_){} return; } const it=selItem(); const v=String(t.value||'').trim(); if(it&&v){ it.name=v.slice(0,120); save(); try{ refreshSel(); }catch(_){} if(['props','site'].includes(S.tab)) try{ render(); }catch(_){} } e.stopImmediatePropagation(); return; }
  if(t.id==='udxKeep'){ S.udxKeep=t.checked; e.stopImmediatePropagation(); return; }
  if(t.id==='udxBatch'){ S.udxBatch=t.checked; e.stopImmediatePropagation(); return; }
  if(/^sz_[xyz]$/.test(t.id)&&R&&R.sel&&!R.sel.fx){ const it=selItem(); if(!it) return; const val=parseFloat(String(t.value).replace(',','.')); if(!(val>0)) return;
    ensurePlaced(it); const ax=t.id.slice(3), b=baseSize(modelOf(it)), q0=it.place.inst[Math.min(R.sel.k,it.place.inst.length-1)], cur=b[ax]*(q0['s'+ax]||1), f=val/cur;
    const batch=S.udxBatch&&it.collBatch?S.items.filter(x=>x.collBatch===it.collBatch&&x.place):null;
    if(!S.udxKeep&&!batch){ setTimeout(()=>{ udxRefNote(it); save(); try{ refreshSel(); }catch(_){} },0); return; }   /* để bộ xử lý gốc đổi 1 trục, rồi ghi số tham chiếu */
    e.stopImmediatePropagation();
    const axes=S.udxKeep?['x','y','z']:[ax];
    if(batch){ const P=batch.flatMap(x=>x.place.inst), cx=P.reduce((s,p)=>s+p.x,0)/P.length, cz=P.reduce((s,p)=>s+p.z,0)/P.length;
      batch.forEach(x=>x.place.inst.forEach(p=>{ axes.forEach(a=>{ p['s'+a]=(p['s'+a]||1)*f; }); if(axes.includes('x')) p.x=+(cx+(p.x-cx)*f).toFixed(3); if(axes.includes('z')) p.z=+(cz+(p.z-cz)*f).toFixed(3); if(axes.includes('y')) p.y=+((+p.y||0)*f).toFixed(3); })); }
    else selTargets(it).forEach(p=>axes.forEach(a=>{ p['s'+a]=(p['s'+a]||1)*f; }));
    udxRefNote(it); save(); try{ refreshSel(); }catch(_){} } },true);

/* ---------- 4) 22:05 CỜ ĐUÔI NHEO (2 ảnh anh gửi: chính diện + chéo) · 22:06 CHÓP NẤM THẤP (nón đĩa, 1 ảnh) ----------
   Dựng đúng như ảnh, không thêm cột/khung không có trong ảnh. Kích thước ƯỚC TÍNH theo tỷ lệ ảnh (chưa có số đo NSX) – anh tự điền số thật ở ô kích thước. */
function udxBunting7(g){ const L=2.35, fw=.30, fh=.39, sp=.318, ov=.076, rr=.013, yR=fh+rr+.012, cols=['#e8262b','#fb7d16','#ffcc0e','#3cba2a','#1fc1a0','#1a9be6','#8d44c8'];
  const cord=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,L,14,1),new THREE.MeshStandardMaterial({color:LIN('#1b4e78'),roughness:.9,metalness:0})); cord.rotation.z=PI/2; cord.position.y=yR; g.add(cord);
  [-1,1].forEach(s=>{ const cap=new THREE.Mesh(new THREE.SphereGeometry(rr,12,8),cord.material); cap.position.set(s*L/2,yR,0); g.add(cap); });
  const tri=(w,h)=>{ const s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(0,-h); s.closePath(); return s; };
  const geo=new THREE.ExtrudeGeometry(tri(fw,fh),{depth:.002,bevelEnabled:true,bevelThickness:.0012,bevelSize:.0012,bevelSegments:1}); geo.translate(0,0,-.001);
  const ring=(()=>{ const o=tri(fw-.03,fh-.035); const i=tri(fw-.04,fh-.05); o.holes.push(new THREE.Path(i.getPoints().reverse())); return new THREE.ShapeGeometry(o); })();
  cols.forEach((c,i)=>{ const x=-L/2+ov+fw/2+i*sp, m=new THREE.MeshStandardMaterial({color:LIN(c),roughness:.85,metalness:0,side:THREE.DoubleSide});
    const f=new THREE.Mesh(geo,m); f.position.set(x,yR-rr*.6,0); g.add(f);
    const st=new THREE.MeshStandardMaterial({color:LIN(c).multiplyScalar(.72),roughness:.9,side:THREE.DoubleSide});   /* đường may viền */
    [-1,1].forEach(s=>{ const r=new THREE.Mesh(ring,st); r.position.set(x,yR-rr*.6-.012,s*.0026); g.add(r); });
    const sl=new THREE.Mesh(new THREE.CylinderGeometry(rr*1.15,rr*1.15,fw,12,1,true),new THREE.MeshStandardMaterial({color:LIN('#1d5583'),roughness:.9,side:THREE.DoubleSide})); sl.rotation.z=PI/2; sl.position.set(x,yR,0); g.add(sl); });   /* đoạn dây bọc vải giữ lá cờ */
  return g; }
defNew('ud_bunting7','Dây cờ đuôi nheo 7 màu cầu vồng (7 lá ~30 × 39 cm, dây ~2,35 m – ước tính theo ảnh; nâng lên cao bằng ô "Nâng", nhân bản để nối dài)',['co duoi nheo','day co duoi nheo','day co','co tam giac','co day cau vong','bunting'],(g,h)=>{ udxBunting7(g); });
function udxDiscCone(g,col){ const R0=.095, Rb=.088, Rt=.026, H=.06, t=.0016, rAt=y=>Rb+(y-.004)/(H-.006)*(Rt-Rb);
  const P=[[Rt-.002,H],[Rt,H],[Rt,H-.002],[Rb,.004],[R0,.0035],[R0+.001,.0015],[R0,0],[R0-.004,0],[Rb-t,.002],[Rt-t,H-.003],[Rt-.002,H-.002]].map(([r,y])=>new THREE.Vector2(r,y));
  const m=new THREE.MeshStandardMaterial({color:LIN(col||'#f2401d'),roughness:.32,metalness:0,side:THREE.DoubleSide,envMapIntensity:.7});
  g.add(new THREE.Mesh(new THREE.LatheGeometry(P,48),m));
  const gm=new THREE.MeshStandardMaterial({color:LIN(col||'#f2401d').multiplyScalar(.8),roughness:.4});   /* gân chỉ nổi như ảnh: 2 vạch trên, 3 vạch dưới */
  [.041,.038,.022,.019,.016].forEach(y=>{ const r=rAt(y)+.0006, tr=new THREE.Mesh(new THREE.TorusGeometry(r,.0006,4,64),gm); tr.rotation.x=PI/2; tr.position.y=y; g.add(tr); });
  return g; }
defNew('ud_disccone','Chóp nấm thấp / nón đĩa đỏ cam (Ø ~19 cm, cao ~6 cm – ước tính theo ảnh)',['chop nam','chop nam thap','non dia','coc dia','cone dia','disc cone','nam danh dau','con nam'],(g,h)=>{ udxDiscCone(g); });
defNew('ud_disccone_10','Bộ 10 chóp nấm thấp đỏ cam (xếp hàng cách 1 m – đổi màu, dời, xoá từng chiếc được)',['bo chop nam','chop nam thap','non dia','disc cone'],(g,h)=>{ for(let i=0;i<10;i++){ const s=new THREE.Group(); udxDiscCone(s); s.position.x=i-4.5; g.add(s); } });
UDX_COLL.ud_disccone_10={piece:'ud_disccone',base:'#f2401d',unit:'cái',size:'Ø ~19 cm, cao ~6 cm (ước tính)',type:'loose',m:[...Array(10)].map((_,i)=>({c:null,x:i-4.5,z:0}))};
UDX_QA.ud_bunting7={status:'PENDING_PHOTO_COMPARE',ver:'22:05',dims:'estimated',kind:'rigid',ref:['audit/dot29-2205/ref/co-duoi-nheo-chinh-dien.png','audit/dot29-2205/ref/co-duoi-nheo-cheo.png'],checks:'dây cờ vải 7 lá theo 2 ảnh 22:05 · so cùng góc chính diện: IoU 0,926 (< 0,95 chuẩn kho chính thức) – audit/dot29-2205/so-sanh-co-duoi-nheo.jpg; chờ anh duyệt hoặc số đo thật'};
UDX_QA.ud_disccone={status:'AUTO_APPROVED_ESTIMATED',ver:'22:14',dims:'estimated',kind:'rigid',ref:['audit/dot29-2205/ref/chop-nam-thap.png'],checks:'nón đĩa nhựa rỗng có lỗ đỉnh, vành loe, 5 gân nổi theo ảnh 22:06 · so CÙNG GÓC trên three.js thật: IoU 0,965 (≥ 0,95) – audit/dot29-2205/so-sanh-chop-nam.jpg · 6 góc ĐẠT · kích thước ước tính'};
UDX_PHOTO_VERIFIED.push('ud_disccone');
UDX_QA.ud_disccone_10={status:'PENDING_PHOTO_COMPARE',ver:'22:06',dims:'estimated',kind:'rigid',ref:['audit/dot29-2205/ref/chop-nam-thap.png'],checks:'bộ 10 chiếc – món rời'};
UDX_TONIGHT.push('ud_bunting7','ud_disccone','ud_disccone_10');
