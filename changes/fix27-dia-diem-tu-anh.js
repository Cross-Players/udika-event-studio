/* ===================== ĐỢT 28 (26/11 20:01 + 20:18) – TẠO ĐỊA ĐIỂM TỪ ẢNH · BẢN VẼ MẶT BẰNG → 3D ===================== */

/* ===================== 26/11 20:01 – TẠO ĐỊA ĐIỂM TỪ ẢNH (ảnh vệ tinh / drone / hiện trường / mặt bằng) =====================
   Dữ liệu dự án: S.venue (trong PKEYS → lưu, hoàn tác/làm lại, chuyển dự án). Ảnh gốc lưu theo khối trong kho (DBX 'modelfiles', khoá venue_<id>_<i>),
   KHÔNG nhét vào dự án (giữ dự án nhẹ, lịch sử hoàn tác không phình).
   Toạ độ: mọi vùng lưu theo PIXEL của ảnh đã xử lý (xoay → hiệu chỉnh phối cảnh → cắt). Đổi tỷ lệ thì mọi kích thước mét tự cập nhật.
   Gốc toạ độ địa phương = tâm khung bao ranh giới (chưa có ranh giới: tâm ảnh); x sang phải, z xuống dưới ảnh (= phía trước sân), đơn vị mét.
   Đối tượng địa điểm là "vật cố định" riêng (fx 'v:<id>') → chọn, kéo, xoay, đổi cỡ, xoá, nhân bản, ẩn, đề xuất tháo dỡ… như vật khác. */
if(!PKEYS.includes('venue')) PKEYS.push('venue');
var VEN={img:null,proc:null,clean:null,ver:0,key:'',loading:null,protos:{},noPersist:false};
const VT={
  building:{n:'Nhà / công trình',c:'#e2574c',h:7,geo:'poly'},
  ground:{n:'Sân / bãi',c:'#c9a66b',h:0,geo:'poly'},
  road:{n:'Đường đi',c:'#7d8590',h:0,geo:'poly'},
  tree:{n:'Cây',c:'#2f9e44',h:8,geo:'circle'},
  fence:{n:'Hàng rào',c:'#b08a4a',h:1.6,geo:'line'},
  wall:{n:'Tường',c:'#9c8f80',h:2.4,geo:'line'},
  stair:{n:'Bậc thang',c:'#c084fc',h:0.9,geo:'poly'},
  landscape:{n:'Bồn hoa / thảm cỏ',c:'#74c069',h:0.3,geo:'poly'},
  other:{n:'Vật cản khác',c:'#f59f00',h:1.5,geo:'poly'}};
const VSOLID={building:1,tree:1,fence:1,wall:1,stair:1,other:1};
const VSTAT={none:['Chưa xác minh kích thước','#c92a2a'],single:['Đã căn 1 cặp – chưa kiểm chứng chéo','#e67700'],conflict:['Các số đo lệch nhau – cần kiểm tra','#c92a2a'],verified:['Đã xác minh kích thước','#2b8a3e']};
const vOn=()=>!!(S.venue&&S.venue.on&&S.venue.img&&VEN.proc);
const vObj=id=>S.venue&&S.venue.objs.find(o=>o.id===id);
function vNewId(){ const d=new Date(), p=n=>String(n).padStart(2,'0'); return 'DD-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+Math.random().toString(36).slice(2,6).toUpperCase(); }

/* ---------- ảnh: nạp, lưu theo khối, xử lý (xoay / phối cảnh / cắt) ---------- */
function vLoadImage(src){ return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>rej(new Error('Không đọc được ảnh')); im.src=src; }); }
async function vImport(dataURL,name,meta){ const im=await vLoadImage(dataURL); const M=4096, f=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight));
  const c=document.createElement('canvas'); c.width=Math.round(im.naturalWidth*f); c.height=Math.round(im.naturalHeight*f); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height);
  const url=c.toDataURL('image/jpeg',.92); const id=(S.venue&&S.venue.id)||vNewId(), key='venue_'+id+'_'+Date.now().toString(36);
  const src=(meta&&meta.src)||(/google/i.test(name||'')?'google':'');
  S.venue={id,name:(meta&&meta.name)||(S.project.place||'Địa điểm mới'),v:1,on:true,created:Date.now(),appv:typeof APP_VERSION!=='undefined'?APP_VERSION:'',
    img:{key,w:c.width,h:c.height,origW:im.naturalWidth,origH:im.naturalHeight,file:name||'',chunks:0},
    lic:{src:src||'user',note:''},rot:0,crop:null,persp:null,cal:{pairs:[],est:80},bnd:[],objs:[],view:'3dp',ghost:true};
  VEN.img=c; VEN.url=url; VEN.imgKey=key; VEN.mem=VEN.mem||{}; VEN.mem[key]=url; await vPersistImage(); vProcess(); return S.venue; }
async function vPersistImage(){ const v=S.venue; if(!v||!VEN.url) return false; if(VEN.noPersist||typeof DBX==='undefined'||!DBX){ v.img.chunks=0; v.img.mem=1; return false; }
  const str=VEN.url, n=Math.ceil(str.length/CHUNK); for(let i=0;i<n;i++) await DBX.collection('modelfiles').doc(v.img.key+'_'+i).set({d:str.slice(i*CHUNK,(i+1)*CHUNK)}); v.img.chunks=n; delete v.img.mem; return true; }
async function vEnsureImage(){ const v=S.venue; if(!v||!v.img) return false; if(VEN.img&&VEN.imgKey===v.img.key){ if(!VEN.proc) vProcess(); return true; }
  if(VEN.loading&&VEN.loadingKey===v.img.key) return VEN.loading;
  VEN.loadingKey=v.img.key; const pr=(async()=>{ try{ let s=''; if(VEN.mem&&VEN.mem[v.img.key]) s=VEN.mem[v.img.key];
      else { if(!DBX||!v.img.chunks) return false; for(let i=0;i<v.img.chunks;i++){ /* kho có thể chưa sẵn sàng ngay lúc mở trang → chờ tối đa 2,5 s rồi thử lại sau 0,7 s */ const sn=await Promise.race([DBX.collection('modelfiles').doc(v.img.key+'_'+i).get(),new Promise(r=>setTimeout(()=>r(null),2500))]); if(!sn||!sn.exists) return false; s+=sn.data().d; } }
      const im=await vLoadImage(s); const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; c.getContext('2d').drawImage(im,0,0);
      if(!S.venue||S.venue.img.key!==v.img.key) return false; VEN.img=c; VEN.url=s; VEN.imgKey=v.img.key; vProcess(); invalidateEnv(); return true; }
    catch(e){ console.warn('venue img',e); return false; } })();
  /* gán trước rồi mới gỡ (nhánh trả về ngay khi kho chưa sẵn sàng không được để lại cờ 'đang tải' vĩnh viễn) */ VEN.loading=pr; pr.finally(()=>{ if(VEN.loading===pr) VEN.loading=null; }); return pr; }
/* ma trận 3×3 (DLT 4 điểm) */
function vHomog(src,dst){ const A=[],b=[]; for(let i=0;i<4;i++){ const [x,y]=src[i],[u,v]=dst[i]; A.push([x,y,1,0,0,0,-u*x,-u*y]); b.push(u); A.push([0,0,0,x,y,1,-v*x,-v*y]); b.push(v); }
  const n=8; for(let c=0;c<n;c++){ let p=c; for(let r=c+1;r<n;r++) if(Math.abs(A[r][c])>Math.abs(A[p][c])) p=r; [A[c],A[p]]=[A[p],A[c]]; [b[c],b[p]]=[b[p],b[c]];
    for(let r=0;r<n;r++){ if(r===c) continue; const f=A[r][c]/A[c][c]; for(let k=c;k<n;k++) A[r][k]-=f*A[c][k]; b[r]-=f*b[c]; } }
  const h=b.map((v,i)=>v/A[i][i]); return [h[0],h[1],h[2],h[3],h[4],h[5],h[6],h[7],1]; }
const vApplyH=(H,x,y)=>{ const w=H[6]*x+H[7]*y+H[8]; return [(H[0]*x+H[1]*y+H[2])/w,(H[3]*x+H[4]*y+H[5])/w]; };
function vInvH(H){ const [a,b,c,d,e,f,g,h,i]=H, A=e*i-f*h, B=-(d*i-f*g), C=d*h-e*g, det=a*A+b*B+c*C;
  return [A/det,-(b*i-c*h)/det,(b*f-c*e)/det,B/det,(a*i-c*g)/det,-(a*f-c*d)/det,C/det,-(a*h-b*g)/det,(a*e-b*d)/det]; }
/* ảnh đã xoay (bước 1) */
function vRotated(){ const v=S.venue, im=VEN.img, a=(v.rot||0)*PI/180, c=Math.abs(Math.cos(a)), s=Math.abs(Math.sin(a));
  const W=Math.round(im.width*c+im.height*s), H=Math.round(im.width*s+im.height*c); const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
  x.fillStyle='#d9d9d9'; x.fillRect(0,0,W,H); x.translate(W/2,H/2); x.rotate(a); x.drawImage(im,-im.width/2,-im.height/2); return cv; }
/* hiệu chỉnh phối cảnh: 4 góc của một hình chữ nhật thật W×L (m) → ảnh trực giao; mật độ điểm ảnh giữ gần như cũ */
function vWarp(src,P){ const q=P.q, sideW=(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])+Math.hypot(q[2][0]-q[3][0],q[2][1]-q[3][1]))/2, ppm=Math.max(2,sideW/P.W);
  const rect=[[0,0],[P.W*ppm,0],[P.W*ppm,P.L*ppm],[0,P.L*ppm]], H=vHomog(q,rect), cs=[[0,0],[src.width,0],[src.width,src.height],[0,src.height]].map(p=>vApplyH(H,p[0],p[1]));
  const lim=Math.max(P.W,P.L)*ppm*3; let x0=Math.max(-lim,Math.min(...cs.map(p=>p[0]))), x1=Math.min(lim+P.W*ppm,Math.max(...cs.map(p=>p[0]))), y0=Math.max(-lim,Math.min(...cs.map(p=>p[1]))), y1=Math.min(lim+P.L*ppm,Math.max(...cs.map(p=>p[1])));
  let W=Math.round(x1-x0), Hh=Math.round(y1-y0), k=Math.min(1,4096/Math.max(W,Hh)); W=Math.max(8,Math.round(W*k)); Hh=Math.max(8,Math.round(Hh*k));
  const Hi=vInvH(H), sd=src.getContext('2d').getImageData(0,0,src.width,src.height).data, out=document.createElement('canvas'); out.width=W; out.height=Hh; const ox=out.getContext('2d'), od=ox.createImageData(W,Hh), D=od.data, sw=src.width, sh=src.height;
  for(let y=0;y<Hh;y++) for(let x=0;x<W;x++){ const [u,v]=vApplyH(Hi,x/k+x0,y/k+y0), o=(y*W+x)*4; if(u<0||v<0||u>=sw-1||v>=sh-1){ D[o]=D[o+1]=D[o+2]=217; D[o+3]=255; continue; }
    const iu=u|0, iv=v|0, fu=u-iu, fv=v-iv, i00=(iv*sw+iu)*4, i10=i00+4, i01=i00+sw*4, i11=i01+4; for(let c=0;c<3;c++) D[o+c]=(sd[i00+c]*(1-fu)+sd[i10+c]*fu)*(1-fv)+(sd[i01+c]*(1-fu)+sd[i11+c]*fu)*fv; D[o+3]=255; }
  ox.putImageData(od,0,0); return {cv:out,mpp:1/(ppm*k)}; }
function vProcess(){ const v=S.venue; if(!v||!VEN.img) return; let cv=vRotated(); VEN.pmpp=0;
  if(v.persp&&v.persp.q&&v.persp.q.length===4&&v.persp.W>0&&v.persp.L>0){ try{ const r=vWarp(cv,v.persp); cv=r.cv; VEN.pmpp=r.mpp; }catch(e){ console.warn('persp',e); } }
  if(v.crop){ const [x,y,w,h]=v.crop.map(Math.round); if(w>8&&h>8){ const c2=document.createElement('canvas'); c2.width=w; c2.height=h; c2.getContext('2d').drawImage(cv,-x,-y); cv=c2; } }
  VEN.proc=cv; VEN.ver++; vClean(); }

/* ---------- tỷ lệ: nhiều cặp điểm + kiểm tra sai số ---------- */
function vCal(){ const v=S.venue; if(!v) return {mpp:.1,status:'none',err:null,n:0}; const P=(v.cal&&v.cal.pairs||[]).filter(p=>p.m>0&&Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1])>4);
  const ms=P.map(p=>({k:p.m/Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1]),L:Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1])}));
  if(VEN.pmpp) ms.push({k:VEN.pmpp,L:1e3,persp:1});
  if(!ms.length){ const W=(VEN.proc&&VEN.proc.width)||1000; return {mpp:(v.cal&&v.cal.est||80)/W,status:'none',err:null,n:0}; }
  const sL=ms.reduce((a,m)=>a+m.L,0), mpp=ms.reduce((a,m)=>a+m.k*m.L,0)/sL, err=ms.length>1?Math.max(...ms.map(m=>Math.abs(m.k-mpp)/mpp))*100:null;
  return {mpp,status:ms.length<2?'single':err<=3?'verified':'conflict',err,n:ms.length,each:ms.map(m=>m.k)}; }
const vMpp=()=>vCal().mpp;
function vOrigin(){ const v=S.venue; if(v&&v.bnd&&v.bnd.length>=3){ const xs=v.bnd.map(p=>p[0]), ys=v.bnd.map(p=>p[1]); return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2]; } const P=VEN.proc; return P?[P.width/2,P.height/2]:[0,0]; }
function vToM(p){ const m=vMpp(), o=vOrigin(); return [(p[0]-o[0])*m,(p[1]-o[1])*m]; }
function vFromM(x,z){ const m=vMpp(), o=vOrigin(); return [x/m+o[0],z/m+o[1]]; }
function vPolyArea(P){ let a=0; for(let i=0;i<P.length;i++){ const p=P[i], q=P[(i+1)%P.length]; a+=p[0]*q[1]-q[0]*p[1]; } return Math.abs(a)/2; }
/* đa giác (mét, toạ độ địa phương, CHƯA áp dụng di chuyển 3D) của một đối tượng */
function vObjPolyBase(o){ const m=vMpp();
  if(o.t==='tree'){ const c=vToM(o.c), r=o.r*m, out=[]; for(let i=0;i<16;i++){ const a=i/16*PI*2; out.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]); } return out; }
  if(VT[o.t]&&VT[o.t].geo==='line'){ const w=Math.max(.15,o.w||(o.t==='wall'?.22:.12)), P=o.pts.map(vToM), L=[], Rr=[]; for(let i=0;i<P.length;i++){ const a=P[Math.max(0,i-1)], b=P[Math.min(P.length-1,i+1)], dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz)||1, nx=-dz/l*w/2, nz=dx/l*w/2; L.push([P[i][0]+nx,P[i][1]+nz]); Rr.push([P[i][0]-nx,P[i][1]-nz]); } return L.concat(Rr.reverse()); }
  return o.pts.map(vToM); }
function vObjCenter(o){ const P=vObjPolyBase(o), xs=P.map(p=>p[0]), zs=P.map(p=>p[1]); return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]; }
/* đa giác sau khi đã kéo/xoay/đổi cỡ trong 3D (S.fx['v:id']) */
function vObjPoly(o){ const P=vObjPolyBase(o), c=vObjCenter(o), st=(S.fx&&S.fx['v:'+o.id])||{}, r=st.r||0, cs=Math.cos(r), sn=Math.sin(r), sx=st.sx||1, sz=st.sz||1, X=st.x??c[0], Z=st.z??c[1];
  return P.map(([x,z])=>{ const lx=(x-c[0])*sx, lz=(z-c[1])*sz; return [X+lx*cs+lz*sn,Z-lx*sn+lz*cs]; }); }
const vObjH=o=>(o.h??VT[o.t].h)*(((S.fx&&S.fx['v:'+o.id])||{}).sy||1);
function vBndM(){ const v=S.venue; return v&&v.bnd&&v.bnd.length>=3?v.bnd.map(vToM):null; }
/* mặt sân của dự án = khung bao ranh giới (để lưới, khu tập kết, xếp trạm… nằm trong địa điểm) */
function vFitSite(){ const B=vBndM(); let w,d; if(B){ const xs=B.map(p=>p[0]), zs=B.map(p=>p[1]); w=Math.max(...xs)-Math.min(...xs); d=Math.max(...zs)-Math.min(...zs); } else { const m=vMpp(); w=VEN.proc.width*m; d=VEN.proc.height*m; }
  S.site.w=Math.max(10,Math.round(w)); S.site.d=Math.max(10,Math.round(d)); }

/* ---------- nền đất đã "dọn": vùng nhà / cây / vật cản được tô bằng màu nền quanh nó → xoá cây, tháo nhà thì thấy mặt đất, không còn hình cây dán trên nền ---------- */
function vClean(){ const P=VEN.proc; if(!P||!S.venue) return; const W=P.width, H=P.height, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(P,0,0);
  const sd=x.getImageData(0,0,W,H).data, samp=(pts)=>{ const R=[],G=[],B=[]; pts.forEach(([px,py])=>{ px|=0; py|=0; if(px<0||py<0||px>=W||py>=H) return; const i=(py*W+px)*4; R.push(sd[i]); G.push(sd[i+1]); B.push(sd[i+2]); }); const md=a=>{ a.sort((p,q)=>p-q); return a.length?a[a.length>>1]:180; }; return [md(R),md(G),md(B)]; };
  const ring=(poly,grow)=>{ const cx=poly.reduce((a,p)=>a+p[0],0)/poly.length, cy=poly.reduce((a,p)=>a+p[1],0)/poly.length, out=[]; for(let i=0;i<poly.length;i++){ const a=poly[i], b=poly[(i+1)%poly.length]; for(let t=0;t<1;t+=.1){ const px=a[0]+(b[0]-a[0])*t, py=a[1]+(b[1]-a[1])*t, dx=px-cx, dy=py-cy, l=Math.hypot(dx,dy)||1; out.push([px+dx/l*grow,py+dy/l*grow]); } } return out; };
  const noise=(col)=>{ const t=document.createElement('canvas'); t.width=t.height=64; const g=t.getContext('2d'), id=g.createImageData(64,64); for(let i=0;i<64*64;i++){ const n=(Math.random()-.5)*16; id.data[i*4]=col[0]+n; id.data[i*4+1]=col[1]+n; id.data[i*4+2]=col[2]+n; id.data[i*4+3]=255; } g.putImageData(id,0,0); return x.createPattern(t,'repeat'); };
  S.venue.objs.filter(o=>VSOLID[o.t]&&o.t!=='fence'&&o.t!=='wall').forEach(o=>{ let poly; if(o.t==='tree'){ poly=[]; for(let i=0;i<20;i++){ const a=i/20*PI*2; poly.push([o.c[0]+Math.cos(a)*o.r*1.08,o.c[1]+Math.sin(a)*o.r*1.08]); } } else poly=o.pts; if(!poly||poly.length<3) return;
    const col=samp(ring(poly,6)); x.save(); x.fillStyle=noise(col); x.beginPath(); poly.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.lineWidth=5; x.strokeStyle=x.fillStyle; x.fill(); x.stroke(); x.restore(); });
  VEN.clean=c; }

/* ---------- nhận diện tự động (đề xuất – người dùng duyệt / sửa từng vùng) ----------
   Ảnh thu nhỏ ≤ 640 px. Thực vật: G vượt R rõ, đủ bão hoà, không quá lam (ảnh vệ tinh thường ngả xanh lam nên không dùng ExG thuần). Tán cây = thực vật tối hoặc nhiều vân (độ lệch chuẩn cục bộ cao); cỏ = thực vật sáng, mịn.
   Từng cây: biến đổi khoảng cách trên mặt nạ tán → cực đại cục bộ → vòng tròn (tán liền thì tách thành nhiều cây).
   Mái nhà / đường / sân: phân cụm màu (k-means) + vùng liên thông; đặc trưng: diện tích (m²), độ đặc (so với hình chữ nhật bao xoay theo trục chính),
   độ dài/rộng, độ bão hoà màu, độ đều màu. Mái → hình chữ nhật xoay; đường → đường viền rút gọn. Bóng đổ tối, ít màu → bỏ qua. */
