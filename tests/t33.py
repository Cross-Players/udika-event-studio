import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Bối cảnh gọn (mặc định): không cây/nhà/biển, không tải ảnh bầu trời HDRI; bật/tắt được và nhớ theo máy.
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8773'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
code=1
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(); errs=[]; reqs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('request',lambda r: reqs.append(r.url))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
    pg.goto('http://localhost:8773/index.html'); pg.wait_for_timeout(3000)
    cnt=lambda: pg.evaluate("(()=>{ let n=0; ENVC.objs.forEach(o=>o.traverse(m=>{ if(m.isMesh) n++; })); return n; })()")
    n_plain=cnt(); hdr=[u for u in reqs if 'hdri' in u or 'ez-tree' in u]
    check('Mặc định bối cảnh gọn: không tải ảnh bầu trời HDRI / cây EZ, nền trơn',pg.evaluate("plainOn() && raHDR(false)===null && raHDR(true)===null && R.hdrNow==null") and not hdr,hdr[:2])
    pg.evaluate("S.tab='site'; render()"); pg.wait_for_timeout(300)
    pg.click('[data-act="plaintoggle"] >> nth=0'); pg.wait_for_timeout(1500)
    n_full=cnt()
    check('Tắt bối cảnh gọn: chuyển về cảnh xung quanh đầy đủ',pg.evaluate("!plainOn()"),pg.evaluate("[S.plain, ENVC&&ENVC.key]"))
    pg.reload(); pg.wait_for_timeout(3000)
    check('Lựa chọn được nhớ sau khi tải lại trang',not pg.evaluate("plainOn()"),'')
    pg.evaluate("S.tab='site'; render()"); pg.click('[data-act="plaintoggle"] >> nth=0'); pg.wait_for_timeout(1200)
    check('Bật lại bối cảnh gọn',pg.evaluate("plainOn() && raHDR(false)===null"),'')
    check('Không có lỗi JavaScript',not errs,errs[:3])
    b.close()
  code=0 if not bad else 1
finally:
  srv.terminate()
print(f'KẾT QUẢ: {len(ok)} đạt, {len(bad)} lỗi'); sys.exit(code)
