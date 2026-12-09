/* ===================== ĐỢT 30 (26/11 22:20) – SMART BACKDROP: CHÈN THIẾT KẾ BACKDROP VÀO KHUNG 3D =====================
   Kho đạo cụ → "Backdrop thông minh" → chọn khung → THAY THIẾT KẾ BACKDROP (tải JPG/PNG/WebP/SVG) → tự chèn đúng mặt trước →
   Fit / Fill / Crop / Stretch / khung theo tỷ lệ ảnh → đặt vào sự kiện → xuất ảnh.
   Dữ liệu: mỗi backdrop là 1 món (it.bd) có Asset ID riêng; ảnh thiết kế nằm trong thư viện thiết kế của DỰ ÁN (S.bdLib, có phiên bản),
   ảnh gốc lưu nguyên tệp (không nén lại, không giảm độ phân giải) theo khối trong kho 'modelfiles' (khoá bdimg_<id>_v<n>_<i>).
   Mỗi mặt (face / lớp / cánh) GHIM theo (thiết kế, phiên bản) → thay ảnh backdrop này KHÔNG làm backdrop khác đổi theo.
   Ảnh không bị kéo méo: tỷ lệ được giữ bằng toạ độ UV + kích thước mặt in (không lấy mẫu lại ảnh), Stretch chỉ khi người dùng chọn. */
function bdf(v){ return (+v).toFixed(2).replace(/\.?0+$/,''); }
if(!PKEYS.includes('bdLib')) PKEYS.push('bdLib');
var BD={url:{},img:{},tex:{},loading:{},ph:{},mask:{},sig:{},noPersist:false};
const BD_TYPES={
  flat:   {n:'Backdrop phẳng không sân khấu',W:6,H:3,T:.06,mat:'bat',frame:'#34373d'},
  stage:  {n:'Backdrop có bục sân khấu',W:8,H:4,T:.06,mat:'bat',frame:'#34373d',stageH:.6,stageD:3,carpet:'#1f1f22'},
  steel:  {n:'Backdrop khung sắt',W:6,H:3,T:.06,mat:'bat',frame:'#2a2b2e'},
  alu:    {n:'Backdrop khung nhôm',W:4,H:2.5,T:.05,mat:'bat',frame:'#c3c8cf'},
  formex: {n:'Backdrop formex / vật liệu tấm',W:4,H:2.4,T:.015,mat:'formex',frame:'#34373d'},
  fabric: {n:'Backdrop vải căng (khung nhôm bọc vải)',W:3,H:2.4,T:.1,mat:'vai',frame:'#c3c8cf'},
  led:    {n:'Backdrop màn hình LED',W:6,H:3,T:.12,mat:'led',frame:'#1a1a1c'},
  layer3d:{n:'Backdrop 3D nhiều lớp',W:6,H:3,T:.06,mat:'bat',frame:'#34373d',layers:'layer'},
  wings:  {n:'Backdrop có hai cánh hai bên',W:6,H:3,T:.06,mat:'bat',frame:'#34373d',wing:1.6,wingAng:30},
  blocks: {n:'Backdrop có khối trang trí nổi',W:6,H:3,T:.06,mat:'bat',frame:'#34373d',layers:'block'}};
const BD_ROLES=['Sân khấu','Check-in','Photobooth','Khu trò chơi','Trao giải','Gian hàng','Khác'];
const BD_MATS={bat:'Bạt in (hiflex)',vai:'Vải căng in',formex:'Formex / tấm in',led:'Màn hình LED',decal:'Decal dán tấm'};
function udxBdAid(){ const d=new Date(), p=n=>String(n).padStart(2,'0'); return 'BD-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+Math.random().toString(36).slice(2,6).toUpperCase(); }
function udxBdNew(type){ const T=BD_TYPES[type]||BD_TYPES.flat;
  const b={v:1,aid:udxBdAid(),type,role:type==='stage'?'Sân khấu':'Check-in',mode:'3d',W:T.W,H:T.H,T:T.T,mat:T.mat,frameCol:T.frame,legs:true,trueColor:true,
    face:{d:null,ver:0,fit:'fit',crop:null,bg:'#ffffff'},layers:[]};
  if(type==='stage'){ b.stageH=T.stageH; b.stageD=T.stageD; b.carpet=T.carpet; }
  if(type==='wings'){ b.wing=T.wing; b.wingAng=T.wingAng; b.span=true; }
  if(T.layers==='layer') b.layers=[{id:'L1',d:null,ver:0,fit:'fit',crop:null,bg:'#ffffff',w:2.4,h:1.2,x:0,y:.2,z:.12,t:.02,cut:false},{id:'L2',d:null,ver:0,fit:'fit',crop:null,bg:'#ffffff',w:1.2,h:.6,x:0,y:.25,z:.24,t:.02,cut:false}];
  if(T.layers==='block') b.layers=[{id:'K1',d:null,ver:0,fit:'fit',crop:null,bg:'#ffffff',w:1.6,h:.8,x:-1.6,y:-.6,z:0,t:.25,cut:false},{id:'K2',d:null,ver:0,fit:'fit',crop:null,bg:'#ffffff',w:1.6,h:.8,x:1.6,y:-.6,z:0,t:.25,cut:false}];
  return b; }

/* ---------- ánh xạ ảnh → mặt in (KHÔNG kéo méo trừ khi chọn Stretch) ----------
   Trả về kích thước phần mặt có ảnh (pw × ph, căn giữa mặt w × h) và khoảng UV của ảnh (v=1 là mép trên ảnh). */
function udxBdMap(fit,iw,ih,w,h,crop){ const ai=iw/ih, af=w/h; let pw=w, ph=h, r={x:0,y:0,w:1,h:1};
  if(fit==='stretch'){ }
  else if(fit==='fit'){ if(ai>af) ph=w/ai; else pw=h*ai; }
  else { if(fit==='crop'&&crop&&crop.w>0&&crop.h>0){ r={...crop}; const cx=r.x+r.w/2, cy=r.y+r.h/2, ra=(r.w*iw)/(r.h*ih);
        if(ra>af) r.w=r.h*ih*af/iw; else r.h=r.w*iw/(af*ih);                 /* giữ đúng tỷ lệ khung quanh tâm vùng chọn */
        if(r.w>1){ r.w=1; r.h=iw/(af*ih); } if(r.h>1){ r.h=1; r.w=ih*af/iw; }
        r.x=Math.min(1-r.w,Math.max(0,cx-r.w/2)); r.y=Math.min(1-r.h,Math.max(0,cy-r.h/2)); }
      else if(ai>af){ const cw=af/ai; r={x:(1-cw)/2,y:0,w:cw,h:1}; } else { const ch=ai/af; r={x:0,y:(1-ch)/2,w:1,h:ch}; } }
  return {pw,ph,u0:r.x,u1:r.x+r.w,v0:1-(r.y+r.h),v1:1-r.y,crop:r}; }
/* tỷ lệ méo của nội dung trên mặt in (1 = không méo) */
function udxBdDistort(m,iw,ih){ return (m.pw/m.ph)/(((m.u1-m.u0)*iw)/((m.v1-m.v0)*ih)); }

/* ---------- thư viện thiết kế của dự án ---------- */
function udxBdLib(){ if(!Array.isArray(S.bdLib)) S.bdLib=[]; return S.bdLib; }
function udxBdDesign(id){ return udxBdLib().find(d=>d.id===id)||null; }
function udxBdVer(slot){ const d=slot&&slot.d&&udxBdDesign(slot.d); if(!d) return null; return d.versions.find(v=>v.ver===slot.ver)||d.versions[d.versions.length-1]||null; }
function udxBdUses(id){ const n=[]; S.items.forEach(it=>{ const b=it.bd; if(!b) return; [b.face,...(b.layers||[])].forEach(s=>{ if(s&&s.d===id) n.push(it); }); }); return [...new Set(n)]; }
function udxBdReadFile(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); }); }
function udxBdLoadImg(url){ return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>rej(new Error('Không đọc được ảnh')); im.src=url; }); }
/* SVG: giữ nguyên tệp SVG; khi hiển thị vẽ ra ảnh theo đúng tỷ lệ, cạnh dài tới 8192 px (giới hạn GPU) → chữ, logo nét khi xem gần */
async function udxBdDecode(url){ const im=await udxBdLoadImg(url); let w=im.naturalWidth||im.width, h=im.naturalHeight||im.height;
  if(/^data:image\/svg/.test(url)){ if(!(w>0&&h>0)){ w=2000; h=1000; } let mt=8192; try{ mt=+R.renderer.capabilities.maxTextureSize; }catch(e){} const mx=Math.min(8192,isFinite(mt)&&mt>=2048?mt:8192), f=mx/Math.max(w,h);
    const c=document.createElement('canvas'); c.width=Math.round(w*f); c.height=Math.round(h*f); c.getContext('2d').drawImage(im,0,0,c.width,c.height); return {src:c,w:c.width,h:c.height,svgW:w,svgH:h}; }
  return {src:im,w,h}; }