function vDetect(opt){ opt=opt||{}; const P=VEN.proc; if(!P) return {objs:[]}; const f=Math.min(1,640/Math.max(P.width,P.height)), W=Math.max(8,Math.round(P.width*f)), H=Math.max(8,Math.round(P.height*f)), N=W*H;
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(P,0,0,W,H); const d=x.getImageData(0,0,W,H).data;
  const mppS=vMpp()/f, m2=mppS*mppS; const lum=new Float32Array(N), sat=new Float32Array(N), exg=new Float32Array(N), R=new Uint8Array(N), G=new Uint8Array(N), B=new Uint8Array(N);
  for(let i=0;i<N;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2]; R[i]=r; G[i]=g; B[i]=b; const mx=Math.max(r,g,b), mn=Math.min(r,g,b); lum[i]=.299*r+.587*g+.114*b; sat[i]=mx?(mx-mn)/mx:0; exg[i]=2*g-r-b; }
  /* độ lệch chuẩn cục bộ 5×5 bằng ảnh tích phân */
  const I1=new Float64Array((W+1)*(H+1)), I2=new Float64Array((W+1)*(H+1)); for(let y=0;y<H;y++){ let s1=0,s2=0; for(let x2=0;x2<W;x2++){ const v=lum[y*W+x2]; s1+=v; s2+=v*v; I1[(y+1)*(W+1)+x2+1]=I1[y*(W+1)+x2+1]+s1; I2[(y+1)*(W+1)+x2+1]=I2[y*(W+1)+x2+1]+s2; } }
  const std=new Float32Array(N), rr=2; for(let y=0;y<H;y++) for(let x2=0;x2<W;x2++){ const a=Math.max(0,x2-rr), b2=Math.max(0,y-rr), cc=Math.min(W,x2+rr+1), dd=Math.min(H,y+rr+1), n=(cc-a)*(dd-b2), k=(y2,x3)=>y2*(W+1)+x3;
    const s1=I1[k(dd,cc)]-I1[k(b2,cc)]-I1[k(dd,a)]+I1[k(b2,a)], s2=I2[k(dd,cc)]-I2[k(b2,cc)]-I2[k(dd,a)]+I2[k(b2,a)]; std[y*W+x2]=Math.sqrt(Math.max(0,s2/n-(s1/n)*(s1/n))); }
  const veg=new Uint8Array(N); for(let i=0;i<N;i++) veg[i]=(G[i]-R[i]>14&&sat[i]>.18&&B[i]<G[i]*1.55)?1:0;   /* ảnh vệ tinh hay ngả xanh lam: tán cây có G>R rõ, B có thể > G */
  const vl=[]; for(let i=0;i<N;i+=3) if(veg[i]) vl.push(lum[i]); vl.sort((a,b)=>a-b); const vMed=vl.length?vl[vl.length>>1]:100;
  let tree=new Uint8Array(N); for(let i=0;i<N;i++) tree[i]=veg[i]&&(lum[i]<vMed*1.02||std[i]>9)?1:0;
  const morph=(M,er)=>{ const o=new Uint8Array(N); for(let y=0;y<H;y++) for(let x2=0;x2<W;x2++){ let v=er?1:0; for(let dy=-1;dy<=1&&(er?v:!v);dy++) for(let dx=-1;dx<=1;dx++){ const yy=y+dy, xx=x2+dx; const m=(yy<0||xx<0||yy>=H||xx>=W)?(er?1:0):M[yy*W+xx]; if(er&&!m){ v=0; break; } if(!er&&m){ v=1; break; } } o[y*W+x2]=v; } return o; };
  tree=morph(morph(morph(morph(tree,1),0),0),1);   /* mở rồi đóng: bỏ chấm lẻ, lấp lỗ nhỏ trong tán */
  /* biến đổi khoảng cách (chamfer 3-4) */
  const DT=new Float32Array(N); for(let i=0;i<N;i++) DT[i]=tree[i]?1e6:0;
  for(let y=0;y<H;y++) for(let x2=0;x2<W;x2++){ const i=y*W+x2; if(!DT[i]) continue; let v=DT[i]; if(x2>0) v=Math.min(v,DT[i-1]+3); else v=Math.min(v,3); if(y>0){ v=Math.min(v,DT[i-W]+3); if(x2>0) v=Math.min(v,DT[i-W-1]+4); if(x2<W-1) v=Math.min(v,DT[i-W+1]+4); } else v=Math.min(v,3); DT[i]=v; }
  for(let y=H-1;y>=0;y--) for(let x2=W-1;x2>=0;x2--){ const i=y*W+x2; if(!DT[i]) continue; let v=DT[i]; if(x2<W-1) v=Math.min(v,DT[i+1]+3); else v=Math.min(v,3); if(y<H-1){ v=Math.min(v,DT[i+W]+3); if(x2<W-1) v=Math.min(v,DT[i+W+1]+4); if(x2>0) v=Math.min(v,DT[i+W-1]+4); } else v=Math.min(v,3); DT[i]=v; }
  /* xếp tán: cực đại cục bộ trước (cây đứng riêng), rồi lấp kín vùng tán liền bằng các tán bán kính ≤ rMax (rừng / hàng cây rậm) */
  const rMin=Math.max(1.5,1.3/mppS), rMax=Math.max(rMin+1,(opt.rMax||4.5)/mppS), cand=[];
  for(let y=1;y<H-1;y++) for(let x2=1;x2<W-1;x2++){ const i=y*W+x2, v=DT[i]/3; if(v<rMin) continue; let mx=true; for(let dy=-1;dy<=1&&mx;dy++) for(let dx=-1;dx<=1;dx++) if((dx||dy)&&DT[i+dy*W+dx]>DT[i]){ mx=false; break; } cand.push([x2,y,Math.min(v,rMax),mx?1:0,v]); }
  cand.sort((a,b)=>b[3]-a[3]||b[2]-a[2]||b[4]-a[4]); const trees=[], grid=new Map(), gs=Math.ceil(rMax*2), gk=(x2,y)=>((x2/gs)|0)+','+((y/gs)|0);
  for(const t of cand){ let bad=false; const gx=(t[0]/gs)|0, gy=(t[1]/gs)|0; for(let a2=-1;a2<=1&&!bad;a2++) for(let b2=-1;b2<=1&&!bad;b2++){ const L=grid.get((gx+a2)+','+(gy+b2)); if(L) for(const q of L){ if(Math.hypot(q[0]-t[0],q[1]-t[1])<(q[2]+t[2])*.72){ bad=true; break; } } }
    if(bad) continue; trees.push(t); const k=gk(t[0],t[1]); if(!grid.has(k)) grid.set(k,[]); grid.get(k).push(t); if(trees.length>=(opt.maxTrees||160)) break; }
  /* vùng không phải thực vật: k-means màu trên điểm mẫu */
  const K=opt.k||6, smp=[]; for(let i=0;i<N;i+=7) if(!veg[i]) smp.push(i); let C=[]; for(let k=0;k<K;k++){ const i=smp[Math.floor((k+.5)/K*smp.length)]||0; C.push([R[i],G[i],B[i]]); }
  for(let it=0;it<8;it++){ const acc=C.map(()=>[0,0,0,0]); smp.forEach(i=>{ let bk=0,bd=1e9; C.forEach((c2,k)=>{ const e=(R[i]-c2[0])**2+(G[i]-c2[1])**2+(B[i]-c2[2])**2; if(e<bd){ bd=e; bk=k; } }); const a=acc[bk]; a[0]+=R[i]; a[1]+=G[i]; a[2]+=B[i]; a[3]++; }); C=C.map((c2,k)=>acc[k][3]?[acc[k][0]/acc[k][3],acc[k][1]/acc[k][3],acc[k][2]/acc[k][3]]:c2); }
  const lab=new Int8Array(N).fill(-1); for(let i=0;i<N;i++){ if(veg[i]) continue; let bk=0,bd=1e9; C.forEach((c2,k)=>{ const e=(R[i]-c2[0])**2+(G[i]-c2[1])**2+(B[i]-c2[2])**2; if(e<bd){ bd=e; bk=k; } }); lab[i]=bk; }
  /* làm mượt nhãn 3×3 (đa số) */
  const lab2=new Int8Array(N); for(let y=0;y<H;y++) for(let x2=0;x2<W;x2++){ const i=y*W+x2; if(lab[i]<0){ lab2[i]=-1; continue; } const cnt=new Array(K).fill(0); for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const yy=y+dy, xx=x2+dx; if(yy<0||xx<0||yy>=H||xx>=W) continue; const l=lab[yy*W+xx]; if(l>=0) cnt[l]++; } let bk=lab[i]; cnt.forEach((n,k)=>{ if(n>cnt[bk]) bk=k; }); lab2[i]=bk; }
  /* vùng liên thông theo nhãn */
  const comp=new Int32Array(N).fill(-1), comps=[]; const qx=new Int32Array(N);
  for(let s=0;s<N;s++){ if(lab2[s]<0||comp[s]>=0) continue; const L=lab2[s], id=comps.length; let qh=0,qt=0; qx[qt++]=s; comp[s]=id; const px=[];
    while(qh<qt){ const i=qx[qh++]; px.push(i); const y=(i/W)|0, x2=i-y*W; if(x2>0&&comp[i-1]<0&&lab2[i-1]===L){ comp[i-1]=id; qx[qt++]=i-1; } if(x2<W-1&&comp[i+1]<0&&lab2[i+1]===L){ comp[i+1]=id; qx[qt++]=i+1; } if(y>0&&comp[i-W]<0&&lab2[i-W]===L){ comp[i-W]=id; qx[qt++]=i-W; } if(y<H-1&&comp[i+W]<0&&lab2[i+W]===L){ comp[i+W]=id; qx[qt++]=i+W; } }
    comps.push({L,px}); }
  const feat=cp=>{ const n=cp.px.length; let sx=0,sy=0,ss=0,sl=0,sl2=0,edge=0; cp.px.forEach(i=>{ const y=(i/W)|0, x2=i-y*W; sx+=x2; sy+=y; ss+=sat[i]; sl+=lum[i]; sl2+=lum[i]*lum[i]; if(x2===0||y===0||x2===W-1||y===H-1) edge++; });
    const mx=sx/n, my=sy/n; let cxx=0,cyy=0,cxy=0; cp.px.forEach(i=>{ const y=(i/W)|0, x2=i-y*W, dx=x2-mx, dy=y-my; cxx+=dx*dx; cyy+=dy*dy; cxy+=dx*dy; }); const a=.5*Math.atan2(2*cxy,cxx-cyy), ca=Math.cos(a), sa=Math.sin(a);
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9; cp.px.forEach(i=>{ const y=(i/W)|0, x2=i-y*W, u=(x2-mx)*ca+(y-my)*sa, v=-(x2-mx)*sa+(y-my)*ca; if(u<u0)u0=u; if(u>u1)u1=u; if(v<v0)v0=v; if(v>v1)v1=v; });
    const L1=u1-u0+1, L2=v1-v0+1, uc=(u0+u1)/2, vc=(v0+v1)/2, cxp=mx+uc*ca-vc*sa, cyp=my+uc*sa+vc*ca;
    const rect=[[-L1/2,-L2/2],[L1/2,-L2/2],[L1/2,L2/2],[-L1/2,L2/2]].map(([u,v])=>[cxp+u*ca-v*sa,cyp+u*sa+v*ca]);
    return {n,area:n*m2,fill:n/(L1*L2),elong:Math.max(L1,L2)/Math.max(1,Math.min(L1,L2)),sat:ss/n,lum:sl/n,lstd:Math.sqrt(Math.max(0,sl2/n-(sl/n)**2)),edge:edge/n,rect,ang:a,L1,L2}; };
  const trace=cp=>{ /* đường viền ngoài (Moore) + rút gọn Douglas–Peucker */ const id=comps.indexOf(cp), inC=(x2,y)=>x2>=0&&y>=0&&x2<W&&y<H&&comp[y*W+x2]===id; let s=cp.px.reduce((m,i)=>i<m?i:m,N); let sx=s%W, sy=(s/W)|0;
    const dirs=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]], out=[[sx,sy]]; let cx=sx, cy=sy, dir=7, guard=0;
    do{ let found=false; for(let k=0;k<8;k++){ const nd=(dir+6+k)%8, nx=cx+dirs[nd][0], ny=cy+dirs[nd][1]; if(inC(nx,ny)){ cx=nx; cy=ny; dir=nd; found=true; break; } } if(!found) break; out.push([cx,cy]); }while((cx!==sx||cy!==sy)&&++guard<20000);
    const dp=(pts,eps)=>{ if(pts.length<3) return pts; let dm=0, ix=0; const a=pts[0], b=pts[pts.length-1], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1; for(let i=1;i<pts.length-1;i++){ const dd=Math.abs((b[0]-a[0])*(a[1]-pts[i][1])-(a[0]-pts[i][0])*(b[1]-a[1]))/L; if(dd>dm){ dm=dd; ix=i; } } return dm>eps?dp(pts.slice(0,ix+1),eps).slice(0,-1).concat(dp(pts.slice(ix),eps)):[a,b]; };
    const h=out.length>>1; return dp(out.slice(0,h+1),1.6).slice(0,-1).concat(dp(out.slice(h),1.6)).slice(0,-1); };
  const res=[], blds=[];
  comps.forEach(cp=>{ if(cp.px.length<12) return; const F=feat(cp); if(F.area<8) return;
    if(F.lum<60&&F.sat<.3) return;                         /* bóng đổ */
    if(F.edge>.25&&F.area>.25*N*m2) return;                /* nền lớn tràn mép ảnh = sân / bãi chung, không phải vật */
    const roadLike=F.sat<.2&&F.elong>5&&Math.min(F.L1,F.L2)*mppS>=2.5&&F.area>60;
    if(roadLike){ const poly=trace(cp); if(poly.length>=3) res.push({t:'road',pts:poly.map(p=>[p[0]/f,p[1]/f]),conf:.5,why:`màu xám, dài/hẹp ${F.elong.toFixed(1)}`}); return; }
    if(F.fill>.6&&F.elong<7&&F.area>=12&&F.area<12000&&(F.sat>.16||F.lstd<24)) blds.push({F,cp});
  });
  /* gộp các mảng mái liền nhau (mái 2 mặt sáng/tối khác màu) */
  const touch=(a,b)=>{ const s=new Set(a.cp.px); let t=0; for(const i of b.cp.px){ if(s.has(i-1)||s.has(i+1)||s.has(i-W)||s.has(i+W)){ if(++t>8) return true; } } return false; };
  const used=new Set(); blds.sort((a,b)=>b.F.area-a.F.area).forEach((b0,i)=>{ if(used.has(i)) return; let grp=[b0]; used.add(i);
    blds.forEach((b1,j)=>{ if(used.has(j)) return; if(grp.some(g=>touch(g,b1))){ const all={px:[].concat(...grp.map(g=>g.cp.px),b1.cp.px)}; const F2=feat(all); if(F2.fill>.68){ grp.push(b1); used.add(j); } } });
    const F=grp.length>1?feat({px:[].concat(...grp.map(g=>g.cp.px))}):b0.F; res.push({t:'building',pts:F.rect.map(p=>[p[0]/f,p[1]/f]),conf:Math.min(.9,.45+F.fill*.4),why:`mái ${F.L1*mppS|0}×${F.L2*mppS|0} m, đặc ${Math.round(F.fill*100)}%`}); });
  trees.forEach(t=>res.push({t:'tree',c:[t[0]/f,t[1]/f],r:t[2]/f,conf:.6,why:'tán cây'}));
  return {objs:res,stats:{W,H,mpp:mppS,trees:trees.length,buildings:res.filter(o=>o.t==='building').length,roads:res.filter(o=>o.t==='road').length}}; }
function vApplyDetect(r,replace){ const v=S.venue; if(replace) v.objs=v.objs.filter(o=>o.src!=='auto'); const B=v.bnd&&v.bnd.length>=3?v.bnd:null;
  const inB=p=>{ if(!B) return true; let c=false; for(let i=0,j=B.length-1;i<B.length;j=i++){ const a=B[i], b=B[j]; if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]) c=!c; } return c; };
  const m=vMpp(); let n=0; r.objs.forEach(o=>{ const cen=o.c||[o.pts.reduce((a,p)=>a+p[0],0)/o.pts.length,o.pts.reduce((a,p)=>a+p[1],0)/o.pts.length]; if(B&&!inB(cen)&&!o.keepOut) { if(!opt_keepOutside()) return; }
    const ob={id:'v'+uid(),t:o.t,src:'auto',ok:false,conf:o.conf,why:o.why,hs:'est'}; if(o.t==='tree'){ ob.c=o.c; ob.r=o.r; ob.h=+Math.min(18,Math.max(3,o.r*m*2.2)).toFixed(1); } else { ob.pts=o.pts; ob.h=VT[o.t].h; } if(o.col) ob.col=o.col;
    v.objs.push(ob); n++; }); vClean(); return n; }
function opt_keepOutside(){ return !!(S.venue&&S.venue.detOut); }

/* ---------- dựng 3D ---------- */
function vTex(cv){ const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; try{ t.anisotropy=Math.min(16,R.renderer.capabilities.getMaxAnisotropy()); }catch(e){ t.anisotropy=8; } t.needsUpdate=true; return t; }
function vTexOf(kind){ const k=kind+VEN.ver; if(VEN['t_'+kind]&&VEN['tk_'+kind]===k) return VEN['t_'+kind]; const t=vTex(kind==='clean'?VEN.clean:VEN.proc); VEN['t_'+kind]=t; VEN['tk_'+kind]=k; return t; }
/* gán UV theo toạ độ ảnh cho các đỉnh (x,z thế giới) */
function vUVs(geo,g0){ const P=geo.attributes.position, m=vMpp(), o=vOrigin(), Wp=VEN.proc.width, Hp=VEN.proc.height, v=new THREE.Vector3();
  const old=geo.attributes.uv, uv=new Float32Array(P.count*2); if(old&&g0) uv.set(old.array.slice(0,P.count*2)); const a=g0?g0.start:0, b=g0?g0.start+g0.count:P.count;
  for(let i=a;i<b;i++){ v.fromBufferAttribute(P,i); uv[i*2]=(v.x/m+o[0])/Wp; uv[i*2+1]=1-(v.z/m+o[1])/Hp; } geo.setAttribute('uv',new THREE.BufferAttribute(uv,2)); }
function vWallTex(col){ const k='wall'+col; if(VEN.protos[k]) return VEN.protos[k]; const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d'); x.fillStyle=col; x.fillRect(0,0,256,256);
  x.fillStyle='rgba(40,55,75,.78)'; for(let i=0;i<2;i++) x.fillRect(40+i*110,70,66,96); x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(0,0,256,10); x.fillStyle='rgba(0,0,0,.12)'; x.fillRect(0,246,256,10);
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1/3.2,1/3.3); t.anisotropy=8; return VEN.protos[k]=t; }
function vShape(P){ const s=new THREE.Shape(); P.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z)); s.closePath(); return s; }
function vExtrude(P,h){ const g=new THREE.ExtrudeGeometry(vShape(P),{depth:h,bevelEnabled:false,steps:1}); g.rotateX(-PI/2); return g; }
function vFlat(P,y,mat){ const g=new THREE.ShapeGeometry(vShape(P)); g.rotateX(-PI/2); g.translate(0,y,0); vUVs(g); const m=new THREE.Mesh(g,mat); m.receiveShadow=true; return m; }
function vTreeProto(r,h){ const rk=Math.max(1,Math.round(r*2)/2), hk=Math.max(3,Math.round(h)), k='tree'+rk+'_'+hk; if(VEN.protos[k]) return VEN.protos[k];
  const g=new THREE.Group(); const sp=(typeof SPEC!=='undefined'&&SPEC.tr_dense)?{...SPEC.tr_dense,H:hk,tH:Math.max(1.4,hk*.32),tR:Math.max(.12,rk*.06),cr:rk,ch:Math.max(1.2,Math.min(rk*.85,hk*.42)),clumps:Math.round(30+rk*4)}:null;
  try{ if(sp) spTree(g,sp,hk*31+rk*7); else throw 0; }catch(e){ const tr=new THREE.Mesh(new THREE.CylinderGeometry(.15,.22,hk*.4,8),mat(0x6b5440)); tr.position.y=hk*.2; g.add(tr); const cr=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),mat(0x3f7d34)); cr.scale.set(rk,Math.min(rk,hk*.35),rk); cr.position.y=hk*.62; g.add(cr); }
  g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); return VEN.protos[k]=g; }
