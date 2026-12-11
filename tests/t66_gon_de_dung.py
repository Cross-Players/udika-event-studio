import sys, os, json, re
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 37 (10/12 20:20–20:27): "rà soát làm sao để phần mềm của UDIKA nổi bật dễ sử dụng dễ thao tác cho tất cả mọi người … họ chỉ cần vẽ thôi
#  vậy cần list đồ làm gì … đặt lại tên các đạo cụ cho ngắn lại và chuyên nghiệp" + "khi mở phần mềm thì chỉ có sân trống chứ không có các vật thể sẵn".
# KD-032 (mở ra có sẵn trạm game, cổng, lều…), KD-033 (giao diện rối, thanh công cụ che khung 3D trên điện thoại, tên đạo cụ dài như bản thử nghiệm).
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
def route(pg): pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox'])
  # ================= điện thoại 390 × 844 =================
  ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); route(pg)
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1800)
  a=pg.evaluate("""()=>({games:S.games.length,items:S.items.length,fx:Object.keys(FXN).every(k=>S.fx&&S.fx[k]&&S.fx[k].del),name:S.project.name,n:Object.keys(PJ).length,
    ve:document.body.classList.contains('udx-ve'),tabs:[...document.querySelectorAll('#tabs [data-tab]')].filter(b=>!b.hidden&&b.style.display!=='none').map(b=>b.dataset.tab),
    warn:document.getElementById('hdWarn').textContent,uim:!!document.querySelector('header [data-udxui="ve"].on')})""")
  check('KD-032: mở lần đầu = sân trống (không trạm game, không đạo cụ, cổng/lều/sân khấu/bàn tiệc dựng sẵn đều chưa đặt)', a['games']==0 and a['items']==0 and a['fx'] and a['n']==1 and a['name']=='Dự án mới', a)
  check('Mặc định chế độ ✏ Vẽ: chỉ 3 tab Dự án · Mặt bằng · Kho 3D (ẩn Kho game, Danh sách đạo cụ)', a['ve'] and a['uim'] and a['tabs']==['project','site','lib'], a)
  check('Sân trống không bị báo ⚠ "Chưa chọn game trạm" ở chế độ Vẽ', a['warn'].startswith('✓'), a)
  # ---------- thanh công cụ 1 hàng ----------
  a=pg.evaluate("""()=>{ const T=document.querySelector('.vtool'), vis=[...T.children].filter(c=>getComputedStyle(c).display!=='none'), r=T.getBoundingClientRect(), vp=document.getElementById('vpwrap').getBoundingClientRect();
    const tops=new Set(vis.map(c=>Math.round(c.getBoundingClientRect().top)));
    return {n:vis.length,rows:tops.size,h:Math.round(r.height),frac:+(r.height/vp.height).toFixed(2),right:Math.round(Math.max(...vis.map(c=>c.getBoundingClientRect().right))),w:window.innerWidth,
      out:['[data-act="photo"]','[data-udx="tour"]','[data-udx="hand"]','[data-act="export3d"]','#udxres'].every(s=>!!document.querySelector('#udxMenuOut '+s)),
      more:['#segCam','#seg2d','[data-udx37="box"]','#namesBtn','[data-act="gridtoggle"]','[data-act="litetoggle"]','.seg.bright','#udxBoxModeHost'].every(s=>!!document.querySelector('#udxMenuMore '+s)),
      floatBox:getComputedStyle(document.getElementById('udxBoxBtn')||document.body).display}; }""")
  check('Điện thoại: thanh công cụ 3D còn 1 hàng 6 nút (☀/☾ · ＋ Đạo cụ · 🌄 · 📤 · ↶↷ · ⋯), không tràn màn hình, chiếm < 15% khung 3D', a['n']==6 and a['rows']==1 and a['right']<=a['w'] and a['frac']<0.15, a)
  check('Không bỏ chức năng: ảnh / trình chiếu / bàn giao / .glb / độ phân giải ở 📤; góc nhìn / 2D / kéo chọn vùng / tên / lưới / chế độ nhẹ / độ sáng ở ⋯', a['out'] and a['more'], a)
  check('Nút "⬚ Kéo chọn vùng" không còn nổi đè lên khung 3D khi chưa dùng', a['floatBox']=='none', a)
  pg.click('[data-udxmenu="more"]'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>({open:!document.getElementById('udxMenuMore').hidden,inView:(()=>{ const r=document.getElementById('udxMenuMore').getBoundingClientRect(); return r.left>=0&&r.right<=innerWidth&&r.top>=0; })()})")
  pg.click('#udxMenuMore [data-udx37="box"]'); pg.wait_for_timeout(100)
  b1=pg.evaluate("()=>({on:UDX_BOXMODE,btn:getComputedStyle(document.getElementById('udxBoxBtn')).display,menu:document.getElementById('udxMenuMore').hidden})")
  pg.click('#udxBoxBtn'); pg.wait_for_timeout(100); b2=pg.evaluate("()=>({on:UDX_BOXMODE,btn:getComputedStyle(document.getElementById('udxBoxBtn')).display})")
  check('⋯ → ⬚ Kéo chọn vùng: bật được, hiện nút tắt nổi; bấm nút đó để tắt', a['open'] and a['inView'] and b1['on'] and b1['btn']!='none' and b1['menu'] and not b2['on'] and b2['btn']=='none', [a,b1,b2])
  pg.click('[data-udxmenu="out"]'); pg.wait_for_timeout(100); a=pg.evaluate("()=>({o:!document.getElementById('udxMenuOut').hidden,m:document.getElementById('udxMenuMore').hidden})")
  pg.mouse.click(200,760); pg.wait_for_timeout(100); a2=pg.evaluate("()=>document.getElementById('udxMenuOut').hidden")   # chạm vào bảng bên dưới khung 3D
  check('📤 Xuất mở / đóng khi bấm ra ngoài; chỉ mở 1 bảng một lúc', a['o'] and a['m'] and a2, [a,a2])
  # ---------- Mặt bằng: cảnh gọn + vật dựng sẵn ----------
  pg.click('#tabs [data-tab="site"]'); pg.wait_for_timeout(200)
  a=pg.evaluate("""()=>{ const P=document.getElementById('panel'); const vis=e=>e&&e.offsetParent!==null;
    return {sum:!!P.querySelector('#udxScnSum'),gnd:P.querySelectorAll('[data-ground]').length,seg:[...P.querySelectorAll(':scope>.seg')].filter(vis).length,photo:vis(P.querySelector('[data-act="export3d"]')),
      fx:[...P.querySelectorAll('[data-act="fxrestore"]')].filter(b=>b.closest('.team').style.display!=='none').map(b=>b.dataset.fx+':'+b.textContent)}; }""")
  check('Tab Mặt bằng: cảnh quan chỉ còn 1 dòng tóm tắt + "Đổi cảnh" (không lặp bảng cảnh, không lặp Ngày/Gala, ảnh/xuất ở 📤)', a['sum'] and a['gnd']==0 and a['seg']==0 and not a['photo'], a)
  check('Vật dựng sẵn ban ngày đặt lại 1 chạm: Cổng chào, Khu tập kết, Lều nước – y tế, Lều điều phối', sorted(x.split(':')[0] for x in a['fx'])==['coord','gate','medic','zone'] and all('Đặt vào sân' in x for x in a['fx']), a)
  pg.click('#panel [data-act="fxrestore"][data-fx="gate"]'); pg.wait_for_timeout(200)
  check('Bấm ＋ Đặt vào sân → cổng chào có lại trên sân', pg.evaluate("()=>!(S.fx.gate&&S.fx.gate.del)"))
  # ---------- 🌄 Nền & cảnh ----------
  pg.click('#udxScnSum [data-act="scenepop"]'); pg.wait_for_timeout(150)
  a=pg.evaluate("""()=>{ const P=document.getElementById('scenepop'), r=P.getBoundingClientRect(); return {open:!P.hidden,pre:[...P.querySelectorAll('[data-udxscn]')].map(b=>b.dataset.udxscn),grp:P.querySelectorAll('[data-udxgrp]').length,surr:P.querySelectorAll('[data-surr]').length,
     hours:P.querySelectorAll('[data-udxhour]').length,res:!!P.querySelector('#udxres'),inView:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}; }""")
  check('🌄 Nền: mẫu nhanh (bãi biển, resort, công viên, sân trường, hội trường, nền trơn), cảnh chia 3 nhóm, giờ nhanh; vừa màn hình điện thoại', a['open'] and a['pre']==['beach','resort','park','school','hall','plain'] and a['grp']==3 and a['surr']<=7 and a['hours']==4 and not a['res'] and a['inView'], a)
  pg.click('#scenepop [data-udxscn="beach"]'); pg.wait_for_timeout(200)
  a=pg.evaluate("()=>({g:S.project.ground,s:S.site.surround,plain:plainOn(),sum:document.getElementById('udxScnSum').textContent})")
  pg.click('#scenepop [data-udxhour="8"]'); pg.wait_for_timeout(150); h=pg.evaluate("()=>S.site.hour")
  pg.click('#scenepop [data-udxscn="plain"]'); pg.wait_for_timeout(150); pl=pg.evaluate("()=>plainOn()")
  pg.click('#scenepop [data-udxgrp="co"]'); pg.wait_for_timeout(100); pg.click('#scenepop [data-surr="parkresort"]'); pg.wait_for_timeout(200)
  c=pg.evaluate("()=>({s:S.site.surround,plain:plainOn()})")
  check('Mẫu nhanh "Bãi biển" đổi cả mặt sân + cảnh và tự hiện cảnh; giờ 8:00 một chạm; chọn cảnh khi đang nền trơn thì tự hiện cảnh', a['g']=='beach' and a['s']=='beach' and not a['plain'] and 'Cát' in a['sum'] and h==8 and pl and c['s']=='parkresort' and not c['plain'], [a,h,pl,c])
  pg.click('#scenepop [data-act="scenepop"]'); pg.wait_for_timeout(100)
  # ---------- đặt đạo cụ + bảng chọn 1 hàng ----------
  pg.click('.vtool [data-act="lib"]'); pg.wait_for_timeout(300)
  a=pg.evaluate("""()=>{ const P=document.getElementById('panel'), vis=e=>!!e&&e.offsetParent!==null; return {tab:S.tab,cats:vis(P.querySelector('.cats')),role:vis(P.querySelector('#udxRole')),pend:[...P.querySelectorAll('h3.libh')].filter(vis).some(h=>/^Chờ duyệt/.test(h.textContent)),
     add:[...P.querySelectorAll('[data-act="umnew"],[data-act="umimport"]')].some(vis),tip:!!P.querySelector('.udxlibtip'),info:[...P.querySelectorAll('.pcard .infob')].some(vis)}; }""")
  check('Kho 3D chế độ Vẽ: ẩn nhóm kỹ thuật, quyền, "Chờ duyệt", tạo / nhập mẫu, nút ⓘ trên thẻ; có dòng hướng dẫn ngắn', a['tab']=='lib' and not a['cats'] and not a['role'] and not a['pend'] and not a['add'] and a['tip'] and not a['info'], a)
  k=pg.evaluate("()=>{ S.libQaOnly=false; render(); const c=document.querySelector('.pcard[data-lib=\"kt_obstacle14\"]'); return c?c.querySelector('.libname').textContent:null }")
  pg.click('.pcard[data-lib="kt_obstacle14"] .libname'); pg.wait_for_timeout(400); pg.evaluate("()=>refreshSel()"); pg.wait_for_timeout(100)
  a=pg.evaluate("""()=>{ const el=document.getElementById('seltool'), r1=el.querySelector('.r1'), btn=[...r1.querySelectorAll(':scope>button')].filter(b=>b.offsetParent!==null);
    return {items:S.items.map(i=>i.name),sel:!!R.sel,h:Math.round(el.getBoundingClientRect().height),rows:new Set(btn.map(b=>Math.round(b.getBoundingClientRect().top))).size,txt:btn.map(b=>b.textContent),ren:!!document.querySelector('input.libname-edit')}; }""")
  check('Chế độ Vẽ: bấm tên mẫu = đặt vào sân (không mở ô đổi tên); món mới mang tên ngắn', a['items']==['Nhà hơi liên hoàn - UDIKA'] and a['sel'] and not a['ren'] and k=='Nhà hơi liên hoàn - UDIKA', [k,a])
  check('Bảng chọn vật 1 hàng trên điện thoại: tên · ⟲ · ⧉ · 🗑 · ⚙ · ⋯ · ✕', a['rows']==1 and a['h']<=52 and a['txt']==['⟲','⧉','🗑','⚙','⋯','✕'], a)
  pg.click('#seltool [data-udxselm]'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>{ const m=document.querySelector('#seltool .udxselm'); const r=m.getBoundingClientRect(); return {vis:!m.hidden&&r.height>0,acts:[...m.querySelectorAll('button')].map(b=>b.dataset.act)}; }")
  check('⋯ của bảng chọn giữ đủ: xem riêng 3D, gỡ khỏi mặt bằng, Studio, ẩn, khoá', a['vis'] and all(x in a['acts'] for x in ['selview','selremove','studio','udxhide','udxlock']), a)
  pg.click('#seltool .udxselm [data-act="udxlock"]'); pg.wait_for_timeout(150)
  check('Bấm 🔒 Khoá trong ⋯ chạy đúng chức năng cũ', pg.evaluate("()=>{ const it=S.items[0]; return !!(it.place.inst[0].lock) }"))
  # ---------- chế độ Đầy đủ ----------
  pg.click('header [data-udxui="full"]'); pg.wait_for_timeout(200)
  a=pg.evaluate("""()=>{ const P=document.getElementById('panel'), vis=e=>!!e&&e.offsetParent!==null; return {tabs:[...document.querySelectorAll('#tabs [data-tab]')].filter(b=>!b.hidden&&b.style.display!=='none').map(b=>b.dataset.tab),
     cats:vis(P.querySelector('.cats')),role:vis(P.querySelector('#udxRole')),ui:JSON.parse(localStorage.getItem(UIKEY)).ui}; }""")
  check('⚙ Đầy đủ: hiện lại Kho game, Danh sách đạo cụ, nhóm kỹ thuật và quyền của kho; nhớ theo máy', a['tabs']==['project','site','lib','games','props'] and a['cats'] and a['role'] and a['ui']=='full', a)
  pg.click('#tabs [data-tab="props"]'); pg.wait_for_timeout(150); t1=pg.evaluate("()=>S.tab")
  pg.click('header [data-udxui="ve"]'); pg.wait_for_timeout(150); t2=pg.evaluate("()=>S.tab")
  check('Đang ở Danh sách đạo cụ mà chuyển sang ✏ Vẽ → về tab Mặt bằng (không kẹt ở tab đã ẩn)', t1=='props' and t2=='site', [t1,t2])
  # ---------- dòng hướng dẫn: 3 lần đầu ----------
  n=[]
  for i in range(3):
    pg.reload(); pg.wait_for_timeout(900); n.append(pg.evaluate("()=>({n:S.hintN,off:document.body.classList.contains('udx-nohint')})"))
  pg.evaluate("()=>{ localStorage.setItem(UIKEY,JSON.stringify({...JSON.parse(localStorage.getItem(UIKEY)),hintN:0,hintOff:false})); }"); pg.reload(); pg.wait_for_timeout(900)
  v0=pg.evaluate("()=>({std:!!document.getElementById('vhint').dataset.std,off:document.body.classList.contains('udx-nohint')})")
  pg.click('#udxHintX'); pg.wait_for_timeout(100); v1=pg.evaluate("()=>({off:document.body.classList.contains('udx-nohint'),saved:JSON.parse(localStorage.getItem(UIKEY)).hintOff})")
  pg.evaluate("()=>{ const h=$('#vhint'); h.dataset.err=1; h.textContent='⚠ Lỗi dựng 3D: thử'; }"); pg.wait_for_timeout(50); v2=pg.evaluate("()=>getComputedStyle($('#vhint')).display")
  check('Dòng hướng dẫn chỉ hiện những lần mở đầu, bấm vào là tắt hẳn; thông báo lỗi 3D vẫn luôn hiện', n[-1]['off'] and v0['std'] and not v0['off'] and v1['off'] and v1['saved'] and v2!='none', [n,v0,v1,v2])
  check('Không lỗi JS (điện thoại)', not errs, errs[:3])
  ctx.close()
  # ================= máy tính: tên đạo cụ, tìm theo tên cũ, dự án cũ =================
  ctx=b.new_context(viewport={'width':1400,'height':900}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); route(pg)
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  a=pg.evaluate("""()=>{ const ks=Object.keys(UDX_SHORT).filter(k=>M3[k]); const vis=Object.keys(M3).filter(k=>!M3[k].alias&&!k.endsWith('__v2')&&!M3[k].pending&&!M3[k].pendingNew&&!M3[k].custom);
    const nb=k=>(M3[k].n||'').replace(/\s*-\s*UDIKA\s*$/,''); const L=vis.map(k=>nb(k).length).sort((a,b)=>a-b), dup={}; vis.forEach(k=>{ const n=norm(nb(k)); (dup[n]=dup[n]||[]).push(k); });
    return {n:ks.length,long:ks.filter(k=>UDX_LONG[k]&&UDX_LONG[k]!==M3[k].n).length,med:L[Math.floor(L.length/2)],max:L[L.length-1],over40:L.filter(x=>x>40).length,dups:Object.values(dup).filter(x=>x.length>1).slice(0,5),
      key:M3.kt_obstacle14.n,longName:UDX_LONG.kt_obstacle14,user:M3.ud_airstool_set.n+' | '+M3.ud_stickball_tower.n}; }""")
  check('KD-033: tên mẫu trong kho ngắn gọn (trung vị ≤ 24 ký tự, không tên nào > 40), tên cũ giữ lại', a['n']>=550 and a['long']>=550 and a['med']<=24 and a['over40']==0, a)
  check('Tên ngắn không trùng nhau giữa các mẫu đang hiện trong kho; tên anh đã gọi giữ nguyên', not a['dups'] and 'Bộ ném bóng rổ hơi' in a['user'] and 'Bộ trụ tròn lấy bóng' in a['user'], a)
  a=pg.evaluate("""()=>{ const r=q=>udxSearch(q).slice(0,8).map(x=>x[0]); return {old:r(UDX_LONG.kt_obstacle14).includes('kt_obstacle14'),dim:r('14×3,5').includes('kt_obstacle14'),short:r('nha hoi lien hoan').includes('kt_obstacle14'),
     dimHTML:udxDimLine('kt_obstacle14'),est:Object.keys(UDX_SHORT).filter(k=>UDX_SHORT[k][2]&&UDX_SHORT[k][1]).every(k=>!/đo thật/.test(udxDimLine(k)))}; }""")
  check('Tìm được theo tên dài cũ, theo kích thước ghi trong tên cũ và theo tên mới (có / không dấu)', a['old'] and a['dim'] and a['short'], a)
  check('Kích thước thành dòng nhỏ riêng, ghi rõ ước tính / đo thật / chưa đối chiếu; số ước tính không bao giờ ghi "đo thật"', 'udxdim' in a['dimHTML'] and re.search(r'ước tính|đo thật|chưa đối chiếu',a['dimHTML']) and a['est'], a)
  a=pg.evaluate("""()=>{ const k='kt_obstacle14'; const r1=udxLibRename(k,'Nhà hơi liên hoàn xanh cam','anh đổi'); const n1=M3[k].n; udxApplyLibNames(); const n1b=M3[k].n;
     const r2=udxLibRename(k,UDX_LONG[k],'khôi phục'); const n2=M3[k].n; const r3=udxLibRename(k,UDX_SHORT[k][0],'về tên ngắn'); const n3=M3[k].n, lm3=(LM[k]||{}).name;
     return {r1,n1,n1b,n2,n3,lm3,old:(LM[k]||{}).oldNames||[]}; }""")
  check('Tên anh tự đổi trong kho được ưu tiên hơn tên ngắn; dùng lại được tên dài cũ; về tên ngắn thì kho không lưu tên riêng', a['n1']=='Nhà hơi liên hoàn xanh cam' and a['n1b']==a['n1'] and a['n2'].startswith('Nhà hơi liên hoàn (14') and a['n3']=='Nhà hơi liên hoàn - UDIKA' and not a['lm3'], a)
  a=pg.evaluate("""()=>{ const it={id:'t66old',name:'Nhà hơi liên hoàn (14×3,5×4,5 m)',spec:'',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:'kt_obstacle14',owner:'',note:'',done:false,src:'',place:{mode:'day',inst:[{x:0,z:0}]}};
     S.items.push(it); save(); const id=S.cur; applyProject(id); return S.items.find(i=>i.id==='t66old').name; }""")
  check('Dự án cũ giữ nguyên tên món đã đặt (chỉ tên trong kho đổi, không đổi Asset ID)', a=='Nhà hơi liên hoàn (14×3,5×4,5 m)' and pg.evaluate("()=>!!M3.kt_obstacle14&&S.items.find(i=>i.id==='t66old').model==='kt_obstacle14'"), a)
  # mẫu dự án có sẵn vẫn chọn được, "Sân trống" đứng đầu
  pg.evaluate("()=>{ S.tab='project'; render(); }"); pg.click('[data-act="newproj"]'); pg.wait_for_timeout(150)
  a=pg.evaluate("()=>({first:document.querySelector('.modal .tpl button').dataset.newproj,txt:document.querySelector('.modal .tpl button').textContent,all:[...document.querySelectorAll('.modal [data-newproj]')].map(b=>b.dataset.newproj)})")
  pg.click('[data-newproj="beach"]'); pg.wait_for_timeout(300); g=pg.evaluate("()=>({games:S.games.length,fx:Object.values(S.fx||{}).filter(v=>v.del).length})")
  pg.click('[data-act="newproj"]'); pg.wait_for_timeout(150); pg.click('[data-newproj="blank"]'); pg.wait_for_timeout(300); e=pg.evaluate("()=>({games:S.games.length,items:S.items.length,fx:Object.values(S.fx||{}).filter(v=>v.del).length})")
  check('"+ Dự án mới": Sân trống đứng đầu (khuyên dùng); mẫu Bãi biển vẫn có đủ trạm game; Sân trống không có gì sẵn', a['first']=='blank' and 'Sân trống' in a['txt'] and 'beach' in a['all'] and g['games']>0 and g['fx']==0 and e['games']==0 and e['items']==0 and e['fx']==7, [a,g,e])
  check('Không lỗi JS (máy tính)', not errs, errs[:3])
  ctx.close()
  # ================= cảnh nền không mọc đè trạm game (three r128 thật) =================
  b2=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']); pg=b2.new_page(viewport={'width':1200,'height':800}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2500)
  a=pg.evaluate("""()=>{ if(THREE.REVISION!=='128') return {rev:THREE.REVISION};
     const W=new THREE.Group(), mk=(x,z)=>{ const g=new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(1,6,1))); g.position.set(x,0,z); W.add(g); return g; };
     const tIn=mk(30,0), tOut=mk(60,0), sea=new THREE.Mesh(new THREE.PlaneGeometry(400,200)); sea.rotation.x=-Math.PI/2; sea.position.set(30,0,0); W.add(sea);
     const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial(),2); const m=new THREE.Matrix4(); m.setPosition(31,0,1); im.setMatrixAt(0,m); m.setPosition(70,0,0); im.setMatrixAt(1,m); W.add(im);
     const occ=[[25,35,-5,5]]; const n=udxSurrPrune(W.children.slice(),occ); const v=new THREE.Vector3(), s=new THREE.Vector3(), q=new THREE.Quaternion();
     im.getMatrixAt(0,m); m.decompose(v,q,s); const s0=s.x; im.getMatrixAt(1,m); m.decompose(v,q,s);
     createProject('beach'); ensurePositions(); const g=stationGames()[0], P=S.positions[g.id]; const O=udxOccupied(false); const hit=O.some(r=>P.x>=r[0]&&P.x<=r[1]&&P.z>=r[2]&&P.z<=r[3]);
     return {rev:THREE.REVISION,n,inGone:!tIn.parent,outKept:!!tOut.parent,seaKept:!!sea.parent,inst0:s0,inst1:s.x,occ:O.length,hit}; }""")
  check('Cảnh nền: cây / nhà nằm trong khu trạm game hoặc đạo cụ bị bỏ (cả cây dựng hàng loạt), mặt biển và cây ngoài khu giữ nguyên', a.get('rev')=='128' and a['inGone'] and a['outKept'] and a['seaKept'] and a['inst0']==0 and a['inst1']==1 and a['occ']>0 and a['hit'], a)
  check('Không lỗi JS (three thật)', not errs, errs[:3])
  b2.close(); b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