function udxBdThumb(src,w,h){ const f=Math.min(1,200/Math.max(w,h)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w*f)); c.height=Math.max(1,Math.round(h*f)); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(src,0,0,c.width,c.height); return c.toDataURL('image/jpeg',.85); }
/* tải 1 tệp → thêm vào thư viện (thiết kế mới, hoặc phiên bản mới của thiết kế có sẵn) */
async function udxBdImport(file,asVersionOf){ if(!file) return null; const okT=/^image\/(jpeg|png|webp|svg\+xml)$/.test(file.type)||/\.(jpe?g|png|webp|svg)$/i.test(file.name||'');
  if(!okT) throw new Error('Chỉ nhận ảnh JPG, PNG, WebP hoặc SVG');
  let url=await udxBdReadFile(file); if(/\.svg$/i.test(file.name||'')&&!/^data:image\/svg/.test(url)) url='data:image/svg+xml;base64,'+url.split(',')[1];
  const dec=await udxBdDecode(url), lib=udxBdLib(); let d=asVersionOf&&udxBdDesign(asVersionOf);
  if(!d){ d={id:'D'+uid().slice(0,8),name:(file.name||'Thiết kế').replace(/\.[^.]+$/,''),created:Date.now(),versions:[],cur:0}; lib.push(d); }
  const ver=(d.versions.reduce((m,v)=>Math.max(m,v.ver),0)||0)+1, key='bdimg_'+d.id+'_v'+ver;
  const V={ver,key,file:file.name||'',mime:file.type||'',bytes:file.size||0,w:dec.svgW||dec.w,h:dec.svgH||dec.h,rw:dec.w,rh:dec.h,svg:/svg/.test(file.type)||/\.svg$/i.test(file.name||''),at:Date.now(),chunks:0,thumb:udxBdThumb(dec.src,dec.w,dec.h)};
  d.versions.push(V); d.cur=ver; BD.url[key]=url; BD.img[key]=dec; await udxBdPersist(V); return {d,V}; }
async function udxBdPersist(V){ const str=BD.url[V.key]; if(!str) return false; if(BD.noPersist||typeof DBX==='undefined'||!DBX){ V.chunks=0; V.mem=1; return false; }
  const n=Math.ceil(str.length/CHUNK); for(let i=0;i<n;i++) await DBX.collection('modelfiles').doc(V.key+'_'+i).set({d:str.slice(i*CHUNK,(i+1)*CHUNK)}); V.chunks=n; delete V.mem; return true; }
/* mở dự án: tải ảnh gốc từ kho khi cần (không phải tải lại tệp) */
function udxBdEnsure(V){ if(!V) return null; if(BD.img[V.key]) return BD.img[V.key]; if(BD.loading[V.key]) return null;
  BD.loading[V.key]=(async()=>{ try{ let s=BD.url[V.key]; if(!s){ for(let t=0;t<40&&(typeof DBX==='undefined'||!DBX);t++) await new Promise(r=>setTimeout(r,250)); /* mở trang: kho chung có thể chưa sẵn sàng */ if(!DBX||!V.chunks) return; s=''; for(let i=0;i<V.chunks;i++){ const sn=await Promise.race([DBX.collection('modelfiles').doc(V.key+'_'+i).get(),new Promise(r=>setTimeout(()=>r(null),4000))]); if(!sn||!sn.exists) return; s+=sn.data().d; } BD.url[V.key]=s; }
      BD.img[V.key]=await udxBdDecode(s); udxBdRefreshUsing(V.key); }catch(e){ console.warn('bd img',e); } finally{ delete BD.loading[V.key]; } })(); return null; }
function udxBdRefreshUsing(key){ S.items.forEach(it=>{ if(it.bd&&[it.bd.face,...(it.bd.layers||[])].some(s=>{ const v=udxBdVer(s); return v&&v.key===key; })) PCACHE.delete(it.id); }); scheduleBuild(true); try{ plan2dRefresh(); }catch(e){} }
/* texture dùng chung cho mọi mặt dùng cùng 1 ảnh (UV từng mặt khác nhau, ảnh chỉ nạp GPU 1 lần) */
function udxBdTex(V){ const I=V&&udxBdEnsure(V); if(!I) return null; if(BD.tex[V.key]) return BD.tex[V.key];
  const t=new THREE.Texture(I.src); t.encoding=THREE.sRGBEncoding; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter;
  try{ t.anisotropy=R.renderer.capabilities.getMaxAnisotropy(); }catch(e){ t.anisotropy=8; } t.needsUpdate=true; return BD.tex[V.key]=t; }
/* mặt chưa có thiết kế: nền xám nhạt + chữ hướng dẫn (không in lên thiết kế của người dùng) */
function udxBdPlaceholder(w,h,txt){ const k=bdf(w)+'x'+bdf(h)+txt; if(BD.ph[k]) return BD.ph[k]; const H=512, Wp=Math.max(64,Math.round(H*w/h)), c=document.createElement('canvas'); c.width=Math.min(4096,Wp); c.height=H; const x=c.getContext('2d');
  x.fillStyle='#eceef2'; x.fillRect(0,0,c.width,H); x.strokeStyle='#9aa1ad'; x.setLineDash([18,12]); x.lineWidth=6; x.strokeRect(14,14,c.width-28,H-28); x.fillStyle='#5b6270'; x.textAlign='center';
  x.font='bold 46px sans-serif'; x.fillText('THAY THIẾT KẾ BACKDROP',c.width/2,H/2-20); x.font='34px sans-serif'; x.fillText(txt,c.width/2,H/2+36);
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return BD.ph[k]=t; }
function udxBdMat(b,map,extra){ const o=Object.assign({map,side:THREE.FrontSide},extra||{});
  if(b.mat==='led'||b.trueColor!==false){ const m=new THREE.MeshBasicMaterial(Object.assign(o,{toneMapped:false})); m.toneMapped=false; return m; }   /* đúng màu tệp gốc, không đổ bóng làm sai màu */
  return new THREE.MeshStandardMaterial(Object.assign(o,{roughness:b.mat==='formex'?.55:.85,metalness:0})); }
/* đặt UV cho tấm phẳng */
function udxBdUV(geo,u0,u1,v0,v1){ const uv=geo.attributes.uv; for(let i=0;i<uv.count;i++){ uv.setXY(i,u0+uv.getX(i)*(u1-u0),v0+uv.getY(i)*(v1-v0)); } uv.needsUpdate=true; return geo; }
/* mặt in của 1 ô (slot) trên 1 tấm có thể là một phần của mặt trải liền (cánh): toàn mặt Wt × H, tấm chiếm [a,b] theo chiều ngang */
function udxBdFace(par,b,slot,Wt,H,a,bb,z,label){ const V=udxBdVer(slot), tex=V&&udxBdTex(V), pw0=bb-a, cx0=(a+bb)/2;
  if(!V||!tex){ const t=udxBdPlaceholder(pw0,H,V?'Đang tải thiết kế…':(bdf(b.W)+' × '+bdf(b.H)+' m · '+(label||b.aid))); const m=new THREE.Mesh(new THREE.PlaneGeometry(pw0,H),udxBdMat({mat:'bat'},t)); m.position.set(0,0,z); par.add(m); return; }
  const iw=V.rw||V.w, ih=V.rh||V.h, M=udxBdMap(slot.fit||'fit',iw,ih,Wt,H,slot.crop);
  if(M.pw<Wt-1e-6||M.ph<H-1e-6){ const bg=new THREE.Mesh(new THREE.PlaneGeometry(pw0,H),new THREE.MeshBasicMaterial({color:new THREE.Color(slot.bg||'#ffffff').convertSRGBToLinear(),toneMapped:false})); bg.position.set(0,0,z-.0008); par.add(bg); }
  const x0=Math.max(a,-M.pw/2), x1=Math.min(bb,M.pw/2); if(x1-x0<=1e-6) return;
  const fu=x=>M.u0+(x+M.pw/2)/M.pw*(M.u1-M.u0), geo=udxBdUV(new THREE.PlaneGeometry(x1-x0,M.ph),fu(x0),fu(x1),M.v0,M.v1);
  const m=new THREE.Mesh(geo,udxBdMat(b,tex)); m.position.set((x0+x1)/2-cx0,0,z); m.userData.bdFace=slot===b.face?'face':slot.id; par.add(m); }