function vBuildObj(W,o,mode){ const t=VT[o.t]; if(!t) return; const P=vObjPolyBase(o); if(P.length<3) return; const name='v:'+o.id, h=Math.max(.05,o.h??t.h);
  FXN[name]=(o.name||t.n)+(o.rm?' · đề xuất tháo dỡ':'')+(o.hid?' · đang ẩn':'');
  const ghost=o.rm&&mode==='edit', c=vObjCenter(o);
  const g=fxWrap(W,name,G=>{ const col=o.col||null;
    if(o.t==='building'){ const geo=vExtrude(P,h); vUVs(geo,geo.groups[0]); const roof=new THREE.MeshStandardMaterial({map:vTexOf('proc'),roughness:.85}); const wall=new THREE.MeshStandardMaterial({map:vWallTex(col||'#e9e4da'),roughness:.9});
      const m=new THREE.Mesh(geo,[roof,wall]); m.castShadow=m.receiveShadow=true; G.add(m);
      /* ExtrudeGeometry: nhóm 0 = mặt trên/dưới → vân mái lấy đúng chỗ trên ảnh; nhóm 1 = tường → giữ UV theo mét (vân cửa sổ lặp mỗi ~3,2 m) */
      const eg=new THREE.LineSegments(new THREE.EdgesGeometry(geo,30),new THREE.LineBasicMaterial({color:0x5a5148,transparent:true,opacity:.45})); G.add(eg); }
    else if(o.t==='tree'){ const pr=vTreeProto(Math.max(.8,o.r*vMpp()),h), cl=pr.clone(); const cc=vToM(o.c); cl.position.set(cc[0],0,cc[1]); cl.rotation.y=(o.id.charCodeAt(2)||0)*.7; cl.scale.setScalar(1); G.add(cl);
      return {cx:cc[0],cz:cc[1],size:new THREE.Vector3(o.r*vMpp()*2,h,o.r*vMpp()*2)}; }
    else if(o.t==='ground'||o.t==='road'){ G.add(vFlat(P,o.t==='road'?.025:.015,new THREE.MeshStandardMaterial({map:vTexOf('proc'),roughness:.95,polygonOffset:true,polygonOffsetFactor:-1}))); }
    else if(o.t==='landscape'){ const geo=vExtrude(P,Math.min(h,.6)); vUVs(geo,geo.groups[0]); const m=new THREE.Mesh(geo,[new THREE.MeshStandardMaterial({map:vTexOf('proc'),roughness:.95}),mat(col||'#cfc6b8')]); m.receiveShadow=m.castShadow=true; G.add(m); }
    else if(o.t==='fence'||o.t==='wall'){ const L=o.pts.map(vToM), M=o.t==='wall'?mat(col||'#d8d2c6',{roughness:.9}):mat(col||'#6d5a3d',{roughness:.7,metalness:o.t==='fence'?.3:0});
      for(let i=0;i<L.length-1;i++){ const a=L[i], b=L[i+1], len=Math.hypot(b[0]-a[0],b[1]-a[1]); if(len<.05) continue; const ang=Math.atan2(b[1]-a[1],b[0]-a[0]), mx=(a[0]+b[0])/2, mz=(a[1]+b[1])/2;
        if(o.t==='wall'){ const bx=new THREE.Mesh(new THREE.BoxGeometry(len+.2,h,o.w||.22),M); bx.position.set(mx,h/2,mz); bx.rotation.y=-ang; bx.castShadow=bx.receiveShadow=true; G.add(bx); }
        else { const n=Math.max(1,Math.round(len/2.4)); for(let k=0;k<=n;k++){ const p=new THREE.Mesh(new THREE.BoxGeometry(.08,h,.08),M); p.position.set(a[0]+(b[0]-a[0])*k/n,h/2,a[1]+(b[1]-a[1])*k/n); p.castShadow=true; G.add(p); }
          [h*.25,h*.9].forEach(y=>{ const r=new THREE.Mesh(new THREE.BoxGeometry(len,.05,.04),M); r.position.set(mx,y,mz); r.rotation.y=-ang; G.add(r); });
          const pn=new THREE.Mesh(new THREE.PlaneGeometry(len,h*.62),new THREE.MeshStandardMaterial({color:0x4f4a40,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false})); pn.position.set(mx,h*.57,mz); pn.rotation.y=-ang; G.add(pn); } } }
    else if(o.t==='stair'){ const xs=P.map(p=>p[0]), zs=P.map(p=>p[1]); let best=null; for(let i=0;i<P.length;i++){ const a=P[i], b=P[(i+1)%P.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(!best||l>best.l) best={l,ang:Math.atan2(b[1]-a[1],b[0]-a[0])}; }
      const ca=Math.cos(best.ang), sa=Math.sin(best.ang); let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9; P.forEach(([x,z])=>{ const u=(x-c[0])*ca+(z-c[1])*sa, v=-(x-c[0])*sa+(z-c[1])*ca; u0=Math.min(u0,u); u1=Math.max(u1,u); v0=Math.min(v0,v); v1=Math.max(v1,v); });
      const n=Math.max(2,Math.round(h/.16)), dep=(v1-v0)/n, M=mat(col||'#bdb6aa',{roughness:.85}); for(let k=0;k<n;k++){ const sh=h*(k+1)/n, bx=new THREE.Mesh(new THREE.BoxGeometry(u1-u0,sh,dep),M), vv=v0+dep*(k+.5); bx.position.set(c[0]+((u0+u1)/2)*ca-vv*sa,sh/2,c[1]+((u0+u1)/2)*sa+vv*ca); bx.rotation.y=-best.ang; bx.castShadow=bx.receiveShadow=true; G.add(bx); } }
    else { const geo=vExtrude(P,h); const m=new THREE.Mesh(geo,mat(col||'#a7a29a',{roughness:.8})); m.castShadow=m.receiveShadow=true; G.add(m); }
    if(ghost) G.traverse(m=>{ if(m.isMesh){ const mm=(Array.isArray(m.material)?m.material:[m.material]).map(q=>{ const z=q.clone(); z.transparent=true; z.opacity=.32; z.depthWrite=false; if(z.color) z.color.lerp(new THREE.Color(0xff3b30),.55); return z; }); m.material=Array.isArray(m.material)?mm:mm[0]; m.castShadow=false; } });
    return {cx:c[0],cz:c[1]}; });
  if(g){ g.userData.venue=o.id; if(o.rm&&mode==='edit'){ const l=label('Đề xuất tháo dỡ / di dời','#fff','rgba(201,42,42,.92)',.7); l.position.set(0,h+1.2,0); g.add(l); } }
  return g; }
/* chế độ hiển thị 3D: 'edit' (3D + đạo cụ: vật đề xuất tháo dỡ hiện mờ đỏ), 'design' (phối cảnh thiết kế: bỏ vật đề xuất tháo dỡ),
   'exist' (hiện trạng: mọi vật thật kể cả đang ẩn, không đạo cụ) */
function vMode(){ const v=S.venue; if(!v) return 'edit'; if(VEN.capMode) return VEN.capMode; return v.view==='3d'?'exist':(v.ghost===false?'design':'edit'); }
function vBuildAll(W){ if(!vOn()) return; const mode=vMode(); S.venue.objs.forEach(o=>{ if(mode!=='exist'&&o.hid) return; if(mode==='design'&&o.rm) return; try{ vBuildObj(W,o,mode); }catch(e){ console.warn('venue obj',o.id,e); } }); }
buildPlaced=(function(_b){ return function(W,reuse){ try{ vBuildAll(W); }catch(e){ console.warn('venue',e); }
  /* đối tượng dùng lại giữa các lần dựng (bộ đệm) – trả lại trạng thái hiện nếu lần trước bị ẩn vì chế độ "hiện trạng" */
  const unh=o=>{ if(o.userData&&o.userData.__vh){ const u=o.userData; let h=false; if(u.iid!==undefined){ const it=S.items.find(i=>i.id===u.iid), q=it&&it.place&&it.place.inst&&it.place.inst[u.k]; h=!!(q&&q.hid); } o.visible=!h; delete u.__vh; } };
  W.traverse(unh); const r=_b.apply(this,arguments); W.traverse(unh);
  if(vOn()&&vMode()==='exist'){ /* hiện trạng: ẩn đạo cụ, trạm, vật cố định của sự kiện */ W.traverse(o=>{ const u=o.userData||{}; if(o.visible&&(u.iid!==undefined||u.gid||(u.fx&&!String(u.fx).startsWith('v:')))){ o.visible=false; u.__vh=1; } });
    for(let i=R.props.length-1;i>=0;i--){ const u=R.props[i].userData; if(!(u.fx&&String(u.fx).startsWith('v:'))) R.props.splice(i,1); } R.stations.length=0; }
  return r; }; })(buildPlaced);
/* nền: ảnh đã dọn (đúng tỷ lệ mét) thay mặt sân; xung quanh: bầu trời + mặt đất trung tính (KHÔNG mọc cây/nhà tự tạo đè lên địa điểm thật) */
function vAvgBorder(){ const P=VEN.clean||VEN.proc; const c=document.createElement('canvas'); c.width=c.height=16; const x=c.getContext('2d'); x.drawImage(P,0,0,16,16); const d=x.getImageData(0,0,16,16).data; let r=0,g=0,b=0,n=0; for(let i=0;i<16;i++) for(const [px,py] of [[i,0],[i,15],[0,i],[15,i]]){ const k=(py*16+px)*4; r+=d[k]; g+=d[k+1]; b+=d[k+2]; n++; } return new THREE.Color(`rgb(${r/n|0},${g/n|0},${b/n|0})`); }
buildSurround=(function(_s){ return function(W,night){ if(!vOn()) return _s.apply(this,arguments); UDX_ENV=[]; R.hdrNow=null; const big=Math.max(S.site.w,S.site.d,VEN.proc.width*vMpp());
  R.scene.background=new THREE.Color(night?0x060914:0xbfe0f5); R.scene.fog=new THREE.Fog(night?0x0b1226:0xdfe9f2,big*2.5,big*9); try{ addSky(W,night); }catch(e){}
  const col=vAvgBorder(); if(night) col.multiplyScalar(.25); const og=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshStandardMaterial({color:col,roughness:1})); og.rotation.x=-PI/2; og.position.y=-.06; og.receiveShadow=true; Object.assign(og.userData,{noshadow:true,nomerge:true}); W.add(og); }; })(buildSurround);
buildGround=(function(_g){ return function(W,night){ if(!vOn()) return _g.apply(this,arguments); const m=vMpp(), o=vOrigin(), Wp=VEN.proc.width, Hp=VEN.proc.height;
  const g=new THREE.Mesh(new THREE.PlaneGeometry(Wp*m,Hp*m),new THREE.MeshStandardMaterial({map:vTexOf('clean'),roughness:.95,color:night?0x5a6070:0xffffff})); g.rotation.x=-PI/2; g.position.set((Wp/2-o[0])*m,0,(Hp/2-o[1])*m); g.receiveShadow=true; g.userData.nomerge=true; W.add(g); R.ground=g;
  const B=vBndM(); if(B){ const pts=[]; B.forEach((p,i)=>{ const q=B[(i+1)%B.length]; pts.push(p[0],.05,p[1],q[0],.05,q[1]); }); const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); W.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xff7a45}))); } }; })(buildGround);
/* đổi địa điểm (ảnh / tỷ lệ / vùng / chuyển dự án) → dựng lại nền */
buildInner=(function(_b){ return function(){ const v=S.venue, k=v&&v.on?[v.id,v.img&&v.img.key,VEN.ver,vMpp().toFixed(6),JSON.stringify(v.bnd),VEN.cleanSig||'',!!VEN.proc].join('|'):'off';
  if(k!==VEN.key){ VEN.key=k; ENVC=null; } if(v&&v.on&&v.img&&!VEN.proc){ vEnsureImage(); } return _b.apply(this,arguments); }; })(buildInner);
function vRefresh(full){ vClean(); VEN.cleanSig=JSON.stringify((S.venue&&S.venue.objs||[]).filter(o=>VSOLID[o.t]).map(o=>[o.id,o.t,o.c,o.r,o.pts])); VEN.ver++; save(); scheduleBuild(full!==false?undefined:true); }

/* ---------- trình chỉnh 2D (toàn màn hình) ---------- */
var VED=null;
const VLIC=[['user','Ảnh drone / hiện trường do bên mình chụp'],['plan','Bản vẽ mặt bằng của khách / chủ địa điểm'],['licensed','Ảnh vệ tinh có giấy phép'],['google','Google Maps / Earth – CHỈ dùng thử nội bộ'],['other','Nguồn khác (ghi rõ)']];
function vCss(){ if(document.getElementById('vEdCss')) return; const st=document.createElement('style'); st.id='vEdCss'; st.textContent=`
.ved{position:fixed;inset:0;z-index:9000;background:#141824;color:#e8ebf3;display:flex;flex-direction:column;font-size:13px}
.ved-top{display:flex;gap:10px;align-items:center;padding:8px 12px;border-bottom:1px solid #2a3042}.ved-top b{font-size:15px}.ved-top .sp{flex:1}
.ved-badge{padding:3px 8px;border-radius:999px;font-weight:600;color:#fff;font-size:12px}
.ved-main{flex:1;display:flex;min-height:0}.ved-tools{width:150px;padding:8px;border-right:1px solid #2a3042;overflow:auto;display:flex;flex-direction:column;gap:4px}
.ved-tools button,.ved-side button{background:#232a3b;color:#e8ebf3;border:1px solid #343c52;border-radius:8px;padding:6px 8px;cursor:pointer;text-align:left;font-size:12.5px}
.ved-tools button.on{background:#ff7a45;border-color:#ff7a45;color:#fff}.ved-tools small{color:#8a93ab;margin-top:6px}
.ved-cv{flex:1;position:relative;min-width:0;background:#0d1018}.ved-cv canvas{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}
.ved-hint{position:absolute;left:10px;bottom:10px;background:#000a;padding:6px 10px;border-radius:8px;max-width:70%;pointer-events:none}
.ved-side{width:340px;border-left:1px solid #2a3042;overflow:auto;padding:10px}.ved-side h3{margin:12px 0 6px;font-size:13.5px}.ved-side .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0}
.ved-side input,.ved-side select{background:#0f131d;color:#e8ebf3;border:1px solid #343c52;border-radius:6px;padding:4px 6px;font-size:12.5px}.ved-side input[type=number]{width:70px}
.ved-steps{display:flex;gap:4px;flex-wrap:wrap}.ved-steps button.on{background:#ff7a45;color:#fff}
.ved-list{max-height:300px;overflow:auto;border:1px solid #2a3042;border-radius:8px}.ved-list .it{display:flex;gap:4px;align-items:center;padding:3px 6px;border-bottom:1px solid #222839}.ved-list .it.sel{background:#3a2a24}
.ved-list .it select{width:96px}.ved-list .it input[type=number]{width:52px}.ved-note{color:#9aa3bd;font-size:12px;line-height:1.45}.ved-warn{color:#ffb4a2}
.vbar{position:absolute;left:8px;top:8px;z-index:5;display:flex;gap:2px;background:#fffffff0;border-radius:10px;padding:3px;box-shadow:0 2px 10px #0002;flex-wrap:wrap;max-width:calc(100% - 16px)}
.vbar button{border:0;background:transparent;color:#1c2238;padding:5px 8px;border-radius:7px;cursor:pointer;font-size:12px;font-weight:600}.vbar button:hover{background:#ffe3d6}.vbar button.on{background:#ff7a45;color:#fff}.vbar span{padding:5px 6px;font-size:12px;font-weight:700;color:#1c2238}
#vOv{position:absolute;inset:0;z-index:4;background:#f4f5f8}#vOv canvas{width:100%;height:100%;display:block}`; document.head.appendChild(st); }
function vBadge(){ const c=vCal(), [t,col]=VSTAT[c.status]; return `<span class="ved-badge" style="background:${col}">${t}${c.err!=null?` · sai số ${c.err.toFixed(1)}%`:''}</span>`; }
function vOpenEditor(step){ vCss(); if(VED) vCloseEditor(true); const el=document.createElement('div'); el.className='ved'; el.id='vEd';
  el.innerHTML=`<div class="ved-top"><b>🛰 Tạo địa điểm từ ảnh</b><span id="vEdId"></span><span id="vEdBadge"></span><span class="sp"></span><button class="btn" data-vact="undo" title="Hoàn tác (Ctrl+Z)">↶</button><button class="btn" data-vact="redo" title="Làm lại (Ctrl+Y)">↷</button><button class="btn pri" data-vact="build">🧱 Dựng 3D</button><button class="btn" data-vact="close">✕ Đóng</button></div>
  <div class="ved-main"><div class="ved-tools" id="vEdTools"></div><div class="ved-cv"><canvas id="vEdCv"></canvas><div class="ved-hint" id="vEdHint"></div></div><div class="ved-side" id="vEdSide"></div></div>`;
  document.body.appendChild(el); VED={el,cv:el.querySelector('#vEdCv'),tool:'sel',step:step||(S.venue?'obj':'img'),cur:[],sel:new Set(),view:null,drag:null};
  vEdBind(); vEdTools(); vEdSide(); setTimeout(()=>{ vEdFit(); vEdDraw(); },30); }
