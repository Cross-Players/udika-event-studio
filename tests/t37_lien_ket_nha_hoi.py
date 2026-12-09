import sys, os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Kiểm tra liên kết nhà hơi liên hoàn (udxCourse): cụm nằm trong đệm đáy, không chồng lấn, không chặn lối đi, điểm nối không lệch.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files']); pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  for k in ['kt_obstacle14__v2','dm_obstacle16__v2']:
    r=pg.evaluate("k=>{ const g=buildModel(k); return udxCourseCheck(g); }",k)
    check(f'{k}: các cụm gắn vào đệm đáy, không chồng lấn, lối đi thông, điểm nối khớp', r and r['ok'], r)
  r=pg.evaluate("""()=>{ const g=new THREE.Group(); udxCourse(g,{L:10,W:4,base:'#00f',floor:'#f80',wall:'#f80',segs:[{t:'climb',x:0},{t:'pillars',x:1.5,len:1.5},{t:'house',x:4.9}]}); return udxCourseCheck(g); }""")
  check('Bộ kiểm tra phát hiện được lỗi cố ý (cụm chồng lấn, vượt đệm)', r and not r['ok'] and len(r['err'])>=2, r and r['err'])
  r=pg.evaluate("()=>{ const g=buildModel('dm_obstacle16__v2'); let txt=0; g.traverse(o=>{ if(o.isMesh&&o.material&&o.material.map&&o.geometry&&o.geometry.type==='PlaneGeometry') txt++; }); return txt; }")
  check('dm_obstacle16 bản sửa không còn băng rôn chữ', r==0, r)
  check('Không có lỗi JavaScript', not errs, errs[:3])
  b.close()
print('KẾT QUẢ:', 'ĐẠT' if not bad else 'LỖI '+', '.join(bad)); sys.exit(1 if bad else 0)
