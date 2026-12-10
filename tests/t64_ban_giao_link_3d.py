import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 09/12 20:15: "Bàn giao 1 nút: bộ ảnh gửi khách và link xem 3D trên điện thoại" → nút 📦 Bàn giao.
#  Link #xem=… mở studio ở chế độ chỉ xem: không ghi đè dự án của máy đang mở; "Lưu bản sao vào máy này" mới tạo dự án.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
def route(pg): pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
DUMP="()=>JSON.stringify(Object.keys(localStorage).filter(k=>k.startsWith(LKEY)).sort().map(k=>[k,localStorage.getItem(k)]))"
# Đợt 37 (10/12): mở lần đầu nay là sân trống + chế độ Vẽ. Bài này kiểm chức năng của chế độ ⚙ Đầy đủ trên dự án mẫu Bãi biển + Gala
#  → mở như máy đã chọn Đầy đủ và mẫu khởi đầu "beach" (localStorage udika_start_tpl).
PRE37="(()=>{ try{ if(!localStorage.getItem('udika_start_tpl')) localStorage.setItem('udika_start_tpl','beach'); const k='teamstage_ui_v2', u=JSON.parse(localStorage.getItem(k)||'{}'); if(!u.ui){ u.ui='full'; localStorage.setItem(k,JSON.stringify(u)); } }catch(e){} })()"
def menu_click(pg,sel):   # nút nằm trong bảng 📤 Xuất của thanh công cụ 3D
  pg.click('[data-udxmenu="out"]'); pg.click('#udxMenuOut '+sel)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); ctx=b.new_context(viewport={'width':1400,'height':900},accept_downloads=True); pg=ctx.new_page(); pg.add_init_script(PRE37); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  route(pg); pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  # ---------- dữ liệu trong link ----------
  a=pg.evaluate("""async()=>{ S.mode='day'; S.tab='site'; S.project.gala=true; S.project.name='Team building Biển xanh & Gala dinner'; S.items.forEach(i=>{ i.owner='Anh Nam'; i.note='ghi chú nội bộ'; });
    S.site.pano={key:'x',chunks:2}; save(); render(); const D=udxShareData(), t=await udxPack(D), back=await udxUnpack(t), L=await udxShareLink();
    const raw=JSON.stringify(D); delete S.site.pano; save();
    return {same:JSON.stringify(back)===raw,priv:raw.includes('Anh Nam')||raw.includes('ghi chú nội bộ'),pano:!!(D.p.site&&D.p.site.pano),items:D.p.items.length,keys:Object.keys(D.p).sort(),zip:t[0],len:L.length,raw:raw.length,pre:L.slice(0,40)}; }""")
  check('Nén / giải nén dữ liệu phương án trong link khớp từng chi tiết', a['same'] and a['zip']=='z', a)
  check('Link không mang ghi chú nội bộ, người phụ trách, ảnh 360° lưu trên máy', not a['priv'] and not a['pano'], a)
  check('Link mở bằng studio.udika.com.vn khi đang chạy từ file trên máy, dữ liệu sau #xem=', a['pre'].startswith('https://studio.udika.com.vn/#xem=z') and a['len']<a['raw'], a)
  # ---------- bàn giao 1 nút ----------
  o0=pg.evaluate("()=>({...orbit,mode:S.mode})")
  menu_click(pg,'[data-udx="hand"]'); pg.wait_for_function("()=>!!document.querySelector('[data-hand=\"zip\"]')",timeout=60000)
  a=pg.evaluate("""()=>({n:UDX_HAND.shots.length,files:UDX_HAND.files,zip:UDX_HAND.zip.size,modes:[...new Set(UDX_HAND.shots.map(s=>s.mode))],titles:UDX_HAND.shots.map(s=>s.title),
    link:document.getElementById('udxHLink').value===UDX_HAND.link&&UDX_HAND.link.includes('#xem=z'),btn:['[data-hand="zip"]','[data-hand="copy"]'].every(s=>!!document.querySelector(s)),thumbs:document.querySelectorAll('.udxshots img').length,
    mode:S.mode,o:{...orbit},sel:R.sel})""")
  check('Bấm 📦 Bàn giao → chụp bộ ảnh cả Team building và Gala (dự án có gala)', a['n']>=6 and a['modes']==['day','night'], a)
  check('Bộ ảnh có toàn cảnh, mặt bằng từ trên, cổng chào, từng trạm game, sân khấu và bàn tiệc gala', a['titles'][0].startswith('Team building') and 'Mặt bằng tổng thể' in a['titles'] and 'Cổng chào' in a['titles'] and any(t.startswith('Trạm 1') for t in a['titles']) and 'Sân khấu gala' in a['titles'] and 'Khu bàn tiệc' in a['titles'], a['titles'])
  check('Gói .zip gồm tờ tổng hợp, từng ảnh, file mở link xem 3D, file thông tin', a['zip']>0 and a['files'][0]=='00-tong-hop.jpg' and 'xem-3d-tren-dien-thoai.html' in a['files'] and 'THONG-TIN.txt' in a['files'] and len([f for f in a['files'] if f.endswith('.jpg')])==a['n']+1, a['files'])
  check('Cửa sổ bàn giao có: tải .zip, link xem 3D + Sao chép, ảnh xem trước', a['link'] and a['btn'] and a['thumbs']==a['n'], a)
  check('Chụp xong trả về đúng chế độ và góc nhìn đang làm việc', a['mode']==o0['mode'] and all(abs(a['o'][k]-o0[k])<1e-6 for k in ['tx','tz','r','theta','phi']), [a['o'],o0])
  with pg.expect_download() as dl: pg.click('[data-hand="zip"]')
  d=dl.value; check('Tải được file .zip bàn giao', d.suggested_filename.endswith('-ban-giao.zip'), d.suggested_filename)
  link=pg.evaluate("()=>UDX_HAND.link"); before=pg.evaluate(DUMP); name0=pg.evaluate("()=>S.project.name")
  # ---------- mở link trên "điện thoại" ----------
  pg2=ctx.new_page(); pg2.set_viewport_size({'width':390,'height':844}); e2=[]; pg2.on('pageerror',lambda e:e2.append(str(e))); route(pg2)
  t=link.split('#xem=')[1]; pg2.goto('file://'+R+'/index.html#xem='+t); pg2.wait_for_timeout(1800)
  a=pg2.evaluate("""()=>({view:!!UDX_VIEW&&!!UDX_VIEW.data,cls:document.body.className,name:S.project.name,items:S.items.length,bar:!!document.querySelector('#udxVBar [data-udx="tour"]'),gala:!!document.querySelector('#udxVBar [data-udxm="night"]'),
    side:getComputedStyle(document.querySelector('#side')).display,head:getComputedStyle(document.querySelector('header')).display,vp:document.querySelector('#vpwrap').getBoundingClientRect().height})""")
  check('Mở link: studio vào chế độ chỉ xem, đúng tên phương án, đủ đạo cụ', a['view'] and 'udx-viewer' in a['cls'] and a['name']==name0 and a['items']>0, a)
  check('Màn hình điện thoại: 3D chiếm cả màn hình, có ▶ Trình chiếu và nút ☀ Ban ngày / ☾ Gala', a['bar'] and a['gala'] and a['side']=='none' and a['head']=='none' and a['vp']>=800, a)
  pg2.click('#udxVBar [data-udxm="night"]'); pg2.wait_for_timeout(300)
  pg2.evaluate("()=>{ save(); saveUI(); saveLocal(); commit(); }"); pg2.wait_for_timeout(600)
  check('Xem / đổi chế độ trên link không ghi gì vào dự án của máy đang mở', pg2.evaluate(DUMP)==before and pg2.evaluate("()=>S.mode")=='night')
  pg2.click('#udxVBar [data-udx="tour"]'); pg2.wait_for_timeout(150)
  a=pg2.evaluate("()=>({on:TOUR.on,cap:document.getElementById('udxTt').textContent,bar:getComputedStyle(document.querySelector('#udxVBar')).display})")
  check('Khách bấm ▶ Trình chiếu trên link → chạy trình chiếu gala, ẩn thanh trên cho gọn', a['on'] and 'Gala tối' in a['cap'] and a['bar']=='none', a)
  pg2.keyboard.press('Escape'); pg2.wait_for_timeout(100)
  check('Thoát trình chiếu vẫn ở chế độ xem toàn màn hình', pg2.evaluate("()=>document.body.classList.contains('udx-full')&&!TOUR.on&&getComputedStyle(document.querySelector('#udxVBar')).display!=='none'"))
  pg2.click('#udxVFoot [data-udx="vsave"]'); pg2.wait_for_timeout(500)
  a=pg2.evaluate("()=>({view:UDX_VIEW,cls:document.body.className,hash:location.hash,cur:PJ[S.cur]&&PJ[S.cur].project.name,ls:Object.keys(localStorage).some(k=>k.startsWith(LKEY+':p:')&&(localStorage.getItem(k)||'').includes('(bản nhận)'))})")
  check('"Lưu bản sao vào máy này" → thành dự án mới "(bản nhận)", thoát chế độ xem', a['view'] is None and 'udx-viewer' not in a['cls'] and a['hash']=='' and a['cur']==name0+' (bản nhận)' and a['ls'], a)
  check('Không lỗi JS khi mở link', not e2, e2[:3]); pg2.close()
  # ---------- link hỏng ----------
  pg3=ctx.new_page(); e3=[]; pg3.on('pageerror',lambda e:e3.append(str(e))); route(pg3); b3=pg.evaluate(DUMP)
  pg3.goto('file://'+R+'/index.html#xem='+t[:len(t)//2]); pg3.wait_for_timeout(1500)
  a=pg3.evaluate("()=>({fail:!!document.querySelector('#udxVBar.fail'),txt:(document.querySelector('#udxVBar')||{}).textContent||'',btn:!!document.querySelector('[data-udx=\"vexit\"]')})")
  check('Link bị cắt mất đuôi → báo "Không mở được phương án 3D", chỉ cách gửi lại, có nút mở studio', a['fail'] and 'cắt' in a['txt'] and a['btn'], a)
  pg3.evaluate("()=>{ save(); saveLocal(); }"); pg3.wait_for_timeout(400)
  check('Link hỏng không làm thay đổi dữ liệu trên máy', pg3.evaluate(DUMP)==b3)
  check('Không lỗi JS', not errs and not e3, (errs+e3)[:3])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