function vCloseEditor(silent){ if(!VED) return; VED.el.remove(); window.removeEventListener('keydown',VED.kd,true); VED=null; if(!silent){ try{ render(); }catch(e){} } }
function vBase(){ if(!VED||!VEN.img) return null; if(VED.tool==='persp') return VEN.rotCv||(VEN.rotCv=vRotated()); return VEN.proc; }
function vEdFit(){ const b=vBase(); if(!VED||!b) return; const r=VED.cv.getBoundingClientRect(), dpr=devicePixelRatio||1; VED.cv.width=r.width*dpr|0; VED.cv.height=r.height*dpr|0; const s=Math.min(VED.cv.width/b.width,VED.cv.height/b.height)*.95; VED.view={s,tx:(VED.cv.width-b.width*s)/2,ty:(VED.cv.height-b.height*s)/2}; }
const vS2I=(x,y)=>[(x-VED.view.tx)/VED.view.s,(y-VED.view.ty)/VED.view.s], vI2S=(p)=>[p[0]*VED.view.s+VED.view.tx,p[1]*VED.view.s+VED.view.ty];
function vEdDraw(){ if(!VED) return; const cv=VED.cv, x=cv.getContext('2d'), b=vBase(); const dpr=devicePixelRatio||1, r=cv.getBoundingClientRect(); if(cv.width!==(r.width*dpr|0)||cv.height!==(r.height*dpr|0)){ const v=VED.view; cv.width=r.width*dpr|0; cv.height=r.height*dpr|0; if(!v) vEdFit(); }
  x.setTransform(1,0,0,1,0,0); x.fillStyle='#0d1018'; x.fillRect(0,0,cv.width,cv.height); const v=S.venue;
  if(!b){ x.fillStyle='#9aa3bd'; x.font=`${16*dpr}px sans-serif`; x.textAlign='center'; x.fillText('Bước 1: bấm "📂 Chọn ảnh" hoặc kéo thả ảnh vệ tinh / drone / mặt bằng vào đây',cv.width/2,cv.height/2); vEdHint(); return; }
  if(!VED.view) vEdFit(); const V=VED.view; x.setTransform(V.s,0,0,V.s,V.tx,V.ty); x.imageSmoothingQuality='high'; x.drawImage(b,0,0); const lw=1.6/V.s, k=1/V.s;
  const path=(P,close)=>{ x.beginPath(); P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); if(close) x.closePath(); };
  if(VED.tool==='persp'){ const q=VED.cur.length?VED.cur:(v.persp&&v.persp.q)||[]; x.strokeStyle='#22d3ee'; x.lineWidth=2*lw; path(q,q.length===4); x.stroke(); q.forEach((p,i)=>{ x.fillStyle='#22d3ee'; x.beginPath(); x.arc(p[0],p[1],5*k,0,7); x.fill(); x.fillStyle='#fff'; x.font=`${13*k}px sans-serif`; x.fillText(['A','B','C','D'][i],p[0]+7*k,p[1]-7*k); }); vEdHint(); return; }
  if(v.bnd&&v.bnd.length){ x.setLineDash([10*k,6*k]); x.strokeStyle='#ff7a45'; x.lineWidth=3*lw; path(v.bnd,true); x.stroke(); x.setLineDash([]); }
  v.objs.forEach(o=>{ const t=VT[o.t]||VT.other, sel=VED.sel.has(o.id); x.lineWidth=(sel?3:1.6)*lw; x.strokeStyle=sel?'#ffffff':t.c; x.fillStyle=t.c+(o.hid?'22':o.src==='auto'&&!o.ok?'40':'66');
    if(o.rm){ x.setLineDash([6*k,4*k]); x.strokeStyle='#ff3b30'; }
    if(o.t==='tree'){ x.beginPath(); x.arc(o.c[0],o.c[1],o.r,0,7); x.fill(); x.stroke(); }
    else if(t.geo==='line'){ x.lineWidth=(sel?5:3.5)*lw; path(o.pts,false); x.stroke(); }
    else { path(o.pts,true); x.fill(); x.stroke(); }
    x.setLineDash([]);
    if(sel){ const H=o.t==='tree'?[o.c,[o.c[0]+o.r,o.c[1]]]:o.pts; H.forEach(p=>{ x.fillStyle='#fff'; x.strokeStyle='#000'; x.lineWidth=lw; x.fillRect(p[0]-4*k,p[1]-4*k,8*k,8*k); x.strokeRect(p[0]-4*k,p[1]-4*k,8*k,8*k); }); } });
  (v.cal&&v.cal.pairs||[]).forEach((p,i)=>{ x.strokeStyle='#22d3ee'; x.lineWidth=2.5*lw; path([p.a,p.b]); x.stroke(); [p.a,p.b].forEach(q=>{ x.fillStyle='#22d3ee'; x.beginPath(); x.arc(q[0],q[1],4*k,0,7); x.fill(); });
    const mx=(p.a[0]+p.b[0])/2, my=(p.a[1]+p.b[1])/2, t=`#${i+1}: ${p.m?String(p.m).replace('.',',')+' m':'nhập số mét →'}`; x.font=`600 ${13*k}px sans-serif`; const tw=x.measureText(t).width; x.fillStyle='#0d1018cc'; x.fillRect(mx-tw/2-4*k,my-20*k,tw+8*k,17*k); x.fillStyle='#22d3ee'; x.textAlign='center'; x.fillText(t,mx,my-7*k); x.textAlign='left'; });
  if(VED.cur.length){ const ty=VED.tool; x.strokeStyle=ty==='cal'?'#22d3ee':ty==='bnd'?'#ff7a45':((VT[ty.slice(2)]||{}).c||'#fff'); x.lineWidth=2*lw; if(ty==='tree'&&VED.cur.length===2){ x.beginPath(); x.arc(VED.cur[0][0],VED.cur[0][1],Math.hypot(VED.cur[1][0]-VED.cur[0][0],VED.cur[1][1]-VED.cur[0][1]),0,7); x.stroke(); }
    else if((ty==='crop'||ty==='r:block')&&VED.cur.length===2){ const [a,c]=VED.cur; x.strokeRect(a[0],a[1],c[0]-a[0],c[1]-a[1]); } else { path(VED.hover?VED.cur.concat([VED.hover]):VED.cur); x.stroke(); VED.cur.forEach(p=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(p[0],p[1],3.5*k,0,7); x.fill(); }); } }
  /* thước tỷ lệ */
  x.setTransform(1,0,0,1,0,0); const m=vMpp(), ppm=V.s/m, L=[1,2,5,10,20,50,100].find(L=>L*ppm>80*dpr)||100; x.fillStyle='#000a'; x.fillRect(cv.width-L*ppm-40*dpr,cv.height-34*dpr,L*ppm+30*dpr,26*dpr); x.strokeStyle='#fff'; x.lineWidth=2*dpr; x.beginPath(); x.moveTo(cv.width-L*ppm-25*dpr,cv.height-16*dpr); x.lineTo(cv.width-25*dpr,cv.height-16*dpr); x.stroke(); x.fillStyle='#fff'; x.font=`${11*dpr}px sans-serif`; x.textAlign='right'; x.fillText(`${L} m${vCal().status==='none'?' (ước tính)':''}`,cv.width-25*dpr,cv.height-21*dpr); x.textAlign='left';
  vEdHint(); }
function vEdHint(){ if(!VED) return; const H={sel:'Chọn: bấm vào vùng để chọn (Shift = chọn thêm), kéo ô vuông trắng để sửa đỉnh, kéo trong vùng để di chuyển. Delete = xoá. Kéo nền hoặc chuột phải = dời ảnh, lăn chuột = phóng to.',
  cal:'Tỷ lệ: bấm điểm đầu và điểm cuối của một cạnh đã biết kích thước thật, rồi nhập số mét ở khung bên phải. Nên đo ≥ 2 cạnh khác hướng để hệ thống tự kiểm tra sai số.',
  persp:'Phối cảnh: bấm lần lượt 4 góc A→B→C→D (theo chiều kim đồng hồ) của một hình chữ nhật thật trên mặt đất (sân, nền nhà), rồi nhập rộng AB và dài BC (m).',
  crop:'Cắt: kéo một khung quanh khu vực cần giữ.',bnd:'Ranh giới: bấm từng góc khu vực tổ chức; bấm lại điểm đầu, bấm đúp hoặc Enter để khép. Esc = huỷ, Backspace = bỏ điểm cuối.',
  tree:'Cây: bấm vào tâm tán và kéo ra mép tán.','r:block':'Khối chữ nhật: kéo từ góc này sang góc đối diện (sân khấu, gian hàng, khu trò chơi… trên bản vẽ).'}; let t=H[VED.tool]; if(!t&&VED.tool.startsWith('d:')){ const ty=VED.tool.slice(2); t=VT[ty].geo==='line'?`${VT[ty].n}: bấm từng điểm dọc tuyến, bấm đúp hoặc Enter để kết thúc.`:`${VT[ty].n}: bấm từng góc, bấm lại điểm đầu / bấm đúp / Enter để khép vùng.`; }
  VED.el.querySelector('#vEdHint').textContent=t||''; const v=S.venue; VED.el.querySelector('#vEdId').textContent=v?`${v.id} · ${v.name}`:''; VED.el.querySelector('#vEdBadge').innerHTML=v?vBadge():''; }
function vEdTools(){ if(!VED) return; const T=[['sel','👆 Chọn / sửa'],['cal','📏 Đo tỷ lệ'],['bnd','⬛ Ranh giới'],['persp','⬚ Phối cảnh 4 điểm'],['crop','✂ Cắt ảnh']];
  const D=Object.entries(VT).map(([k,t])=>[k==='tree'?'tree':'d:'+k,(t.geo==='line'?'〰 ':t.geo==='circle'?'◯ ':'▱ ')+t.n]);
  VED.el.querySelector('#vEdTools').innerHTML=T.map(([k,l])=>`<button data-vtool="${k}" class="${VED.tool===k?'on':''}">${l}</button>`).join('')+'<small>Vẽ đối tượng</small>'+`<button data-vtool="r:block" class="${VED.tool==='r:block'?'on':''}">▭ Khối chữ nhật (kéo)</button>`+D.map(([k,l])=>`<button data-vtool="${k}" class="${VED.tool===k?'on':''}">${l}</button>`).join('')+'<small>Xem</small><button data-vact="fit">⤢ Vừa khung</button>'; }
function vObjRow(o){ const t=VT[o.t], m=vMpp(); const sz=o.t==='tree'?`Ø ${(o.r*2*m).toFixed(1)} m`:t.geo==='line'?`${o.pts.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-o.pts[i][0],p[1]-o.pts[i][1]),0)*m|0} m`:`${Math.round(vPolyArea(o.pts)*m*m)} m²`;
  return `<div class="it ${VED.sel.has(o.id)?'sel':''}" data-vid="${o.id}"><input type="checkbox" data-vchk="${o.id}" ${VED.sel.has(o.id)?'checked':''}><select data-vtype="${o.id}">${Object.entries(VT).filter(([k])=>(k==='tree')===(o.t==='tree')&&((VT[k].geo==='line')===(t.geo==='line'))).map(([k,v])=>`<option value="${k}" ${k===o.t?'selected':''}>${v.n}</option>`).join('')}</select>
   <span title="${esc(o.why||'')}">${sz}</span>${t.h?`<input type="number" step="0.1" min="0.05" data-vh="${o.id}" value="${(o.h??t.h)}" title="Chiều cao (m)${o.hs!=='user'?' – đang là giá trị THAM KHẢO, hãy nhập số đo thật':''}">${o.hs!=='user'?'<em title="chiều cao tham khảo">~</em>':''}`:''}
   <button data-vhid="${o.id}" title="Ẩn trong phối cảnh (vẫn là vật thật, vẫn tính cảnh báo)">${o.hid?'🙈':'👁'}</button><button data-vrm="${o.id}" title="Đề xuất tháo dỡ / di dời">${o.rm?'⚠':'·'}</button><button data-vdel="${o.id}" title="Xoá">🗑</button>${o.src==='auto'&&!o.ok?'<em title="Đề xuất tự động – chưa duyệt">?</em>':''}</div>${o.t==='block'?vBlockRow(o):''}`; }
function vBlockRow(o){ const D=vBlockDims(o); if(o.conv){ const it=S.items.find(i=>i.id===o.conv); return `<div class="it" style="padding-left:26px;font-size:12px;color:#8ce99a">✔ đã thành đạo cụ: ${esc(it?it.name:'(đã xoá)')}</div>`; }
  const sg=vSuggest(o); return `<div class="it" style="padding-left:26px;flex-wrap:wrap;font-size:12px"><input data-vname="${o.id}" value="${esc(o.name||'')}" placeholder="Tên khối (vd Sân khấu)" style="width:120px"><span>${f2(D.L)}×${f2(D.Wd)} m</span>
   <input list="vM3list" data-vmap="${o.id}" value="${o.map&&M3[o.map]?esc(M3[o.map].n)+' ['+o.map+']':''}" placeholder="Gán đạo cụ trong kho…" style="width:170px">${o.map?`<button data-vconv="${o.id}">→ Thành đạo cụ</button>`:''}
   ${!o.map&&sg.length?'<span style="width:100%">'+(sg[0].byName?'Gợi ý theo tên: ':'Gợi ý theo kích thước (kiểm tra đúng loại): ')+sg.map(s=>`<button data-vsug="${o.id}|${s.k}" title="${esc(s.n)} · ${s.qa||'chưa kiểm định'}">${esc(s.n.slice(0,28))}${/^AUTO_APPROVED/.test(s.qa)?' ✓':''}</button>`).join(' ')+'</span>':''}</div>`; }
