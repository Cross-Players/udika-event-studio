/* ===================== ĐỢT 31 (26/11 22:23–22:24) – KHO ĐẠO CỤ: ĐỔI TÊN TẠI CHỖ + TÌM KIẾM THÔNG MINH + LỌC / SẮP XẾP =====================
   Tên THƯ VIỆN (dùng chung, lưu trong siêu dữ liệu kho LM – đồng bộ mọi máy qua kho 'libmeta') ≠ tên MÓN TRONG DỰ ÁN (it.name, lưu trong dự án).
   Đổi tên thư viện KHÔNG đổi Asset ID (mã mẫu), KHÔNG đổi liên kết GLB / ảnh, KHÔNG đổi tên món đã đặt trong dự án.
   Tên cũ được giữ làm từ khoá tìm kiếm + lịch sử đổi tên (khôi phục được). Tìm kiếm dùng chỉ mục siêu dữ liệu – không dựng / tải mô hình. */
const UDX_ROLES={admin:'Quản lý kho',editor:'Biên tập dự án',viewer:'Chỉ xem'};
function udxRole(){ try{ return localStorage.getItem('udika_role')||'admin'; }catch(e){ return 'admin'; } }
function udxCan(what){ const r=udxRole(); if(what==='lib') return r==='admin'; if(what==='inst') return r==='admin'||r==='editor'; return true; }
/* ---------- tên thư viện ---------- */
const UDX_N0={};   /* tên gốc trong mã (để khôi phục, tìm theo tên cũ) */
function udxApplyLibNames(){ if(typeof LM==='undefined') return; try{ Object.keys(M3).forEach(k=>{ const m=M3[k]; if(!m) return; if(!(k in UDX_N0)) UDX_N0[k]=m.n; const L=LM[k]; m.n=(L&&L.name)?L.name:UDX_N0[k]; }); UDX_IDX=null; }catch(e){ console.warn(e); } }
function udxLMPut(key,patch){ const meta={...lm(key),...patch,updatedAt:Date.now()}; LM[key]=meta; saveLMLocal();
  if(DBX){ try{ DBX.collection('libmeta').doc(key).set(JSON.parse(JSON.stringify({...meta,photos:Object.fromEntries(Object.entries(meta.photos||{}).map(([v,p])=>[v,{chunks:p.chunks,bg:p.bg,t:p.t}]))}))); }catch(e){} }
  udxApplyLibNames(); return meta; }
function udxLibRename(key,name,why){ if(!udxCan('lib')) { udxToast('Quyền "'+UDX_ROLES[udxRole()]+'" không được đổi tên đạo cụ dùng chung'); return false; }
  name=String(name||'').replace(/\s+/g,' ').trim().slice(0,140); if(!name||!M3[key]) return false; const cur=M3[key].n; if(name===cur) return true;
  const L=lm(key), old=[...new Set([...(L.oldNames||[]),cur,UDX_N0[key]].filter(x=>x&&x!==name))];
  const log=[...(L.renameLog||[]),{from:cur,to:name,at:Date.now(),by:UDX_ROLES[udxRole()],why:why||''}].slice(-50);
  udxLMPut(key,{name:name===UDX_N0[key]?'':name,oldNames:old,renameLog:log});
  const dup=Object.keys(M3).filter(k=>k!==key&&!M3[k].alias&&norm(M3[k].n)===norm(name)); if(dup.length) udxToast(`⚠ Trùng tên hiển thị với ${dup.length} mẫu khác (${dup.slice(0,3).join(', ')}) – phân biệt bằng mã asset và ảnh`);
  try{ delete THUMB[key]; }catch(e){} return true; }
