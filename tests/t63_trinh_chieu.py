import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 09/12 20:15: "Chế độ trình chiếu: camera tự bay qua từng trạm game" → nút ▶ Trình chiếu (thanh công cụ 3D, Mặt bằng, link xem 3D).
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
FF="""()=>{ TOUR.t0=performance.now()-1e7; udxTourTick(performance.now()); }"""
# Đợt 37 (10/12): mở lần đầu nay là sân trống + chế độ Vẽ. Bài này kiểm chức năng của chế độ ⚙ Đầy đủ trên dự án mẫu Bãi biển + Gala
#  → mở như máy đã chọn Đầy đủ và mẫu khởi đầu "beach" (localStorage udika_start_tpl).
PRE37="(()=>{ try{ if(!localStorage.getItem('udika_start_tpl')) localStorage.setItem('udika_start_tpl','beach'); const k='teamstage_ui_v2', u=JSON.parse(localStorage.getItem(k)||'{}'); if(!u.ui){ u.ui='full'; localStorage.setItem(k,JSON.stringify(u)); } }catch(e){} })()"
def menu_click(pg,sel):   # nút nằm trong bảng 📤 Xuất của thanh công cụ 3D
  pg.click('[data-udxmenu="out"]'); pg.click('#udxMenuOut '+sel)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); pg.add_init_script(PRE37); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  a=pg.evaluate("""async()=>{ S.mode='day'; S.tab='site'; S.project.gala=true; S.games=['flash','keoco','ong','matthu','bubble']; S.positions={}; ensurePositions();
    S.items=S.items.filter(i=>!i.place); BASE.kt_obstacle14={x:14,y:4.5,z:3.5};
    S.items.push({id:'hz1',name:'Nhà hơi liên hoàn',qty:2,unit:'cái',calc:'fixed',area:'Khu đồ hơi',model:'kt_obstacle14',place:{mode:'day',inst:[{x:-10,z:-8,r:0,sx:1,sy:1,sz:1},{x:10,z:-8,r:0,sx:1,sy:1,sz:1}]}});
    save(); render(); await new Promise(r=>setTimeout(r,400)); const L=udxTourStops('day'), SG=[...stationGames(),...finalGames()];
    return {t:L.map(s=>s.title),ids:L.map(s=>s.id),SG:SG.map((g,i)=>(g.cat==='tong'?'Game tổng · ':'Trạm '+(i+1)+' · ')+g.name),hz:L.find(s=>s.title==='Khu đồ hơi'),btn:!!document.querySelector('#udxMenuOut [data-udx="tour"]')&&!!document.querySelector('#panel [data-udx="tour"]')}; }""")
  st=[t for i,t in zip(a['ids'],a['t']) if i.startswith('st:')]
  check('Lộ trình ban ngày: toàn cảnh → cổng chào → khu tập kết → từng trạm theo thứ tự → mặt bằng tổng thể', a['ids'][0]=='all' and a['ids'][1]=='gate' and a['ids'][2]=='zone' and a['ids'][-1]=='top', a['ids'])
  check('Đủ mọi trạm game, đánh số giống nhãn trạm trên cảnh 3D', st==a['SG'], [st,a['SG']])
  check('Cụm đạo cụ đặt tự do theo khu ("Khu đồ hơi") cũng là một điểm dừng, camera nhìn vào giữa cụm', a['hz'] and abs(a['hz']['tx'])<1e-6 and abs(a['hz']['tz']+8)<1e-6, a['hz'])
  check('Có nút ▶ Trình chiếu ở 📤 Xuất (thanh công cụ 3D) và ở tab Mặt bằng', a['btn'])
  o0=pg.evaluate("()=>({...orbit})")
  menu_click(pg,'[data-udx="tour"]'); pg.wait_for_timeout(150)
  a=pg.evaluate("""()=>({on:TOUR.on,full:document.body.classList.contains('udx-full'),cap:document.getElementById('udxTt').textContent,n:document.getElementById('udxTn').textContent,ctl:[...document.querySelectorAll('#udxTourCtl [data-tour]')].map(b=>b.dataset.tour),side:getComputedStyle(document.querySelector('#side')).display,first:TOUR.stops[0].title})""")
  check('Bấm ▶ → toàn màn hình 3D (ẩn bảng bên), có chú thích tên điểm + số thứ tự, nút ◀ ⏸ ▶ ✕', a['on'] and a['full'] and a['side']=='none' and a['cap']==a['first'] and a['n'].startswith('1 /') and a['ctl']==['prev','pause','next','stop'], a)
  pg.evaluate(FF)
  a=pg.evaluate("()=>{ const s=TOUR.stops[0]; return {ph:TOUR.ph,d:[orbit.tx-s.tx,orbit.tz-s.tz,orbit.r-s.r,orbit.phi-s.phi].map(v=>Math.abs(v))}; }")
  check('Bay tới điểm 1: camera tới đúng tâm, khoảng cách, góc nghiêng của điểm dừng', a['ph']=='hold' and max(a['d'])<1e-6, a)
  pg.evaluate(FF)
  a=pg.evaluate("()=>({i:TOUR.i,cap:document.getElementById('udxTt').textContent,t:TOUR.stops[1].title})")
  check('Hết thời gian dừng → tự bay sang điểm tiếp theo, chú thích đổi theo', a['i']==1 and a['cap']==a['t'], a)
  pg.click('#udxTourCtl [data-tour="next"]'); pg.wait_for_timeout(50); i1=pg.evaluate("()=>TOUR.i")
  pg.click('#udxTourCtl [data-tour="prev"]'); pg.wait_for_timeout(50); i2=pg.evaluate("()=>TOUR.i")
  check('Nút ▶ sang điểm sau, ◀ về điểm trước', i1==2 and i2==1, [i1,i2])
  pg.click('#udxTourCtl [data-tour="pause"]'); pg.wait_for_timeout(50); p1=pg.evaluate("()=>TOUR.paused")
  pg.click('#udxTourCtl [data-tour="pause"]'); pg.wait_for_timeout(50); p2=pg.evaluate("()=>TOUR.paused")
  pg.mouse.move(700,300); pg.mouse.down(); pg.mouse.up(); pg.wait_for_timeout(50); p3=pg.evaluate("()=>TOUR.paused")
  check('⏸ tạm dừng / chạy tiếp; người xem tự kéo khung 3D thì tạm dừng', p1 and not p2 and p3, [p1,p2,p3])
  pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(50); k=pg.evaluate("()=>[TOUR.i,TOUR.paused]")
  check('Phím → sang điểm sau và chạy tiếp', k==[2,False], k)
  a=pg.evaluate("""()=>{ TOUR.i=TOUR.stops.length-1; TOUR.ph='hold'; TOUR.t0=performance.now()-1e7; udxTourTick(performance.now()); return {end:TOUR.end,btn:[...document.querySelectorAll('#udxTe [data-tour]')].map(b=>b.dataset.tour)}; }""")
  check('Hết lộ trình → dừng ở mặt bằng, có ↻ Xem lại và ☾ Xem tiếp Gala tối (dự án có gala)', a['end'] and 'again' in a['btn'] and 'gala' in a['btn'], a)
  pg.click('#udxTe [data-tour="gala"]'); pg.wait_for_timeout(700)
  a=pg.evaluate("()=>({mode:S.mode,ids:TOUR.stops.map(s=>s.id),cap:document.getElementById('udxTt').textContent,i:TOUR.i})")
  check('☾ Xem tiếp Gala tối → chuyển sang gala: toàn cảnh, sân khấu, khu bàn tiệc, góc nhìn của khách', a['mode']=='night' and a['ids'][:4]==['all','stage','tables','guest'] and 'stage' in a['ids'] and 'tables' in a['ids'] and 'guest' in a['ids'] and a['i']==0, a)
  pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>({on:TOUR.on,full:document.body.classList.contains('udx-full'),ov:!!document.getElementById('udxTour')||!!document.getElementById('udxTourCtl'),o:{...orbit},mode:S.mode})")
  check('Esc → thoát trình chiếu: trả lại bảng bên, bỏ lớp phủ, trả camera và chế độ (ban ngày) như trước khi bấm', not a['on'] and not a['full'] and not a['ov'] and a['mode']=='day' and all(abs(a['o'][k]-o0[k])<1e-6 for k in ['tx','tz','r','theta','phi']), a)
  a=pg.evaluate("""async()=>{ udxTourStart(); const stops=TOUR.stops;
    udxTourMode('night'); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    await new Promise(resolve=>setTimeout(resolve,250));
    return !TOUR.on&&S.mode==='day'&&TOUR.stops===stops; }""")
  check('Esc khi đang chuyển sang Gala dừng cả thao tác chuyển cảnh còn chờ', a)
  a=pg.evaluate("()=>{ S.mode='day'; S.games=[]; S.items=S.items.filter(i=>i.id!=='hz1'); return udxTourStops('day').map(s=>s.id); }")
  check('Dự án chưa có trạm nào vẫn trình chiếu được (toàn cảnh, cổng, khu tập kết, mặt bằng)', a[0]=='all' and a[-1]=='top', a)
  check('Không lỗi JS', not errs, errs[:3])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
