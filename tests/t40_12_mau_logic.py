import sys, os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 12 mẫu trong ảnh 23:37: bản sửa phải có hệ khí hợp lệ, không băng rôn chữ, đúng công năng (khe luồn cột, gối đỡ thanh).
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files']); pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  for k in ['ud_yellowtunnel','ud_airhurdles','gg_bouncepad','kt_jumphurdle','dm_balancehouse','ud_pillarcage','vic_airhoop','vic_foosball','dm_minesweep','dm_racegate']:
    r=pg.evaluate("k=>{ const g=buildModel(k+'__v2'); return g.userData.air?udxAirCheck(g.userData.air):{ok:false,err:['NO_AIR_DATA']}; }",k)
    check(f'{k}: bản sửa có hệ khí hợp lệ', r['ok'], r.get('err'))
  r=pg.evaluate("()=>['dm_minesweep__v2','dm_racegate__v2'].map(k=>M3[k].b.toString().includes('gateBanner'))")
  check('dm_minesweep, dm_racegate: không còn băng rôn chữ gắn sẵn', r==[False,False], r)
  r=pg.evaluate("()=>{ const s=M3.ud_pillarcage__v2.b.toString(); return [/k<8/.test(s), /-6\\+i\\*4/.test(s)]; }")
  check('ud_pillarcage: 8 cột/ô (khe luồn ~0,65 m), ô cách 4 m', r==[True,True], r)
  r=pg.evaluate("()=>Object.keys(buildModel('dm_balancehouse__v2').userData.air.indep).length")
  check('dm_balancehouse: 3 bóng treo là sản phẩm rời có van', r==3, r)
  r=pg.evaluate("()=>['decorarch','dm_wallcross','gg_bouncepad','ud_airhurdles','dm_balancehouse','ud_pillarcage'].map(k=>udxIsApproved(k))")
  check('Không mẫu nào trong 12 mẫu tự được duyệt khi thiếu ảnh / còn lỗi', not any(r), r)
  check('Không có lỗi JavaScript', not errs, errs[:3])
  b.close()
print('KẾT QUẢ:', 'ĐẠT' if not bad else 'LỖI '+', '.join(bad)); sys.exit(1 if bad else 0)
