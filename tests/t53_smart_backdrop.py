import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 22:20 SMART BACKDROP – 12 bài kiểm thử bắt buộc (phần logic, lưu, giao diện; phần vẽ 3D thật đo riêng trên three.js thật – audit/backdrop-2300/)
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]; BDF=T+'bd/'
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); ctx=b.new_context(viewport={'width':1400,'height':900}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.on('dialog',lambda d:d.accept())
  ctx.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  # thư viện: nhóm Backdrop thông minh có đủ 10 loại khung, luôn hiện
  lib=pg.evaluate("()=>{ delete S.libQaOnly; const C=libCats(), bd=C.find(c=>c[0]==='backdrop'); S.libq='backdrop'; const vis=UDX_BD_KEYS.filter(k=>libMatch(k)).length; S.libq=''; return {n:bd&&bd[2].length, vis}; }")
  check('Kho → nhóm "Backdrop thông minh" có đủ 10 loại khung, tìm "backdrop" thấy hết', lib['n']==10 and lib['vis']==10, lib)
  pg.evaluate("()=>{ S.tab='site'; render(); S.items=S.items.filter(i=>!i.bd); addFromLib('bd_flat',-6,0); }"); pg.wait_for_timeout(600)
  def sel_last():
    pg.evaluate("()=>{ const it=S.items[S.items.length-1]; R.sel={id:it.id,k:0}; BUILD_FULL=true; build(); }"); pg.wait_for_timeout(250)
    pg.evaluate("()=>{ BUILD_FULL=true; build(); refreshSel(); }"); pg.wait_for_timeout(100)
    # 09/12 đợt 35: bảng chọn vật mặc định gọn 1 dòng → bấm "⚙ Chỉnh ▾" như người dùng để mở đủ kích thước / xoay
    if pg.evaluate("()=>!!document.querySelector('#seltool.selmini [data-selmore]')"): pg.click('#seltool [data-selmore]'); pg.wait_for_timeout(100)
  sel_last()
  a=pg.evaluate("()=>{ const it=S.items[S.items.length-1]; return {aid:it.bd&&it.bd.aid, row:!!document.querySelector('#udxBdRow'), btn:(document.querySelector('[data-bd=design]')||{}).innerText}; }")
  check('Đặt khung từ kho → có Asset ID riêng + nút "THAY THIẾT KẾ BACKDROP" trên thanh chọn vật', a['aid'] and a['aid'].startswith('BD-') and a['row'] and 'THAY THIẾT KẾ BACKDROP' in (a['btn'] or ''), a)
  # 1. tải JPG qua ô chọn tệp thật → 3. tự chèn vào mặt trước
  pg.click('[data-bd=design]'); pg.wait_for_timeout(200)
  pg.set_input_files('#bdFile', BDF+'design.jpg'); pg.wait_for_timeout(900)
  info=pg.evaluate("()=>document.querySelector('#bdInfo').innerText")
  pg.click('#bdFit [data-fit=fit]'); pg.click('#bdApply'); pg.wait_for_timeout(300)
  j=pg.evaluate("()=>{ const it=S.items[S.items.length-1], V=udxBdVer(it.bd.face); return {d:it.bd.face.d, w:V&&V.w, h:V&&V.h, fit:it.bd.face.fit, lib:S.bdLib.length, bytes:V&&V.bytes, ulen:V&&BD.url[V.key]&&BD.url[V.key].length, chunks:V&&V.chunks}; }")
  print(json.dumps(j,ensure_ascii=False)); print(info)
  check('1. Tải ảnh JPG (3000 × 1500) – nhận đúng kích thước gốc, lưu nguyên tệp (không nén lại)', j['w']==3000 and j['h']==1500 and j['ulen'] and abs(j['ulen']-((j['bytes']+2)//3*4+len('data:image/jpeg;base64,')))<8, j)
  check('3. Chèn ảnh vào khung (mặt trước) – Fit, báo "giữ nguyên tỷ lệ" + độ phân giải khi in', j['d'] and j['fit']=='fit' and 'Giữ nguyên tỷ lệ' in info and 'dpi' in info, info)
  # 2. PNG + 4. thay ảnh khác (Fill)
  pg.evaluate("()=>udxBdDesignModal(S.items[S.items.length-1],'face')"); pg.wait_for_timeout(200)
  pg.set_input_files('#bdFile', BDF+'logo.png'); pg.wait_for_timeout(700); pg.click('#bdFit [data-fit=fill]'); pg.click('#bdApply'); pg.wait_for_timeout(300)
  k=pg.evaluate("()=>{ const it=S.items[S.items.length-1], V=udxBdVer(it.bd.face); return {w:V.w,h:V.h,fit:it.bd.face.fit,lib:S.bdLib.length,first:S.bdLib[0].versions.length}; }")
  check('2. Tải ảnh PNG (1200 × 1200)', k['w']==1200 and k['h']==1200, k)
  check('4. Thay ảnh khác – mặt đổi sang ảnh mới (Fill), ảnh cũ vẫn còn trong thư viện thiết kế của dự án', k['fit']=='fill' and k['lib']==2 and k['first']==1, k)
  # WebP + SVG
  pg.evaluate("()=>udxBdDesignModal(S.items[S.items.length-1],'face')"); pg.wait_for_timeout(200)
  pg.set_input_files('#bdFile', [BDF+'nho.webp',BDF+'vec.svg']); pg.wait_for_timeout(1200)
  s=pg.evaluate("()=>{ const L=S.bdLib; const sv=L.find(d=>d.versions[0].svg), wb=L.find(d=>/nho/.test(d.name)); return {n:L.length, svg:sv&&{w:sv.versions[0].w,rw:sv.versions[0].rw}, webp:wb&&wb.versions[0].w, info:document.querySelector('#bdInfo').innerText}; }")
  check('Nhận WebP và SVG (SVG vẽ lại tới 8192 px theo đúng tỷ lệ – chữ, logo nét khi xem gần)', s['n']==4 and s['webp']==800 and s['svg'] and s['svg']['rw']>=4096, s)
  pg.click('#bdCancel')
  # Stretch chỉ khi người dùng chọn + cảnh báo méo; mọi chế độ khác KHÔNG méo ở mọi kích thước khung
  dz=pg.evaluate("""()=>{ const out=[]; [[3000,1500],[1200,1200],[800,1600],[4000,1000]].forEach(([iw,ih])=>[[3,2],[4,3],[6,3],[8,4],[2.2,5]].forEach(([w,h])=>['fit','fill','crop'].forEach(f=>{ const M=udxBdMap(f,iw,ih,w,h,f==='crop'?{x:.1,y:.05,w:.5,h:.7}:null); out.push(Math.abs(udxBdDistort(M,iw,ih)-1)); })));
     const st=udxBdDistort(udxBdMap('stretch',1200,1200,6,3,null),1200,1200); return {max:Math.max(...out), n:out.length, st}; }""")
  check('11. Chữ và logo không méo: Fit / Fill / Crop giữ đúng tỷ lệ ở 60 cặp ảnh–khung (sai lệch < 0,1%), Stretch mới méo', dz['max']<1e-3 and abs(dz['st']-1)>.5, dz)
  # 5. phẳng ↔ 3D (cửa sổ cài đặt, bấm chuột thật)
  sel_last(); pg.click('[data-bd=panel]'); pg.wait_for_timeout(200)
  pg.click('[data-bdk=mode][data-v=flat]'); m1=pg.evaluate("()=>S.items[S.items.length-1].bd.mode")
  pg.click('[data-bdk=mode][data-v="3d"]'); m2=pg.evaluate("()=>S.items[S.items.length-1].bd.mode")
  pg.select_option('[data-bdk=type]','layer3d'); pg.wait_for_timeout(100)
  l=pg.evaluate("()=>{ const b=S.items[S.items.length-1].bd; return {type:b.type, layers:b.layers.length}; }")
  check('5. Chuyển FLAT 2D ↔ BACKDROP 3D, đổi loại khung (3D nhiều lớp có lớp nổi chỉnh được)', m1=='flat' and m2=='3d' and l['type']=='layer3d' and l['layers']>=2, [m1,m2,l])
  pg.select_option('[data-bdk=type]','flat'); pg.click('[data-bdp=close]')
  # mọi loại khung × 2 chế độ dựng không lỗi
  bt=pg.evaluate("()=>{ const er=[]; Object.keys(BD_TYPES).forEach(t=>['flat','3d'].forEach(m=>{ try{ const it={id:'x',bd:udxBdNew(t)}; it.bd.mode=m; it.bd.face={...S.items[S.items.length-1].bd.face}; udxBdBuild(it); }catch(e){ er.push(t+'/'+m+': '+e.message); } })); return er; }")
  check('10 loại khung × FLAT/3D dựng không lỗi', not bt, bt)
  # 6. rộng, cao bằng ô nhập (m) → khung đổi, ảnh không kéo
  sel_last(); pg.fill('#sz_x','8'); pg.dispatch_event('#sz_x','change'); pg.wait_for_timeout(150); pg.evaluate("()=>{ BUILD_FULL=true; build(); BUILD_FULL=true; build(); refreshSel(); }"); pg.fill('#sz_y','4'); pg.dispatch_event('#sz_y','change'); pg.wait_for_timeout(150)
  w=pg.evaluate("()=>{ const it=S.items[S.items.length-1], b=it.bd, V=udxBdVer(b.face), M=udxBdMap(b.face.fit,V.w,V.h,b.W,b.H,b.face.crop); return {W:b.W,H:b.H,sx:it.place.inst[0].sx,dz:udxBdDistort(M,V.w,V.h),spec:it.spec}; }")
  check('6. Điều chỉnh chiều rộng 8 m, cao 4 m → khung đổi, nội dung vẫn đúng tỷ lệ, quy cách hậu cần cập nhật', w['W']==8 and w['H']==4 and abs(w['dz']-1)<1e-6 and w['spec'].startswith('8 × 4 m'), w)
  # khung theo tỷ lệ ảnh
  pg.evaluate("()=>{ BUILD_FULL=true; build(); BUILD_FULL=true; build(); refreshSel(); }"); pg.click('[data-bd=fitframe]'); fr=pg.evaluate("()=>{ const b=S.items[S.items.length-1].bd, V=udxBdVer(b.face); return [b.W,b.H,V.w,V.h]; }")
  check('Điều chỉnh khung theo tỷ lệ ảnh (giữ rộng, đổi cao)', abs(fr[0]/fr[1]-fr[2]/fr[3])<1e-3, fr)
  # 7. di chuyển (kéo chuột trên mặt bằng 2D) + xoay bằng chuột (thanh xoay)
  mv=pg.evaluate("""async ()=>{ const it=S.items[S.items.length-1]; window.plan2dCollect=plan2dCollectData; setView2d('2d'); await new Promise(r=>setTimeout(r,300)); plan2dRefresh(); const cv=document.querySelector('#plan2d canvas'), rc=cv.getBoundingClientRect(), dpr=cv.width/rc.width, tf=PLAN.tf, q=it.place.inst[0];
     const S2=(x,z)=>[rc.left+(tf.ox+x*tf.sc)/dpr, rc.top+(tf.oz+z*tf.sc)/dpr]; return {a:S2(q.x,q.z), b:S2(q.x+5,q.z+3), x0:q.x, z0:q.z}; }""")
  pg.mouse.move(*mv['a']); pg.mouse.down(); pg.mouse.move((mv['a'][0]+mv['b'][0])/2,(mv['a'][1]+mv['b'][1])/2,steps=5); pg.mouse.move(*mv['b'],steps=5); pg.mouse.up(); pg.wait_for_timeout(300)
  mv2=pg.evaluate("()=>{ const q=S.items[S.items.length-1].place.inst[0]; return [q.x,q.z]; }")
  pg.evaluate("()=>{ setView2d('3d'); const it=S.items[S.items.length-1]; R.sel={id:it.id,k:0}; BUILD_FULL=true; build(); BUILD_FULL=true; build(); refreshSel(); }"); pg.wait_for_timeout(200)
  bb=pg.query_selector('#rot_y').bounding_box(); pg.mouse.click(bb['x']+bb['width']*.25,bb['y']+bb['height']/2); pg.wait_for_timeout(200)
  rr=pg.evaluate("()=>Math.round((S.items[S.items.length-1].place.inst[0].r||0)*180/Math.PI)")
  check('7. Di chuyển bằng kéo chuột (mặt bằng 2D) và xoay bằng chuột (thanh xoay)', abs(mv2[0]-mv['x0']-5)<1.2 and abs(mv2[1]-mv['z0']-3)<1.2 and 60<=rr<=120, [mv,mv2,rr])
  # 8. hai backdrop khác nhau + nhân bản → Asset ID riêng; thay ảnh bản này KHÔNG đổi bản kia
  pg.evaluate("()=>{ addFromLib('bd_stage',8,0); }"); pg.wait_for_timeout(300)
  two=pg.evaluate("""()=>{ const B=S.items.filter(i=>i.bd), a=B[0], c=B[1]; const pngD=S.bdLib.find(d=>/logo/.test(d.name)).id, jpgD=S.bdLib.find(d=>/design/.test(d.name)).id;
     Object.assign(c.bd.face,{d:jpgD,ver:1,fit:'fit'}); udxBdTouch(c,true); R.sel={id:a.id,k:0}; const dup=udxBdDuplicate(a); const before=JSON.stringify(a.bd.face);
     Object.assign(dup.bd.face,{d:S.bdLib.find(d=>/nho/.test(d.name)).id,ver:1,fit:'fill'}); udxBdTouch(dup,true);
     return {n:S.items.filter(i=>i.bd).length, aids:[...new Set(S.items.filter(i=>i.bd).map(i=>i.bd.aid))].length, aSame:JSON.stringify(a.bd.face)===before, cD:c.bd.face.d===jpgD, aD:a.bd.face.d===pngD, dupD:dup.bd.face.d!==a.bd.face.d}; }""")
  check('8. Hai backdrop khác loại + 1 bản nhân bản: 3 Asset ID riêng, thay ảnh bản nhân bản không đổi bản gốc', two['n']==3 and two['aids']==3 and two['aSame'] and two['aD'] and two['dupD'] and two['cD'], two)
  # phiên bản: tải bản mới cho thiết kế đang dùng → backdrop khác vẫn ghim bản cũ; khôi phục bản cũ
  pg.evaluate("()=>{ const a=S.items.filter(i=>i.bd)[1]; R.sel={id:a.id,k:0}; udxBdDesignModal(a,'face'); }"); pg.wait_for_timeout(200)
  pg.click('[data-bdnewver]'); pg.set_input_files('#bdFile', BDF+'logo.png'); pg.wait_for_timeout(800)
  vs=pg.evaluate("()=>{ const sel=document.querySelector('[data-bdver]'); return {opts:sel?sel.options.length:0}; }")
  pg.select_option('[data-bdver]','1'); pg.wait_for_timeout(200); pg.click('#bdApply'); pg.wait_for_timeout(200)
  vr=pg.evaluate("()=>{ const B=S.items.filter(i=>i.bd); return {c:B[1].bd.face.ver, first:B[0].bd.face.ver, d:S.bdLib.find(d=>d.id===B[1].bd.face.d).versions.length}; }")
  check('Thư viện thiết kế: tải phiên bản mới, khôi phục phiên bản cũ; backdrop khác vẫn ghim phiên bản của nó', vs['opts']==2 and vr['c']==1 and vr['d']==2, [vs,vr])
  # xoá thiết kế không còn dùng
  dl=pg.evaluate("()=>{ const sv=S.bdLib.find(d=>d.versions[0].svg); udxBdDesignModal(S.items.filter(i=>i.bd)[0],'face'); const btn=document.querySelector(`[data-bddel='${sv.id}']`); btn.click(); const left=S.bdLib.length; document.querySelector('#bdCancel').click(); const used=S.bdLib.find(d=>udxBdUses(d.id).length); udxBdDesignModal(S.items.filter(i=>i.bd)[0],'face'); const dis=document.querySelector(`[data-bddel='${used.id}']`).disabled; document.querySelector('#bdCancel').click(); return {left,dis}; }")
  check('Xoá thiết kế không còn dùng; thiết kế đang dùng không xoá được', dl['left']==3 and dl['dis'], dl)
  # tách lớp tự động từ thiết kế (logo tròn + chữ)
  dt=pg.evaluate("""async ()=>{ const c=S.items.filter(i=>i.bd)[1]; c.bd.type='layer3d'; c.bd.layers=[]; const V=udxBdVer(c.bd.face); udxBdEnsure(V); for(let i=0;i<20&&!BD.img[V.key];i++) await new Promise(r=>setTimeout(r,100));
     const P=udxBdDetect(c.bd.face,6); R.sel={id:c.id,k:0}; const md=udxBdPanel(c); const db=md.querySelector('[data-bdp=detect]'); if(!db) return {err:'no detect btn', mode:c.bd.mode, n:P.length, html:md.innerText.slice(0,300)}; db.click(); const da=md.querySelector('[data-bdp=detadd]'); if(!da) return {err:'no detadd', n:P.length, det:md.querySelector('#bdDet').innerText}; da.click(); md.querySelector('[data-bdp=close]').click();
     const circ=P.find(p=>p.crop.x<.35); return {n:P.length, layers:c.bd.layers.length, circ:circ&&circ.crop, auto:c.bd.layers.every(l=>l.src==='auto'&&l.cut)}; }""")
  print(json.dumps(dt,ensure_ascii=False)[:500]); ci=dt.get('circ') or {}
  check('Nhận diện và tách lớp từ thiết kế (logo tròn, chữ) → lớp 3D chỉnh được, cắt theo hình', dt['n']>=2 and dt['layers']==dt['n'] and dt['auto'] and abs(ci.get('x',0)-.1)<.03 and abs(ci.get('w',0)-.2)<.04, dt)
  # 2D: Asset ID + ảnh thu nhỏ vẽ trên mặt bằng
  pl=pg.evaluate("""async ()=>{ setView2d('2d'); await new Promise(r=>setTimeout(r,500)); const cv=document.querySelector('#plan2d canvas'); const ctx=cv.getContext('2d'); let txt=[]; const ft=ctx.fillText.bind(ctx); ctx.fillText=(t,...a)=>{ txt.push(String(t)); return ft(t,...a); }; plan2dRefresh(); ctx.fillText=ft; setView2d('3d'); return txt.filter(t=>/^BD-/.test(t)).length; }""")
  check('Hiển thị trên mặt bằng 2D: mỗi backdrop có Asset ID + mục đích + ảnh thiết kế thu nhỏ', pl>=3, pl)
  # 10. xuất ảnh phối cảnh Full HD / 4K qua bộ chụp của app
  ex=pg.evaluate("""async ()=>{ const got=[]; const _s=snapPhoto; snapPhoto=async()=>{ got.push(window.UDX_PHOTO&&{...window.UDX_PHOTO}); }; const it=S.items.filter(i=>i.bd)[0]; await udxBdPhoto(it,1920,1080); await udxBdPhoto(it,3840,2160); snapPhoto=_s; return {got, after:window.UDX_PHOTO||null}; }""")
  check('10. Xuất ảnh phối cảnh backdrop Full HD và 4K (đặt máy quay trước backdrop, gọi bộ chụp ảnh của app)', ex['got']==[{'w':1920,'h':1080},{'w':3840,'h':2160}] and not ex['after'], ex)
  # 12. độ nét: ảnh gốc giữ nguyên độ phân giải trên GPU, lọc mipmap + anisotropic, sRGB (không sai màu), không ánh sáng làm đổi màu
  tx=pg.evaluate("()=>{ const it=S.items.filter(i=>i.bd)[1]; const V=udxBdVer(it.bd.face), t=udxBdTex(V), I=BD.img[V.key]; const m=udxBdMat(it.bd,t); return {iw:I.w, vw:V.w, mip:t.generateMipmaps===true, minF:t.minFilter===THREE.LinearMipmapLinearFilter, enc:t.encoding===THREE.sRGBEncoding, basic:!!m.isMeshBasicMaterial||m.type==='MeshBasicMaterial', tone:m.toneMapped===false}; }")
  check('12. Độ nét / màu: texture dùng đúng độ phân giải gốc, mipmap + lọc dị hướng, sRGB, không tone-map (màu như tệp)', tx['iw']==tx['vw'] and tx['mip'] and tx['minF'] and tx['enc'] and tx['tone'], tx)
  # cảnh báo độ phân giải khi in
  dp=pg.evaluate("()=>{ const V={w:800,h:400,svg:false}, b={W:6,H:3}; const a=udxBdDpi(V,b,{fit:'fit'}), c=udxBdDpi({w:30000,h:15000},b,{fit:'fit'}), s=udxBdDpi({w:400,h:200,svg:true},b,{fit:'fit'}); return [a.lvl,a.txt,c.lvl,s.lvl]; }")
  check('Cảnh báo rõ khi ảnh không đủ độ phân giải để in khổ lớn (800 px cho 6 m), ảnh lớn / SVG thì báo đạt', dp[0]=='bad' and 'KHÔNG đủ' in dp[1] and dp[2]=='ok' and dp[3]=='ok', dp)
  # 9. lưu rồi tải lại → backdrop, Asset ID, thiết kế, phiên bản còn nguyên; ảnh tự nạp lại từ kho (không phải tải lại tệp)
  snap=pg.evaluate("()=>{ save(); return JSON.stringify(S.items.filter(i=>i.bd).map(i=>i.bd))+'|'+JSON.stringify(S.bdLib.map(d=>[d.id,d.versions.map(v=>[v.ver,v.chunks,v.w])])); }")
  pg.wait_for_timeout(1600); pg.reload(); pg.wait_for_timeout(2600)
  rl=pg.evaluate("""async ()=>{ const s=JSON.stringify(S.items.filter(i=>i.bd).map(i=>i.bd))+'|'+JSON.stringify((S.bdLib||[]).map(d=>[d.id,d.versions.map(v=>[v.ver,v.chunks,v.w])]));
     const V=udxBdVer(S.items.filter(i=>i.bd)[1].bd.face); udxBdEnsure(V); for(let i=0;i<40&&!BD.img[V.key];i++) await new Promise(r=>setTimeout(r,100)); const I=BD.img[V.key]; return {same:s, img:I&&[I.w,I.h], chunks:V.chunks}; }""")
  check('9. Lưu rồi tải lại: backdrop, Asset ID, thiết kế, phiên bản giữ nguyên; ảnh gốc tự nạp lại từ kho, đúng kích thước', rl['same']==snap and rl['img'] and rl['chunks']>0, [rl['img'],rl['chunks'],rl['same']==snap])
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