/* ---------- chỉ mục tìm kiếm (chỉ siêu dữ liệu) ---------- */
let UDX_IDX=null;
const UDX_FILTERS={
  hoi:{n:'Đạo cụ hơi',f:(k,r)=>/\bhoi\b|bom hoi|inflat|phao|nha hoi|cong hoi/.test(r.blob)},
  tb:{n:'Team building',f:(k,r)=>['game','udika','udikagame'].some(c=>r.cats.includes(c))},
  stage:{n:'Sân khấu – backdrop',f:(k,r)=>['stage','skset','backdrop'].some(c=>r.cats.includes(c))||/backdrop|san khau/.test(r.blob)},
  dangian:{n:'Trò chơi dân gian',f:(k,r)=>/dan gian|keo co|bao bo|nhay bao|nem con|dap nieu|bit mat|nhay day|o an quan|kéo co|cuoc ca|ca kheo|cau ca|chay ca/.test(r.blob)},
  banghe:{n:'Bàn ghế – nhà bạt',f:(k,r)=>r.cats.includes('table')||/\bban\b|\bghe\b|nha bat|leu|tent|ban tiec/.test(r.blob)},
  trangtri:{n:'Trang trí',f:(k,r)=>r.cats.includes('event')||/trang tri|bong bay|balloon|hoa|co duoi nheo|bunting|cong chao/.test(r.blob)},
  cay:{n:'Cây xanh – nhà cửa',f:(k,r)=>r.cats.includes('build')||/\bcay\b|nha |palm|tree/.test(r.blob)},
  moi:{n:'Đạo cụ mới thêm',f:(k,r)=>r.isNew},
  ganday:{n:'Dùng gần đây',f:(k,r)=>udxRecent().includes(k)},
  fav:{n:'Yêu thích ★',f:(k,r)=>udxFavs().includes(k)},
  ok:{n:'Đã kiểm định',f:(k,r)=>r.ok}};
const UDX_MAT_WORDS=[['pvc','PVC'],['hoi','vải PVC bơm hơi'],['go','gỗ'],['thep','thép'],['sat','sắt'],['nhom','nhôm'],['nhua','nhựa'],['bat','bạt'],['vai','vải'],['luoi','lưới'],['xop','xốp'],['formex','formex'],['led','LED'],['inox','inox'],['cao su','cao su']];
function udxBuildIdx(){ const t0=performance.now(), C=libCats(), catOf={}; C.forEach(([id,t,ks],ci)=>ks.forEach(k=>{ (catOf[k]=catOf[k]||[]).push(id); }));
  const catName={}; C.forEach(([id,t])=>catName[id]=t.split(' –')[0]);
  const keys=Object.keys(M3).filter(k=>!M3[k].alias), order={}; keys.forEach((k,i)=>order[k]=i);
  const rows={}; keys.forEach(k=>{ const m=M3[k], L=LM[k]||{}, q=(typeof UDX_QA!=='undefined'&&UDX_QA[k])||{};
    const name=norm(m.n), alt=norm([...(L.oldNames||[]),UDX_N0[k]||'',...(L.aliases||[])].join(' | ')), kw=norm([...(m.kw||[]),...(L.tags||[])].join(' | ')), cats=catOf[k]||[], cn=norm(cats.map(c=>catName[c]).join(' '));
    const mat=norm(L.mat||''), id=norm(k+' '+(L.code||'')+' '+(m.custom?m.id:''));
    rows[k]={name,alt,kw,cats,cn,mat,id,words:name.split(/[^a-z0-9]+/).filter(Boolean),blob:name+' '+alt+' '+kw+' '+mat,order:order[k],isNew:!!(m.pendingNew||m._pn||(q.ver&&/^\d\d:\d\d$/.test(q.ver))),ok:typeof udxOfficial==='function'&&udxOfficial(k)}; });
  UDX_IDX={rows,keys,ms:performance.now()-t0}; return UDX_IDX; }