/* ---------- dựng 1 backdrop theo loại ---------- */
function udxBdBuild(it){ const b=it.bd, g=new THREE.Group(), W=+b.W||6, H=+b.H||3, flat=b.mode==='flat', T=flat?0:Math.max(.005,+b.T||.05), FC=new THREE.Color(b.frameCol||'#34373d').convertSRGBToLinear();
  const metal=new THREE.MeshStandardMaterial({color:FC,metalness:b.type==='alu'||b.type==='fabric'?.85:.55,roughness:b.type==='alu'||b.type==='fabric'?.3:.45});
  const edge=new THREE.MeshStandardMaterial({color:new THREE.Color(b.mat==='led'?'#111':b.mat==='formex'?'#f4f4f2':'#e9e9e6').convertSRGBToLinear(),roughness:.85});
  const box=(par,w,h,d,x,y,z,m)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||metal); o.position.set(x,y,z); par.add(o); return o; };
  const y0=(!flat&&b.type==='stage')?(+b.stageH||.6):0, yc=y0+H/2;
  /* bục sân khấu (trước mặt backdrop) */
  if(!flat&&b.type==='stage'){ const sh=+b.stageH||.6, sd=+b.stageD||3, top=new THREE.MeshStandardMaterial({color:new THREE.Color(b.carpet||'#1f1f22').convertSRGBToLinear(),roughness:1});
    box(g,W,sh-.02,sd,0,(sh-.02)/2,sd/2,new THREE.MeshStandardMaterial({color:new THREE.Color('#111214').convertSRGBToLinear(),roughness:.95})); box(g,W,.02,sd,0,sh-.01,sd/2,top);
    const n=Math.max(1,Math.round(sh/.2)-1), stw=1.2; for(let i=0;i<n;i++){ const h=sh*(i+1)/(n+1); box(g,stw,h,.3,W/2-stw/2-.2,h/2,sd+.3*(n-i)-.15,top); } }
  /* mặt chính + cấu tạo */
  const P=new THREE.Group(); P.position.set(0,yc,0); g.add(P);
  const wingOn=!flat&&b.type==='wings', wg=wingOn?Math.max(.3,+b.wing||1.6):0, Wt=W+2*wg;
  udxBdFace(P,b,b.face,wingOn&&b.span!==false?Wt:W,H,-W/2,W/2,T?.002:0);
  if(!flat){
    if(b.type==='led'){ box(P,W,H,T,0,0,-T/2,edge); const seam=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28}); for(let x=-W/2+.5;x<W/2-.01;x+=.5) box(P,.003,H,.001,x,0,.0035,seam); for(let y=-H/2+.5;y<H/2-.01;y+=.5) box(P,W,.003,.001,0,y,.0035,seam); }
    else if(b.type==='fabric'){ const r=.05; box(P,W,H,T,0,0,-T/2,edge); [[-1,0],[1,0]].forEach(([s])=>box(P,.02,H,T,s*(W/2+.01),0,-T/2,edge)); }
    else box(P,W,H,T,0,0,-T/2,edge);
    /* khung: sắt/nhôm lộ viền; loại khác khung nằm sau mặt in */
    const ft=b.type==='steel'?.05:b.type==='alu'?.04:.04, zf=b.type==='steel'||b.type==='alu'?.0:-T-ft/2;
    if(b.type==='steel'||b.type==='alu'){ box(P,W+2*ft,ft,ft+T,0,H/2+ft/2,-T/2); box(P,W+2*ft,ft,ft+T,0,-H/2-ft/2,-T/2); box(P,ft,H,ft+T,-W/2-ft/2,0,-T/2); box(P,ft,H,ft+T,W/2+ft/2,0,-T/2); }
    if(b.type!=='led'||true){ const nV=Math.max(2,Math.ceil(W/1.5)+1); for(let i=0;i<nV;i++){ const x=-W/2+.03+i*(W-.06)/(nV-1); box(P,.04,H,.04,x,0,-T-.02); }
      box(P,W,.04,.04,0,H/2-.02,-T-.02); box(P,W,.04,.04,0,-H/2+.02,-T-.02); }
    /* chân đỡ: thanh chống xiên + đế chân (bật/tắt) */
    if(b.legs!==false){ const nL=Math.max(2,Math.ceil(W/2)+1), L=Math.min(1.4,Math.max(.6,H*.35)); for(let i=0;i<nL;i++){ const x=-W/2+.03+i*(W-.06)/(nL-1);
        const base=box(g,.05,.03,L,x,.015,-T-L/2,metal); const yTop=y0+H*.55, st=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,Math.hypot(yTop,L-.05)),metal); st.position.set(x,yTop/2,-T-(L-.05)/2-.02); st.rotation.x=Math.atan2(yTop,L-.05); g.add(st);
        if(y0>0) box(g,.04,y0,.04,x,y0/2,-T-.02); } }
    /* cánh hai bên (bản lề ở mép mặt chính, mở ra phía trước) */
    if(wingOn){ const th=(+b.wingAng||30)*PI/180;
      [[-1,-Wt/2,-W/2],[1,W/2,Wt/2]].forEach(([s,a,bb])=>{ const piv=new THREE.Group(); piv.position.set(s*W/2,yc,0); piv.rotation.y=s<0?th:-th; g.add(piv);
        const pn=new THREE.Group(); pn.position.set(s*wg/2,0,0); piv.add(pn);
        if(b.span!==false) udxBdFace(pn,b,b.face,Wt,H,a,bb,.002); else udxBdFace(pn,b,s<0?(b.wl||(b.wl={d:null,ver:0,fit:'fill',crop:null,bg:'#ffffff'})):(b.wr||(b.wr={d:null,ver:0,fit:'fill',crop:null,bg:'#ffffff'})),wg,H,-wg/2,wg/2,.002,'cánh');
        box(pn,wg,H,T,0,0,-T/2,edge); box(pn,.04,H,.04,s*(wg/2-.03),0,-T-.02);
        if(b.legs!==false){ const L=Math.min(1.2,H*.3); box(pn,.05,.03,L,s*(wg/2-.03),-H/2-y0+.015+0*y0,-T-L/2); } }); }
    /* lớp nổi / khối nổi: mỗi lớp 1 thiết kế riêng (hoặc 1 vùng của thiết kế chính), độ sâu – vị trí chỉnh được */
    (b.layers||[]).forEach(L=>{ const lw=Math.max(.05,+L.w||1), lh=Math.max(.05,+L.h||.5), t=Math.max(.003,+L.t||.02), z=Math.max(0,+L.z||0), Lg=new THREE.Group(); Lg.position.set(+L.x||0,+L.y||0,z+t); P.add(Lg);
      const V=udxBdVer(L.d?L:b.face.d?{...b.face,fit:L.d?L.fit:'crop',crop:L.d?L.crop:L.crop}:L), slot=L.d?L:(b.face.d&&L.crop?{d:b.face.d,ver:b.face.ver,fit:'crop',crop:L.crop,bg:L.bg}:L);
      const mk=udxBdCutMask(slot,L);
      if(mk){ const tex=udxBdTex(udxBdVer(slot)), m=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),udxBdMat(b,tex,{alphaMap:mk,alphaTest:.5,transparent:false})); udxBdUV(m.geometry,slot.crop.x,slot.crop.x+slot.crop.w,1-(slot.crop.y+slot.crop.h),1-slot.crop.y); m.position.z=.0015; Lg.add(m);
        const back=new THREE.Mesh(new THREE.PlaneGeometry(lw,lh),new THREE.MeshStandardMaterial({color:0xf2f2f0,alphaMap:mk,alphaTest:.5,side:THREE.DoubleSide})); back.position.z=-t; Lg.add(back); }
      else { udxBdFace(Lg,b,slot,lw,lh,-lw/2,lw/2,.0015,L.id); box(Lg,lw,lh,t,0,0,-t/2,edge); }
      if(z>.02){ [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{ const p=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,z,8),metal); p.rotation.x=PI/2; p.position.set(sx*lw*.35,sy*lh*.35,-t-z/2); Lg.add(p); }); } }); }
  else { /* FLAT 2D: một bề mặt phẳng, đặt được trong 3D – không khung, không chân */ }
  g.userData.bd=b.aid; return g; }
/* tách lớp có cắt theo hình: mặt nạ alpha từ ảnh gốc trong vùng crop (khác màu nền > ngưỡng) */
function udxBdCutMask(slot,L){ if(!L.cut||!slot||!slot.crop) return null; const V=udxBdVer(slot), I=V&&udxBdEnsure(V); if(!I) return null;
  const k=V.key+JSON.stringify(slot.crop)+(L.thr||40); if(BD.mask[k]) return BD.mask[k];
  const c=slot.crop, sw=Math.max(1,Math.round(c.w*I.w)), sh=Math.max(1,Math.round(c.h*I.h)), f=Math.min(1,1024/Math.max(sw,sh)), cv=document.createElement('canvas'); cv.width=Math.max(1,Math.round(sw*f)); cv.height=Math.max(1,Math.round(sh*f));
  const x=cv.getContext('2d'); x.drawImage(I.src,c.x*I.w,c.y*I.h,sw,sh,0,0,cv.width,cv.height); const d=x.getImageData(0,0,cv.width,cv.height), bg=L.bgc||udxBdBgColor(I);
  for(let i=0;i<d.data.length;i+=4){ const dd=Math.abs(d.data[i]-bg[0])+Math.abs(d.data[i+1]-bg[1])+Math.abs(d.data[i+2]-bg[2]), on=dd>(L.thr||40)&&d.data[i+3]>40?255:0; d.data[i]=d.data[i+1]=d.data[i+2]=on; d.data[i+3]=255; }
  x.putImageData(d,0,0); const t=new THREE.CanvasTexture(cv); return BD.mask[k]=t; }
function udxBdBgColor(I){ const n=256, f=n/Math.max(I.w,I.h), c=document.createElement('canvas'); c.width=Math.max(2,Math.round(I.w*f)); c.height=Math.max(2,Math.round(I.h*f)); const x=c.getContext('2d'); x.drawImage(I.src,0,0,c.width,c.height); const d=x.getImageData(0,0,c.width,c.height).data, P=[];
  const at=(X,Y)=>{ const i=(Y*c.width+X)*4; P.push([d[i],d[i+1],d[i+2]]); }; [0,2,4,Math.round(c.width*.03)].forEach(o=>{ for(let X=o;X<c.width-o;X++){ at(X,o); at(X,c.height-1-o); } for(let Y=o;Y<c.height-o;Y++){ at(o,Y); at(c.width-1-o,Y); } });
  const H={}; P.forEach(p=>{ const k=p.map(v=>v>>4).join(); (H[k]=H[k]||[]).push(p); }); const top=Object.values(H).sort((a,b)=>b.length-a.length)[0];   /* màu nền = màu nhiều nhất ở vành ảnh (viền mỏng không lấn) */
  return [0,1,2].map(k=>top.map(p=>p[k]).sort((a,b)=>a-b)[top.length>>1]); }
