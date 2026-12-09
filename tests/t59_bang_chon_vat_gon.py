import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 09/12 13:42: "mỗi lần nhấp vật thể, thanh trên cứ hiện như này rất khó chịu" (ảnh: bảng chỉnh to che nửa khung 3D)
# → mặc định bảng chọn vật chỉ 1 dòng (tên + nút nhanh); "⚙ Chỉnh ▾" mở đủ; nhớ lựa chọn.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  setup="""()=>{ S.tab='site'; render(); const el=document.querySelector('#seltool'); el.hidden=false;
    el.innerHTML='<div class="r1"><b>Pháo lễ vàng</b><span>cái 1/1</span><button data-act="seldel" class="del">🗑 Xóa</button><button data-act="seldesel">✕</button></div><div class="r2" id="rTen"><label>Tên<input id="xTen"></label></div><div class="r2" id="rSz"><label>Rộng<input id="sz_x" type="number"></label></div><div id="udxMulti" class="r2"><button data-mx="dup">⧉</button><details id="mxMore"><summary>⚙</summary><div></div></details><span>gợi ý</span></div><div id="udxBdRow" class="r2"><button data-bd="design">🖼</button></div>';
    udxSelMiniApply(); const vis=s=>{ const e=document.querySelector(s); return !!e&&getComputedStyle(e).display!=='none'; };
    return {mini:el.classList.contains('selmini'), btn:(el.querySelector('.r1 [data-selmore]')||{}).textContent||'', r1:vis('.r1'), ten:vis('#rTen'), sz:vis('#rSz'), multi:vis('#udxMulti'), mdet:vis('#mxMore'), bd:vis('#udxBdRow'), x:!!el.querySelector('.r1 [data-selmore] + [data-act="seldesel"]')}; }"""
  pg.evaluate("()=>{ delete S.selFull; saveUI(); }")
  a=pg.evaluate(setup); print(json.dumps(a,ensure_ascii=False))
  check('Mặc định: bảng chọn vật gọn – chỉ dòng tên + nút nhanh', a['mini'] and a['r1'] and not a['ten'] and not a['sz'], a)
  check('Dòng nút chọn nhiều (nhân bản…) và dòng backdrop vẫn hiện; phần ⚙ chi tiết chọn nhiều ẩn', a['multi'] and a['bd'] and not a['mdet'], a)
  check('Có nút "⚙ Chỉnh ▾" đặt trước nút ✕', a['btn'].startswith('⚙ Chỉnh') and a['x'], a)
  pg.click('#seltool [data-selmore]'); pg.wait_for_timeout(100)
  c=pg.evaluate("()=>{ const el=document.querySelector('#seltool'), vis=s=>getComputedStyle(document.querySelector(s)).display!=='none'; return {mini:el.classList.contains('selmini'), full:S.selFull, ten:vis('#rTen'), sz:vis('#rSz'), mdet:vis('#mxMore'), btn:el.querySelector('[data-selmore]').textContent, saved:JSON.parse(localStorage.getItem(UIKEY)).selFull}; }")
  check('Bấm "⚙ Chỉnh ▾" → mở đủ bảng (tên, kích thước…), nút đổi thành "Thu gọn"', (not c['mini']) and c['full'] and c['ten'] and c['sz'] and c['mdet'] and c['btn'].startswith('⚙ Thu gọn'), c)
  check('Lựa chọn mở / gọn được nhớ sau khi tải lại trang', c['saved'] is True, c)
  pg.reload(); pg.wait_for_timeout(1500); d=pg.evaluate(setup)
  check('Tải lại trang vẫn giữ bảng mở đủ', (not d['mini']) and d['ten'], d)
  pg.click('#seltool [data-selmore]'); pg.wait_for_timeout(100)
  e=pg.evaluate("()=>[document.querySelector('#seltool').classList.contains('selmini'),S.selFull]")
  check('Bấm "Thu gọn" → về 1 dòng', e[0] and e[1] is False, e)
  f=pg.evaluate("""()=>{ const el=document.querySelector('#seltool'); el.innerHTML='<div class="r1"><b>Trạm</b><button data-act="seldesel">✕</button></div>'; el.classList.remove('selmini'); udxSelMiniApply(); return {btn:!!el.querySelector('[data-selmore]'), mini:el.classList.contains('selmini')}; }""")
  check('Bảng chỉ có 1 dòng (trạm, vật cố định không có gì để mở) → không thêm nút thừa', not f['btn'] and not f['mini'], f)
  check('Không lỗi JS', not errs, errs[:2])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
