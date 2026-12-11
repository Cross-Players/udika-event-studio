import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 21:20: kéo chuột khoanh vùng chọn mọi thứ để xoá. Mock three.js → kiểm trên MẶT BẰNG 2D bằng chuột thật (Playwright mouse);
# khoanh vùng trong 3D thử trên bản chạy thật (audit/dia-diem/keo-chon-vung-3d-*.jpg).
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
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""async ()=>{ S.tab='site'; render(); S.items=S.items.filter(i=>!/^t51/.test(i.id));
    S.items.push({id:'t51a',name:'Ghế thử A',qty:3,unit:'cái',calc:'fixed',area:'Chung',model:'ud_airball_50',place:{mode:S.mode,inst:[{x:-10,z:-5,r:0},{x:-8,z:-5,r:0},{x:-6,z:-5,r:0}]}});
    S.items.push({id:'t51b',name:'Ngoài vùng',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:'ud_airball_50',place:{mode:S.mode,inst:[{x:15,z:10,r:0}]}});
    S.items.push({id:'t51c',name:'Khoá',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:'ud_airball_50',place:{mode:S.mode,inst:[{x:-9,z:-3,r:0,lock:{x:-9,z:-3,r:0}}]}});
    window.plan2dCollect=()=>S.items.filter(it=>/^t51/.test(it.id)&&it.place).flatMap(it=>it.place.inst.map((q,k)=>({cx:q.x,cz:q.z,w:1,d:1,h:1,ry:0,name:it.name,col:'#4f8cff',kind:'prop',ref:{id:it.id,k}})));
    setView2d('2d'); await new Promise(r=>setTimeout(r,250)); plan2dRefresh(); const cv=document.querySelector('#plan2d canvas'), rc=cv.getBoundingClientRect(), dpr=cv.width/rc.width, tf=PLAN.tf;
    const S2=(x,z)=>[rc.left+(tf.ox+x*tf.sc)/dpr, rc.top+(tf.oz+z*tf.sc)/dpr]; return {a:S2(-12,-7), b:S2(-4,-2), btn:!!document.getElementById('udxBoxBtn')}; }""")
  check('Có nút "⬚ Kéo chọn vùng" trên khung hình', d['btn'])
  box_toggle(pg); pg.wait_for_timeout(200)
  pg.mouse.move(d['a'][0],d['a'][1]); pg.mouse.down(); pg.mouse.move((d['a'][0]+d['b'][0])/2,(d['a'][1]+d['b'][1])/2,steps=4); pg.mouse.move(d['b'][0],d['b'][1],steps=4); pg.mouse.up(); pg.wait_for_timeout(300)
  s=pg.evaluate("()=>({box:UDX_BOX&&{items:UDX_BOX.items.length,ids:UDX_BOX.items.map(q=>q.id)}, panel:!document.getElementById('seltool').hidden&&document.getElementById('seltool').innerText})")
  print(json.dumps(s,ensure_ascii=False)[:400])
  check('Kéo chuột thật khoanh vùng → chọn đủ 3 ghế + 1 vật khoá trong vùng, không lấy vật ngoài vùng', s['box'] and s['box']['items']==4 and 't51b' not in s['box']['ids'], s)
  check('Bảng chọn vùng hiện "Đã chọn … · 🗑 Xoá tất cả"', s['panel'] and 'Xoá tất cả' in s['panel'], s)
  pg.evaluate("()=>{ save(); }"); pg.wait_for_timeout(800)   # trạng thái trước khi xoá đã lưu (người dùng thường dừng > 0,7 s trước khi xoá)
  pg.keyboard.press('Delete'); pg.wait_for_timeout(300)
  r=pg.evaluate("()=>({a:!!S.items.find(i=>i.id==='t51a'), b:!!S.items.find(i=>i.id==='t51b'), c:!!S.items.find(i=>i.id==='t51c'), box:!!UDX_BOX})")
  check('Phím Delete xoá cả vùng; vật ngoài vùng còn; vật đang khoá không bị xoá', (not r['a']) and r['b'] and r['c'] and not r['box'], r)
  u=pg.evaluate("()=>{ histGo(-1); return !!S.items.find(i=>i.id==='t51a'); }")
  check('Hoàn tác (↶) lấy lại cả vùng vừa xoá', u)
  pg.evaluate("()=>{ S.items=S.items.filter(i=>!/^t51/.test(i.id)); delete window.plan2dCollect; save(); }")
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