/* ---------- nhận diện và tách lớp từ thiết kế (đề xuất – người dùng sửa / bỏ được) ---------- */
function udxBdDetect(slot,maxN){ const V=udxBdVer(slot), I=V&&udxBdEnsure(V); if(!I) return [];
  const n=480, f=n/Math.max(I.w,I.h), w=Math.max(2,Math.round(I.w*f)), h=Math.max(2,Math.round(I.h*f)), c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.drawImage(I.src,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data, bg=udxBdBgColor(I), M=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){ const dd=Math.abs(d[i*4]-bg[0])+Math.abs(d[i*4+1]-bg[1])+Math.abs(d[i*4+2]-bg[2]); M[i]=dd>40?1:0; }
  /* nới 3 px để chữ trong cùng 1 dòng / logo nhiều mảnh thành 1 nhóm */
  const D=new Uint8Array(w*h), rr=3; for(let y=0;y<h;y++) for(let X=0;X<w;X++){ if(!M[y*w+X]) continue; for(let dy=-rr;dy<=rr;dy++) for(let dx=-rr;dx<=rr;dx++){ const yy=y+dy, xx=X+dx; if(yy>=0&&yy<h&&xx>=0&&xx<w) D[yy*w+xx]=1; } }
  const lab=new Int32Array(w*h), comps=[]; let id=0;
  for(let s=0;s<w*h;s++){ if(!D[s]||lab[s]) continue; id++; let x0=w,x1=0,y0=h,y1=0,a=0; const st=[s]; lab[s]=id;
    while(st.length){ const p=st.pop(), px=p%w, py=(p-px)/w; a++; if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py;
      [p-1,p+1,p-w,p+w].forEach(q=>{ if(q<0||q>=w*h||lab[q]||!D[q]) return; if((q===p-1&&px===0)||(q===p+1&&px===w-1)) return; lab[q]=id; st.push(q); }); }
    comps.push({x0,x1,y0,y1,a}); }
  const tot=w*h; return comps.filter(c=>c.a>tot*.004&&(c.x1-c.x0)<w*.98&&(c.y1-c.y0)<h*.98).sort((a,b)=>b.a-a.a).slice(0,maxN||6)
    .map((c,i)=>({id:'T'+(i+1),crop:{x:Math.max(0,(c.x0-2)/w),y:Math.max(0,(c.y0-2)/h),w:Math.min(1,(c.x1-c.x0+5)/w),h:Math.min(1,(c.y1-c.y0+5)/h)},area:c.a/tot})); }
/* vị trí (m) trên mặt in của một vùng ảnh, theo cách ánh xạ hiện tại của mặt */
function udxBdRegionOnFace(b,crop){ const V=udxBdVer(b.face); if(!V) return null; const iw=V.rw||V.w, ih=V.rh||V.h, M=udxBdMap(b.face.fit||'fit',iw,ih,b.W,b.H,b.face.crop);
  const X=u=>-M.pw/2+(u-M.u0)/(M.u1-M.u0)*M.pw, Y=v=>-M.ph/2+(v-M.v0)/(M.v1-M.v0)*M.ph;
  const xa=X(crop.x), xb=X(crop.x+crop.w), ya=Y(1-crop.y), yb=Y(1-crop.y-crop.h); return {x:(xa+xb)/2,y:(ya+yb)/2,w:Math.abs(xb-xa),h:Math.abs(ya-yb)}; }

/* ---------- kho: nhóm "Backdrop thông minh" (khung kỹ thuật – ảnh do người dùng tải lên) ---------- */
Object.keys(BD_TYPES).forEach(t=>{ const T=BD_TYPES[t];
  defM('bd_'+t,T.n+' – khung '+bdf(T.W)+' × '+bdf(T.H)+' m (thay thiết kế, đổi kích thước được)',['backdrop','phong nen','khung backdrop','backdrop '+t,T.n.toLowerCase(),'smart backdrop','pano','bat in'],(g,h)=>{ const it={id:'_lib_'+t,bd:udxBdNew(t)}; it.bd.aid='Mẫu khung'; g.add(udxBdBuild(it)); }); });
const UDX_BD_KEYS=Object.keys(BD_TYPES).map(t=>'bd_'+t);
libCats=(function(_c){ return function(){ const C=_c.apply(this,arguments); C.forEach(c=>{ c[2]=c[2].filter(k=>!UDX_BD_KEYS.includes(k)); }); const i=C.findIndex(c=>c[0]==='mine'); C.splice(i+1,0,['backdrop','Backdrop thông minh – chọn khung, tải ảnh thiết kế là tự chèn',UDX_BD_KEYS.filter(k=>M3[k])]); return C; }; })(libCats);
libMatch=(function(_m){ return function(k){ if(UDX_BD_KEYS.includes(k)) return udxQMatch(k); return _m.apply(this,arguments); }; })(libMatch);
addFromLib=(function(_a){ return function(key,px,pz){ if(!UDX_BD_KEYS.includes(key)) return _a.apply(this,arguments);
  const n0=S.items.length, el=$('#libn'), old=el&&el.value; if(el) el.value=1; const r=_a.apply(this,arguments); if(el) el.value=old;
  S.items.slice(n0).forEach(it=>{ it.qty=1; it.bd=udxBdNew(key.slice(3)); it.unit='bộ'; it.name=udxBdName(it.bd); it.spec=udxBdSpec(it.bd); it.note='Asset ID '+it.bd.aid; normPlace(it); it.place.inst.forEach(q=>{ q.sx=q.sy=q.sz=1; }); });
  save(); return r; }; })(addFromLib);
const BD_SHORT={flat:'phẳng',stage:'có bục sân khấu',steel:'khung sắt',alu:'khung nhôm',formex:'formex',fabric:'vải căng',led:'LED',layer3d:'3D nhiều lớp',wings:'hai cánh',blocks:'khối nổi'};
function udxBdName(b){ return 'Backdrop '+b.role.toLowerCase()+' – '+BD_SHORT[b.type]+' '+bdf(b.W)+' × '+bdf(b.H)+' m'; }
function udxBdSpec(b){ return `${bdf(b.W)} × ${bdf(b.H)} m · ${BD_MATS[b.mat]||b.mat} · ${b.mode==='flat'?'phẳng':'3D'}${b.type==='stage'?' · bục cao '+bdf(b.stageH)+' m':''} · ${b.aid}`; }

/* ---------- dựng trong cảnh ---------- */
buildItem=(function(_b){ return function(W,it){ if(!it.bd) return _b.apply(this,arguments); normPlace(it);
  it.place.inst.forEach((q,k)=>{ const o=udxBdBuild(it); o.userData={iid:it.id,k,bdAid:it.bd.aid}; o.position.set(q.x,.03+(+q.y||0),q.z); o.rotation.order='YXZ'; o.rotation.set((+q.rx||0)*PI/180,q.r||0,(+q.rz||0)*PI/180); o.scale.set(q.sx||1,q.sy||1,q.sz||1);
    if(isSel(it,k)){ const w=(+it.bd.W||6)*(q.sx||1), ring=new THREE.Mesh(new THREE.TorusGeometry(w/2+.15,.04,8,48),new THREE.MeshBasicMaterial({color:0xff7a45})); ring.rotation.x=PI/2; ring.position.y=.03; ring.scale.set(1,.35,1); ring.userData.ring=true; o.add(ring); }
    W.add(o); R.props.push(o); }); }; })(buildItem);
/* cache đạo cụ không biết it.bd đổi → so chữ ký (dữ liệu backdrop + ảnh đã tải xong) và bỏ cache khi khác */
buildPlaced=(function(_p){ return function(){ try{ S.items.forEach(it=>{ if(!it.bd) return; const sig=JSON.stringify(it.bd)+'|'+[it.bd.face,...(it.bd.layers||[]),it.bd.wl,it.bd.wr].map(s=>{ const V=s&&udxBdVer(s); return V?(BD.img[V.key]?1:0):'-'; }).join('');
    if(BD.sig[it.id]!==sig){ BD.sig[it.id]=sig; PCACHE.delete(it.id); } }); }catch(e){ console.warn(e); } return _p.apply(this,arguments); }; })(buildPlaced);
function udxBdTouch(it,quiet){ it.spec=udxBdSpec(it.bd); PCACHE.delete(it.id); save(); scheduleBuild(true); if(!quiet) try{ refreshSel(); }catch(e){} try{ plan2dRefresh(); }catch(e){} }