function vEdSide(){ if(!VED) return; const v=S.venue, el=VED.el.querySelector('#vEdSide'), c=vCal(), steps=[['img','1 · Ảnh'],['cal','2 · Tỷ lệ'],['bnd','3 · Ranh giới'],['obj','4 · Đối tượng'],['out','5 · Dựng 3D / xuất']];
  let h=`<div class="ved-steps">${steps.map(([k,l])=>`<button data-vstep="${k}" class="${VED.step===k?'on':''}">${l}</button>`).join('')}</div>`;
  if(VED.step==='img'||!v){ h+=`<h3>Ảnh địa điểm</h3><div class="row"><label class="btn">📂 Chọn ảnh<input type="file" accept="image/*" id="vFile" hidden></label><span class="ved-note">hoặc kéo thả ảnh vào khung</span></div>`;
    if(v){ h+=`<div class="ved-note">${esc(v.img.file||'')} · ${v.img.origW}×${v.img.origH} px gốc → ${VEN.proc?VEN.proc.width+'×'+VEN.proc.height:''} px sau xử lý</div>
      <div class="row">Tên địa điểm <input id="vName" value="${esc(v.name)}" style="flex:1"></div>
      <div class="row">Loại ảnh <select id="vKind"><option value="photo" ${v.kind!=='plan'?'selected':''}>Ảnh chụp thật (vệ tinh / drone / hiện trường)</option><option value="plan" ${v.kind==='plan'?'selected':''}>Bản vẽ mặt bằng 2D</option></select></div>
      <div class="row">Nguồn ảnh <select id="vLic">${VLIC.map(([k,l])=>`<option value="${k}" ${v.lic.src===k?'selected':''}>${l}</option>`).join('')}</select></div>
      ${v.lic.src==='google'?'<div class="ved-note ved-warn">⚠ Ảnh Google Maps/Earth: chỉ dùng thử nội bộ, giữ nguyên ghi chú bản quyền. Không dùng làm phối cảnh gửi khách khi chưa có giấy phép phù hợp.</div>':''}
      <h3>Xoay ảnh</h3><div class="row"><input type="range" id="vRot" min="-180" max="180" step="0.5" value="${v.rot||0}" style="flex:1"><input type="number" id="vRotN" step="0.5" value="${v.rot||0}">°<button data-vact="rot-90">⟲90</button><button data-vact="rot90">⟳90</button></div>
      <h3>Hiệu chỉnh phối cảnh (ảnh chụp xiên)</h3><div class="row"><button data-vtool="persp">⬚ Chọn 4 góc</button>Rộng AB <input type="number" id="vPW" step="0.1" value="${v.persp?v.persp.W:''}"> Dài BC <input type="number" id="vPL" step="0.1" value="${v.persp?v.persp.L:''}"> m</div>
      <div class="row">${v.persp?'<button data-vact="persp-off">Bỏ hiệu chỉnh phối cảnh</button>':''}</div>
      <h3>Cắt ảnh</h3><div class="row"><button data-vtool="crop">✂ Kéo khung cắt</button>${v.crop?'<button data-vact="crop-off">Bỏ cắt</button>':''}</div>
      ${v.objs.length?'<div class="ved-note ved-warn">Đã có vùng vẽ: xoay / hiệu chỉnh phối cảnh sau khi vẽ làm vùng lệch khỏi ảnh. Cắt ảnh thì vùng tự dời theo.</div>':''}`; } }
  else if(VED.step==='cal'){ h+=`<h3>Tỷ lệ thật</h3><div class="row">${vBadge()}</div><div class="ved-note">Tỷ lệ hiện dùng: <b>${(c.mpp*100).toFixed(2).replace('.',',')} cm/px</b>${c.n>1?` · từng số đo: ${c.each.map(k=>(k*100).toFixed(2).replace('.',',')).join(' / ')} cm/px`:''}<br>Khung ảnh ≈ ${(VEN.proc.width*c.mpp).toFixed(1).replace('.',',')} × ${(VEN.proc.height*c.mpp).toFixed(1).replace('.',',')} m</div>
    <div class="row"><button data-vtool="cal">📏 Thêm cặp điểm đo</button></div>${(v.cal.pairs||[]).map((p,i)=>`<div class="row">#${i+1} dài ${Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1]).toFixed(0)} px = <input type="number" step="0.01" min="0" data-vcalm="${i}" value="${p.m||''}" placeholder="m"> m ${p.note?`<span class="ved-note">${esc(p.note)}</span>`:''}<button data-vcaldel="${i}">🗑</button></div>`).join('')}
    ${!c.n?`<div class="row">Chưa có số đo – ước tính chiều rộng khung ảnh <input type="number" id="vEst" value="${v.cal.est||80}" step="1"> m</div><div class="ved-note ved-warn">Mọi kích thước, cảnh báo khoảng cách hiện là ƯỚC TÍNH cho đến khi nhập ít nhất 1 cạnh đo thật.</div>`:''}
    ${c.status==='single'?'<div class="ved-note">Thêm cạnh đo thứ 2 (khác hướng) để hệ thống kiểm tra sai số và chuyển sang "Đã xác minh".</div>':''}${c.status==='conflict'?'<div class="ved-note ved-warn">Các cạnh đo cho tỷ lệ chênh nhau > 3%: ảnh có thể chụp xiên (dùng Phối cảnh 4 điểm) hoặc có số đo nhập nhầm.</div>':''}`; }
  else if(VED.step==='bnd'){ const B=vBndM(); h+=`<h3>Ranh giới khu tổ chức</h3><div class="row"><button data-vtool="bnd">⬛ Vẽ ranh giới</button>${v.bnd.length?'<button data-vact="bnd-clear">Xoá ranh giới</button>':''}</div>
    ${B?`<div class="ved-note">Diện tích ${Math.round(vPolyArea(B)).toLocaleString('vi-VN')} m² · chu vi ${Math.round(B.reduce((a,p,i)=>a+Math.hypot(B[(i+1)%B.length][0]-p[0],B[(i+1)%B.length][1]-p[1]),0))} m · ${B.length} góc</div>`:'<div class="ved-note">Chưa có ranh giới – cả khung ảnh được coi là khu tổ chức.</div>'}`; }
  else if(VED.step==='obj'){ const cnt=t=>v.objs.filter(o=>o.t===t).length, pend=v.objs.filter(o=>o.src==='auto'&&!o.ok).length;
    h+=`<h3>Nhận diện tự động</h3><div class="row"><button data-vact="detect">🔍 Nhận diện nhà, cây, đường</button><label><input type="checkbox" id="vDetOut" ${v.detOut?'checked':''}> cả ngoài ranh giới</label></div>
    <div class="ved-note">Kết quả là <b>đề xuất</b> (dấu ?) – kiểm tra, sửa hình, đổi loại, nhập chiều cao thật rồi bấm Duyệt. Sân, bồn hoa, bậc thang, hàng rào, tường: vẽ tay bằng công cụ bên trái.${VEN.lastDet?`<br>Lần chạy gần nhất: ${VEN.lastDet.buildings} mái nhà, ${VEN.lastDet.trees} cây, ${VEN.lastDet.roads} đường (độ phân giải phân tích ${VEN.lastDet.mpp.toFixed(2).replace('.',',')} m/điểm ảnh).`:''}</div>
    <div class="row">${pend?`<button data-vact="approve">✔ Duyệt ${pend} đề xuất</button><button data-vact="dropauto">✖ Bỏ ${pend} đề xuất chưa duyệt</button>`:''}</div>
    <h3>Đối tượng (${v.objs.length}) · ${Object.keys(VT).map(t=>cnt(t)?`${VT[t].n} ${cnt(t)}`:'').filter(Boolean).join(' · ')}</h3>
    <div class="row">${VED.sel.size?`<span>${VED.sel.size} đang chọn:</span><button data-vact="selhide">🙈 Ẩn</button><button data-vact="selrm">⚠ Đề xuất tháo dỡ</button><button data-vact="seldup">⧉ Nhân bản</button><button data-vact="selgroup">🔗 Nhóm</button><button data-vact="seldelete">🗑 Xoá</button>`:'<span class="ved-note">Bấm vào vùng trên ảnh hoặc đánh dấu trong danh sách để chọn.</span>'}</div>
    ${v.objs.some(o=>o.t==='block')?`<div class="row">${(()=>{ const nb=v.objs.filter(o=>o.t==='block'&&!o.conv).length, nm=v.objs.filter(o=>o.t==='block'&&o.map&&!o.conv).length; return `Khối bố trí: ${nb} chưa chuyển, ${nm} đã gán mẫu. ${nm?`<button data-vact="convall">→ Chuyển ${nm} khối thành đạo cụ</button>`:''}<select id="vFit"><option value="model" ${v.fit!=='block'?'selected':''}>giữ kích thước thật của mẫu</option><option value="block" ${v.fit==='block'?'selected':''}>co giãn theo khối bản vẽ</option></select>`; })()}</div>`:''}${vM3List()}
    <div class="ved-list">${v.objs.map(vObjRow).join('')||'<div class="ved-note" style="padding:8px">Chưa có đối tượng.</div>'}</div>
    <div class="ved-note">🙈 = ẩn trong phối cảnh (vật vẫn còn ngoài thực tế, vẫn tính cảnh báo). ⚠ = đề xuất tháo dỡ / di dời (phối cảnh thiết kế bỏ vật này, mặt bằng 2D vẽ nét đứt đỏ). ~ = chiều cao tham khảo.</div>`; }
  else if(VED.step==='out'){ const pend=v.objs.filter(o=>o.src==='auto'&&!o.ok).length, est=v.objs.filter(o=>VT[o.t].h&&o.hs!=='user').length;
    h+=`<h3>Dựng 3D</h3><div class="ved-note">Mỗi vùng thành một đối tượng 3D riêng (chọn, kéo, xoay, đổi cỡ, đổi màu, ẩn, xoá, nhân bản). Mái nhà lấy vân từ ảnh đúng chỗ; nền đất dưới nhà / cây được dọn để xoá cây thì thấy mặt đất.</div>
    <div class="row"><button class="btn pri" data-vact="build">🧱 Dựng 3D & mở phối cảnh</button></div>
    ${pend?`<div class="ved-note ved-warn">Còn ${pend} đề xuất tự động chưa duyệt – vẫn được dựng, nhưng hãy kiểm tra.</div>`:''}${est?`<div class="ved-note ved-warn">${est} đối tượng đang dùng chiều cao tham khảo.</div>`:''}${vCal().status!=='verified'?`<div class="ved-note ved-warn">Tỷ lệ: ${VSTAT[vCal().status][0]}.</div>`:''}
    <h3>Xuất ảnh 2D</h3><div class="row"><button data-vact="png-photo">⇩ Ảnh gốc + vùng (4K)</button><button data-vact="png-plan">⇩ Mặt bằng 2D (4K)</button><button data-vact="png-planp">⇩ Mặt bằng + đạo cụ (4K)</button></div>
    <h3>Dữ liệu</h3><div class="ved-note">Mã địa điểm <b>${v.id}</b> · tạo ${new Date(v.created).toLocaleString('vi-VN')} · ảnh ${v.img.chunks?`đã lưu trong kho (${v.img.chunks} khối)`:'<span class="ved-warn">CHƯA lưu vào kho (chỉ trong phiên này)</span>'}</div><div class="row"><button data-vact="delvenue">🗑 Xoá địa điểm khỏi dự án</button></div>`; }
  el.innerHTML=h; }
/* ---------- thao tác ---------- */
function vHit(p){ const v=S.venue, k=8/VED.view.s; for(let i=v.objs.length-1;i>=0;i--){ const o=v.objs[i]; if(o.t==='tree'){ if(Math.hypot(p[0]-o.c[0],p[1]-o.c[1])<=o.r) return o; continue; }
    if(VT[o.t].geo==='line'){ for(let j=0;j<o.pts.length-1;j++){ const a=o.pts[j], b=o.pts[j+1], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L/L)); if(Math.hypot(a[0]+(b[0]-a[0])*t-p[0],a[1]+(b[1]-a[1])*t-p[1])<k) return o; } continue; }
    let c=false; const P=o.pts; for(let a=0,b=P.length-1;a<P.length;b=a++){ if((P[a][1]>p[1])!==(P[b][1]>p[1])&&p[0]<(P[b][0]-P[a][0])*(p[1]-P[a][1])/(P[b][1]-P[a][1])+P[a][0]) c=!c; } if(c) return o; } return null; }
function vVertHit(p){ const k=9/VED.view.s; for(const id of VED.sel){ const o=vObj(id); if(!o) continue; if(o.t==='tree'){ if(Math.abs(Math.hypot(p[0]-o.c[0],p[1]-o.c[1])-o.r)<k) return {o,rad:1}; if(Math.hypot(p[0]-o.c[0],p[1]-o.c[1])<k) return {o,i:-1}; continue; } const i=o.pts.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<k); if(i>=0) return {o,i}; } return null; }
function vCommit(full){ save(); if(VED){ vEdSide(); vEdDraw(); } if(S.venue&&S.venue.on){ vRefresh(); } }
function vFinish(){ const ty=VED.tool, P=VED.cur.slice(); VED.cur=[]; VED.hover=null; const v=S.venue;
  if(ty==='bnd'){ if(P.length>=3){ v.bnd=P; if(v.on) vFitSite(); } VED.tool='sel'; vEdTools(); VED.step='bnd'; vCommit(); return; }
  if(ty.startsWith('d:')){ const t=ty.slice(2), need=VT[t].geo==='line'?2:3; if(P.length<need) return vEdDraw(); const o={id:'v'+uid(),t,pts:P,src:'manual',ok:true,h:VT[t].h,hs:'est'}; v.objs.push(o); VED.sel=new Set([o.id]); VED.step='obj'; vCommit(); return; } }
function vEdBind(){ const cv=VED.cv;
  cv.addEventListener('wheel',e=>{ e.preventDefault(); const r=cv.getBoundingClientRect(), d=devicePixelRatio||1, mx=(e.clientX-r.left)*d, my=(e.clientY-r.top)*d, f=Math.exp(-e.deltaY*.0015), V=VED.view; V.tx=mx-(mx-V.tx)*f; V.ty=my-(my-V.ty)*f; V.s*=f; vEdDraw(); },{passive:false});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  const pos=e=>{ const r=cv.getBoundingClientRect(), d=devicePixelRatio||1; return vS2I((e.clientX-r.left)*d,(e.clientY-r.top)*d); };
  cv.addEventListener('pointerdown',e=>{ if(!vBase()) return; cv.setPointerCapture(e.pointerId); const p=pos(e), ty=VED.tool;
    if(e.button===1||e.button===2||VED.space){ VED.drag={pan:1,x:e.clientX,y:e.clientY}; return; }
    if(ty==='sel'){ const vh=vVertHit(p); if(vh){ VED.drag={vh,p0:p,snap:clone(vh.o)}; return; } const o=vHit(p); if(o){ if(e.shiftKey){ VED.sel.has(o.id)?VED.sel.delete(o.id):VED.sel.add(o.id); } else if(!VED.sel.has(o.id)) VED.sel=new Set([o.id]);
        const grp=o.g?S.venue.objs.filter(q=>q.g===o.g).map(q=>q.id):[]; grp.forEach(id=>VED.sel.add(id)); VED.drag={move:1,p0:p,snap:[...VED.sel].map(id=>clone(vObj(id)))}; vEdSide(); vEdDraw(); return; }
      if(!e.shiftKey){ VED.sel.clear(); vEdSide(); } VED.drag={pan:1,x:e.clientX,y:e.clientY}; vEdDraw(); return; }
    if(ty==='tree'||ty==='crop'||ty==='r:block'){ VED.cur=[p,p]; VED.drag={shape:ty}; vEdDraw(); return; }
    if(ty==='cal'){ VED.cur.push(p); if(VED.cur.length===2){ S.venue.cal.pairs.push({a:VED.cur[0],b:VED.cur[1],m:null}); VED.cur=[]; VED.tool='sel'; VED.step='cal'; vEdTools(); vEdSide(); vEdDraw(); const ins=VED.el.querySelectorAll('[data-vcalm]'); const last=ins[ins.length-1]; if(last) last.focus(); } else vEdDraw(); return; }
    if(ty==='persp'){ VED.cur.push(p); if(VED.cur.length===4){ const W=+(VED.el.querySelector('#vPW')||{}).value||0, L=+(VED.el.querySelector('#vPL')||{}).value||0; S.venue.persp={q:VED.cur.slice(),W:W||0,L:L||0}; VED.cur=[]; VED.tool='sel'; vEdTools();
        if(W>0&&L>0){ vProcess(); vEdFit(); } VED.step='img'; vCommit(); } else vEdDraw(); return; }
    if(ty==='bnd'||ty.startsWith('d:')){ const P=VED.cur; if(P.length>=3&&!(ty.startsWith('d:')&&VT[ty.slice(2)].geo==='line')&&Math.hypot(P[0][0]-p[0],P[0][1]-p[1])<10/VED.view.s) return vFinish(); P.push(p); vEdDraw(); } });
  cv.addEventListener('pointermove',e=>{ if(!VED||!VED.view) return; const p=pos(e); VED.hover=VED.cur.length&&VED.tool!=='tree'&&VED.tool!=='crop'?p:null; const D=VED.drag;
    if(!D){ if(VED.cur.length) vEdDraw(); return; }
    if(D.pan){ const d=devicePixelRatio||1; VED.view.tx+=(e.clientX-D.x)*d; VED.view.ty+=(e.clientY-D.y)*d; D.x=e.clientX; D.y=e.clientY; vEdDraw(); return; }
    if(D.shape){ VED.cur[1]=p; vEdDraw(); return; }
    const dx=p[0]-D.p0[0], dy=p[1]-D.p0[1];
    if(D.vh){ const o=D.vh.o, s=D.snap; if(D.vh.rad) o.r=Math.max(2,Math.hypot(p[0]-o.c[0],p[1]-o.c[1])); else if(D.vh.i===-1) o.c=[s.c[0]+dx,s.c[1]+dy]; else o.pts[D.vh.i]=[s.pts[D.vh.i][0]+dx,s.pts[D.vh.i][1]+dy]; D.moved=1; vEdDraw(); return; }
    if(D.move){ D.snap.forEach(s=>{ const o=vObj(s.id); if(!o) return; if(o.t==='tree') o.c=[s.c[0]+dx,s.c[1]+dy]; else o.pts=s.pts.map(q=>[q[0]+dx,q[1]+dy]); }); D.moved=Math.hypot(dx,dy)>1; vEdDraw(); } });
  cv.addEventListener('pointerup',e=>{ const D=VED&&VED.drag; if(!D) return; VED.drag=null;
    if(D.shape==='tree'){ const [c,q]=VED.cur; VED.cur=[]; let r=Math.hypot(q[0]-c[0],q[1]-c[1]); if(r<3) r=2.5/vMpp(); const o={id:'v'+uid(),t:'tree',c,r,src:'manual',ok:true,h:+Math.min(18,Math.max(3,r*vMpp()*2.2)).toFixed(1),hs:'est'}; S.venue.objs.push(o); VED.sel=new Set([o.id]); VED.step='obj'; vCommit(); return; }
    if(D.shape==='r:block'){ const [a,b]=VED.cur; VED.cur=[]; if(Math.abs(b[0]-a[0])<4||Math.abs(b[1]-a[1])<4) return vEdDraw(); const x0=Math.min(a[0],b[0]), y0=Math.min(a[1],b[1]), x1=Math.max(a[0],b[0]), y1=Math.max(a[1],b[1]); const o={id:'v'+uid(),t:'block',pts:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],src:'manual',ok:true,h:1,hs:'est'}; S.venue.objs.push(o); VED.sel=new Set([o.id]); VED.step='obj'; vCommit(); return; }
    if(D.shape==='crop'){ const [a,b]=VED.cur; VED.cur=[]; const x0=Math.min(a[0],b[0]), y0=Math.min(a[1],b[1]), w=Math.abs(b[0]-a[0]), h=Math.abs(b[1]-a[1]); VED.tool='sel'; vEdTools(); if(w<10||h<10) return vEdDraw(); vSetCrop(x0,y0,w,h); return; }
    if((D.vh||D.move)&&D.moved){ /* sửa hình trong 2D → bỏ dịch chuyển 3D cũ của vật đó (hình mới là vị trí thật) */ (D.move?D.snap.map(s=>s.id):[D.vh.o.id]).forEach(id=>{ const o=vObj(id); if(o&&o.src==='auto') o.ok=true; }); vCommit(); } });
  cv.addEventListener('dblclick',e=>{ if(VED.tool==='bnd'||VED.tool.startsWith('d:')){ VED.cur.pop(); vFinish(); } });
  VED.kd=e=>{ if(!VED) return; const tg=e.target; if(tg&&/INPUT|SELECT|TEXTAREA/.test(tg.tagName)&&e.key!=='Escape') return;
    if(e.key===' '){ VED.space=e.type==='keydown'; e.preventDefault(); return; }
    if(e.key==='Escape'){ if(VED.cur.length){ VED.cur=[]; vEdDraw(); } else if(VED.tool!=='sel'){ VED.tool='sel'; vEdTools(); vEdDraw(); } else vCloseEditor(); e.preventDefault(); e.stopPropagation(); return; }
    if(e.key==='Enter'&&VED.cur.length){ vFinish(); e.preventDefault(); e.stopPropagation(); return; }
    if(e.key==='Backspace'&&VED.cur.length){ VED.cur.pop(); vEdDraw(); e.preventDefault(); e.stopPropagation(); return; }
    if((e.key==='Delete'||e.key==='Backspace')&&VED.sel.size){ vEdAct('seldelete'); e.preventDefault(); e.stopPropagation(); return; }
    if((e.ctrlKey||e.metaKey)&&(e.key==='z'||e.key==='Z')){ vEdAct(e.shiftKey?'redo':'undo'); e.preventDefault(); e.stopPropagation(); return; }
    if((e.ctrlKey||e.metaKey)&&(e.key==='y'||e.key==='Y')){ vEdAct('redo'); e.preventDefault(); e.stopPropagation(); return; } };
  window.addEventListener('keydown',VED.kd,true); window.addEventListener('keyup',e=>{ if(VED&&e.key===' ') VED.space=false; },true);
  VED.el.addEventListener('dragover',e=>e.preventDefault()); VED.el.addEventListener('drop',e=>{ e.preventDefault(); const f=e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) vFileIn(f); });
  VED.el.addEventListener('click',e=>{ const t=e.target.closest('[data-vtool],[data-vact],[data-vstep],[data-vhid],[data-vrm],[data-vdel],[data-vcaldel],[data-vsug],[data-vconv],.it'); if(!t||!VED) return;
    if(t.dataset.vtool){ VED.tool=t.dataset.vtool; VED.cur=[]; if(VED.tool==='persp'){ VEN.rotCv=vRotated(); vEdFit(); } else if(VED.view&&vBase()!==VEN.proc) vEdFit(); vEdTools(); vEdDraw(); return; }
    if(t.dataset.vstep){ VED.step=t.dataset.vstep; vEdSide(); return; }
    if(t.dataset.vhid){ const o=vObj(t.dataset.vhid); o.hid=o.hid?0:1; return vCommit(); }
    if(t.dataset.vrm){ const o=vObj(t.dataset.vrm); o.rm=o.rm?0:1; return vCommit(); }
    if(t.dataset.vdel){ vDelObjs([t.dataset.vdel]); return vCommit(); }
    if(t.dataset.vsug){ const [id,k]=t.dataset.vsug.split('|'), o=vObj(id); o.map=k; if(!o.name) o.name=M3[k].n; return vCommit(); }
    if(t.dataset.vconv){ const r=vConvert([t.dataset.vconv],S.venue.fit); if(r.warn.length) udxToast(r.warn[0]); return vCommit(); }
    if(t.dataset.vcaldel){ S.venue.cal.pairs.splice(+t.dataset.vcaldel,1); return vCommit(); }
    if(t.dataset.vact) return vEdAct(t.dataset.vact);
    if(t.classList.contains('it')&&!e.target.closest('input,select,button')){ const id=t.dataset.vid; if(e.shiftKey) VED.sel.has(id)?VED.sel.delete(id):VED.sel.add(id); else VED.sel=new Set([id]); vEdSide(); vEdDraw(); } });
  VED.el.addEventListener('change',e=>{ const t=e.target, v=S.venue; if(!v&&t.id!=='vFile') return;
    if(t.id==='vFile'&&t.files[0]) return vFileIn(t.files[0]);
    if(t.id==='vKind'){ v.kind=t.value; if(v.kind==='plan'&&v.lic.src==='user') v.lic.src='plan'; return vCommit(); }
    if(t.id==='vName'){ v.name=t.value.trim()||v.name; return vCommit(); } if(t.id==='vLic'){ v.lic.src=t.value; return vCommit(); }
    if(t.id==='vRot'||t.id==='vRotN'){ v.rot=+t.value||0; vProcess(); vEdFit(); return vCommit(); }
    if(t.id==='vPW'||t.id==='vPL'){ if(v.persp){ v.persp[t.id==='vPW'?'W':'L']=+t.value||0; vProcess(); vEdFit(); vCommit(); } return; }
    if(t.id==='vEst'){ v.cal.est=Math.max(5,+t.value||80); return vCommit(); } if(t.id==='vDetOut'){ v.detOut=t.checked; return save(); }
    if(t.dataset.vcalm!==undefined){ v.cal.pairs[+t.dataset.vcalm].m=Math.max(0,+String(t.value).replace(',','.')||0); return vCommit(); }
    if(t.dataset.vtype){ const o=vObj(t.dataset.vtype); o.t=t.value; if(o.hs!=='user') o.h=VT[o.t].h; o.ok=true; return vCommit(); }
    if(t.dataset.vh){ const o=vObj(t.dataset.vh); o.h=Math.max(.05,+String(t.value).replace(',','.')||VT[o.t].h); o.hs='user'; o.ok=true; return vCommit(); }
    if(t.id==='vFit'){ v.fit=t.value; return save(); }
    if(t.dataset.vname){ const o=vObj(t.dataset.vname); o.name=t.value.trim(); return vCommit(); }
    if(t.dataset.vmap){ const o=vObj(t.dataset.vmap), m=String(t.value).match(/\[([\w]+)\]\s*$/); if(m&&M3[m[1]]){ o.map=m[1]; if(!o.name) o.name=M3[m[1]].n; } else if(!t.value.trim()) delete o.map; else { udxToast('Chọn một mẫu trong danh sách gợi ý'); } return vCommit(); }
    if(t.dataset.vchk){ t.checked?VED.sel.add(t.dataset.vchk):VED.sel.delete(t.dataset.vchk); vEdSide(); vEdDraw(); } });
  window.addEventListener('resize',()=>{ if(VED) vEdDraw(); }); }
function vSetCrop(x0,y0,w,h){ const v=S.venue, old=v.crop||[0,0,0,0]; /* toạ độ khung cắt theo ảnh trước khi cắt */ const nx=old[0]+x0, ny=old[1]+y0, dx=x0, dy=y0;
  v.objs.forEach(o=>{ if(o.t==='tree') o.c=[o.c[0]-dx,o.c[1]-dy]; else o.pts=o.pts.map(p=>[p[0]-dx,p[1]-dy]); }); v.bnd=v.bnd.map(p=>[p[0]-dx,p[1]-dy]); v.cal.pairs.forEach(p=>{ p.a=[p.a[0]-dx,p.a[1]-dy]; p.b=[p.b[0]-dx,p.b[1]-dy]; });
  v.crop=[nx,ny,w,h]; vProcess(); vEdFit(); vCommit(); }
function vDelObjs(ids){ const v=S.venue; ids.forEach(id=>{ v.objs=v.objs.filter(o=>o.id!==id); if(S.fx) delete S.fx['v:'+id]; VED&&VED.sel.delete(id); }); }
async function vFileIn(f){ if(!/^image\//.test(f.type)){ udxToast('Chỉ nhận file ảnh (JPG, PNG, WEBP…)'); return; } const url=await new Promise(r=>{ const fr=new FileReader(); fr.onload=()=>r(fr.result); fr.readAsDataURL(f); });
  if(S.venue&&S.venue.objs.length&&!(await askModal('Thay ảnh địa điểm? Các vùng đã vẽ sẽ được giữ nhưng có thể lệch so với ảnh mới.','Thay ảnh'))) return;
  const keep=S.venue&&S.venue.objs.length?S.venue:null; await vImport(url,f.name,{name:keep?keep.name:undefined}); if(keep){ S.venue.objs=keep.objs; S.venue.bnd=keep.bnd; S.venue.cal=keep.cal; S.venue.id=keep.id; }
  save(); if(VED){ VED.step='img'; vEdFit(); vEdSide(); vEdDraw(); } }
async function vEdAct(a){ const v=S.venue; if(a==='close') return vCloseEditor(); if(a==='fit'){ vEdFit(); return vEdDraw(); }
  if(a==='undo'||a==='redo'){ histGo(a==='undo'?-1:1); if(S.venue&&VEN.img) vProcess(); if(VED){ VED.sel=new Set([...VED.sel].filter(id=>vObj(id))); vEdSide(); vEdDraw(); } return; }
  if(!v) return;
  if(a==='rot90'||a==='rot-90'){ v.rot=(((v.rot||0)+(a==='rot90'?90:-90)+540)%360)-180; vProcess(); vEdFit(); return vCommit(); }
  if(a==='persp-off'){ v.persp=null; vProcess(); vEdFit(); return vCommit(); } if(a==='crop-off'){ const c=v.crop; if(c) vSetCrop(-c[0],-c[1],0,0); v.crop=null; vProcess(); vEdFit(); return vCommit(); }
  if(a==='bnd-clear'){ v.bnd=[]; return vCommit(); }
  if(a==='detect'){ const t0=performance.now(); const r=vDetect(); const n=vApplyDetect(r,true); VEN.lastDet={...r.stats,ms:Math.round(performance.now()-t0)}; udxToast(`Đã đề xuất ${n} đối tượng (${r.stats.buildings} nhà, ${r.stats.trees} cây, ${r.stats.roads} đường) – hãy kiểm tra`); VED.step='obj'; return vCommit(); }
  if(a==='convall'){ const r=vConvert(v.objs.filter(o=>o.t==='block'&&o.map&&!o.conv).map(o=>o.id),v.fit); udxToast(`Đã chuyển thành đạo cụ${r.warn.length?` – ${r.warn.length} khối khác kích thước mẫu`:''}`); VED.convWarn=r.warn; return vCommit(); }
  if(a==='approve'){ v.objs.forEach(o=>{ if(o.src==='auto') o.ok=true; }); return vCommit(); }
  if(a==='dropauto'){ vDelObjs(v.objs.filter(o=>o.src==='auto'&&!o.ok).map(o=>o.id)); return vCommit(); }
  const sel=[...VED.sel].map(vObj).filter(Boolean);
  if(a==='seldelete'){ vDelObjs(sel.map(o=>o.id)); return vCommit(); }
  if(a==='selhide'){ const h=sel.every(o=>o.hid)?0:1; sel.forEach(o=>o.hid=h); return vCommit(); }
  if(a==='selrm'){ const h=sel.every(o=>o.rm)?0:1; sel.forEach(o=>o.rm=h); return vCommit(); }
  if(a==='selgroup'){ const g=sel.every(o=>o.g&&o.g===sel[0].g)?null:'g'+uid(); sel.forEach(o=>{ if(g) o.g=g; else delete o.g; }); udxToast(g?`Đã nhóm ${sel.length} đối tượng – di chuyển cùng nhau`:'Đã bỏ nhóm'); return vCommit(); }
  if(a==='seldup'){ const off=2/vMpp(), nw=sel.map(o=>{ const c=clone(o); c.id='v'+uid(); delete c.g; if(c.t==='tree') c.c=[c.c[0]+off,c.c[1]+off]; else c.pts=c.pts.map(p=>[p[0]+off,p[1]+off]); return c; }); v.objs.push(...nw); VED.sel=new Set(nw.map(o=>o.id)); return vCommit(); }
  if(a==='build'){ v.on=true; vFitSite(); if(!v.objs.length&&VEN.proc){ /* chưa tách đối tượng → tự nhận diện (đề xuất) để cây / nhà xoá được */ const r=vDetect(); vApplyDetect(r,true); VEN.lastDet=r.stats; } if(v.kind==='plan'&&!v.fxCleared){ /* bản vẽ đã có đủ bố trí → bỏ cổng, khu tập kết, lều mặc định của ứng dụng (khôi phục được bằng Hoàn tác) */ S.fx=S.fx||{}; ['gate','zone','medic','coord'].forEach(k=>{ S.fx[k]={...(S.fx[k]||{}),del:true}; }); v.fxCleared=1; udxToast('Đã bỏ cổng, khu tập kết, lều mặc định – bố trí lấy theo bản vẽ'); } vCloseEditor(true); S.tab='site'; if(v.view==='photo'||v.view==='2d'||v.view==='2dp'||v.view==='cmp') v.view='3dp'; vRefresh(); render(); setTimeout(()=>{ try{ camPreset('3d'); }catch(e){} vViewBar(); },120); return; }
  if(a==='png-photo'||a==='png-plan'||a==='png-planp') return vExportPNG(a.slice(4));
  if(a==='delvenue'){ if(!(await askModal('Xoá địa điểm khỏi dự án? Ảnh, ranh giới và mọi đối tượng địa điểm bị xoá (có thể Hoàn tác).','Xoá địa điểm'))) return; Object.keys(S.fx||{}).forEach(k=>{ if(k.startsWith('v:')) delete S.fx[k]; }); S.venue=null; VEN.proc=null; vCloseEditor(true); save(); scheduleBuild(); render(); vViewBar(); } }

/* ---------- thanh chế độ xem trên khung phối cảnh ---------- */
const VVIEWS=[['photo','🛰 Ảnh gốc'],['2d','2D'],['2dp','2D + đạo cụ'],['3d','3D hiện trạng'],['3dp','3D + đạo cụ'],['cmp','⇆ So sánh']];
function vViewBar(){ vCss(); const host=document.getElementById('vpwrap')||document.getElementById('vp'); if(!host) return; let bar=document.getElementById('vBar'), ov=document.getElementById('vOv');
  const on=S.venue&&S.venue.on&&S.tab==='site';
  if(!on){ if(bar) bar.remove(); if(ov) ov.remove(); return; }
  if(getComputedStyle(host).position==='static') host.style.position='relative';
  if(!bar){ bar=document.createElement('div'); bar.id='vBar'; bar.className='vbar'; host.appendChild(bar); bar.addEventListener('click',e=>{ const b=e.target.closest('[data-vview]'); if(b){ vSetView(b.dataset.vview); return; } if(e.target.closest('[data-vact="edit"]')) vOpenEditor('obj'); if(e.target.closest('[data-vact="ghost"]')){ S.venue.ghost=S.venue.ghost===false; save(); scheduleBuild(true); vViewBar(); } }); }
  const v=S.venue; bar.innerHTML=`<span>📍 ${esc(v.name)}</span>${VVIEWS.map(([k,l])=>`<button data-vview="${k}" class="${v.view===k?'on':''}">${l}</button>`).join('')}${v.view==='3dp'?`<button data-act="x" data-vact="ghost" class="${v.ghost!==false?'on':''}" title="Hiện vật đề xuất tháo dỡ dạng mờ đỏ (tắt = phối cảnh thiết kế đã bỏ các vật đó)">⚠ vật tháo dỡ</button>`:''}<button data-vact="edit">✎ Sửa 2D</button>`;
  const flat=['photo','2d','2dp','cmp'].includes(v.view);
  if(flat){ if(!ov){ ov=document.createElement('div'); ov.id='vOv'; ov.innerHTML='<canvas></canvas>'; host.appendChild(ov); } vDrawOverlay(); } else if(ov) ov.remove(); }
function vSetView(k){ const v=S.venue; if(!v) return; v.view=k; save(); if((k==='3d'||k==='3dp')&&S.view2d==='2d'){ try{ setView2d('3d'); }catch(e){} }   /* đang ở chế độ chỉ 2D của ứng dụng → bấm 3D phải ra 3D */ if(k==='cmp') VEN.cmp=null; scheduleBuild(true); setTimeout(()=>{ vViewBar(); if(k==='cmp') vCompare(); },80); }
/* vẽ 2D: ảnh gốc / mặt bằng / mặt bằng + đạo cụ, dùng chung cho màn hình và file 4K */
function vPlanDraw(cv,mode,opt){ opt=opt||{}; const x=cv.getContext('2d'), W=cv.width, H=cv.height, v=S.venue, P=VEN.proc, m=vMpp(); if(!P) return false;
  const B=vBndM(); let x0,x1,z0,z1; if(mode==='photo'){ const o=vOrigin(); x0=-o[0]*m; z0=-o[1]*m; x1=(P.width-o[0])*m; z1=(P.height-o[1])*m; } else { const pts=B||[[-P.width*m/2,-P.height*m/2],[P.width*m/2,P.height*m/2]]; x0=Math.min(...pts.map(p=>p[0]))-6; x1=Math.max(...pts.map(p=>p[0]))+6; z0=Math.min(...pts.map(p=>p[1]))-6; z1=Math.max(...pts.map(p=>p[1]))+8; }
  const top=opt.head===false?0:Math.round(H*.06), sc=Math.min(W/(x1-x0),(H-top)/(z1-z0)), ox=(W-(x1-x0)*sc)/2-x0*sc, oz=top+(H-top-(z1-z0)*sc)/2-z0*sc, X=a=>ox+a*sc, Z=b=>oz+b*sc, k=Math.max(1,W/1400);
  x.fillStyle='#f4f5f8'; x.fillRect(0,0,W,H); const o=vOrigin(); x.save(); x.globalAlpha=mode==='photo'?1:.28; x.imageSmoothingQuality='high'; x.drawImage(mode==='photo'?P:(VEN.clean||P),X(-o[0]*m),Z(-o[1]*m),P.width*m*sc,P.height*m*sc); x.restore();
  const poly=(Q,close)=>{ x.beginPath(); Q.forEach((p,i)=>i?x.lineTo(X(p[0]),Z(p[1])):x.moveTo(X(p[0]),Z(p[1]))); if(close) x.closePath(); };
  if(B){ x.setLineDash([12*k,7*k]); x.strokeStyle='#ff7a45'; x.lineWidth=3*k; poly(B,true); x.stroke(); x.setLineDash([]); }
  v.objs.forEach(ob=>{ const t=VT[ob.t]; if(mode==='photo'&&!opt.regions) return; const Q=vObjPoly(ob); x.fillStyle=t.c+(ob.hid?'30':mode==='photo'?'55':'b0'); x.strokeStyle=ob.rm?'#e03131':t.c; x.lineWidth=(ob.rm?2.4:1.4)*k; if(ob.rm) x.setLineDash([7*k,5*k]);
    poly(Q,true); x.fill(); x.stroke(); x.setLineDash([]);
    if(mode!=='photo'&&(ob.t==='building'||ob.rm)){ const c=Q.reduce((a,p)=>[a[0]+p[0]/Q.length,a[1]+p[1]/Q.length],[0,0]), A=vPolyArea(Q), fs=Math.max(10*k,Math.min(16*k,Math.sqrt(A)*sc/8)); x.font=`600 ${fs}px sans-serif`; x.textAlign='center'; x.fillStyle=ob.rm?'#c92a2a':'#3b2020';
      x.fillText((ob.name||t.n)+(ob.rm?' (đề xuất tháo dỡ)':''),X(c[0]),Z(c[1])); if(ob.t==='building') x.fillText(`${Math.round(A)} m² · cao ${vObjH(ob).toFixed(1).replace('.',',')} m${ob.hs!=='user'?' (TK)':''}`,X(c[0]),Z(c[1])+fs*1.2); } });
  if(mode==='2dp'||mode==='photo'&&opt.props){ let items=[]; try{ items=plan2dCollect().filter(i=>!(i.ref&&i.ref.fx&&String(i.ref.fx).startsWith('v:'))); }catch(e){}
    items.forEach(i=>{ x.save(); x.translate(X(i.cx),Z(i.cz)); x.rotate(-i.ry); x.fillStyle=(i.col||'#4f8cff')+'cc'; x.strokeStyle='#1c2238'; x.lineWidth=1.4*k; x.fillRect(-i.w*sc/2,-i.d*sc/2,i.w*sc,i.d*sc); x.strokeRect(-i.w*sc/2,-i.d*sc/2,i.w*sc,i.d*sc); x.restore();
      if(i.w*sc>40*k){ const fs=Math.max(9*k,Math.min(14*k,i.w*sc/7)); x.font=`600 ${fs}px sans-serif`; x.textAlign='center'; const t=i.name.length>24?i.name.slice(0,23)+'…':i.name, tw=x.measureText(t).width; x.fillStyle='#ffffffd8'; x.fillRect(X(i.cx)-tw/2-3,Z(i.cz)-fs*.8,tw+6,fs*1.5); x.fillStyle='#1c2238'; x.fillText(t,X(i.cx),Z(i.cz)+fs*.35); } }); }
  /* tiêu đề, thước tỷ lệ, chú giải */
  if(opt.head!==false){ x.fillStyle='#1c2238'; x.textAlign='left'; x.font=`700 ${18*k}px sans-serif`; x.fillText(`${v.name} – ${({photo:'Ảnh gốc + vùng nhận diện','2d':'Mặt bằng hiện trạng','2dp':'Mặt bằng bố trí đạo cụ'})[mode]||''}`,14*k,26*k);
    x.font=`${12*k}px sans-serif`; const c=vCal(); x.fillStyle=VSTAT[c.status][1]; x.fillText(`Mã ${v.id} · ${VSTAT[c.status][0]}${c.err!=null?` (sai số ${c.err.toFixed(1)}%)`:''}${B?` · diện tích ${Math.round(vPolyArea(B)).toLocaleString('vi-VN')} m²`:''}${v.lic.src==='google'?' · Ảnh nền © Google – chỉ dùng nội bộ':''}`,14*k,46*k); }
  const L=[1,2,5,10,20,50,100].find(L=>L*sc>90*k)||100, bx=14*k, by=H-20*k; x.strokeStyle='#1c2238'; x.lineWidth=2.5*k; x.beginPath(); x.moveTo(bx,by); x.lineTo(bx+L*sc,by); x.moveTo(bx,by-6*k); x.lineTo(bx,by+6*k); x.moveTo(bx+L*sc,by-6*k); x.lineTo(bx+L*sc,by+6*k); x.stroke(); x.fillStyle='#1c2238'; x.font=`600 ${12*k}px sans-serif`; x.textAlign='left'; x.fillText(`${L} m`,bx+L*sc+8*k,by+4*k);
  const used=Object.keys(VT).filter(t=>v.objs.some(o=>o.t===t)); x.font=`${11*k}px sans-serif`; let lx=W-14*k, ly=H-20*k; [...used].reverse().forEach(t=>{ const tw=x.measureText(VT[t].n).width; lx-=tw+30*k; x.fillStyle=VT[t].c; x.fillRect(lx,ly-9*k,14*k,11*k); x.fillStyle='#1c2238'; x.fillText(VT[t].n,lx+18*k,ly); });
  return true; }
function vDrawOverlay(){ const ov=document.getElementById('vOv'); if(!ov||!S.venue) return; const v=S.venue, cv=ov.querySelector('canvas'), r=ov.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); cv.width=Math.max(10,r.width*d|0); cv.height=Math.max(10,r.height*d|0);
  if(v.view==='cmp'){ const x=cv.getContext('2d'); x.fillStyle='#1c2238'; x.fillRect(0,0,cv.width,cv.height); const C=VEN.cmp; if(!C){ x.fillStyle='#fff'; x.font=`${14*d}px sans-serif`; x.textAlign='center'; x.fillText('Đang dựng ảnh so sánh…',cv.width/2,cv.height/2); return; }
    const w2=cv.width/2-6*d, hh=Math.min(cv.height-40*d,w2*C.h/C.w), y=(cv.height-hh)/2+12*d; [[C.a,'HIỆN TRẠNG (ảnh thật dựng 3D, chưa đạo cụ)',0],[C.b,'THIẾT KẾ (đạo cụ UDIKA, bỏ vật đề xuất tháo dỡ)',w2+12*d]].forEach(([im,t,x0])=>{ x.drawImage(im,x0,y,w2,hh); x.fillStyle='#fff'; x.font=`700 ${13*d}px sans-serif`; x.textAlign='left'; x.fillText(t,x0+8*d,y-8*d); }); return; }
  vPlanDraw(cv,v.view==='photo'?'photo':v.view,{regions:false,head:true}); }
/* chụp 3D theo một chế độ (dùng cho So sánh) */
function vCapture(mode,w,h){ const r=R.renderer, cam=R.camera, oldA=cam.aspect, pr=r.getPixelRatio(), size=new THREE.Vector2(); r.getSize(size); VEN.capMode=mode; build(); const hid=hideForPhoto(); R.shadowDirty=true; try{ R.renderer.shadowMap.needsUpdate=true; }catch(e){}   /* bóng đổ phải tính lại theo cảnh mới (nếu không còn bóng của vật đã bỏ) */
  try{ r.setPixelRatio(1); r.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); r.render(R.scene,cam); const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(r.domElement,0,0,w,h); return c; }
  finally{ hid.forEach(o=>o.visible=true); VEN.capMode=null; r.setPixelRatio(pr); r.setSize(size.x,size.y,false); cam.aspect=oldA; cam.updateProjectionMatrix(); build(); } }
function vCompare(w,h){ if(!R||!S.venue) return null; w=w||1920; h=h||1080; try{ const a=vCapture('exist',w,h), b=vCapture('design',w,h); VEN.cmp={a,b,w,h}; vDrawOverlay(); return VEN.cmp; }catch(e){ console.warn('cmp',e); return null; } }
async function vSaveFile(cv,suffix){ const url=cv.toDataURL('image/png'), fn=(typeof slugify==='function'?slugify(S.venue.name):'dia-diem')+'-'+suffix+'.png'; VEN.lastExport={fn,w:cv.width,h:cv.height,bytes:url.length};
  if(typeof DL!=='undefined'&&DL){ try{ await DL.save({filename:fn,data:dataURLtoBlob(url)}); return fn; }catch(e){ if(e&&e.code==='declined') return null; } } const a=document.createElement('a'); a.href=url; a.download=fn; a.click(); return fn; }
async function vExportPNG(mode,W,H){ W=W||3840; H=H||2160; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; if(!vPlanDraw(cv,mode,{regions:true,props:mode!=='photo'})) return null; return vSaveFile(cv,({photo:'anh-goc-vung',plan:'mat-bang-hien-trang',planp:'mat-bang-dao-cu','2d':'mat-bang-hien-trang','2dp':'mat-bang-dao-cu'})[mode]+'-'+W+'x'+H); }
async function vExportCompare(){ const C=vCompare(1920,1080); if(!C) return; const cv=document.createElement('canvas'); cv.width=3840; cv.height=1160; const x=cv.getContext('2d'); x.fillStyle='#1c2238'; x.fillRect(0,0,3840,1160); x.drawImage(C.a,0,80); x.drawImage(C.b,1920,80); x.fillStyle='#fff'; x.font='700 34px sans-serif'; x.fillText('HIỆN TRẠNG',24,54); x.fillText('THIẾT KẾ – '+S.venue.name,1944,54); return vSaveFile(cv,'so-sanh-hien-trang-thiet-ke-3840x1160'); }

/* ---------- thẻ "Địa điểm thực tế" trong tab Mặt bằng ---------- */
function vCard(){ const v=S.venue; if(!v) return `<div class="card"><b>🛰 Tạo địa điểm từ ảnh</b><p class="note" style="margin:6px 0">Nhập ảnh vệ tinh, drone, ảnh hiện trường hoặc bản vẽ mặt bằng → căn tỷ lệ thật → vẽ ranh giới → nhận diện nhà, cây, đường → dựng thành các đối tượng 3D sửa được → đặt đạo cụ UDIKA đúng kích thước.</p><div class="btns"><button class="btn pri" data-act="venueopen">🛰 Tạo địa điểm từ ảnh</button></div></div>`;
  const c=vCal(), nh=v.objs.filter(o=>o.hid).length, nr=v.objs.filter(o=>o.rm).length, cnt=t=>v.objs.filter(o=>o.t===t).length, B=vBndM();
  return `<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>🛰 ${esc(v.name)}</b><span class="note">${v.id}</span><span style="background:${VSTAT[c.status][1]};color:#fff;border-radius:999px;padding:2px 8px;font-size:12px">${VSTAT[c.status][0]}${c.err!=null?` · ${c.err.toFixed(1)}%`:''}</span></div>
   <p class="note" style="margin:6px 0">${B?`Ranh giới ${Math.round(vPolyArea(B)).toLocaleString('vi-VN')} m² · `:''}${cnt('building')} nhà · ${cnt('tree')} cây · ${cnt('road')} đường · ${v.objs.length} đối tượng${nh?` · ${nh} đang ẩn`:''}${nr?` · ${nr} đề xuất tháo dỡ`:''}${v.lic.src==='google'?'<br><span style="color:#c92a2a">Ảnh nền Google – chỉ dùng thử nội bộ.</span>':''}${!VEN.proc?'<br>Đang tải ảnh địa điểm…':''}</p>
   ${!v.objs.length?`<div class="note" style="margin:6px 0;padding:8px;border:1px solid #ff7a45;border-radius:8px">⚠ Ảnh chưa được tách thành đối tượng – cây, nhà trong ảnh lúc này chỉ là <b>hình in trên nền</b>, chưa chọn / xoá được. Bấm <b>🔍 Tách cây, nhà thành đối tượng</b> (hoặc vẽ tay trong ✎ Sửa địa điểm), sau đó bấm vào cây / nhà trên 3D hoặc mặt bằng 2D để xoá.</div>`:''}
   <div class="btns"><button class="btn ${v.objs.length?'':'pri'}" data-act="venuedetect">🔍 Tách cây, nhà thành đối tượng</button><button class="btn ${v.objs.length?'pri':''}" data-act="venueopen">✎ Sửa địa điểm (2D)</button><button class="btn" data-act="venuetoggle">${v.on?'Tắt':'Bật'} địa điểm trong phối cảnh</button>${nh?`<button class="btn" data-act="venueunhide">👁 Hiện lại ${nh} vật đang ẩn</button>`:''}</div>
   <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="venuepng" data-m="photo">⇩ Ảnh gốc + vùng 4K</button><button class="btn sm" data-act="venuepng" data-m="2d">⇩ Mặt bằng 2D 4K</button><button class="btn sm" data-act="venuepng" data-m="2dp">⇩ Mặt bằng + đạo cụ 4K</button><button class="btn sm" data-act="venuecmp">⇩ So sánh hiện trạng / thiết kế</button></div></div>`; }
vSite=(function(_v){ return function(){ const h=_v.apply(this,arguments); setTimeout(vViewBar,0); return h.replace('<h2>Mặt bằng</h2>','<h2>Mặt bằng</h2>'+vCard()); }; })(vSite);
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act^="venue"],[data-act^="vsel"]'); if(!b) return; const a=b.dataset.act; e.preventDefault(); e.stopImmediatePropagation(); const v=S.venue;
  if(a==='venueopen') return vOpenEditor(v?'obj':'img');
  if(!v) return;
  if(a==='venuedetect'){ if(!VEN.proc){ udxToast('Ảnh địa điểm đang tải, thử lại sau giây lát'); return; } const r=vDetect(); const n=vApplyDetect(r,true); VEN.lastDet=r.stats; v.on=true; vRefresh(); render(); udxToast(n?`Đã tách ${n} đối tượng (đề xuất): bấm vào cây / nhà để chọn → 🗑 Xoá`:'Không nhận ra đối tượng nào – mở ✎ Sửa địa điểm để vẽ tay'); return; }
  if(a==='venuetoggle'){ v.on=!v.on; if(v.on) vFitSite(); save(); scheduleBuild(); render(); return; }
  if(a==='venueunhide'){ v.objs.forEach(o=>delete o.hid); save(); scheduleBuild(true); render(); return; }
  if(a==='venuepng') return vExportPNG(b.dataset.m);
  if(a==='venuecmp') return vExportCompare();
  const sid=R&&R.sel&&R.sel.fx&&String(R.sel.fx).startsWith('v:')?R.sel.fx.slice(2):null, o=sid&&vObj(sid); if(!o) return;
  if(a==='vselhide'){ o.hid=1; R.sel=null; save(); scheduleBuild(true); refreshSel(); udxToast('Đã ẩn trong phối cảnh – hiện lại ở thẻ Địa điểm hoặc trình sửa 2D'); return; }
  if(a==='vselrm'){ o.rm=o.rm?0:1; save(); scheduleBuild(true); refreshSel(); return; }
  if(a==='vseldup'){ const c=clone(o), off=2/vMpp(); c.id='v'+uid(); delete c.g; if(c.t==='tree') c.c=[c.c[0]+off,c.c[1]+off]; else c.pts=c.pts.map(p=>[p[0]+off,p[1]+off]); const st=S.fx&&S.fx['v:'+o.id]; if(st) (S.fx=S.fx||{})['v:'+c.id]={...st,x:(st.x??0)+2,z:(st.z??0)+2}; v.objs.push(c); R.sel={fx:'v:'+c.id}; vRefresh(); refreshSel(); return; }
  if(a==='vseledit'){ vOpenEditor('obj'); if(VED){ VED.sel=new Set([o.id]); vEdSide(); vEdDraw(); } return; } },true);
document.addEventListener('change',e=>{ const t=e.target; if(!t||!t.id||!/^vsel(t|h|c|n)$/.test(t.id)) return; const sid=R&&R.sel&&R.sel.fx&&String(R.sel.fx).slice(2), o=sid&&vObj(sid); if(!o) return;
  if(t.id==='vselt'){ o.t=t.value; if(o.hs!=='user') o.h=VT[o.t].h; } if(t.id==='vselh'){ o.h=Math.max(.05,+String(t.value).replace(',','.')||VT[o.t].h); o.hs='user'; } if(t.id==='vselc'){ o.col=t.value; o.colUser=1; } if(t.id==='vseln') o.name=t.value.trim();
  vRefresh(t.id!=='vselt'?false:undefined); refreshSel(); });
/* bảng chọn khi bấm vào đối tượng địa điểm trong 3D */
refreshSel=(function(_r){ return function(){ const el=$('#seltool'); if(el&&R&&R.sel&&R.sel.fx&&String(R.sel.fx).startsWith('v:')){ const o=vObj(R.sel.fx.slice(2)), fg=R.props.find(p=>p.userData.fx===R.sel.fx); if(!o||!fg){ el.hidden=true; return; }
    const t=VT[o.t], q={x:fg.position.x,z:fg.position.z,...((S.fx&&S.fx[R.sel.fx])||{})}, P=vObjPoly(o);
    el.hidden=false; el.innerHTML=`<div class="r1"><b>${esc(o.name||t.n)}</b><span>địa điểm thật · ${o.src==='auto'?(o.ok?'nhận diện tự động, đã duyệt':'đề xuất tự động – chưa duyệt'):'vẽ tay'} · ${Math.round(vPolyArea(P))} m²${o.rm?' · <b style="color:#c92a2a">đề xuất tháo dỡ</b>':''}</span>
      <button data-act="selrot">⟲ 45°</button><button data-act="vselhide" title="Ẩn trong phối cảnh – vật vẫn còn ngoài thực tế">🙈 Ẩn trong phối cảnh</button><button data-act="vselrm">${o.rm?'↺ Bỏ đề xuất tháo dỡ':'⚠ Đề xuất tháo dỡ / di dời'}</button><button data-act="vseldup">⧉ Nhân bản</button><button data-act="vseledit">✎ Sửa hình 2D</button><button data-act="seldel" class="del">🗑 Xoá</button><button data-act="seldesel">✕</button></div>
      <div class="r2"><label>Tên<input id="vseln" value="${esc(o.name||'')}" placeholder="${esc(t.n)}" style="width:120px"></label><label>Loại<select id="vselt">${Object.entries(VT).filter(([k])=>(k==='tree')===(o.t==='tree')&&((VT[k].geo==='line')===(t.geo==='line'))).map(([k,v])=>`<option value="${k}" ${k===o.t?'selected':''}>${v.n}</option>`).join('')}</select></label>
      ${t.h?`<label>Cao<input id="vselh" type="number" step="0.1" min="0.05" value="${o.h??t.h}"></label><em>m${o.hs!=='user'?' (tham khảo)':''}</em>`:''}<label>Màu<input id="vselc" type="color" value="${o.col||(o.t==='building'?'#e9e4da':t.c)}"></label></div>${rotRows(q,FXB[R.sel.fx]||{x:1,y:1,z:1})}`; return; }
  return _r.apply(this,arguments); }; })(refreshSel);
deleteSel=(function(_d){ return function(){ if(R&&R.sel&&R.sel.fx&&String(R.sel.fx).startsWith('v:')){ const id=R.sel.fx.slice(2); vDelObjs([id]); R.sel=null; vRefresh(); refreshSel(); udxToast('Đã xoá khỏi địa điểm (Hoàn tác được)'); return; } return _d.apply(this,arguments); }; })(deleteSel);
/* nhóm: kéo một vật trong nhóm → cả nhóm đi cùng */
save=(function(_s){ return function(){ try{ const v=S.venue; if(v&&v.objs.some(o=>o.g)){ VEN.fxLast=VEN.fxLast||{}; const groups={}; v.objs.forEach(o=>{ if(o.g) (groups[o.g]=groups[o.g]||[]).push(o); });
      Object.values(groups).forEach(G=>{ const moved=G.find(o=>{ const st=S.fx&&S.fx['v:'+o.id], l=VEN.fxLast[o.id]; return st&&l&&((st.x??l.x)!==l.x||(st.z??l.z)!==l.z); });
        if(moved){ const st=S.fx['v:'+moved.id], l=VEN.fxLast[moved.id], dx=(st.x??l.x)-l.x, dz=(st.z??l.z)-l.z; G.forEach(o=>{ if(o===moved) return; const c=vObjCenter(o), s=(S.fx['v:'+o.id]=S.fx['v:'+o.id]||{}); s.x=(s.x??c[0])+dx; s.z=(s.z??c[1])+dz; }); try{ scheduleBuild(true); }catch(e){} } });
      v.objs.forEach(o=>{ const c=vObjCenter(o), st=(S.fx&&S.fx['v:'+o.id])||{}; VEN.fxLast[o.id]={x:st.x??c[0],z:st.z??c[1]}; }); } }catch(e){ console.warn('vgroup',e); } return _s.apply(this,arguments); }; })(save);
/* ---------- cảnh báo bố trí theo địa điểm thật ---------- */
function vSegDist(p,a,b){ const dx=b[0]-a[0], dz=b[1]-a[1], L=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L)); return Math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1]); }
function vInPoly(p,P){ let c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0]) c=!c; } return c; }
function vSegX(a,b,c,d){ const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])); return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b); }
function vPolyHit(A,B){ for(let i=0;i<A.length;i++) for(let j=0;j<B.length;j++) if(vSegX(A[i],A[(i+1)%A.length],B[j],B[(j+1)%B.length])) return true; return vInPoly(A[0],B)||vInPoly(B[0],A); }
function vPolyDist(A,B){ if(vPolyHit(A,B)) return 0; let d=1e9; A.forEach(p=>{ for(let j=0;j<B.length;j++) d=Math.min(d,vSegDist(p,B[j],B[(j+1)%B.length])); }); B.forEach(p=>{ for(let j=0;j<A.length;j++) d=Math.min(d,vSegDist(p,A[j],A[(j+1)%A.length])); }); return d; }
function vLayout(){ if(!vOn()) return null; let items=[]; try{ items=plan2dCollect(); }catch(e){ items=plan2dCollectData(); } items=items.filter(i=>!(i.ref&&i.ref.fx&&String(i.ref.fx).startsWith('v:')));
  const obb=i=>{ const c=Math.cos(i.ry||0), s=Math.sin(i.ry||0); return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{ const lx=a*i.w/2, lz=b*i.d/2; return [i.cx+lx*c+lz*s,i.cz-lx*s+lz*c]; }); };
  const props=items.filter(i=>i.kind==='prop'||i.kind==='st'||(i.kind==='fx'&&i.ref.fx!=='zone')).map(i=>({...i,P:obb(i)}));
  const V=S.venue.objs.filter(o=>!o.rm).map(o=>({o,P:vObjPoly(o)})), B=vBndM(), out={over:[],near:[],outB:[],road:[],props};
  const CLR={building:1.0,tree:.5,wall:.5,fence:.5,stair:.8,other:.5};
  props.forEach(p=>{ V.forEach(({o,P})=>{ const t=o.t; if(t==='ground') return; const nm=o.name||VT[t].n;
      if(t==='road'||t==='landscape'){ if(vPolyHit(p.P,P)) out.road.push(`<b>${esc(p.name)}</b> đặt trên ${VT[t].n.toLowerCase()}${o.hid?' (vật đang ẩn)':''}`); return; }
      const d=vPolyDist(p.P,P); if(d===0) out.over.push(`<b>${esc(p.name)}</b> đè lên <b>${esc(nm)}</b>${t==='tree'?' (gốc/tán cây)':''}${o.hid?' – vật này chỉ đang ẨN trong phối cảnh, ngoài thực tế vẫn còn':''}`);
      else if(d<CLR[t]) out.near.push(`<b>${esc(p.name)}</b> cách ${esc(nm)} chỉ ${d.toFixed(2).replace('.',',')} m (nên ≥ ${String(CLR[t]).replace('.',',')} m)`); });
    if(B&&p.P.some(q=>!vInPoly(q,B))) out.outB.push(`<b>${esc(p.name)}</b> ra ngoài ranh giới địa điểm`); });
  if(B){ const A=vPolyArea(B), occ=V.filter(x=>VSOLID[x.o.t]&&x.o.t!=='fence'&&x.o.t!=='wall').reduce((a,x)=>a+vPolyArea(x.P),0), pa=props.reduce((a,p)=>a+p.w*p.d,0); out.area={A,occ,free:Math.max(0,A-occ),props:pa}; }
  return out; }
warnings=(function(_w){ return function(){ const W=_w.apply(this,arguments); try{ if(!S.venue||!S.venue.on) return W; const c=vCal();
    if(c.status!=='verified') W.push(`Địa điểm <b>${esc(S.venue.name)}</b>: ${VSTAT[c.status][0]}${c.err!=null?` (sai số ${c.err.toFixed(1)}%)`:''} – kích thước, khoảng cách dưới đây là ${c.status==='none'?'ƯỚC TÍNH':'theo số đo chưa kiểm chứng chéo'}.`);
    const L=vLayout(); if(!L) return W; const cap=(a,t)=>{ if(a.length) W.push(t+' '+a.slice(0,8).join('; ')+(a.length>8?` … (+${a.length-8})`:'')); };
    cap(L.over,`Đạo cụ đè lên nhà / cây / vật thật (${L.over.length}):`); cap(L.outB,`Ra ngoài ranh giới (${L.outB.length}):`); cap(L.near,`Quá sát vật thật (${L.near.length}):`); cap(L.road,`Chắn đường đi / bồn hoa (${L.road.length}):`);
    if(L.area&&L.area.props>L.area.free*.6) W.push(`Đạo cụ chiếm ${Math.round(L.area.props)} m² trên ${Math.round(L.area.free)} m² trống của địa điểm (${Math.round(L.area.props/L.area.free*100)}%) – lối đi có thể chật.`);
    const pend=S.venue.objs.filter(o=>o.src==='auto'&&!o.ok).length; if(pend) W.push(`Địa điểm còn ${pend} đối tượng nhận diện tự động chưa duyệt.`); }catch(e){ console.warn('vwarn',e); } return W; }; })(warnings);
/* mặt bằng 2D của ứng dụng: không vẽ vật địa điểm như hộp vuông (đã có lớp nền riêng) */
plan2dCollect=(function(_c){ return function(){ return _c.apply(this,arguments).filter(i=>!(i.ref&&i.ref.fx&&String(i.ref.fx).startsWith('v:'))); }; })(plan2dCollect);
window.udxVenuePlan=function(ctx,X,Z,sc,k){ if(!vOn()) return; const v=S.venue, m=vMpp(), o=vOrigin(), P=VEN.proc; ctx.save(); ctx.globalAlpha=vIsPlan()?.4:.95; ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';   /* 26/11 20:59: ảnh địa điểm trên mặt bằng 2D không làm mờ nữa (trước 55%) */ ctx.drawImage(VEN.clean||P,X(-o[0]*m),Z(-o[1]*m),P.width*m*sc,P.height*m*sc); ctx.globalAlpha=1;
  v.objs.forEach(ob=>{ if(ob.hid&&!ob.rm) return; const t=VT[ob.t], Q=vObjPoly(ob); ctx.beginPath(); Q.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Z(p[1])):ctx.moveTo(X(p[0]),Z(p[1]))); ctx.closePath(); const isS=R&&R.sel&&R.sel.fx==='v:'+ob.id; ctx.fillStyle=t.c+(ob.rm?'30':isS?'99':'55'); ctx.strokeStyle=isS?'#ff2d55':ob.rm?'#e03131':t.c; ctx.lineWidth=(isS?3:ob.rm?2:1.2)*k; if(ob.rm) ctx.setLineDash([6*k,4*k]); ctx.fill(); ctx.stroke(); ctx.setLineDash([]); });
  const B=vBndM(); if(B){ ctx.setLineDash([9*k,6*k]); ctx.strokeStyle='#ff7a45'; ctx.lineWidth=2.4*k; ctx.beginPath(); B.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Z(p[1])):ctx.moveTo(X(p[0]),Z(p[1]))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); } ctx.restore(); };
/* lưu: ghi kèm phiên bản tài sản đang dùng (mẫu đạo cụ + trạng thái duyệt) và phiên bản ứng dụng vào dữ liệu địa điểm */
snapshotProject=(function(_s){ return function(){ try{ const v=S.venue; if(v){ v.updated=Date.now(); v.appv=typeof APP_VERSION!=='undefined'?APP_VERSION:''; const ks=[...new Set((S.items||[]).filter(i=>i.place).map(i=>modelOf(i)))];
      v.assets=ks.map(k=>({k,ver:typeof udxAssetVer==='function'?udxAssetVer(k):'',qa:(typeof UDX_QA!=='undefined'&&UDX_QA[k]&&UDX_QA[k].status)||''})); } }catch(e){} return _s.apply(this,arguments); }; })(snapshotProject);
/* mở dự án có địa điểm → nạp ảnh từ kho */
setInterval(()=>{ try{ if(S.venue&&S.venue.img&&(!VEN.img||VEN.imgKey!==S.venue.img.key)&&!VEN.loading) vEnsureImage(); if(!S.venue&&VEN.proc){ VEN.proc=null; VEN.img=null; VEN.imgKey=null; scheduleBuild(); } const bar=document.getElementById('vBar'); if(!!bar!==!!(S.venue&&S.venue.on&&S.tab==='site')) vViewBar(); }catch(e){} },700);

/* va chạm khung bao của ứng dụng: chỉ xét đạo cụ / vật sự kiện; vật địa điểm thật được xét riêng bằng đa giác (cảnh báo phía trên) */
computeCollisions=(function(_c){ return function(){ if(!R) return; const keep=R.props; R.props=keep.filter(o=>!(o.userData&&o.userData.fx&&String(o.userData.fx).startsWith('v:'))); try{ return _c.apply(this,arguments); } finally{ R.props=keep; } }; })(computeCollisions);
/* VIEWS giữ tham chiếu hàm lúc khai báo → gắn lại để các bản bọc (tab Mặt bằng: thẻ địa điểm; Kho: ô lọc "chỉ mẫu đã kiểm định") có hiệu lực */
VIEWS.site=vSite; VIEWS.lib=vLib;

/* mặt bằng 2D: bấm vào cây / nhà / vùng của địa điểm → chọn (rồi 🗑 Xoá hoặc phím Delete) – trước đây chỉ chọn được đạo cụ */
document.addEventListener('click',e=>{ const cv=e.target.closest&&e.target.closest('#plan2d canvas'); if(!cv||!PLAN.tf||!R||!vOn()) return;
  const r=cv.getBoundingClientRect(), dpr=cv.width/r.width, x=((e.clientX-r.left)*dpr-PLAN.tf.ox)/PLAN.tf.sc, z=((e.clientY-r.top)*dpr-PLAN.tf.oz)/PLAN.tf.sc;
  const onItem=(PLAN.items||[]).some(i=>{ const c=Math.cos(i.ry), s=Math.sin(i.ry), dx=x-i.cx, dz=z-i.cz, lx=dx*c-dz*s, lz=dx*s+dz*c; return Math.abs(lx)<=i.w/2&&Math.abs(lz)<=i.d/2; }); if(onItem) return;
  const hits=S.venue.objs.filter(o=>!(o.hid&&!o.rm)&&vInPoly([x,z],vObjPoly(o))).sort((a,b)=>vPolyArea(vObjPoly(a))-vPolyArea(vObjPoly(b)));
  if(!hits.length) return; e.stopImmediatePropagation(); R.sel={fx:'v:'+hits[0].id}; refreshSel(); try{ plan2dRefresh(); }catch(_){} scheduleBuild(true); },true);

/* ===================== 26/11 20:18 – BẢN VẼ MẶT BẰNG 2D → BỐ TRÍ 3D CHỈNH SỬA ĐƯỢC =====================
   Cùng khung với "Tạo địa điểm từ ảnh", thêm loại ảnh "Bản vẽ mặt bằng":
   - Nhận diện mảng màu: vùng lớn → khu vực nền (sân cỏ, lối bê tông, khu hội làng… giữ đúng màu bản vẽ); mảng nhỏ đặc → "khối bố trí" đúng kích thước, đúng góc.
   - Mỗi khối gán được một đạo cụ trong kho UDIKA (gợi ý theo kích thước ghi trong tên mẫu) → chuyển thành đạo cụ thật (kéo, xoay, đổi cỡ, đổi màu, xoá như mọi đạo cụ).
     Khối chưa có mẫu phù hợp giữ nguyên là khối 3D đúng kích thước, có nhãn – KHÔNG tự thay bằng mẫu khác hình.
   - Chữ, số đo, chú giải trên bản vẽ KHÔNG được dựng (không có nhận dạng chữ ngoại tuyến) → người dùng đặt tên khối; nền 3D không dán ảnh bản vẽ. */
VT.block={n:'Khối bố trí (từ bản vẽ)',c:'#4c6ef5',h:1,geo:'poly'}; VSOLID.block=1;
const vIsPlan=()=>!!(S.venue&&S.venue.kind==='plan');
function vGuessKind(cv){ const c=document.createElement('canvas'), W=200, H=Math.max(8,Math.round(200*cv.height/cv.width)); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(cv,0,0,W,H); const d=x.getImageData(0,0,W,H).data; let wh=0;
  for(let i=0;i<W*H;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b); if(mn>232&&mx-mn<14) wh++; } return wh/(W*H)>.35?'plan':'photo'; }
vImport=(function(_i){ return async function(url,name,meta){ const v=await _i.apply(this,arguments); try{ v.kind=(meta&&meta.kind)||vGuessKind(VEN.img); if(v.kind==='plan'&&v.lic.src!=='google') v.lic.src='plan'; if(v.kind==='plan') v.cal.est=60; }catch(e){ v.kind='photo'; } return v; }; })(vImport);
/* nhận diện bản vẽ */
function vDetectPlan(){ const P=VEN.proc, f=Math.min(1,1000/Math.max(P.width,P.height)), W=Math.round(P.width*f), H=Math.round(P.height*f), N=W*H, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(P,0,0,W,H); const d=x.getImageData(0,0,W,H).data;
  const mppS=vMpp()/f, m2=mppS*mppS, cls=new Uint8Array(N); /* 0 nền trắng, 1 nét/chữ tối, 2 mảng màu */
  for(let i=0;i<N;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2], mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=.299*r+.587*g+.114*b; cls[i]=(mn>248&&mx-mn<8)?0:(l<95)?1:2;   /* nền giấy trắng tuyệt đối; xám rất nhạt (lối bê tông #f5f5f5) vẫn là mảng màu */ }
  const comp=new Int32Array(N).fill(-1), q=new Int32Array(N), res=[]; let nid=0;
  for(let s=0;s<N;s++){ if(cls[s]!==2||comp[s]>=0) continue; const r0=d[s*4],g0=d[s*4+1],b0=d[s*4+2]; let h=0,t=0; q[t++]=s; comp[s]=nid; const px=[]; let sr=0,sg=0,sb=0;
    while(h<t){ const i=q[h++]; px.push(i); sr+=d[i*4]; sg+=d[i*4+1]; sb+=d[i*4+2]; const y=(i/W)|0, xx=i-y*W;
      for(const j of [xx>0?i-1:-1,xx<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1]){ if(j<0||comp[j]>=0||cls[j]!==2) continue; if(Math.abs(d[j*4]-r0)+Math.abs(d[j*4+1]-g0)+Math.abs(d[j*4+2]-b0)>40) continue; comp[j]=nid; q[t++]=j; } }
    nid++; if(px.length<20) continue; const n=px.length, col='#'+[sr/n,sg/n,sb/n].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
    let mx=0,my=0; px.forEach(i=>{ mx+=i%W; my+=(i/W)|0; }); mx/=n; my/=n; let cxx=0,cyy=0,cxy=0; px.forEach(i=>{ const dx=i%W-mx, dy=((i/W)|0)-my; cxx+=dx*dx; cyy+=dy*dy; cxy+=dx*dy; });
    let a=.5*Math.atan2(2*cxy,cxx-cyy); { const q=PI/2, k=Math.round(a/q); if(Math.abs(a-k*q)<8*PI/180) a=k*q; }   /* bản vẽ thường vuông góc: lệch < 8° (do chữ số trong khối) → bắt về 0°/90° */ const ca=Math.cos(a), sa=Math.sin(a); let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    px.forEach(i=>{ const dx=i%W-mx, dy=((i/W)|0)-my, u=dx*ca+dy*sa, v=-dx*sa+dy*ca; u0=Math.min(u0,u); u1=Math.max(u1,u); v0=Math.min(v0,v); v1=Math.max(v1,v); });
    const L1=u1-u0+1, L2=v1-v0+1, fill=n/(L1*L2), area=n*m2, uc=(u0+u1)/2, vc=(v0+v1)/2, cx=mx+uc*ca-vc*sa, cy=my+uc*sa+vc*ca;
    const rect=[[-L1/2,-L2/2],[L1/2,-L2/2],[L1/2,L2/2],[-L1/2,L2/2]].map(([u,v])=>[(cx+u*ca-v*sa)/f,(cy+u*sa+v*ca)/f]);
    if(n>N*.03){ /* khu vực nền lớn: đường viền theo khung bao xoay nếu gần chữ nhật, ngược lại theo bao lồi */
      let poly=rect; if(fill<.85){ const pts=px.filter((i,k)=>k%3===0).map(i=>[i%W,(i/W)|0]).sort((p,q2)=>p[0]-q2[0]||p[1]-q2[1]); const cr=(o,a2,b)=>(a2[0]-o[0])*(b[1]-o[1])-(a2[1]-o[1])*(b[0]-o[0]); const lo=[],up=[]; pts.forEach(p=>{ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0) lo.pop(); lo.push(p); }); [...pts].reverse().forEach(p=>{ while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0) up.pop(); up.push(p); }); poly=lo.slice(0,-1).concat(up.slice(0,-1)).map(p=>[p[0]/f,p[1]/f]); }
      res.push({t:'ground',pts:poly,col,conf:.6,why:`khu vực nền ${Math.round(area)} m² (màu ${col})`}); continue; }
    if(fill<.55||Math.min(L1,L2)*mppS<.45||area<.6) continue;
    res.push({t:'block',pts:rect,col,conf:.55,why:`khối ${(Math.max(L1,L2)*mppS).toFixed(1).replace('.',',')}×${(Math.min(L1,L2)*mppS).toFixed(1).replace('.',',')} m, màu ${col}`}); }
  /* mảnh cùng màu với một khu vực nền (bị nét cửa / chữ cắt rời) không phải khối bố trí */
  const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), zc=res.filter(o=>o.t==='ground').map(o=>hx(o.col)); for(let i=res.length-1;i>=0;i--){ const o=res[i]; if(o.t!=='block') continue; const c=hx(o.col); if(zc.some(z=>Math.abs(z[0]-c[0])+Math.abs(z[1]-c[1])+Math.abs(z[2]-c[2])<14)) res.splice(i,1); }
  return {objs:res,stats:{W,H,mpp:mppS,trees:0,buildings:0,roads:0,blocks:res.filter(o=>o.t==='block').length,zones:res.filter(o=>o.t==='ground').length}}; }
vDetect=(function(_d){ return function(){ return vIsPlan()?vDetectPlan():_d.apply(this,arguments); }; })(vDetect);
/* kích thước khối (m): dài × rộng + góc cạnh dài */
function vBlockDims(o){ const P=o.pts.map(vToM); let best=null; for(let i=0;i<P.length;i++){ const a=P[i], b=P[(i+1)%P.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(!best||l>best.l) best={l,ang:Math.atan2(b[1]-a[1],b[0]-a[0])}; } const A=vPolyArea(P); return {L:best.l,Wd:A/Math.max(.01,best.l),ang:best.ang,c:vObjCenter(o)}; }
/* gợi ý mẫu theo kích thước ghi trong tên mẫu (vd "Gian hàng / lều booth 3×3", "(14×3,5×4,5 m)") */
function vDimsOf(name){ const m=String(name).match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)/); if(!m) return null; const a=parseFloat(m[1].replace(',','.')), b=parseFloat(m[2].replace(',','.')); return a>0&&b>0&&a<80&&b<80?[Math.max(a,b),Math.min(a,b)]:null; }
const vNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
function vSuggest(o){ const D=vBlockDims(o), out=[];
  /* có tên khối → ưu tiên mẫu có từ khoá trùng tên (vd "gian hàng", "phi tiêu", "cổng"), sau đó mới đến kích thước */
  const ws=vNorm(o.name).split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!/^\d+$/.test(w));
  if(ws.length){ const hit=Object.keys(M3).filter(k=>M3[k]&&!M3[k].alias).map(k=>{ const n=vNorm(M3[k].n+' '+((M3[k].kw||[]).join(' '))); return {k,n:M3[k].n,e:-ws.filter(w=>n.includes(w)).length,qa:(UDX_QA[k]&&UDX_QA[k].status)||'',byName:1}; }).filter(x=>x.e<0).sort((a,b)=>a.e-b.e||(/^AUTO_APPROVED/.test(b.qa)-/^AUTO_APPROVED/.test(a.qa))); if(hit.length) return hit.slice(0,4); } Object.keys(M3).forEach(k=>{ const m=M3[k]; if(!m||m.alias) return; const dd=vDimsOf(m.n); if(!dd) return; const e=Math.max(Math.abs(dd[0]-D.L)/D.L,Math.abs(dd[1]-D.Wd)/Math.max(.3,D.Wd)); if(e<=.25) out.push({k,n:m.n,e,qa:(UDX_QA[k]&&UDX_QA[k].status)||''}); });
  return out.sort((a,b)=>(/^AUTO_APPROVED/.test(b.qa)-/^AUTO_APPROVED/.test(a.qa))||a.e-b.e).slice(0,4); }
/* chuyển khối đã gán mẫu → đạo cụ thật; nhiều khối cùng mẫu gộp thành 1 dòng đạo cụ nhiều cái (như kho) */
function vConvert(ids,fit){ const v=S.venue, made=[], warn=[]; ids.map(vObj).filter(o=>o&&o.map&&M3[o.map]&&!o.conv).forEach(o=>{ const D=vBlockDims(o), key=o.map, src='plan:'+v.id;
    let it=S.items.find(i=>i.src===src&&i.model===key&&i.place&&(i.place.mode||'day')===S.mode); if(!it){ it={id:uid(),name:o.name||M3[key].n,spec:'Từ bản vẽ mặt bằng '+v.id,qty:0,unit:'cái',calc:'fixed',area:'Theo bản vẽ',model:key,owner:'',note:'',done:false,src,place:{mode:S.mode,inst:[]}}; S.items.push(it); made.push(it.id); }
    let b={x:1,y:1,z:1}; try{ b=baseSize(key); }catch(e){} const longX=b.x>=b.z, r=-(D.ang)+(longX?0:PI/2), inst={id:uid(),x:+D.c[0].toFixed(2),z:+D.c[1].toFixed(2),r:+r.toFixed(4),from:o.id};
    const ML=Math.max(b.x,b.z), MW=Math.min(b.x,b.z); if(fit==='block'&&ML>0&&MW>0){ const s1=D.L/ML, s2=D.Wd/MW; if(longX){ inst.sx=+s1.toFixed(3); inst.sz=+s2.toFixed(3); } else { inst.sx=+s2.toFixed(3); inst.sz=+s1.toFixed(3); } }
    else if(ML>0&&(Math.abs(ML-D.L)/D.L>.25||Math.abs(MW-D.Wd)/Math.max(.3,D.Wd)>.35)) warn.push(`${o.name||'Khối'}: mẫu "${M3[key].n}" ${f2(ML)}×${f2(MW)} m khác khối bản vẽ ${f2(D.L)}×${f2(D.Wd)} m`);
    it.place.inst.push(inst); it.qty=it.place.inst.length; o.conv=it.id; o.hid=1; });
  return {made,warn}; }
/* nền 3D của bản vẽ: không dán ảnh bản vẽ (có chữ, số đo) – nền trơn + các khu vực theo màu bản vẽ */
buildGround=(function(_g){ return function(W,night){ if(!(vOn()&&vIsPlan())) return _g.apply(this,arguments); const m=vMpp(), o=vOrigin(), Wp=VEN.proc.width, Hp=VEN.proc.height;
  const g=new THREE.Mesh(new THREE.PlaneGeometry(Wp*m+20,Hp*m+20),new THREE.MeshStandardMaterial({color:night?0x3a3f48:0xdfe3da,roughness:1})); g.rotation.x=-PI/2; g.position.set((Wp/2-o[0])*m,0,(Hp/2-o[1])*m); g.receiveShadow=true; g.userData.nomerge=true; W.add(g); R.ground=g;
  const B=vBndM(); if(B){ const pts=[]; B.forEach((p,i)=>{ const q2=B[(i+1)%B.length]; pts.push(p[0],.05,p[1],q2[0],.05,q2[1]); }); const lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); W.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x2b4c6f}))); } }; })(buildGround);
/* màu bản vẽ thường rất nhạt (nền giấy) → trong 3D giữ đúng SẮC màu nhưng đậm hơn để nhìn ra khu vực; màu người dùng tự chọn (colUser) giữ nguyên */
function vReadable(hex,t){ try{ const c=new THREE.Color(hex), h={}; c.getHSL(h); if(h.l>.78){ h.l=t==='ground'?.7:.66; h.s=Math.min(1,h.s*1.5+.12); } return '#'+new THREE.Color().setHSL(h.h,h.s,h.l).getHexString(); }catch(e){ return hex; } }
vAvgBorder=(function(_a){ return function(){ return vIsPlan()?new THREE.Color(0xd2d7cf):_a.apply(this,arguments); }; })(vAvgBorder);
vBuildObj=(function(_b){ return function(W,o,mode){ if(!vIsPlan()) return _b.apply(this,arguments); const t=VT[o.t];
    if(o.t==='ground'||o.t==='road'||o.t==='landscape'||o.t==='block'||o.t==='building'){ const P=vObjPolyBase(o); if(P.length<3) return; const name='v:'+o.id, h=o.t==='ground'||o.t==='road'?0:Math.max(.05,o.h??t.h), c=vObjCenter(o), ghost=o.rm&&mode==='edit';
      FXN[name]=(o.name||t.n)+(o.rm?' · đề xuất tháo dỡ':'');
      const g=fxWrap(W,name,G=>{ const col=o.colUser?o.col:vReadable(o.col||t.c,o.t); if(!h){ const sg=new THREE.ShapeGeometry(vShape(P)); sg.rotateX(-PI/2); sg.translate(0,o.t==='road'?.03:.015+(vPolyArea(P)<2000?.005:0),0); const mm=new THREE.Mesh(sg,mat(col,{roughness:.95,polygonOffset:true,polygonOffsetFactor:-1-(o.z||0)})); mm.receiveShadow=true; G.add(mm); }
        else { const geo=vExtrude(P,h); const mm=new THREE.Mesh(geo,mat(col,{roughness:.75,transparent:ghost,opacity:ghost?.35:1})); mm.castShadow=mm.receiveShadow=true; G.add(mm); G.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,30),new THREE.LineBasicMaterial({color:0x1c2238,transparent:true,opacity:.35}))); }
        return {cx:c[0],cz:c[1]}; });
      if(g){ g.userData.venue=o.id; if(o.t==='block'||o.name){ const l=label(o.name||t.n,'#fff','rgba(28,34,56,.85)',.7); l.position.set(0,Math.max(h,.2)+.9,0); g.add(l); } } return g; }
    return _b.apply(this,arguments); }; })(vBuildObj);
/* cảnh báo: khối bố trí là phần thiết kế (không phải vật cản thật); khối đã chuyển thành đạo cụ do chính đạo cụ đó đại diện */
vLayout=(function(_l){ return function(){ if(!S.venue) return _l.apply(this,arguments); const keep=S.venue.objs; S.venue.objs=keep.filter(o=>!o.conv&&!(o.t==='block')&&!(vIsPlan()&&o.t==='ground')); try{ return _l.apply(this,arguments); } finally{ S.venue.objs=keep; } }; })(vLayout);
/* dataset cho ô gán đạo cụ */
function vM3List(){ if(document.getElementById('vM3list')) return ''; return `<datalist id="vM3list">${Object.keys(M3).filter(k=>!M3[k].alias).map(k=>`<option value="${esc(M3[k].n)} [${k}]">`).join('')}</datalist>`; }

/* ===================== 26/11 20:30 – KHO CHÍNH THỨC CHỈ GIỮ MẪU ĐÃ ĐẶT CẠNH ẢNH GỐC CÙNG GÓC VÀ KHỚP =====================
   Chỉ mẫu có tờ so sánh ảnh gốc ↔ bản 3D cùng góc nhìn, đo IoU/ΔE đạt (đợt 26 – quality/golden-assets/cong-hoi-anh-that-1900.json) ở lại kho chính thức.
   Mẫu khác đang "AUTO_APPROVED…" theo luật cũ (đối chiếu kích thước / bằng mắt, chưa có tờ so sánh cùng góc) được gắn recheck:
   ẨN khỏi kho chính thức; KHÔNG đổi trạng thái phiên bản (dự án cũ dựng y như trước, bản dựng lại gần nhất vẫn dùng) – làm lại theo đợt rồi mới bỏ cờ. */
const UDX_PHOTO_VERIFIED=['ud_welcomearch_castle','ud_welcomearch_candy','ud_welcomearch_space','ud_spacearch','ud_familyarch','ud_welcomearch_forest','ud_gradarch_start','ud_welcomearch_v','ud_airpin_orange','ud_airpin_yellow','ud_airpin_red','ud_airpin_pink','ud_airpins4_set'];
var UDX_RECHECK=[];
(function(){ if(typeof UDX_QA==='undefined') return; Object.keys(UDX_QA).forEach(k=>{ const q=UDX_QA[k]; if(!q||!/^AUTO_APPROVED/.test(q.status)||UDX_PHOTO_VERIFIED.includes(k)) return;
  q.recheck='26/11 20:30: duyệt theo luật cũ, chưa có ảnh gốc đặt cạnh bản 3D cùng góc → làm lại theo ảnh rồi mới vào kho chính thức'; UDX_RECHECK.push(k); }); })();
const udxOfficial=k=>!!(UDX_QA[k]&&/^AUTO_APPROVED/.test(UDX_QA[k].status)&&!UDX_QA[k].recheck);
libMatch=(function(_m){ return function(k){ if(udxLibQaOnly()&&!(M3[k]&&M3[k].custom)&&UDX_QA[k]&&UDX_QA[k].recheck) return false; return _m.apply(this,arguments); }; })(libMatch);
vLib=(function(_v){ return function(){ const n=Object.keys(M3).filter(k=>!M3[k].alias&&udxOfficial(k)).length; return _v.apply(this,arguments).replace(/Chỉ mẫu đã kiểm định đạt \(\d+\)/,`Chỉ mẫu đã đặt cạnh ảnh gốc cùng góc và khớp (${n})`); }; })(vLib);
VIEWS.lib=vLib;