function udxIdx(){ if(UDX_IDX&&UDX_IDX.n!==Object.keys(M3).length) UDX_IDX=null; if(!UDX_IDX){ udxBuildIdx(); UDX_IDX.n=Object.keys(M3).length; } return UDX_IDX; }
function udxLev1(a,b){ if(Math.abs(a.length-b.length)>1) return false; let i=0,j=0,e=0; while(i<a.length&&j<b.length){ if(a[i]===b[j]){ i++; j++; continue; } if(++e>1) return false; if(a.length>b.length) i++; else if(b.length>a.length) j++; else { i++; j++; } } return e+(a.length-i)+(b.length-j)<=1; }
/* điểm liên quan: khớp chính xác tên > đầu tên > đủ từ trong tên > mã asset > tên cũ / tên thay thế > từ khoá > danh mục > chất liệu > gần đúng (sai 1 ký tự) */
function udxScore(k,qn,row){ const r=row||udxIdx().rows[k]; if(!r) return 0; if(!qn) return 1; const toks=qn.split(/\s+/).filter(Boolean); let s=0;
  if(r.name===qn) s+=1000; else if(r.name.startsWith(qn)) s+=600; else if(r.name.includes(qn)) s+=400;
  if(r.id.split(' ').includes(qn)) s+=900; else if(r.id.includes(qn)) s+=300;
  if(r.alt.includes(qn)) s+=250; if(r.kw.includes(qn)) s+=150; if(r.cn.includes(qn)) s+=80; if(r.mat&&r.mat.includes(qn)) s+=60;
  if(!s){ let all=true, part=0; for(const t of toks){ let hit=0; if(r.name.includes(t)) hit=60; else if(r.alt.includes(t)||r.id.includes(t)) hit=40; else if(r.kw.includes(t)) hit=30; else if(r.cn.includes(t)||r.mat.includes(t)) hit=15;
      else if(t.length>=4&&r.words.some(w=>udxLev1(w,t))) hit=10; if(!hit) all=false; part+=hit; } s=all?part:0; }
  return s; }
/* tìm có lọc + sắp xếp (dùng cho kết quả tìm kiếm và kiểm thử tốc độ) */
function udxSearch(q,opt){ opt=opt||{}; const I=udxIdx(), qn=norm(q||'').trim(), F=(opt.filters||[]).map(f=>UDX_FILTERS[f]).filter(Boolean); const out=[];
  for(const k of I.keys){ const r=I.rows[k]; if(F.length&&!F.every(f=>f.f(k,r))) continue; const sc=udxScore(k,qn,r); if(qn&&sc<=0) continue; out.push([k,sc]); }
  const by=opt.sort||(qn?'rel':'cat'), rec=udxRecent();
  out.sort((a,b)=>by==='az'?M3[a[0]].n.localeCompare(M3[b[0]].n,'vi'):by==='new'?I.rows[b[0]].order-I.rows[a[0]].order:by==='recent'?((rec.indexOf(a[0])+1||1e9)-(rec.indexOf(b[0])+1||1e9)):by==='cat'?((I.rows[a[0]].cats[0]||'').localeCompare(I.rows[b[0]].cats[0]||'')||I.rows[a[0]].order-I.rows[b[0]].order):(b[1]-a[1]||I.rows[a[0]].order-I.rows[b[0]].order));
  return out; }