/* ---------- thanh chọn vật: nút THAY THIẾT KẾ BACKDROP + cài đặt; kích thước nhập theo mét đổi khung (không kéo ảnh) ---------- */
refreshSel=(function(_r){ return function(){ _r.apply(this,arguments); try{ const el=$('#seltool'); if(!el||el.hidden||!R||!R.sel||R.sel.fx||R.sel.st) return; const it=selItem(); if(!it||!it.bd||el.querySelector('#udxBdRow')) return; const b=it.bd;
    const q=it.place&&it.place.inst&&it.place.inst[0]||{}; const sx=q.sx||1, sy=q.sy||1, sz=q.sz||1;
    const zx=el.querySelector('#sz_x'), zy=el.querySelector('#sz_y'), zz=el.querySelector('#sz_z'); if(zx) zx.value=bdf(b.W*sx); if(zy) zy.value=bdf(b.H*sy); if(zz){ zz.value=bdf((b.mode==='flat'?0:b.T)*sz||.001); zz.title='Chiều dày mặt backdrop'; const lb=zz.closest('label'); if(lb) lb.firstChild.textContent='Dày'; }
    const V=udxBdVer(b.face), row=document.createElement('div'); row.className='r2'; row.id='udxBdRow';
    row.innerHTML=`<button class="btn pri" data-bd="design" style="font-weight:700">🖼 THAY THIẾT KẾ BACKDROP</button><button class="btn" data-bd="panel">⚙ Backdrop: loại, kích thước, phẳng/3D, lớp</button><button class="btn" data-bd="fitframe" ${V?'':'disabled'} title="Giữ chiều rộng, đổi chiều cao theo tỷ lệ ảnh">↕ Khung theo tỷ lệ ảnh</button>
      <span style="font-size:12px;color:var(--mut)">${esc(b.aid)} · ${b.mode==='flat'?'FLAT 2D':'BACKDROP 3D'}${V?' · '+esc((udxBdDesign(b.face.d)||{}).name||'')+' v'+V.ver+' · '+({fit:'Fit',fill:'Fill',crop:'Crop',stretch:'Stretch'}[b.face.fit]||''):' · chưa có thiết kế'}</span>`;
    const r1=el.querySelector('.r1'); (el.querySelector('.udxnm')||r1)&&(el.querySelector('.udxnm')||r1).after(row); }catch(e){ console.warn(e); } }; })(refreshSel);
window.addEventListener('change',e=>{ const t=e.target; if(!t||!/^sz_[xyz]$/.test(t.id)||!R||!R.sel||R.sel.fx) return; const it=selItem(); if(!it||!it.bd) return; const v=parseFloat(String(t.value).replace(',','.')); if(!(v>0)) return;
  e.stopImmediatePropagation(); ensurePlaced(it); const b=it.bd; it.place.inst.forEach(q=>{ q.sx=q.sy=q.sz=1; });
  if(t.id==='sz_x') b.W=+v.toFixed(3); if(t.id==='sz_y') b.H=+v.toFixed(3); if(t.id==='sz_z'&&b.mode!=='flat') b.T=+Math.min(1,v).toFixed(3); udxBdTouch(it); },true);
document.addEventListener('click',e=>{ const btn=e.target.closest&&e.target.closest('[data-bd]'); if(!btn) return; const it=selItem(); if(!it||!it.bd) return; e.preventDefault();
  const a=btn.dataset.bd; if(a==='design') udxBdDesignModal(it,'face'); if(a==='panel') udxBdPanel(it); if(a==='fitframe') udxBdFitFrame(it); });
/* nhân bản backdrop = backdrop MỚI (Asset ID mới, thiết kế ghim riêng) – thay ảnh bản này không đổi bản kia */
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act="seldup"]'); if(!b||!R||!R.sel) return; const it=selItem(); if(!it||!it.bd) return; e.preventDefault(); e.stopImmediatePropagation(); udxBdDuplicate(it); },true);
function udxBdDuplicate(it){ ensurePlaced(it); const c=clone(it); c.id=uid(); c.bd.aid=udxBdAid(); c.note='Asset ID '+c.bd.aid+' · nhân bản từ '+it.bd.aid; c.name=it.name.replace(/( – bản sao)*$/,'')+' – bản sao';
  const q=c.place.inst[0], w=(+it.bd.W||6)+.6; q.x=+(q.x+Math.cos(q.r||0)*w).toFixed(2); q.z=+(q.z-Math.sin(q.r||0)*w).toFixed(2); c.place.inst=[q]; c.spec=udxBdSpec(c.bd); S.items.push(c); R.sel={id:c.id,k:0}; save(); scheduleBuild(true); try{ refreshSel(); }catch(_){} udxToast('Đã nhân bản backdrop → '+c.bd.aid); return c; }
function udxBdFitFrame(it){ const b=it.bd, V=udxBdVer(b.face); if(!V) return; const iw=V.rw||V.w, ih=V.rh||V.h; b.H=+(b.W*ih/iw).toFixed(3); if(b.face.fit==='stretch') b.face.fit='fit'; udxBdTouch(it); udxToast(`Khung ${bdf(b.W)} × ${bdf(b.H)} m – đúng tỷ lệ ảnh ${iw}×${ih}`); }
/* độ phân giải khi in: điểm ảnh trên mỗi inch ở kích thước thật */
function udxBdDpi(V,b,slot){ if(!V) return null; if(V.svg) return {dpi:Infinity,txt:'SVG (vector) – in sắc nét ở mọi kích thước',lvl:'ok'};
  const M=udxBdMap(slot.fit||'fit',V.w,V.h,b.W,b.H,slot.crop), px=(M.u1-M.u0)*V.w, dpi=px/(M.pw/.0254);
  const lvl=dpi>=60?'ok':dpi>=25?'mid':dpi>=12?'low':'bad', txt={ok:'Đủ nét để in và xem gần',mid:'Đạt khi xem từ ≥ 2–3 m (mức thường dùng cho backdrop sự kiện)',low:'CẢNH BÁO: chỉ đạt khi xem từ xa ≥ 5 m – nên xin file lớn hơn',bad:'CẢNH BÁO: KHÔNG đủ độ phân giải để in khổ này – cần file lớn hơn hoặc file vector (SVG/PDF)'}[lvl];
  return {dpi,txt:`${Math.round(dpi)} dpi ở khổ ${bdf(M.pw)} × ${bdf(M.ph)} m – ${txt}`,lvl}; }

