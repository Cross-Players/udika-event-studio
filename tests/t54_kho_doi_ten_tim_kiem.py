import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 22:23–22:24 – KHO ĐẠO CỤ: đổi tên tại chỗ + tìm kiếm thông minh + lọc / sắp xếp – 12 bài kiểm thử nhóm B
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
# Đợt 37 (10/12): đổi tên tại chỗ trong kho là việc quản lý kho → chế độ ⚙ Đầy đủ (ở chế độ ✏ Vẽ bấm tên mẫu là đặt vào sân).
FULL37="(()=>{ try{ const k='teamstage_ui_v2', u=JSON.parse(localStorage.getItem(k)||'{}'); if(!u.ui){ u.ui='full'; localStorage.setItem(k,JSON.stringify(u)); } }catch(e){} })()"
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); ctx=b.new_context(viewport={'width':1400,'height':900}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.add_init_script(FULL37)
  ctx.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  # dự án cũ có món dùng mẫu sẽ đổi tên, món này mang tên riêng trong dự án
  pg.evaluate("()=>{ localStorage.setItem('udika_role','admin'); S.items=S.items.filter(i=>i.id!=='t54a'); S.items.push({id:'t54a',name:'Hầm chui khu A (tên riêng trong dự án)',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:'ud_yellowtunnel',place:{mode:S.mode,inst:[{x:3,z:3,r:0}]}}); save(); S.libQaOnly=false; S.libq=''; S.libFilters=[]; S.libcat='all'; S.tab='lib'; render(); }"); pg.wait_for_timeout(500)
  ph=pg.evaluate("()=>document.querySelector('#libq').placeholder")
  check('Thanh tìm nổi bật ở đầu kho: "Tìm đạo cụ: cổng hơi, nhà hơi, bowling, sân khấu..."', 'Tìm đạo cụ: cổng hơi, nhà hơi, bowling, sân khấu' in ph, ph)
  # 1. nhấp vào tên → ô nhập → Enter lưu
  pg.locator('.libname[data-lname="ud_yellowtunnel"]').first.scroll_into_view_if_needed(); pg.click('.libname[data-lname="ud_yellowtunnel"]'); pg.wait_for_timeout(100)
  has=pg.evaluate("()=>!!document.querySelector('input.libname-edit')")
  pg.keyboard.press('ControlOrMeta+A'); pg.keyboard.type('Hầm chui hơi màu vàng'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
  r1=pg.evaluate("()=>({n:M3.ud_yellowtunnel.n, lm:LM.ud_yellowtunnel&&LM.ud_yellowtunnel.name, shown:document.querySelector('.libname[data-lname=\"ud_yellowtunnel\"]').textContent, key:Object.keys(M3).includes('ud_yellowtunnel'), log:(LM.ud_yellowtunnel.renameLog||[]).length})")
  check('1–3. Nhấp vào tên → ô nhập; Enter lưu; tên mới hiện ngay; lưu vào thư viện; Asset ID giữ nguyên', has and r1['n']=='Hầm chui hơi màu vàng' and r1['lm']==r1['n'] and r1['shown']==r1['n'] and r1['key'] and r1['log']==1, r1)
  # Esc huỷ
  pg.click('.libname[data-lname="dm_tetris"]'); pg.keyboard.press('ControlOrMeta+A'); pg.keyboard.type('XYZ bỏ'); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
  esc_=pg.evaluate("()=>M3.dm_tetris.n")
  check('Esc huỷ, không đổi tên', 'XYZ' not in esc_, esc_)
  # nhấp ra ngoài = lưu
  pg.click('.libname[data-lname="dm_tetris"]'); pg.keyboard.press('ControlOrMeta+A'); pg.keyboard.type('Bộ xếp hình hơi Tetris'); pg.click('h2'); pg.wait_for_timeout(150)
  bl=pg.evaluate("()=>M3.dm_tetris.n"); check('Nhấp ra ngoài thì lưu tên hợp lệ', bl=='Bộ xếp hình hơi Tetris', bl)
  def search(q,f=None,sort=None):
    return pg.evaluate("([q,f,s])=>udxSearch(q,{filters:f||[],sort:s||undefined}).slice(0,40).map(x=>x[0])",[q,f,sort])
  # 2–5 tìm kiếm
  s2=search('hầm chui hơi màu vàng'); s3=search(pg.evaluate("()=>UDX_N0.ud_yellowtunnel")); s4=search('ham chui hoi mau vang'); s5=search('ud_yellowtunnel')
  check('Tìm theo tên mới (đứng đầu)', s2[:1]==['ud_yellowtunnel'], s2[:3])
  check('Tìm theo tên cũ', 'ud_yellowtunnel' in s3[:5], s3[:5])
  check('Tìm tiếng Việt KHÔNG dấu', s4[:1]==['ud_yellowtunnel'], s4[:3])
  check('Tìm theo Asset ID (khớp chính xác đứng đầu)', s5[:1]==['ud_yellowtunnel'], s5[:3])
  ex=pg.evaluate("""()=>{ const T=(q)=>udxSearch(q).slice(0,8).map(x=>M3[x[0]].n); return {ngua:T('ngua'),cong:T('cong hoi'),bowl:T('bowling'),bat:T('bat'),nha:T('nha hoi'),bd:T('backdrop'),typo:T('bowlng')}; }""")
  print(json.dumps(ex,ensure_ascii=False)[:900])
  nn=lambda L,w: sum(1 for x in L if w in pg.evaluate("(s)=>norm(s)",x))
  check('Ví dụ: "ngua"→ngựa · "cong hoi"→cổng hơi · "bowling" · "bat"→bạt · "nha hoi" · "backdrop"', nn(ex['ngua'],'ngua')>=3 and nn(ex['cong'],'cong')>=3 and nn(ex['bowl'],'bowling')>=3 and nn(ex['bat'],'bat')>=2 and nn(ex['nha'],'nha')>=3 and nn(ex['bd'],'backdrop')>=5, ex)
  check('Tìm gần đúng (gõ sai 1 ký tự "bowlng" vẫn ra bowling)', nn(ex['typo'],'bowling')>=1, ex['typo'])
  # 6. danh mục · 7. kết hợp bộ lọc
  s6=search('san khau'); f7=search('cong',['hoi']); f7b=search('',['stage'])
  c6=pg.evaluate("(L)=>L.filter(k=>/san khau|backdrop/.test(norm(M3[k].n+' '+(udxIdx().rows[k].cn)))).length",s6[:20])
  check('Tìm theo danh mục ("san khau")', c6>=10, c6)
  hoi=pg.evaluate("(L)=>L.every(k=>UDX_FILTERS.hoi.f(k,udxIdx().rows[k]))&&L.every(k=>norm(M3[k].n+' '+udxIdx().rows[k].blob).includes('cong'))",f7)
  check('Tìm kết hợp bộ lọc (Đạo cụ hơi + "cong")', len(f7)>=3 and hoi and len(f7b)>=20, [len(f7),hoi,len(f7b)])
  # giao diện: gõ thật vào ô tìm → kết quả xếp hạng hiện ngay, không cần Enter; bấm chip lọc
  pg.fill('#libq',''); pg.type('#libq','ngua hoi',delay=20); pg.wait_for_timeout(300)
  ui=pg.evaluate("()=>{ const R=[...document.querySelectorAll('#udxResults .udxres')]; return {n:R.length, first:R[0]&&R[0].dataset.lib, hide:document.querySelector('#panel .cats').dataset.hidecats, meta:R[0]&&R[0].querySelector('.udxmeta').innerText, btn:R[0]&&R[0].querySelectorAll('[data-act=studio],[data-addlib]').length}; }")
  check('Gõ là ra kết quả xếp hạng ngay (không Enter); mỗi kết quả có mã asset, danh mục, trạng thái, nút Xem 3D + Thêm', ui['n']>=3 and ui['hide']=='1' and ui['btn']==2 and ui['first'] and ui['first'] in (ui['meta'] or ''), ui)
  pg.click('[data-lfil=hoi]'); pg.wait_for_timeout(300); chip=pg.evaluate("()=>({on:document.querySelector('[data-lfil=hoi]').classList.contains('on'), f:S.libFilters})")
  pg.click('[data-lfil=hoi]'); pg.wait_for_timeout(200)
  check('Chip bộ lọc bật/tắt được, kết hợp với ô tìm', chip['on'] and chip['f']==['hoi'], chip)
  # thêm từ kết quả → món mới mang tên thư viện hiện tại
  pg.click('#udxResults [data-addlib]'); pg.wait_for_timeout(200)
  ad=pg.evaluate("()=>{ const it=S.items[S.items.length-1]; return {model:it.model,name:it.name,rec:udxRecent()[0]}; }")
  check('Nút "＋ Thêm" thêm vào thiết kế; ghi vào "dùng gần đây"', ad['rec']==ad['model'], ad)
  # 10. đổi tên món trong dự án không đổi tên thư viện; đổi tên thư viện không đổi tên riêng trong dự án
  inst=pg.evaluate("()=>{ const it=S.items.find(i=>i.id==='t54a'); it.name='Cổng check-in'; save(); return {lib:M3.ud_yellowtunnel.n, inst:it.name}; }")
  check('10. Đổi tên món trong dự án không đổi tên thư viện; tên riêng trong dự án không bị tên thư viện ghi đè', inst['lib']=='Hầm chui hơi màu vàng' and inst['inst']=='Cổng check-in', inst)
  # lịch sử + khôi phục + trùng tên cảnh báo
  rs=pg.evaluate("()=>{ udxLibRename('ud_yellowtunnel','Tạm thời'); udxLibRename('ud_yellowtunnel','Hầm chui hơi màu vàng','khôi phục'); const L=LM.ud_yellowtunnel; return {log:L.renameLog.length, old:L.oldNames}; }")
  check('Lịch sử đổi tên + khôi phục tên trước; tên cũ giữ làm từ khoá', rs['log']==3 and 'Tạm thời' in rs['old'], rs)
  # 11. quyền
  pr=pg.evaluate("()=>{ localStorage.setItem('udika_role','viewer'); const a=udxLibRename('dm_tetris','KHÔNG ĐƯỢC'); const n=M3.dm_tetris.n; const ci=udxCan('inst'); localStorage.setItem('udika_role','editor'); const b2=udxLibRename('dm_tetris','KHÔNG ĐƯỢC 2'); const ci2=udxCan('inst'); localStorage.setItem('udika_role','admin'); return {a,n,ci,b2,ci2}; }")
  check('11. Quyền: "Chỉ xem" không đổi tên được; "Biên tập dự án" đổi tên món trong dự án nhưng không đổi tên thư viện; "Quản lý kho" đổi được', pr['a'] is False and pr['b2'] is False and pr['n']=='Bộ xếp hình hơi Tetris' and pr['ci'] is False and pr['ci2'] is True, pr)
  # 12. tốc độ với toàn bộ kho + kho giả lập 5.000 mẫu
  sp=pg.evaluate("""()=>{ const t0=performance.now(); UDX_IDX=null; udxIdx(); const tb=performance.now()-t0; const n0=Object.keys(M3).filter(k=>!M3[k].alias).length;
     const qs=['ngua','cong hoi','bowling','nha hoi','backdrop','ud_','san khau','bong','ban ghe','tetris']; let t=performance.now(); qs.forEach(q=>udxSearch(q)); const ta=(performance.now()-t)/qs.length;
     for(let i=0;i<5000;i++) M3['zz_fake_'+i]={n:'Mẫu giả '+i+' cổng ghế bóng',kw:['gia lap','test '+i],b:()=>{}};
     UDX_IDX=null; let t2=performance.now(); udxIdx(); const tb2=performance.now()-t2; t2=performance.now(); qs.forEach(q=>udxSearch(q)); const ta2=(performance.now()-t2)/qs.length;
     for(let i=0;i<5000;i++) delete M3['zz_fake_'+i]; UDX_IDX=null; return {n0,tb,ta,tb2,ta2}; }""")
  print(json.dumps(sp))
  check('12. Tốc độ: toàn kho (~%d mẫu) < 30 ms/lần tìm; kho %d mẫu < 80 ms/lần tìm (chỉ siêu dữ liệu, không dựng mô hình)'%(sp['n0'],sp['n0']+5000), sp['ta']<30 and sp['ta2']<80, sp)
  # 8. tải lại trang → tên còn; 9. dự án cũ không mất asset
  pg.wait_for_timeout(800); pg.reload(); pg.wait_for_timeout(2500)
  rl=pg.evaluate("()=>({n:M3.ud_yellowtunnel.n, t:M3.dm_tetris.n, it:(S.items.find(i=>i.id==='t54a')||{}), s:udxSearch('ham chui hoi mau vang').slice(0,1).map(x=>x[0])})")
  check('8. Tải lại trang: tên mới vẫn còn, tìm theo tên mới được', rl['n']=='Hầm chui hơi màu vàng' and rl['t']=='Bộ xếp hình hơi Tetris' and rl['s']==['ud_yellowtunnel'], rl)
  ok9=pg.evaluate("()=>{ const it=S.items.find(i=>i.id==='t54a'); if(!it) return {x:0}; let e=null; try{ const W=new THREE.Group(); buildItem(W,it); }catch(x){ e=x.message; } return {model:it.model, name:it.name, inM3:!!M3[it.model], e}; }")
  check('9. Mở lại dự án cũ: món vẫn trỏ đúng mẫu (mã không đổi), dựng được, giữ tên riêng trong dự án', ok9.get('model')=='ud_yellowtunnel' and ok9.get('inM3') and not ok9.get('e') and ok9.get('name')=='Cổng check-in', ok9)
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