/* ---------- dùng gần đây / yêu thích (theo máy) ---------- */
function udxRecent(){ try{ return JSON.parse(localStorage.getItem('udika_recent')||'[]'); }catch(e){ return []; } }
function udxFavs(){ try{ return JSON.parse(localStorage.getItem('udika_fav')||'[]'); }catch(e){ return []; } }
function udxToggleFav(k){ const f=udxFavs(), i=f.indexOf(k); if(i>=0) f.splice(i,1); else f.unshift(k); try{ localStorage.setItem('udika_fav',JSON.stringify(f.slice(0,300))); }catch(e){} }
addFromLib=(function(_a){ return function(key){ try{ const r=udxRecent().filter(x=>x!==key); r.unshift(key); localStorage.setItem('udika_recent',JSON.stringify(r.slice(0,60))); }catch(e){} return _a.apply(this,arguments); }; })(addFromLib);
/* ---------- tìm kiếm thông minh thay cho so khớp chuỗi đơn giản ---------- */
udxQMatch=function(k){ const q=norm(S.libq||'').trim(); return !q||udxScore(k,q)>0; };
libMatch=(function(_m){ return function(k){ const q=S.libq; if(!q) return _m.apply(this,arguments); if(udxScore(k,norm(q).trim())<=0) return false; S.libq=''; try{ return _m.apply(this,arguments); } finally{ S.libq=q; } }; })(libMatch);
/* ---------- giao diện kho: thanh tìm nổi bật, bộ lọc, sắp xếp, kết quả xếp theo mức liên quan, đổi tên tại chỗ ---------- */
function udxResCard(k,sc){ const m=M3[k], L=LM[k]||{}, ok=typeof udxOfficial==='function'&&udxOfficial(k), b=BASE[k]||(L.dims&&L.dims.l?{x:L.dims.l,y:L.dims.h,z:L.dims.w}:null), fav=udxFavs().includes(k), cats=(udxIdx().rows[k]||{}).cats||[];
  const cn=cats.map(c=>{ const C=libCats().find(x=>x[0]===c); return C?C[1].split(' –')[0]:c; }).join(', ');
  return `<div class="pcard udxres" draggable="true" data-lib="${k}" data-score="${sc}"><img data-thumb="${k}" alt=""><b class="libname" data-lname="${k}" title="Bấm để đổi tên (Enter lưu · Esc huỷ)">${esc(m.n)}</b>
    <span class="udxmeta">${esc(k)}${L.code?' · '+esc(L.code):''}${b?' · '+f2(b.x)+'×'+f2(b.z)+'×'+f2(b.y)+' m':''}<br>${esc(cn)} · ${ok?'<span style="color:#2b8a3e">✔ đã kiểm định</span>':statusBadge(k,1)}</span>
    <span class="udxbtns"><button class="btn sm" data-act="studio" data-key="${k}" title="Xem 3D">👁 3D</button><button class="btn sm pri" data-addlib="${k}" title="Thêm vào thiết kế">＋ Thêm</button><button class="btn sm" data-fav="${k}" title="Yêu thích">${fav?'★':'☆'}</button><button class="btn sm" data-libmeta="${k}" title="Tên thay thế, tags, chất liệu, lịch sử đổi tên">🏷</button></span></div>`; }
function udxResultsHTML(){ const q=S.libq||'', F=S.libFilters||[], sort=S.libSort||(q?'rel':'cat'); if(!q&&!F.length&&!S.libSort) return '';
  const t0=performance.now(), R0=udxSearch(q,{filters:F,sort}), qa=udxLibQaOnly(), my=new Set(typeof udxMyPhotoKeys==='function'?udxMyPhotoKeys():[]), vis=k=>{ if(!qa||my.has(k)||(typeof UDX_BD_KEYS!=='undefined'&&UDX_BD_KEYS.includes(k))) return true; const s=S.libq; S.libq=''; try{ return libMatch(k); } finally{ S.libq=s; } }, shown=R0.filter(([k])=>vis(k)), hid=R0.length-shown.length, ms=performance.now()-t0;
  return `<div id="udxResults"><h3 class="libh">🔎 Kết quả${q?' cho “'+esc(q)+'”':''} (${shown.length})<span class="udxms"> · ${ms.toFixed(1)} ms</span></h3>${hid?`<div class="udxhid">Có <b>${hid}</b> mẫu khớp đang ẩn vì chưa vào kho chính thức.<button class="btn" id="udxShowHid">Hiện các mẫu này</button></div>`:''}
    ${shown.length?`<div class="libgrid">${shown.slice(0,120).map(([k,s])=>udxResCard(k,s)).join('')}</div>${shown.length>120?`<p class="note">Hiện 120/${shown.length} kết quả liên quan nhất – gõ thêm từ để thu hẹp.</p>`:''}`:'<p class="note">Không tìm thấy – thử gõ không dấu, tên cũ, mã asset hoặc bỏ bớt bộ lọc.</p>'}</div>`; }
