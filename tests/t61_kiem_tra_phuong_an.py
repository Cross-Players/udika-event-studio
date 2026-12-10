import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 09/12 20:15: "Kiểm tra phương án và sửa 1 nút: nhà hơi thiếu điểm điện cho quạt thổi; thiếu khoảng an toàn quanh đồ hơi;
#  lối đi quá hẹp; đạo cụ vượt ra ngoài sân" → thẻ "Kiểm tra phương án" ở tab Mặt bằng, mỗi mục có 👁 Xem / ✔ Sửa / Bỏ qua + "Sửa tất cả".
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
SETUP="""()=>{ S.tab='site'; S.mode='day'; S.games=[]; S.positions={}; S.items=[]; S.site.w=40; S.site.d=30; delete S.site.pc; delete S.site.pcIgn;
  BASE.kt_obstacle14={x:14,y:4.5,z:3.5}; BASE.generator={x:1.2,y:1,z:.8}; BASE.tent={x:4,y:3,z:4}; BASE.generic={x:2,y:1,z:2};
  window.mk=(key,x,z,ex,mode)=>{ const it={id:uid(),name:M3[key].n,spec:'',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:key,owner:'',note:'',done:false,src:'',place:{mode:mode||'day',inst:[{x,z,r:0,sx:1,sy:1,sz:1,...(ex||{})}]}}; S.items.push(it); return it; };
  window.gapOf=(a,b)=>{ const O=udxPCObjs(), A=O.find(o=>o.id===a.id), B=O.find(o=>o.id===b.id); return udxGap(A,B); };
  window.types=()=>udxPlanCheck().list.map(x=>x.type).sort().join(','); save(); render(); return true; }"""
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  pg.evaluate(SETUP)

  # ---------- 1) đồ hơi thiếu điểm điện → thêm máy phát ----------
  a=pg.evaluate("""()=>{ const o={}; const inf=mk('kt_obstacle14',0,0); window.INF=inf; save(); render(); const C=udxPlanCheck();
    o.air=udxAirInfo('kt_obstacle14'); o.types=C.list.map(x=>x.type); o.txt=(C.list.find(x=>x.type==='power')||{}).text||'';
    o.ui=!!document.querySelector('#udxPC [data-pck^="power"] [data-pc="fix"]')&&!!document.querySelector('#udxPC [data-pc="all"]'); return o; }""")
  check('Nhà hơi liên hoàn được nhận là đồ hơi cần quạt thổi, cần khoảng an toàn', a['air'] and a['air']['fans']>=1 and a['air']['play'], a)
  check('Chưa có máy phát / tủ điện → báo "chưa có điểm điện cho quạt thổi"', a['types']==['power'] and 'chưa có điểm điện' in a['txt'], a)
  check('Thẻ Kiểm tra phương án ở tab Mặt bằng có nút ✔ Sửa từng mục và ✔ Sửa tất cả', a['ui'])
  pg.click('#udxPC [data-pck^="power"] [data-pc="fix"]'); pg.wait_for_timeout(300)
  a=pg.evaluate("""()=>{ const g=S.items.find(i=>i.src==='pc-power'), cb=S.items.find(i=>i.src==='pc-cable'); if(!g) return {ok:false};
    const O=udxPCObjs(), I=O.find(o=>o.id===INF.id), G=O.find(o=>o.id===g.id), P=udxPCSet();
    return {ok:true,model:g.model,mode:g.place.mode,n:g.place.inst.length,reach:udxReach(G,I),gap:udxGap(I,G).d,inside:Math.abs(G.x)+G.hx<=S.site.w/2&&Math.abs(G.z)+G.hz<=S.site.d/2,
      cable:cb&&cb.qty,left:udxPlanCheck().list.map(x=>x.type),toast:(document.querySelector('#udxToast')||{}).textContent||'',P}; }""")
  check('Bấm ✔ Sửa → thêm 1 máy phát điện (mẫu generator) cho chế độ đang xem', a['ok'] and a['model']=='generator' and a['mode']=='day' and a['n']==1, a)
  check('Máy phát trong tầm dây điện (≤ 25 m) và ngoài vùng an toàn 1,5 m quanh nhà hơi, nằm trong sân', a.get('reach',99)<=25 and a.get('gap',0)>=1.5 and a.get('inside'), a)
  check('Thêm "Dây điện kéo + ổ cắm" vào danh sách hậu cần theo số quạt; hết lỗi điện', a.get('cable')==1 and 'power' not in a.get('left',['power']), a)

  # ---------- 2) khoảng an toàn quanh đồ hơi ----------
  a=pg.evaluate("""()=>{ const x=mk('generic',8.5,0); window.GEN=x; save(); render(); const C=udxPlanCheck(), s=C.list.find(v=>v.type==='safe');
    return {has:!!s,txt:s&&s.text.replace(/<[^>]+>/g,''),inf0:{...INF.place.inst[0]}}; }""")
  check('Vật đặt cách nhà hơi 0,5 m → báo thiếu khoảng an toàn (ghi rõ 0,5 m, cần ≥ 1,5 m)', a['has'] and '0,5 m' in a['txt'] and '1,5 m' in a['txt'], a)
  pg.click('#udxPC [data-pck^="safe"] [data-pc="fix"]'); pg.wait_for_timeout(250)
  a=pg.evaluate("""()=>({gap:gapOf(INF,GEN).d,inf:{...INF.place.inst[0]},left:udxPlanCheck().list.filter(v=>v.type==='safe').length})""")
  check('✔ Sửa → dời vật kia ra ngoài vùng an toàn, nhà hơi đứng yên', a['gap']>=1.5-1e-6 and a['inf']['x']==0 and a['inf']['z']==0 and a['left']==0, a)

  # ---------- 3) lối đi quá hẹp ----------
  a=pg.evaluate("""()=>{ const t1=mk('tent',-14,9), t2=mk('tent',-14+4.6,9); window.T1=t1; window.T2=t2; save(); render(); const s=udxPlanCheck().list.find(v=>v.type==='aisle'); return {has:!!s,txt:s&&s.text.replace(/<[^>]+>/g,'')}; }""")
  check('Hai lều cách nhau 0,6 m → báo lối đi quá hẹp (nên ≥ 1,2 m)', a['has'] and '0,6 m' in a['txt'] and '1,2 m' in a['txt'], a)
  pg.click('#udxPC [data-pck^="aisle"] [data-pc="fix"]'); pg.wait_for_timeout(250)
  a=pg.evaluate("""()=>({g:gapOf(T1,T2),left:udxPlanCheck().list.filter(v=>v.type==='aisle').length})""")
  check('✔ Sửa → nới lối đi đủ 1,2 m', max(a['g']['gx'],a['g']['gz'])>=1.2-1e-6 and a['left']==0, a)

  # ---------- 4) vượt ra ngoài sân ----------
  a=pg.evaluate("""()=>{ const t=mk('tent',19,-9); window.TO=t; save(); render(); const s=udxPlanCheck().list.find(v=>v.type==='out'); return {has:!!s,txt:s&&s.text.replace(/<[^>]+>/g,'')}; }""")
  check('Lều thò ra ngoài sân 1 m → báo vượt ra ngoài sân 1 m', a['has'] and 'vượt ra ngoài sân 1 m' in a['txt'], a)
  pg.click('#udxPC [data-pck^="out"] [data-pc="fix"]'); pg.wait_for_timeout(250)
  a=pg.evaluate("""()=>{ const q=TO.place.inst[0]; return {x:q.x,z:q.z,left:udxPlanCheck().list.filter(v=>v.type==='out').length}; }""")
  check('✔ Sửa → đưa vào trong sân (cách mép 0,3 m), giữ nguyên trục còn lại', abs(a['x']+2-19.7)<1e-6 and a['z']==-9 and a['left']==0, a)

  # ---------- 5) khoá, cụm, bỏ qua ----------
  a=pg.evaluate("""()=>{ const L=mk('generic',-19.6,-12,{lock:{x:-19.6,z:-12,y:0,r:0,rx:0,rz:0,sx:1,sy:1,sz:1}}); window.LK=L; const g1=mk('generic',19.6,12,{g:'gT'}), g2=mk('generic',16,12,{g:'gT'}); window.G1=g1; window.G2=g2; save(); render();
    const C=udxPlanCheck(), lo=C.list.find(v=>v.type==='out'&&v.ids.includes(L.id+':0')), go=C.list.find(v=>v.type==='out'&&v.ids.length===2);
    const r=udxPCFix(lo), r2=udxPCFix(go); return {lo:!!lo,r,lx:L.place.inst[0].x,go:!!go&&/Cụm 2 vật/.test(go.text),g1:G1.place.inst[0].x,g2:G2.place.inst[0].x}; }""")
  check('Vật đang khoá vị trí → không tự dời, báo lý do', a['lo'] and not a['r']['ok'] and 'khoá' in a['r']['why'] and a['lx']==-19.6, a)
  check('Cụm đã nhóm (Ctrl+G) ra ngoài sân → báo cả cụm, sửa thì dời cả cụm cùng một khoảng', a['go'] and abs((a['g1']-a['g2'])-3.6)<1e-6 and a['g1']+1<=19.7+1e-6, a)
  pg.evaluate("()=>{ save(); render(); }")
  pg.click('#udxPC [data-pck^="out"] [data-pc="ign"]'); pg.wait_for_timeout(200)
  a=pg.evaluate("""()=>({ign:(S.site.pcIgn||[]).length,left:udxPlanCheck().list.length,btn:!!document.querySelector('#udxPC [data-pc="unign"]'),saved:JSON.stringify(PJ[S.cur].site.pcIgn||[])})""")
  check('Bỏ qua → mục biến mất, lưu trong dự án, có nút "Hiện lại"', a['ign']==1 and a['left']==0 and a['btn'] and 'out:' in a['saved'], a)
  pg.click('#udxPC [data-pc="unign"]'); pg.wait_for_timeout(200)
  check('Hiện lại → mục bỏ qua quay lại danh sách', pg.evaluate("()=>udxPlanCheck().list.length")==1)

  # ---------- 6) sửa tất cả ----------
  a=pg.evaluate("""()=>{ LK.place.inst[0].lock=false; mk('slide',-6,-9); mk('tent',0,-9+2+1.75+.3); mk('generic',-19.8,6); save(); render(); return udxPlanCheck().list.map(v=>v.type).sort().join(','); }""")
  pg.click('#udxPC [data-pc="all"]'); pg.wait_for_timeout(300)
  b2=pg.evaluate("""()=>({left:udxPlanCheck().list.map(v=>v.type),toast:(document.querySelector('#udxToast')||{}).textContent||''})""")
  check('Nhiều lỗi cùng lúc (điện, an toàn, ngoài sân…) → ✔ Sửa tất cả xử lý hết', len(a.split(','))>=3 and b2['left']==[] and 'Đã sửa' in b2['toast'], [a,b2])

  # ---------- 7) chỉnh ngưỡng ----------
  a=pg.evaluate("""()=>{ const inp=document.querySelector('#udxPC [data-pcs="safe"]'); inp.value='4'; inp.dispatchEvent(new Event('change',{bubbles:true}));
    return {safe:S.site.pc&&S.site.pc.safe,n:udxPlanCheck().list.filter(v=>v.type==='safe').length,set:udxPCSet()}; }""")
  check('Đổi "Khoảng an toàn đồ hơi" thành 4 m → lưu theo dự án, kiểm tra lại theo ngưỡng mới', a['safe']==4 and a['n']>=1, a)
  pg.evaluate("()=>{ delete S.site.pc; save(); render(); }")

  # ---------- 8) trạm game ----------
  a=pg.evaluate("""()=>{ S.items=[]; S.games=['keoco','baobo']; S.positions={keoco:{x:0,z:-6},baobo:{x:0,z:-6+8+.5}}; save(); render(); const C=udxPlanCheck(), s=C.list.find(v=>v.type==='aisle');
    S.positions.baobo={x:0,z:14}; const W=warnings(), C2=udxPlanCheck(); return {aisle:!!s&&/Trạm 1/.test(s.text),out:C2.list.some(v=>v.type==='out'&&/Trạm/.test(v.text)),dup:W.some(x=>/nằm ra ngoài mặt bằng/.test(x))}; }""")
  check('Hai trạm game sát nhau 0,5 m → báo lối đi hẹp giữa hai trạm', a['aisle'], a)
  check('Trạm ra ngoài mặt bằng → có trong Kiểm tra phương án (kèm nút sửa), không lặp ở danh sách cảnh báo cũ', a['out'] and not a['dup'], a)
  a=pg.evaluate("""()=>{ const r=udxPCFixAll(); return {r,p:S.positions,left:udxPlanCheck().list.length}; }""")
  check('Sửa tất cả với trạm → dời vị trí trạm (S.positions), không còn lỗi', a['left']==0, a)

  a=pg.evaluate("""()=>{ S.items=[]; S.games=['keoco']; S.positions={keoco:{x:0,z:-6}}; const y=mk('kt_obstacle14',0,-6); y.area='Kéo co'; save(); render();
    const mine=udxPlanCheck().list.filter(v=>v.type==='safe').length; S.items=[]; const x=mk('kt_obstacle14',0,-6); save(); render();
    const L=udxPlanCheck().list.filter(v=>v.type==='safe'), p0={...S.positions.keoco}; const r=udxPCFix(L[0]||{}); const O=udxPCObjs(), A=O.find(o=>o.id===x.id), Z=O.find(o=>o.kind==='st');
    return {n:L.length,txt:L[0]&&L[0].text.replace(/<[^>]+>/g,''),mine:mine>0,r,st:S.positions.keoco,p0,gap:udxGap(A,Z).d}; }""")
  check('Đồ hơi đặt lấn vào khu trạm game khác → báo "lấn vào Trạm…"; đồ hơi thuộc chính trạm đó thì không báo', a['n']==1 and 'lấn vào' in a['txt'] and 'Trạm 1' in a['txt'] and not a['mine'], a)
  check('Sửa → dời đồ hơi ra khỏi khu trạm đủ khoảng an toàn, trạm game đứng yên', a['r'].get('ok') and a['st']==a['p0'] and a['gap']>=1.5-1e-6, a)
  # ---------- 9) đầu trang + chế độ gala ----------
  a=pg.evaluate("""async()=>{ S.games=[]; S.positions={}; S.items=[]; mk('kt_obstacle14',0,0); mk('tent',19,0,{},'night'); save(); render(); await new Promise(r=>setTimeout(r,500));
    const day=udxPlanCheck().list.map(v=>v.type), chip=document.querySelector('#hdWarn').textContent, want='⚠ '+(warnings().length+udxPlanCheck().list.length); S.mode='night'; const night=udxPlanCheck().list.map(v=>v.type); S.mode='day'; return {day,night,chip,want}; }""")
  check('Ban ngày chỉ xét đạo cụ ban ngày, Gala chỉ xét đạo cụ gala', a['day']==['power'] and a['night']==['out'], a)
  check('Ô cảnh báo trên đầu trang tính cả mục Kiểm tra phương án', a['chip']==a['want'], a)
  check('Không lỗi JS', not errs, errs[:3])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
