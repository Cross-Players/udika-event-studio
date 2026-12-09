import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Kiểm tra bản web tĩnh tự nạp udika-data.json (chạy: python3 -m http.server trong thư mục release)
import subprocess,time,sys
from playwright.sync_api import sync_playwright
root=sys.argv[1] if len(sys.argv)>1 else R
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read()
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
    print('local',pg.evaluate("!!(window.claude&&window.claude.__local)"))
    pj=pg.evaluate("(async()=>{const d=await claude.use('db'); return await new Promise(r=>{const u=d.collection('projects').onSnapshot(s=>{r(s.docs.map(x=>x.id+':'+(x.data().project||{}).name+':'+(x.data().items||[]).length)); u();});});})()"); print('projects',pj)
    real=[e for e in errs if 'length is not a function' not in e]; print('errs',real[:5]); b.close()
    ok=len(pj)>=3 and not real; print('KẾT QUẢ:','ĐẠT' if ok else 'LỖI'); code=0 if ok else 1
finally: srv.terminate()
sys.exit(code if 'code' in dir() else 1)
