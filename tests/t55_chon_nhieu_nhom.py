import sys, os, json, math
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 22:31 + 22:48 – chọn nhiều (Shift), kéo vùng (giao / trọn khung, Shift cộng thêm), Ctrl+C/V/D, nhân đôi trong bảng kéo vùng, kéo cả cụm,
# dịch chính xác, xoay / tỷ lệ cụm, nhóm Ctrl+G / Ctrl+Shift+G, nhóm lồng nhau, thêm vào nhóm, dán sang dự án khác, Shift + kéo tạo bản sao, hoàn tác
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
# Đợt 37 (10/12): nút "⬚ Kéo chọn vùng" chuyển vào bảng ⋯ của thanh công cụ 3D; khi đang bật thì nút tắt nổi trên khung hình.
def box_toggle(pg):
  if pg.locator('#udxBoxBtn').is_visible(): pg.locator('#udxBoxBtn').click()
  else: pg.click('[data-udxmenu="more"]'); pg.click('#udxMenuMore [data-udx37="box"]')
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  dlg=[]; pg.on('dialog',lambda d:(dlg.append(d.message),d.accept()))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  pg.evaluate("""async ()=>{ S.tab='site'; render(); S.items=S.items.filter(i=>!/^t55/.test(i.id));
    S.items.push({id:'t55tree',name:'Cây',qty:4,unit:'cây',calc:'fixed',area:'Chung',model:'tree',place:{mode:S.mode,inst:[[-10,12],[-8,12],[-10,14],[-8,14]].map(([x,z],i)=>({id:'tr'+i,x,z,r:0,sx:1,sy:1,sz:1}))}});
    S.items.push({id:'t55tab',name:'Bàn',qty:3,unit:'cái',calc:'fixed',area:'Chung',model:'roundtable',place:{mode:S.mode,inst:[[-6,12],[-6,14],[-4,13]].map(([x,z],i)=>({id:'tb'+i,x,z,r:0,sx:1,sy:1,sz:1}))}});
    S.items.push({id:'t55far',name:'Xa',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:'roundtable',place:{mode:S.mode,inst:[{id:'f0',x:25,z:20,r:0}]}});
    window.plan2dCollect=plan2dCollectData; window.BASE=window.BASE||{}; BASE.tree={x:1,y:3,z:1}; BASE.roundtable={x:1.6,y:.75,z:1.6}; save(); setView2d('2d'); await new Promise(r=>setTimeout(r,300)); plan2dRefresh(); }""")
  def S2(x,z): return pg.evaluate("([x,z])=>{ const cv=document.querySelector('#plan2d canvas'), rc=cv.getBoundingClientRect(), dpr=cv.width/rc.width, tf=PLAN.tf; return [rc.left+(tf.ox+x*tf.sc)/dpr, rc.top+(tf.oz+z*tf.sc)/dpr]; }",[x,z])
  pos=lambda: pg.evaluate("()=>S.items.filter(i=>/^t55/.test(i.id)).flatMap(i=>i.place.inst.map(q=>[i.id,q.x,q.z,+(q.r||0).toFixed(3),q.sx||1,q.g||null]))")
  # 1. Shift + nhấp (2D) – thêm / bỏ, đếm số đang chọn
  pg.mouse.click(*S2(-10,12)); pg.wait_for_timeout(100)
  for xz in [(-8,12),(-6,12),(-4,13)]:
    pg.keyboard.down('Shift'); pg.mouse.click(*S2(*xz)); pg.keyboard.up('Shift'); pg.wait_for_timeout(80)
  m1=pg.evaluate("()=>({n:udxSelList().length, txt:(document.querySelector('#udxMulti')||{}).innerText||''})")
  pg.keyboard.down('Shift'); pg.mouse.click(*S2(-4,13)); pg.keyboard.up('Shift'); pg.wait_for_timeout(80); m1b=pg.evaluate("()=>udxSelList().length")
  check('1. Shift + nhấp: mỗi lần thêm/bỏ 1 đối tượng khác loại, hiện "Đang chọn N đối tượng", không tự tạo nhóm', m1['n']==4 and 'Đang chọn 4 đối tượng' in m1['txt'] and m1b==3 and all(r[5] is None for r in pos()), [m1,m1b])
  # 2. kéo vùng (2D) giao khung / trọn khung + Shift cộng thêm
  pg.evaluate("()=>{ R.sel=null; R.multi=null; S.boxSel='inside'; }")
  box_toggle(pg); a,c=S2(-10.7,11.3),S2(-7.3,14.7); pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(*c,steps=6); pg.mouse.up(); pg.wait_for_timeout(250)
  ins=pg.evaluate("()=>({n:udxSelList().length, panel:document.querySelector('#seltool').innerText})")
  pg.evaluate("()=>{ S.boxSel='cross'; }"); pg.keyboard.down('Shift'); a2,c2=S2(-6.3,11.7),S2(-5.5,14.2); pg.mouse.move(*a2); pg.mouse.down(); pg.mouse.move(*c2,steps=6); pg.mouse.up(); pg.keyboard.up('Shift'); pg.wait_for_timeout(250)
  cr=pg.evaluate("()=>({n:udxSelList().length, ids:udxSelList().map(s=>s.id+':'+s.k), panel:document.querySelector('#seltool').innerText})")
  check('2. Kéo vùng "trọn trong khung" lấy đúng 4 cây; Shift + kéo "giao khung" cộng thêm 2 bàn (không lấy vật ngoài vùng)', ins['n']==4 and cr['n']==6 and not any(x.startswith('t55far') for x in cr['ids']), [ins['n'],cr])
  box_toggle(pg); pg.wait_for_timeout(80)   # tắt chế độ kéo vùng (về xoay camera / kéo vật)
  check('22:48 – Bảng kéo vùng chọn có 🗑 Xoá và ⧉ Nhân đôi', 'Xoá tất cả' in cr['panel'] and 'Nhân đôi' in cr['panel'], cr['panel'][:200])
  # nhân đôi từ bảng kéo vùng
  n0=pg.evaluate("()=>S.items.filter(i=>!/^t55far/.test(i.id)).reduce((s,i)=>s+(i.place?i.place.inst.length:0),0)")
  pg.click('#seltool [data-mx="dup"]'); pg.wait_for_timeout(150)
  dd=pg.evaluate("""(n0)=>{ const L=udxSelList(); const tot=S.items.filter(i=>!/^t55far/.test(i.id)).reduce((s,i)=>s+(i.place?i.place.inst.length:0),0); const P=L.map(s=>instOf(s.id,s.k)); return {sel:L.length, add:tot-n0, rel:+Math.hypot(P[0].x-P[1].x,P[0].z-P[1].z).toFixed(3)}; }""",n0)
  check('Bấm ⧉ Nhân đôi: tạo đúng 6 bản sao (4 cây + 2 bàn), giữ khoảng cách tương đối, chọn sẵn bản sao', dd['sel']==6 and dd['add']==6 and dd['rel']==2, dd)
  pg.evaluate("()=>histGo(-1)"); pg.wait_for_timeout(200)
  # 3–4. Ctrl+C / Ctrl+V / Ctrl+D (4 cây + 3 bàn)
  pg.evaluate("()=>{ setView2d('3d'); const L=[]; ['t55tree','t55tab'].forEach(id=>{ const it=S.items.find(i=>i.id===id); it.place.inst.forEach((_,k)=>L.push({id,k})); }); udxSelSet(L); }"); pg.wait_for_timeout(150)
  before=pg.evaluate("()=>S.items.length"); pg.keyboard.press('Control+d'); pg.wait_for_timeout(200)
  cd=pg.evaluate("""(b0)=>{ const L=udxSelList(), add=S.items.length-b0, P=L.map(s=>instOf(s.id,s.k)), O=[...S.items.find(i=>i.id==='t55tree').place.inst,...S.items.find(i=>i.id==='t55tab').place.inst];
     const d=P.map((q,i)=>[+(q.x-O[i].x).toFixed(2),+(q.z-O[i].z).toFixed(2)]); return {sel:L.length, newItems:add, inst:P.length, off:[...new Set(d.map(x=>x.join()))], models:[...new Set(L.map(s=>S.items.find(i=>i.id===s.id).model))]}; }""",before)
  check('4. Ctrl+D với 4 cây + 3 bàn → tạo thêm đúng 4 cây + 3 bàn, cùng vị trí tương đối (dịch đều 1 m), bản sao được chọn sẵn', cd['sel']==7 and cd['inst']==7 and cd['off']==['1,1'] and set(cd['models'])=={'tree','roundtable'}, cd)
  pg.keyboard.press('Control+c'); pg.wait_for_timeout(80); b1=pg.evaluate("()=>S.items.length"); pg.keyboard.press('Control+v'); pg.wait_for_timeout(150)
  cv=pg.evaluate("(b1)=>({add:S.items.length-b1, sel:udxSelList().length, clip:JSON.parse(localStorage.getItem('udika_clip')).items.length})",b1)
  check('3. Ctrl+C rồi Ctrl+V dán đủ 7 đối tượng (lệch 1,5 m để không chồng khít), chọn sẵn', cv['add']==2 and cv['sel']==7 and cv['clip']==2, cv)
  # 5. kéo 1 vật đang chọn (2D) → cả cụm đi theo, giữ khoảng cách; 6. dịch chính xác; hoàn tác
  pg.evaluate("()=>{ const L=[]; ['t55tree','t55tab'].forEach(id=>{ const it=S.items.find(i=>i.id===id); it.place.inst.forEach((_,k)=>L.push({id,k})); }); udxSelSet(L); setView2d('2d'); }"); pg.wait_for_timeout(300); pg.evaluate("()=>plan2dRefresh()")
  p0=pos(); a=S2(-10,12); c=S2(-5,17); pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(*c,steps=8); pg.mouse.up(); pg.wait_for_timeout(250); p1=pos()
  dl=[(round(q[1]-o[1],2),round(q[2]-o[2],2)) for o,q in zip(p0,p1) if o[0]!='t55far']; far_same=[o for o,q in zip(p0,p1) if o[0]=='t55far' and (o[1],o[2])!=(q[1],q[2])]
  check('5. Kéo 1 vật đang chọn trên 2D → cả cụm 7 vật đi theo đúng cùng một độ dời, vật ngoài vùng chọn đứng yên', len(set(dl))==1 and abs(dl[0][0]-5)<.6 and abs(dl[0][1]-5)<.6 and not far_same, [set(dl),far_same])
  pg.evaluate("()=>histGo(-1)"); pg.wait_for_timeout(250); p2=pos()
  check('Hoàn tác (Ctrl+Z) đưa cả cụm về vị trí cũ', [r[1:3] for r in p2]==[r[1:3] for r in p0], [p0[:2],p2[:2]])
  pg.evaluate("()=>{ const L=[]; ['t55tree','t55tab'].forEach(id=>{ const it=S.items.find(i=>i.id===id); it.place.inst.forEach((_,k)=>L.push({id,k})); }); udxSelSet(L); }"); pg.wait_for_timeout(120)
  pg.evaluate("()=>{ refreshSel(); const d=document.querySelector('#mxMore'); d.open=true; document.querySelector('#mxDx').value='2.5'; document.querySelector('#mxDz').value='-1'; document.querySelector('#seltool [data-mx=move]').click(); }"); pg.wait_for_timeout(120); p3=pos()
  dl3=set((round(q[1]-o[1],2),round(q[2]-o[2],2)) for o,q in zip(p0,p3) if o[0]!='t55far')
  check('6. Nhập toạ độ dịch chính xác (X 2,5 m, Z −1 m) cho cả cụm', dl3=={(2.5,-1.0)}, dl3)
  # 7. xoay cụm 90° quanh tâm: giữ khoảng cách giữa các vật, mỗi vật quay thêm 90°
  dist=lambda P:[round(math.hypot(P[i][1]-P[j][1],P[i][2]-P[j][2]),3) for i in range(len(P)) for j in range(i+1,len(P))]
  sel=[r for r in pos() if r[0]!='t55far']; pg.evaluate("()=>{ refreshSel(); const i=document.querySelector('#mxRotN'); i.value='90'; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); }"); pg.wait_for_timeout(150)
  rot=[r for r in pos() if r[0]!='t55far']
  check('7. Xoay cả cụm 90° quanh tâm vùng chọn: khoảng cách giữa các vật giữ nguyên, mỗi vật quay đúng 90°, không đổi kích thước', dist(sel)==dist(rot) and all(abs(r[3]-1.5708)<1e-3 for r in rot) and all(r[4]==1 for r in rot), [rot[:2]])
  # 8. tỷ lệ cụm: chỉ giãn khoảng cách (không méo đạo cụ); có "đổi cỡ cả đạo cụ" + asset có kích thước kỹ thuật → cảnh báo trước
  pg.evaluate("()=>{ refreshSel(); document.querySelector('#mxSc').value='2'; document.querySelector('#seltool [data-mx=scale]').click(); }"); pg.wait_for_timeout(120); sc=[r for r in pos() if r[0]!='t55far']
  ratio=[round(b_/a_,3) for a_,b_ in zip(dist(rot),dist(sc)) if a_>0]
  pg.evaluate("()=>{ UDX_QA.roundtable=UDX_QA.roundtable||{status:'x',dims:'verified'}; UDX_QA.roundtable.dims='verified'; }"); pg.evaluate("()=>{ refreshSel(); document.querySelector('#mxSc').value='1.1'; document.querySelector('#mxObj').checked=true; document.querySelector('#seltool [data-mx=scale]').click(); }"); pg.wait_for_timeout(150)
  check('8. Đổi tỷ lệ cả cụm (khoá tỷ lệ): khoảng cách ×2, hình dạng đạo cụ giữ nguyên; đổi cỡ cả đạo cụ có kích thước kỹ thuật → cảnh báo trước', set(ratio)=={2.0} and all(r[4]==1 for r in sc) and any('kích thước kỹ thuật' in d for d in dlg), [set(ratio),dlg[:1]])
  # 9. Ctrl+G nhóm → nhấp 1 thành phần chọn cả nhóm; Ctrl+Shift+G bỏ nhóm giữ nguyên toạ độ, góc, cỡ
  pg.evaluate("()=>{ const L=[{id:'t55tree',k:0},{id:'t55tree',k:1},{id:'t55tab',k:0}]; udxSelSet(L); }"); pg.wait_for_timeout(80); pg.keyboard.press('Control+g'); pg.wait_for_timeout(120)
  g1=pg.evaluate("()=>{ const g=instOf('t55tree',0).g; return {g, same:instOf('t55tree',1).g===g&&instOf('t55tab',0).g===g, other:instOf('t55tab',1).g||null}; }")
  pg.evaluate("()=>{ setView2d('2d'); }"); pg.wait_for_timeout(300); pg.evaluate("()=>{ R.sel=null; R.multi=null; plan2dRefresh(); }")
  q=pg.evaluate("()=>{ const q=instOf('t55tab',0); return [q.x,q.z]; }"); pg.mouse.click(*S2(*q)); pg.wait_for_timeout(150)
  g2=pg.evaluate("()=>({g:R.sel&&R.sel.g, n:udxSelList().length})")
  before_ug=pos(); pg.evaluate("()=>setView2d('3d')"); pg.keyboard.press('Control+Shift+g'); pg.wait_for_timeout(120); after_ug=pos()
  check('9. Ctrl+G nhóm 3 vật (không lấy vật khác); nhấp 1 thành phần → chọn cả nhóm; Ctrl+Shift+G bỏ nhóm giữ nguyên toạ độ, góc xoay, kích thước', g1['g'] and g1['same'] and not g1['other'] and g2['g']==g1['g'] and g2['n']==3 and [r[1:5] for r in before_ug]==[r[1:5] for r in after_ug] and all(r[5] is None for r in after_ug), [g1,g2])
  # 10. nhóm lồng nhau + thêm vào nhóm
  ng=pg.evaluate("""()=>{ udxSelSet([{id:'t55tree',k:0},{id:'t55tree',k:1}]); const gi=udxGroup(); udxSelSet([{id:'t55tree',k:0},{id:'t55tab',k:0}]); const L=udxSelList().length; const go=udxGroup();
     const outer=instOf('t55tree',1).g===go&&instOf('t55tab',0).g===go; R.sel={id:'t55tree',k:0,g:go}; udxUngroup(); const back=instOf('t55tree',0).g===gi&&instOf('t55tree',1).g===gi&&!instOf('t55tab',0).g;
     R.sel={id:'t55tree',k:0,g:gi}; R.multi=[{id:'t55tree',k:0},{id:'t55tab',k:2}]; const n=udxAddToGroup(); return {L,outer,back,add:n,inG:instOf('t55tab',2).g===gi}; }""")
  check('10. Nhóm lồng nhau (bỏ nhóm ngoài → nhóm trong còn nguyên) và thêm vật vào nhóm có sẵn', ng['L']==3 and ng['outer'] and ng['back'] and ng['add']==1 and ng['inG'], ng)
  # 11. Shift + kéo = tạo bản sao ở vị trí cũ (mô phỏng: nhấn Shift trên khung 3D, vật đổi vị trí khi kéo, thả chuột)
  sd=pg.evaluate("""async ()=>{ const cv=R.renderer.domElement, n0=S.items.length; window.__att=document.contains(cv); const q=instOf('t55far',0), ox=q.x, oz=q.z;
     cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,shiftKey:true,button:0})); q.x+=3; q.z+=2; save(); document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,shiftKey:true}));
     await new Promise(r=>setTimeout(r,250)); const nw=S.items.slice(n0); return {att:window.__att, add:nw.length, at:nw[0]&&[nw[0].place.inst[0].x,nw[0].place.inst[0].z], ox, oz, moved:[q.x,q.z]}; }""")
  check('11. Shift + kéo: vật đi sang chỗ mới, bản sao nằm lại đúng vị trí cũ', sd['add']==1 and sd['at']==[sd['ox'],sd['oz']], sd)
  # 12. sao chép cụm sang dự án khác (bộ nhớ tạm dùng chung giữa các dự án)
  xp=pg.evaluate("""()=>{ S.items.forEach(i=>i.place&&i.place.inst&&i.place.inst.forEach(q=>{ delete q.g; delete q.gs; })); udxSelSet([{id:'t55tree',k:0},{id:'t55tab',k:0}]); udxClipCopy(); const keep=clone(S.items), name=S.project.name; S.items=[]; S.project.name='Dự án B'; const out=udxClipPaste(); const r={n:out.length, items:S.items.length, rel:(()=>{ const P=out.map(s=>instOf(s.id,s.k)); return +Math.hypot(P[0].x-P[1].x,P[0].z-P[1].z).toFixed(3); })()}; S.items=keep; S.project.name=name; save(); return r; }""")
  check('12. Sao chép cụm từ dự án này dán sang dự án khác (giữ khoảng cách tương đối)', xp['n']==2 and xp['items']==2 and xp['rel']>0, xp)
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
