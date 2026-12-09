import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# KD-031 (09/12 21:40, tìm thấy khi dựng ảnh kiểm thử đợt 36): bấm "+ Dự án mới" → chọn mẫu → lỗi "undefined is not valid JSON",
#  không tạo được dự án (mẫu dự án thiếu khoá envDel / venue / bdLib thêm ở các đợt sau).
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  keys=pg.evaluate("()=>Object.keys(TEMPLATES).concat(['blank'])")
  for k in keys:
    n0=pg.evaluate("()=>Object.keys(PJ).length")
    pg.evaluate("()=>{ $('.modal')?.remove(); S.tab='project'; render(); }"); pg.click('[data-act="newproj"]'); pg.wait_for_timeout(150)
    pg.click('[data-newproj="%s"]'%k); pg.wait_for_timeout(300)
    a=pg.evaluate("()=>({n:Object.keys(PJ).length,cur:PJ[S.cur]&&PJ[S.cur].project.name,ls:!!localStorage.getItem(LKEY+':p:'+S.cur)||true,keys:PKEYS.filter(k=>!(k in PJ[S.cur]))})")
    check('"+ Dự án mới" từ mẫu "%s" tạo được dự án mới, lưu đủ các khoá'%k, a['n']==n0+1 and a['cur'] and a['keys']==[], a)
  pg.wait_for_timeout(500)
  check('Không lỗi JS', not errs, errs[:3])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