(function(){ try{ const st=document.createElement('style'); st.textContent=`.libbar #libq{font-size:16px!important;padding:11px 14px!important;border:2px solid #ff7a45!important;border-radius:10px!important}
.udxfil{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.udxfil button{font-size:12px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer}.udxfil button.on{background:#ff7a45;color:#fff;border-color:#ff7a45}
.udxres .udxmeta{display:block;font-size:11px;color:var(--mut);font-weight:400;line-height:1.3;margin:2px 0}.udxres .udxbtns{display:flex;gap:3px;flex-wrap:wrap;margin-top:3px}.udxres .udxbtns .btn{padding:2px 6px;font-size:11px}
.cats[data-hidecats="1"] ~ h3.libh,.cats[data-hidecats="1"] ~ .libgrid,.cats[data-hidecats="1"] ~ p.note{display:none!important}
.libname{cursor:text}.libname:hover{text-decoration:underline dotted}.libren{border:0;background:none;color:var(--mut);cursor:pointer;font-size:12px;padding:0 3px}.udxms{font-weight:400;font-size:11px;color:var(--mut)}
input.libname-edit{width:100%;font:inherit;font-weight:700;padding:2px 4px;border:2px solid #ff7a45;border-radius:6px}`; document.head.appendChild(st); }catch(e){} })();
vLib=(function(_v){ return function(){ let h=_v.apply(this,arguments);
  h=h.replace(/placeholder="[^"]*"( value="[^"]*">)/,'placeholder="🔍 Tìm đạo cụ: cổng hơi, nhà hơi, bowling, sân khấu..." autocomplete="off"$1');
  const F=S.libFilters||[], sort=S.libSort||'';
  const bar=`<div class="udxfil" id="udxFil">${Object.entries(UDX_FILTERS).map(([id,f])=>`<button data-lfil="${id}" class="${F.includes(id)?'on':''}">${f.n}</button>`).join('')}
    <select id="udxSort" title="Sắp xếp"><option value="">Sắp xếp: ${S.libq?'liên quan':'danh mục'}</option><option value="rel" ${sort==='rel'?'selected':''}>Mức liên quan</option><option value="az" ${sort==='az'?'selected':''}>Tên A–Z</option><option value="new" ${sort==='new'?'selected':''}>Mới thêm</option><option value="recent" ${sort==='recent'?'selected':''}>Dùng gần đây</option><option value="cat" ${sort==='cat'?'selected':''}>Danh mục</option></select>
    <select id="udxRole" title="Quyền trên máy này">${Object.entries(UDX_ROLES).map(([r,n])=>`<option value="${r}" ${udxRole()===r?'selected':''}>Quyền: ${n}</option>`).join('')}</select></div>`;
  h=h.replace('<div class="cats"',bar+'<div id="udxResWrap">'+udxResultsHTML()+'</div><div class="cats"');
  /* tên trên thẻ kho: bấm để sửa tại chỗ */
  h=h.replace(/(<div class="pcard"[^>]*data-lib="([^"]+)"[^>]*><img data-thumb="[^"]+" alt="">)<b>([^<]*)<\/b>/g,(m,a,k,n)=>`${a}<b class="libname" data-lname="${k}" title="Bấm để đổi tên (Enter lưu · Esc huỷ)">${n}</b><button class="libren" data-lren="${k}" title="Đổi tên">✎</button>`);
  if(S.libq||F.length) h=h.replace(/<div class="cats"/,'<div class="cats" data-hidecats="1"');
  return h; }; })(vLib);
