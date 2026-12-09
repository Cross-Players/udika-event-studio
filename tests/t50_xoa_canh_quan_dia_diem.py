import sys, os, base64, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 21:09 "sao tôi vẫn không thể xóa được cảnh quan": địa điểm mới nhập (0 đối tượng) → cây/nhà chỉ là hình in trên nền.
# Kiểm: thẻ địa điểm báo rõ + nút "Tách cây, nhà thành đối tượng"; bấm cây trên MẶT BẰNG 2D chọn được; Xoá được; Dựng 3D khi 0 đối tượng tự tách.
from playwright.sync_api import sync_playwright
url='data:image/png;base64,'+base64.b64encode(open(R+'/audit/dia-diem/anh-dia-diem-nguoi-dung-2007.png','rb').read()).decode()
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""async (url)=>{ const out={}; VEN.noPersist=true; await vImport(url,'a.png',{name:'Khu sinh thái'}); S.venue.on=true; vFitSite(); S.tab='site'; render();
    out.hint=vCard().includes('chưa được tách thành đối tượng')&&vCard().includes('data-act="venuedetect"');
    document.querySelector('[data-act="venuedetect"]').click(); out.n=S.venue.objs.length; out.trees=S.venue.objs.filter(o=>o.t==='tree').length;
    setView2d('2d'); await new Promise(r=>setTimeout(r,200)); const host=document.getElementById('plan2d'); const cv=host&&host.querySelector('canvas'); out.cv=!!cv;
    window.plan2dCollect=()=>[]; plan2dRefresh();
    const t=S.venue.objs.filter(o=>o.t==='tree').sort((a,b)=>b.r-a.r)[0]; const c=vObjCenter(t); const rc=cv.getBoundingClientRect(), dpr=cv.width/rc.width;
    const cx=rc.left+(PLAN.tf.ox+c[0]*PLAN.tf.sc)/dpr, cy=rc.top+(PLAN.tf.oz+c[1]*PLAN.tf.sc)/dpr; cv.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:cx,clientY:cy}));
    out.sel=R.sel&&R.sel.fx; out.want='v:'+t.id; const n0=S.venue.objs.length; deleteSel(); out.deleted=!vObj(t.id)&&S.venue.objs.length===n0-1;
    S.venue.objs=[]; vOpenEditor('out'); await vEdAct('build'); out.autoDetect=S.venue.objs.length>0; delete window.plan2dCollect; S.venue=null; save(); return out; }""",url)
  print(json.dumps(d,ensure_ascii=False))
  check('Thẻ địa điểm 0 đối tượng báo rõ "hình in trên nền" + nút tách đối tượng', d['hint'])
  check('Nút "Tách cây, nhà thành đối tượng" tạo đối tượng xoá được', d['n']>10 and d['trees']>5, d)
  check('Bấm vào cây trên MẶT BẰNG 2D chọn được cây', d['cv'] and d['sel']==d['want'], d)
  check('Xoá cây đã chọn', d['deleted'])
  check('Bấm Dựng 3D khi chưa có đối tượng → tự tách (đề xuất)', d['autoDetect'])
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