/* ---------- cửa sổ THAY THIẾT KẾ BACKDROP: tải ảnh, thư viện dự án, phiên bản, xem trước, Fit/Fill/Crop/Stretch ---------- */
function udxBdSlotRef(it,path){ const b=it.bd; if(path==='face') return b.face; if(path==='wl') return b.wl||(b.wl={d:null,ver:0,fit:'fill',crop:null,bg:'#ffffff'}); if(path==='wr') return b.wr||(b.wr={d:null,ver:0,fit:'fill',crop:null,bg:'#ffffff'}); const L=(b.layers||[]).find(l=>l.id===path); return L; }
function udxBdSlotSize(it,path){ const b=it.bd; if(path==='face') return b.type==='wings'&&b.span!==false&&b.mode!=='flat'?[b.W+2*(+b.wing||1.6),b.H]:[b.W,b.H]; if(path==='wl'||path==='wr') return [+b.wing||1.6,b.H]; const L=udxBdSlotRef(it,path); return [L.w,L.h]; }
function udxBdDesignModal(it,path){ const slot=udxBdSlotRef(it,path); if(!slot) return; const st={d:slot.d,ver:slot.ver,fit:slot.fit||'fit',crop:slot.crop?{...slot.crop}:null,bg:slot.bg||'#ffffff'};
  const md=modal(`<h2>🖼 Thay thiết kế backdrop</h2><p class="note" style="margin:0 0 6px">${esc(it.name)} · <b>${esc(it.bd.aid)}</b> · mặt ${path==='face'?'chính':esc(path)} · khung <b id="bdFrameTxt"></b></p>
    <div id="bdDrop" style="border:2px dashed #9aa1ad;border-radius:10px;padding:10px;text-align:center;margin-bottom:8px;cursor:pointer">⬆ <b>Tải ảnh thiết kế</b> (JPG, PNG, WebP, SVG) – bấm hoặc kéo thả tệp vào đây<input id="bdFile" type="file" accept=".jpg,.jpeg,.png,.webp,.svg,image/jpeg,image/png,image/webp,image/svg+xml" multiple hidden>
      <div style="font-size:12px;color:var(--mut)">Ảnh gốc được lưu nguyên chất lượng trong dự án – lần sau mở dự án không cần tải lại.</div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><div style="flex:1 1 340px;min-width:300px"><canvas id="bdPrev" style="width:100%;background:#2a2e38;border-radius:8px;touch-action:none"></canvas>
      <div class="seg" id="bdFit" style="margin-top:6px"><button data-fit="fit">Fit – hiện toàn bộ ảnh</button><button data-fit="fill">Fill – phủ kín, cắt phần dư</button><button data-fit="crop">Crop – tự chọn vùng</button><button data-fit="stretch">Stretch – kéo giãn</button></div>
      <div id="bdCropRow" style="display:none;margin-top:6px;font-size:13px">Kéo trên ảnh xem trước để dời vùng cắt · Thu phóng <input id="bdZoom" type="range" min="1" max="6" step=".01" value="1" style="width:160px"></div>
      <div style="margin-top:6px;font-size:13px">Màu nền phần thừa (Fit) <input id="bdBg" type="color" value="${st.bg}"> <button class="btn sm" id="bdFitFrame">↕ Điều chỉnh khung theo tỷ lệ ảnh</button></div>
      <div id="bdInfo" style="margin-top:6px;font-size:13px"></div></div>
      <div style="flex:1 1 240px;min-width:220px"><b>Thiết kế của dự án</b><div id="bdLibList" style="max-height:46vh;overflow:auto;margin-top:4px"></div></div></div>
    <div class="btns" style="margin-top:10px"><button class="btn pri" id="bdApply">✓ Áp dụng</button><button class="btn" id="bdCancel">Huỷ</button></div>`);
  const cv=md.querySelector('#bdPrev'), info=md.querySelector('#bdInfo');
  const draw=()=>{ const [Wf,Hf]=udxBdSlotSize(it,path); md.querySelector('#bdFrameTxt').textContent=`${bdf(Wf)} × ${bdf(Hf)} m (tỷ lệ ${(Wf/Hf).toFixed(2)}:1)`;
    md.querySelectorAll('#bdFit [data-fit]').forEach(b=>b.classList.toggle('on',b.dataset.fit===st.fit)); md.querySelector('#bdCropRow').style.display=st.fit==='crop'?'':'none';
    const Wc=Math.round(cv.clientWidth||520)*2, Hc=Math.round(Wc*Math.min(1.2,Hf/Wf)+40); cv.width=Wc; cv.height=Hc; const x=cv.getContext('2d'); x.fillStyle='#2a2e38'; x.fillRect(0,0,Wc,Hc);
    const s=Math.min((Wc-40)/Wf,(Hc-40)/Hf), fx=(Wc-Wf*s)/2, fy=(Hc-Hf*s)/2; const V=st.d&&udxBdVer(st), I=V&&BD.img[V.key];
    x.fillStyle=st.bg; x.fillRect(fx,fy,Wf*s,Hf*s);
    if(V&&I){ const iw=I.w, ih=I.h, M=udxBdMap(st.fit,iw,ih,Wf,Hf,st.crop); if(st.fit==='crop'&&!st.crop) st.crop={...M.crop};
      x.imageSmoothingQuality='high'; x.drawImage(I.src,M.u0*iw,(1-M.v1)*ih,(M.u1-M.u0)*iw,(M.v1-M.v0)*ih,fx+(Wf-M.pw)/2*s,fy+(Hf-M.ph)/2*s,M.pw*s,M.ph*s);
      const dz=udxBdDistort(M,iw,ih), dp=udxBdDpi(V,{W:Wf,H:Hf},st);
      info.innerHTML=`Ảnh gốc <b>${V.w} × ${V.h} px</b>${V.svg?' (SVG)':''} · tỷ lệ ${(V.w/V.h).toFixed(2)}:1 · ${(V.bytes/1048576).toFixed(1)} MB<br>`+
        (Math.abs(dz-1)>.005?`<span style="color:#c92a2a;font-weight:700">⚠ Stretch đang kéo méo nội dung ${Math.round(Math.abs(dz-1)*100)}% – chữ và logo sẽ bị méo</span>`:'<span style="color:#2b8a3e">✓ Giữ nguyên tỷ lệ ảnh – chữ, logo không méo, không đổi màu</span>')+
        `<br><span style="color:${dp.lvl==='ok'?'#2b8a3e':dp.lvl==='mid'?'#e67700':'#c92a2a'};${dp.lvl==='low'||dp.lvl==='bad'?'font-weight:700':''}">${esc(dp.txt)}</span>`; }
    else { x.fillStyle='#9aa1ad'; x.font='28px sans-serif'; x.textAlign='center'; x.fillText(V?'Đang tải ảnh…':'Chưa chọn thiết kế – tải ảnh lên',Wc/2,Hc/2); info.textContent=''; if(V) udxBdEnsure(V); }
    x.strokeStyle='#ff7a45'; x.lineWidth=3; x.strokeRect(fx,fy,Wf*s,Hf*s); cv._f={fx,fy,s,Wf,Hf}; };
  const list=()=>{ const L=udxBdLib(); md.querySelector('#bdLibList').innerHTML=!L.length?'<p class="note">Chưa có thiết kế nào trong dự án.</p>':L.map(d=>{ const v=d.versions.find(v=>v.ver===(st.d===d.id?st.ver:d.cur))||d.versions[d.versions.length-1], n=udxBdUses(d.id).length;
      return `<div style="display:flex;gap:6px;align-items:center;padding:4px;border-radius:8px;${st.d===d.id?'background:#ff7a4522;outline:2px solid #ff7a45':''}">
        <img src="${v.thumb}" style="width:64px;height:44px;object-fit:contain;background:#fff;border-radius:4px;cursor:pointer" data-bdpick="${d.id}" title="Chọn thiết kế này">
        <div style="flex:1;font-size:12px;min-width:0"><input data-bdname="${d.id}" value="${esc(d.name)}" style="width:100%;font-size:12px" title="Đặt tên thiết kế"><br>${v.w}×${v.h}px · v${v.ver}/${d.versions.length} · dùng ở ${n} backdrop
          ${d.versions.length>1?`<select data-bdver="${d.id}" style="font-size:11px">${d.versions.map(x=>`<option value="${x.ver}" ${x.ver===v.ver?'selected':''}>Phiên bản ${x.ver} – ${new Date(x.at).toLocaleString('vi-VN')}</option>`).join('')}</select>`:''}</div>
        <div style="display:flex;flex-direction:column;gap:2px"><button class="btn sm" data-bdnewver="${d.id}" title="Tải ảnh mới làm phiên bản mới của thiết kế này">⬆ Bản mới</button><button class="btn sm" data-bddel="${d.id}" ${n?'disabled title="Đang dùng – không xoá được"':''}>🗑</button></div></div>`; }).join(''); };
  const pick=(id,ver)=>{ const d=udxBdDesign(id); if(!d) return; st.d=id; st.ver=ver||d.cur||d.versions[d.versions.length-1].ver; st.crop=null; const V=udxBdVer(st); if(V) udxBdEnsure(V); list(); draw(); setTimeout(draw,300); };
  let newVerOf=null; const fin=md.querySelector('#bdFile');
  const doFiles=async files=>{ for(const f of files){ try{ const r=await udxBdImport(f,newVerOf); if(r) pick(r.d.id,r.V.ver); }catch(err){ udxToast('⚠ '+err.message); } } newVerOf=null; save(false); list(); draw(); };
  md.querySelector('#bdDrop').addEventListener('click',e=>{ if(e.target.id!=='bdFile') fin.click(); });
  fin.addEventListener('change',()=>doFiles([...fin.files]));
  md.querySelector('#bdDrop').addEventListener('dragover',e=>{ e.preventDefault(); }); md.querySelector('#bdDrop').addEventListener('drop',e=>{ e.preventDefault(); doFiles([...e.dataTransfer.files]); });
  md.addEventListener('click',e=>{ const t=e.target; const fb=t.closest('[data-fit]'); if(fb){ st.fit=fb.dataset.fit; if(st.fit!=='crop') st.crop=null; draw(); return; }
    if(t.dataset.bdpick) return pick(t.dataset.bdpick); if(t.dataset.bdnewver){ newVerOf=t.dataset.bdnewver; fin.click(); return; }
    if(t.dataset.bddel){ const d=t.dataset.bddel; if(udxBdUses(d).length) return; S.bdLib=udxBdLib().filter(x=>x.id!==d); if(st.d===d) st.d=null; save(false); list(); draw(); return; }
    if(t.id==='bdFitFrame'){ const V=st.d&&udxBdVer(st); if(!V) return; if(path==='face'){ it.bd.H=+(it.bd.W*V.h/V.w).toFixed(3); } else { const L=udxBdSlotRef(it,path); if(L&&L.h!=null) L.h=+(L.w*V.h/V.w).toFixed(3); } if(st.fit==='stretch') st.fit='fit'; draw(); return; }
    if(t.id==='bdCancel'){ md.remove(); return; }
    if(t.id==='bdApply'){ if(st.fit==='stretch'&&st.d){ const V=udxBdVer(st), [Wf,Hf]=udxBdSlotSize(it,path), M=udxBdMap('stretch',V.w,V.h,Wf,Hf,null); if(Math.abs(udxBdDistort(M,V.w,V.h)-1)>.005&&!confirm('Stretch sẽ kéo méo chữ và logo. Vẫn áp dụng?')) return; }
      Object.assign(slot,{d:st.d,ver:st.ver,fit:st.fit,crop:st.crop?{...st.crop}:null,bg:st.bg}); if(st.d){ const d=udxBdDesign(st.d); if(d) d.cur=st.ver; } md.remove(); udxBdTouch(it); udxToast('Đã chèn thiết kế vào '+it.bd.aid); } });
  md.addEventListener('change',e=>{ const t=e.target; if(t.dataset.bdname){ const d=udxBdDesign(t.dataset.bdname); if(d){ d.name=t.value.trim()||d.name; save(false); } } if(t.dataset.bdver){ pick(t.dataset.bdver,+t.value); } if(t.id==='bdBg'){ st.bg=t.value; draw(); } });
  md.querySelector('#bdZoom').addEventListener('input',e=>{ const V=st.d&&udxBdVer(st); if(!V||!st.crop) return; const [Wf,Hf]=udxBdSlotSize(it,path), z=+e.target.value, cx=st.crop.x+st.crop.w/2, cy=st.crop.y+st.crop.h/2, base=udxBdMap('fill',V.w,V.h,Wf,Hf,null).crop; st.crop={x:cx-base.w/z/2,y:cy-base.h/z/2,w:base.w/z,h:base.h/z}; draw(); });
  let drag=null; cv.addEventListener('pointerdown',e=>{ if(st.fit!=='crop'||!st.crop) return; drag={x:e.clientX,y:e.clientY,c:{...st.crop}}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove',e=>{ if(!drag) return; const f=cv._f, k=cv.width/cv.clientWidth, du=(e.clientX-drag.x)*k/(f.Wf*f.s)*drag.c.w, dv=(e.clientY-drag.y)*k/(f.Hf*f.s)*drag.c.h; st.crop={...drag.c,x:Math.min(1-drag.c.w,Math.max(0,drag.c.x-du)),y:Math.min(1-drag.c.h,Math.max(0,drag.c.y-dv))}; draw(); });
  cv.addEventListener('pointerup',()=>{ drag=null; });
  list(); draw(); if(st.d) setTimeout(draw,400); return md; }

/* ---------- cửa sổ cài đặt backdrop ---------- */
function udxBdPanel(it){ const b=it.bd, md=modal(`<h2>⚙ Backdrop ${esc(b.aid)}</h2><div id="bdPanel"></div><div class="btns" style="margin-top:8px"><button class="btn pri" data-bdp="close">Xong</button></div>`), host=md.querySelector('#bdPanel');
  const num=(k,v,st,mn,mx,lab,unit)=>`<label style="display:inline-flex;gap:4px;align-items:center;margin:2px 8px 2px 0">${lab}<input data-bdk="${k}" type="number" step="${st}" min="${mn}" max="${mx}" value="${bdf(v)}" style="width:74px">${unit||'m'}</label>`;
  const draw=()=>{ const V=udxBdVer(b.face), dp=V&&udxBdDpi(V,b,b.face);
    host.innerHTML=`<div class="r2"><label>Loại khung <select data-bdk="type">${Object.keys(BD_TYPES).map(t=>`<option value="${t}" ${t===b.type?'selected':''}>${BD_TYPES[t].n}</option>`).join('')}</select></label>
      <label>Mục đích <select data-bdk="role">${BD_ROLES.map(r=>`<option ${r===b.role?'selected':''}>${r}</option>`).join('')}</select></label> <span class="note">Asset ID <b>${esc(b.aid)}</b></span></div>
     <div class="seg" style="margin:6px 0"><button data-bdk="mode" data-v="flat" class="${b.mode==='flat'?'on':''}">FLAT 2D – 1 mặt phẳng</button><button data-bdk="mode" data-v="3d" class="${b.mode!=='flat'?'on':''}">BACKDROP 3D – dày, khung, chân, lớp</button></div>
     <div class="r2"><b>Kích thước</b> ${['3×2','4×3','6×3','8×4'].map(s=>`<button class="btn sm" data-bdsize="${s}">${s.replace('×',' × ')} m</button>`).join('')} ${num('W',b.W,.1,.3,40,'Rộng')} ${num('H',b.H,.1,.3,20,'Cao')} ${b.mode!=='flat'?num('T',b.T,.005,.005,1,'Dày'):''}
      <button class="btn sm" data-bdp="fitframe" ${V?'':'disabled'}>↕ Khung theo tỷ lệ ảnh</button></div>
     ${V?`<div class="note" style="color:${dp.lvl==='ok'?'#2b8a3e':dp.lvl==='mid'?'#e67700':'#c92a2a'}">${esc(dp.txt)}</div>`:''}
     ${b.mode!=='flat'?`<div class="r2">${b.type==='stage'?num('stageH',b.stageH,.05,.1,2,'Bục cao')+num('stageD',b.stageD,.1,.5,10,'Bục sâu'):''}
      <label>Màu khung <input type="color" data-bdk="frameCol" value="${b.frameCol}"></label>${b.type==='stage'?`<label>Màu thảm bục <input type="color" data-bdk="carpet" value="${b.carpet||'#1f1f22'}"></label>`:''}
      <label>Vật liệu mặt <select data-bdk="mat">${Object.keys(BD_MATS).map(m=>`<option value="${m}" ${m===b.mat?'selected':''}>${BD_MATS[m]}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" data-bdk="legs" ${b.legs!==false?'checked':''}> Chân đỡ</label></div>`:''}
     <div class="r2"><label class="chk"><input type="checkbox" data-bdk="trueColor" ${b.trueColor!==false?'checked':''}> Hiện đúng màu tệp gốc (không để ánh sáng cảnh làm đổi màu)</label></div>
     ${b.mode!=='flat'&&b.type==='wings'?`<div class="r2"><b>Cánh</b> ${num('wing',b.wing,.1,.3,6,'Rộng mỗi cánh')} ${num('wingAng',b.wingAng,5,0,90,'Góc mở','°')} <label class="chk"><input type="checkbox" data-bdk="span" ${b.span!==false?'checked':''}> Thiết kế trải liền 3 tấm</label>
        ${b.span===false?'<button class="btn sm" data-bdslot="wl">🖼 Thiết kế cánh trái</button><button class="btn sm" data-bdslot="wr">🖼 Thiết kế cánh phải</button>':''}</div>`:''}
     ${b.mode!=='flat'?`<div style="margin-top:6px"><b>Lớp / khối nổi</b> <button class="btn sm" data-bdp="addlayer">＋ Lớp mỏng</button><button class="btn sm" data-bdp="addblock">＋ Khối nổi</button> <button class="btn sm" data-bdp="detect" ${V?'':'disabled'}>🔍 Tách lớp tự động từ thiết kế</button>
       ${(b.layers||[]).map((L,i)=>`<div class="r2" style="border-top:1px solid #8883;padding-top:4px"><b>${esc(L.id)}</b> ${num('L'+i+'.w',L.w,.05,.05,40,'R')}${num('L'+i+'.h',L.h,.05,.05,20,'C')}${num('L'+i+'.x',L.x,.05,-20,20,'X')}${num('L'+i+'.y',L.y,.05,-10,10,'Y')}${num('L'+i+'.z',L.z,.01,0,2,'Cách mặt')}${num('L'+i+'.t',L.t,.005,.003,1,'Dày')}
         ${L.crop&&!L.d?'<label class="chk"><input type="checkbox" data-bdk="L'+i+'.cut" '+(L.cut?'checked':'')+'> Cắt theo hình</label>':''}<button class="btn sm" data-bdslot="${L.id}">🖼 Thiết kế lớp</button><button class="btn sm" data-bdldel="${i}">🗑</button></div>`).join('')}</div><div id="bdDet"></div>`:''}
     <div class="btns" style="margin-top:8px"><button class="btn pri" data-bdslot="face">🖼 THAY THIẾT KẾ BACKDROP</button><button class="btn" data-bdp="dup">⧉ Nhân bản backdrop</button><button class="btn" data-bdp="photo">📷 Xuất ảnh phối cảnh</button><select id="bdRes"><option value="1920x1080">Full HD</option><option value="3840x2160">4K</option></select><button class="btn" data-bdp="del" style="color:#c92a2a">🗑 Xoá backdrop</button></div>
     <p class="note">Kéo để di chuyển, xoay bằng chuột / ô Xoay trên thanh chọn vật. Group/Ungroup: chọn nhiều vật rồi bấm 🔗 Nhóm trên thanh chọn vật.</p>`; };
  const setK=(k,v)=>{ if(/^L\d+\./.test(k)){ const [a,f]=k.split('.'), L=b.layers[+a.slice(1)]; if(L) L[f]=f==='cut'?!!v:+v; } else b[k]=v; };
  md.addEventListener('change',e=>{ const t=e.target, k=t.dataset.bdk; if(!k) return; let v=t.type==='checkbox'?t.checked:t.type==='number'?parseFloat(String(t.value).replace(',','.')):t.value; if(t.type==='number'&&!isFinite(v)) return;
    if(k==='type'){ const T=BD_TYPES[v]; b.type=v; b.mat=T.mat; b.T=T.T; b.frameCol=T.frame; if(v==='stage'){ b.stageH=b.stageH||T.stageH; b.stageD=b.stageD||T.stageD; b.carpet=b.carpet||T.carpet; } if(v==='wings'){ b.wing=b.wing||T.wing; b.wingAng=b.wingAng||T.wingAng; if(b.span==null) b.span=true; } if(T.layers&&!(b.layers||[]).length) b.layers=udxBdNew(v).layers; }
    else setK(k,v); it.place&&it.place.inst.forEach(q=>{ if(k==='W'||k==='H'||k==='T'){ q.sx=q.sy=q.sz=1; } }); udxBdTouch(it,true); draw(); });
  md.addEventListener('click',e=>{ const t=e.target.closest('button'); if(!t) return;
    if(t.dataset.bdk==='mode'){ b.mode=t.dataset.v; udxBdTouch(it,true); draw(); return; }
    if(t.dataset.bdsize){ const [w,h]=t.dataset.bdsize.split('×').map(Number); b.W=w; b.H=h; it.place&&it.place.inst.forEach(q=>{ q.sx=q.sy=q.sz=1; }); udxBdTouch(it,true); draw(); return; }
    if(t.dataset.bdslot){ md.remove(); udxBdDesignModal(it,t.dataset.bdslot); return; }
    if(t.dataset.bdldel){ b.layers.splice(+t.dataset.bdldel,1); udxBdTouch(it,true); draw(); return; }
    const a=t.dataset.bdp; if(!a) return;
    if(a==='close'){ md.remove(); refreshSel(); return; }
    if(a==='fitframe'){ udxBdFitFrame(it); draw(); return; }
    if(a==='addlayer'||a==='addblock'){ b.layers=b.layers||[]; const n=b.layers.length+1; b.layers.push({id:(a==='addblock'?'K':'L')+n+'-'+uid().slice(0,3),d:null,ver:0,fit:'fit',crop:null,bg:'#ffffff',w:Math.min(2,b.W/3),h:Math.min(1,b.H/3),x:0,y:0,z:a==='addblock'?0:.12,t:a==='addblock'?.25:.02,cut:false}); udxBdTouch(it,true); draw(); return; }
    if(a==='detect'){ const P=udxBdDetect(b.face,6); const box=md.querySelector('#bdDet'); if(!P.length){ box.innerHTML='<p class="note">Không tách được vùng nào khác nền – kiểm tra ảnh có nền đồng màu không.</p>'; return; }
      box.innerHTML=`<p class="note">Đề xuất ${P.length} lớp (vùng khác màu nền). Bỏ chọn vùng không muốn, chỉnh sau khi thêm:</p>`+P.map((p,i)=>{ const r=udxBdRegionOnFace(b,p.crop); return `<label class="chk" style="display:block"><input type="checkbox" data-bdpro="${i}" checked> ${p.id}: ${bdf(r.w)} × ${bdf(r.h)} m tại (${bdf(r.x)}, ${bdf(r.y)}) – ${(p.area*100).toFixed(1)}% ảnh</label>`; }).join('')+
        `<label>Kiểu <select id="bdDetKind"><option value="layer">Lớp mỏng cách mặt 8 cm</option><option value="block">Khối nổi dày 20 cm</option></select></label> <label class="chk"><input type="checkbox" id="bdDetCut" checked> Cắt theo hình</label> <button class="btn sm pri" data-bdp="detadd">＋ Thêm các lớp đã chọn</button>`; box._P=P; return; }
    if(a==='detadd'){ const box=md.querySelector('#bdDet'), P=box._P||[], kind=md.querySelector('#bdDetKind').value, cut=md.querySelector('#bdDetCut').checked; b.layers=b.layers||[];
      P.forEach((p,i)=>{ const c=md.querySelector(`[data-bdpro="${i}"]`); if(!c||!c.checked) return; const r=udxBdRegionOnFace(b,p.crop); b.layers.push({id:p.id+'-'+uid().slice(0,3),d:null,ver:0,fit:'crop',crop:p.crop,bg:'#ffffff',w:+r.w.toFixed(3),h:+r.h.toFixed(3),x:+r.x.toFixed(3),y:+r.y.toFixed(3),z:kind==='block'?0:.08,t:kind==='block'?.2:.015,cut,src:'auto'}); });
      udxBdTouch(it,true); draw(); udxToast('Đã tách lớp – chỉnh vị trí, độ sâu từng lớp bên dưới'); return; }
    if(a==='dup'){ md.remove(); udxBdDuplicate(it); return; }
    if(a==='del'){ md.remove(); const i=S.items.indexOf(it); if(i>=0){ S.items.splice(i,1); if(R) R.sel=null; save(); scheduleBuild(true); refreshSel(); } return; }
    if(a==='photo'){ const [w,h]=md.querySelector('#bdRes').value.split('x').map(Number); md.remove(); udxBdPhoto(it,w,h); return; } });
  draw(); return md; }
/* xuất ảnh phối cảnh: đặt camera chính diện chéo nhẹ trước backdrop rồi chụp bằng bộ chụp ảnh của app (Full HD / 4K) */
async function udxBdPhoto(it,w,h){ if(!R) return; ensurePlaced(it); const q=it.place.inst[0], b=it.bd, r=q.r||0, Wt=b.W+(b.type==='wings'?2*(+b.wing||1.6):0)+(b.type==='stage'?1:0), Ht=b.H+(b.type==='stage'?+b.stageH||0:0);
  const dist=Math.max(Wt/(2*Math.tan(.42))*1.15,Ht*1.6); orbit.tx=q.x+Math.sin(r)*1; orbit.tz=q.z+Math.cos(r)*1; orbit.theta=r+.25; orbit.phi=1.38; orbit.r=dist; try{ camUpdate(); }catch(e){}
  const prev=S.photoRes; S.photoRes=w+'x'+h; try{ await snapPhoto(); } finally{ S.photoRes=prev; } }

/* ---------- mặt bằng 2D: tên + Asset ID + ảnh thiết kế thu nhỏ trước mỗi backdrop ---------- */
window.udxVenuePlan=(function(_v){ return function(ctx,X,Z,sc,k){ if(_v) try{ _v.apply(this,arguments); }catch(e){}
  try{ S.items.forEach(it=>{ if(!it.bd||!it.place||(it.place.mode||'day')!==S.mode) return; const b=it.bd; it.place.inst.forEach(q=>{ const W=b.W*(q.sx||1);
      ctx.save(); ctx.translate(X(q.x),Z(q.z)); ctx.rotate(-(q.r||0)); ctx.fillStyle=b.frameCol||'#34373d'; ctx.fillRect(-W/2*sc,-.12*sc,W*sc,.18*sc);
      const V=udxBdVer(b.face); if(V&&V.thumb){ let im=BD.ph['t'+V.key]; if(!im){ im=new Image(); im.src=V.thumb; im.onload=()=>{ try{ plan2dRefresh(); }catch(e){} }; BD.ph['t'+V.key]=im; }
        if(im.complete&&im.naturalWidth){ const tw=Math.min(W*.8,4)*sc, th=tw*im.naturalHeight/im.naturalWidth; ctx.globalAlpha=.95; ctx.drawImage(im,-tw/2,.25*sc,tw,th); ctx.globalAlpha=1; ctx.strokeStyle='#ff7a45'; ctx.lineWidth=1.2*k; ctx.strokeRect(-tw/2,.25*sc,tw,th); } }
      ctx.fillStyle='#fff'; ctx.strokeStyle='#000a'; ctx.lineWidth=3*k; ctx.font=`bold ${Math.max(10,11*k)}px sans-serif`; ctx.textAlign='center'; const t=b.aid+' · '+b.role; ctx.strokeText(t,0,-.35*sc); ctx.fillText(t,0,-.35*sc); ctx.restore(); }); }); }catch(e){ console.warn(e); } }; })(window.udxVenuePlan);
/* ---------- mặt bằng 2D: kéo chuột để DI CHUYỂN đạo cụ / backdrop (trước đây 2D chỉ bấm chọn được) ---------- */
(function(){ let D=null; const toW=(cv,e)=>{ const r=cv.getBoundingClientRect(), dpr=cv.width/r.width; return [((e.clientX-r.left)*dpr-PLAN.tf.ox)/PLAN.tf.sc,((e.clientY-r.top)*dpr-PLAN.tf.oz)/PLAN.tf.sc]; };
  const hitAt=(x,z)=>(PLAN.items||[]).filter(i=>{ const c=Math.cos(i.ry), s=Math.sin(i.ry), dx=x-i.cx, dz=z-i.cz, lx=dx*c-dz*s, lz=dx*s+dz*c; return Math.abs(lx)<=i.w/2&&Math.abs(lz)<=i.d/2; }).sort((a,b)=>a.w*a.d-b.w*b.d)[0];
  document.addEventListener('pointerdown',e=>{ if(e.button!==0||e.shiftKey||(typeof UDX_BOXMODE!=='undefined'&&UDX_BOXMODE)) return; const cv=e.target.closest&&e.target.closest('#plan2d canvas'); if(!cv||!PLAN.tf||!R) return;
    const [x,z]=toW(cv,e), h=hitAt(x,z); if(!h||!h.ref||h.ref.id===undefined) return; const it=S.items.find(i=>i.id===h.ref.id); if(!it||!it.place) return; ensurePlaced(it); const q=it.place.inst[h.ref.k]; if(!q||q.lock) return;
    /* đang chọn nhiều (khoanh vùng / Shift) và vật này nằm trong vùng chọn → kéo cả cụm */
    const grp=(typeof udxSelList==='function'?udxSelList():[]).filter(s=>s.id!==undefined), inGrp=grp.some(s=>s.id===it.id&&s.k===h.ref.k);
    const tg=(inGrp&&grp.length>1?grp:[{id:it.id,k:h.ref.k}]).map(s=>{ const I=S.items.find(i=>i.id===s.id); const Q=I&&I.place&&I.place.inst[s.k]; return Q&&!Q.lock?{Q,x:Q.x,z:Q.z}:null; }).filter(Boolean);
    D={cv,x0:x,z0:z,tg,moved:false,id:it.id,k:h.ref.k}; try{ cv.setPointerCapture(e.pointerId); }catch(_){} },true);
  document.addEventListener('pointermove',e=>{ if(!D) return; const [x,z]=toW(D.cv,e), dx=x-D.x0, dz=z-D.z0; if(!D.moved&&Math.hypot(dx,dz)<.15) return; D.moved=true;
    D.tg.forEach(t=>{ t.Q.x=+(t.x+dx).toFixed(2); t.Q.z=+(t.z+dz).toFixed(2); }); plan2dRefresh(); },true);
  document.addEventListener('pointerup',e=>{ if(!D) return; const d=D; D=null; if(!d.moved) return; d.tg.forEach(t=>{ const I=S.items.find(i=>i.place&&i.place.inst.includes(t.Q)); if(I) PCACHE.delete(I.id); });
    if(d.tg.length===1&&R) R.sel={id:d.id,k:d.k}; save(); scheduleBuild(true); try{ refreshSel(); }catch(_){} window.__udxSwallowClick=Date.now(); },true);
  document.addEventListener('click',e=>{ if(window.__udxSwallowClick&&Date.now()-window.__udxSwallowClick<350&&e.target.closest&&e.target.closest('#plan2d canvas')){ e.stopImmediatePropagation(); } },true); })();