VIEWS.lib=vLib;
/* gõ tìm: cập nhật ngay danh sách kết quả xếp hạng (không cần Enter) */
libFilter=(function(_f){ return function(){ _f.apply(this,arguments); try{ const w=document.getElementById('udxResWrap'); if(w){ w.innerHTML=udxResultsHTML(); setTimeout(fillThumbs,0); } const c=document.querySelector('#panel .cats'); if(c){ if(S.libq||(S.libFilters||[]).length) c.dataset.hidecats='1'; else delete c.dataset.hidecats; } }catch(e){ console.warn(e); } }; })(libFilter);
function udxStartRename(el){ const k=el.dataset.lname||el.dataset.lren; if(!k||!M3[k]) return; const nameEl=el.classList.contains('libname')?el:el.parentNode.querySelector(`.libname[data-lname="${k}"]`); if(!nameEl||nameEl.querySelector('input')) return;
  if(!udxCan('lib')){ udxToast('Quyền "'+UDX_ROLES[udxRole()]+'" không được đổi tên đạo cụ dùng chung'); return; }
  const old=M3[k].n, inp=document.createElement('input'); inp.className='libname-edit'; inp.value=old; nameEl.textContent=''; nameEl.appendChild(inp); inp.focus(); inp.select();
  let done=false; const fin=save=>{ if(done) return; done=true; const v=inp.value.trim(); if(save&&v&&v!==old){ udxLibRename(k,v); udxToast('Đã đổi tên thư viện: '+v+' (mã '+k+' giữ nguyên)'); } nameEl.textContent=M3[k].n; };
  inp.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Enter'){ e.preventDefault(); fin(true); } if(e.key==='Escape'){ e.preventDefault(); fin(false); } });
  inp.addEventListener('blur',()=>fin(true)); inp.addEventListener('click',e=>e.stopPropagation()); }
document.addEventListener('click',e=>{ const t=e.target; if(!t.closest) return;
  const nm=t.closest('.libname[data-lname],.libren[data-lren]'); if(nm&&nm.closest('#panel,.modal')){ e.preventDefault(); e.stopImmediatePropagation(); udxStartRename(nm); return; }
  const ad=t.closest('[data-addlib]'); if(ad){ e.preventDefault(); e.stopImmediatePropagation(); addFromLib(ad.dataset.addlib); return; }
  const fv=t.closest('[data-fav]'); if(fv){ e.preventDefault(); e.stopImmediatePropagation(); udxToggleFav(fv.dataset.fav); fv.textContent=udxFavs().includes(fv.dataset.fav)?'★':'☆'; return; }
  const mt=t.closest('[data-libmeta]'); if(mt){ e.preventDefault(); e.stopImmediatePropagation(); udxLibMetaModal(mt.dataset.libmeta); return; }
  const fl=t.closest('[data-lfil]'); if(fl){ e.preventDefault(); e.stopImmediatePropagation(); const F=S.libFilters=(S.libFilters||[]).slice(), i=F.indexOf(fl.dataset.lfil); if(i>=0) F.splice(i,1); else F.push(fl.dataset.lfil); try{ saveUI(); }catch(_){} render(); return; }
  /* thẻ kết quả: bấm vào thẻ (ngoài tên / nút) vẫn là thêm vào thiết kế như thẻ kho */ },true);
document.addEventListener('change',e=>{ const t=e.target; if(t.id==='udxSort'){ S.libSort=t.value; try{ saveUI(); }catch(_){} render(); } if(t.id==='udxRole'){ try{ localStorage.setItem('udika_role',t.value); }catch(_){} udxToast('Quyền trên máy này: '+UDX_ROLES[t.value]); render(); } });
/* ---------- thông tin tìm kiếm của asset: tên thay thế, tags, chất liệu, lịch sử đổi tên + khôi phục ---------- */
function udxLibMetaModal(k){ const L=lm(k), can=udxCan('lib');
  const md=modal(`<h2>🏷 ${esc(M3[k].n)}</h2><p class="note">Asset ID <b>${esc(k)}</b>${L.code?' · mã kho '+esc(L.code):''} – đổi tên hiển thị không đổi mã, không đổi liên kết mô hình / ảnh, không đổi tên món trong các dự án.</p>
    <label>Tên chính <input id="lmName" value="${esc(M3[k].n)}" ${can?'':'disabled'} style="width:100%"></label>
    <label>Tên thay thế (phẩy ngăn cách) <input id="lmAlias" value="${esc((L.aliases||[]).join(', '))}" ${can?'':'disabled'} style="width:100%"></label>
    <label>Tags / từ khoá thêm <input id="lmTags" value="${esc((L.tags||[]).join(', '))}" ${can?'':'disabled'} style="width:100%"></label>
    <label>Chất liệu <input id="lmMat" value="${esc(L.mat||'')}" ${can?'':'disabled'} placeholder="VD: vải PVC bơm hơi, thép sơn tĩnh điện" style="width:100%"></label>
    <p class="note">Từ khoá sẵn có: ${esc((M3[k].kw||[]).join(', '))}<br>Tên cũ (vẫn tìm được): ${esc([UDX_N0[k],...(L.oldNames||[])].filter((x,i,a)=>x&&a.indexOf(x)===i&&x!==M3[k].n).join(' · ')||'–')}</p>
    <b>Lịch sử đổi tên</b><div style="max-height:30vh;overflow:auto">${(L.renameLog||[]).slice().reverse().map((r,i)=>`<div style="font-size:12px;border-bottom:1px solid #8883;padding:3px 0">${new Date(r.at).toLocaleString('vi-VN')} · ${esc(r.by||'')}: “${esc(r.from)}” → “${esc(r.to)}” ${can?`<button class="btn sm" data-lmrestore="${esc(r.from)}">↺ Khôi phục “${esc(r.from)}”</button>`:''}</div>`).join('')||'<p class="note">Chưa đổi tên lần nào.</p>'}</div>
    <div class="btns" style="margin-top:8px">${can?'<button class="btn pri" id="lmSave">Lưu</button>':'<span class="note">Quyền hiện tại chỉ xem.</span>'}<button class="btn" id="lmClose">Đóng</button></div>`);
  md.addEventListener('click',e=>{ const t=e.target; if(t.id==='lmClose') md.remove();
    if(t.id==='lmSave'){ const sp=s=>s.split(',').map(x=>x.trim()).filter(Boolean).slice(0,30); udxLMPut(k,{aliases:sp(md.querySelector('#lmAlias').value),tags:sp(md.querySelector('#lmTags').value),mat:md.querySelector('#lmMat').value.trim().slice(0,80)}); udxLibRename(k,md.querySelector('#lmName').value,'sửa thông tin'); md.remove(); render(); }
    if(t.dataset.lmrestore){ udxLibRename(k,t.dataset.lmrestore,'khôi phục tên trước'); md.remove(); render(); udxToast('Đã khôi phục tên “'+t.dataset.lmrestore+'”'); } }); return md; }
/* tên thư viện đồng bộ từ máy khác (kho libmeta) → áp ngay */
const _udxLMSnap=setInterval(()=>{ try{ const sig=Object.keys(LM).map(k=>k+':'+(LM[k].name||'')+(LM[k].updatedAt||0)).join('|').length+':'+Object.keys(LM).length; if(sig!==window.__udxLMsig){ window.__udxLMsig=sig; udxApplyLibNames(); if(S.tab==='lib'&&!document.querySelector('input.libname-edit')&&document.activeElement&&document.activeElement.id!=='libq') render(); } }catch(e){} },1500);
setTimeout(()=>{ try{ udxApplyLibNames(); if(typeof S!=='undefined'&&S.tab==='lib') render(); }catch(e){} },0);   /* LM khai báo sau đoạn này trong tệp → áp tên sau khi tải xong */
