import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Độ mượt: (1) gala tối đứng yên không vẽ liên tục 30 hình/giây nữa, (2) chế độ nhẹ, (3) giảm độ phân giải 2 bậc khi máy chậm.
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8771'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
code=1
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox']); ctx=b.new_context(device_scale_factor=2); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
    pg.goto('http://localhost:8771/index.html'); pg.wait_for_timeout(2500)
    pg.evaluate("S.tab='site'; render(); S.mode='night'; saveUI(); scheduleBuild(true);"); pg.wait_for_timeout(1500)
    pg.evaluate("window.__rc=0; const o=R.renderer.render.bind(R.renderer); R.renderer.render=(...a)=>{ window.__rc++; return o(...a); }; R.beams.length||R.beams.push(new THREE.Group());")
    pg.evaluate("PERF.until=0"); pg.wait_for_timeout(300); pg.evaluate("window.__rc=0"); pg.wait_for_timeout(2000)
    n=pg.evaluate("window.__rc")
    check('Gala tối đứng yên: khoảng 15 hình/giây (trước 30)',18<=n<=34,n)
    pr=pg.evaluate("PERF.basePR")
    check('Màn hình 2x: dựng tối đa 1,5x',abs(pr-1.5)<0.01,pr)
    pg.evaluate("document.querySelector('[data-act=\"scenepop\"]')&&0"); 
    pg.evaluate("S.tab='site'; render();"); pg.wait_for_timeout(300)
    pg.evaluate("window.__pr=null; const sp=R.renderer.setPixelRatio.bind(R.renderer); R.renderer.setPixelRatio=v=>{ window.__pr=v; return sp(v); }")
    pg.click('[data-act="litetoggle"] >> nth=0'); pg.wait_for_timeout(500)
    r=pg.evaluate("({lite:S.lite, pr:window.__pr, sh:(R.sun.shadow.mapSize&&R.sun.shadow.mapSize.x)||1024})")
    pg.wait_for_timeout(1000); pg.evaluate("window.__rc=0; window.__wk=[]; const w=window.wake3D; window.wake3D=function(ms,s){ window.__wk.push(new Error().stack.split('\\n')[2]); return w(ms,s); }"); pg.wait_for_timeout(2000); n2=pg.evaluate("window.__rc")
    check('Chế độ nhẹ: dựng 1x, đèn quay đứng yên (≈1 hình/giây)',r['lite'] and abs(r['pr']-1)<0.01 and n2<=4,(r,n2))
    pg.reload(); pg.wait_for_timeout(2500)
    r=pg.evaluate("({lite:S.lite, pr:PERF.basePR})")
    check('Chế độ nhẹ giữ sau khi tải lại trang',r['lite'] and abs(r['pr']-1)<0.01,r)
    pg.evaluate("S.tab='site'; render();"); pg.click('[data-act="litetoggle"] >> nth=0'); pg.wait_for_timeout(300)
    pg.evaluate("window.__pr=null; const sp=R.renderer.setPixelRatio.bind(R.renderer); R.renderer.setPixelRatio=v=>{ window.__pr=v; return sp(v); }")
    # giả lập khung vẽ chậm khi đang kéo: mỗi lần vẽ tốn 45 ms
    pg.evaluate("const o=R.renderer.render.bind(R.renderer); R.renderer.render=(...a)=>{ const t=performance.now(); while(performance.now()-t<45){} return o(...a); };")
    pg.evaluate("window.__lv=[]; const iv=setInterval(()=>{ wake3D(700); window.__lv.push(PERF.low); },50); setTimeout(()=>clearInterval(iv),3000);"); pg.wait_for_timeout(3200)
    r=pg.evaluate("({max:Math.max(...__lv), pr:window.__pr})")
    pg.evaluate("PERF.until=0"); pg.wait_for_timeout(1500); back=pg.evaluate("({low:PERF.low, pr:window.__pr})")
    check('Máy chậm khi thao tác: giảm độ phân giải 2 bậc, dừng tay khôi phục',r['max']==2 and back['low']==0 and abs(back['pr']-1.5)<0.01,(r,back))
    check('Không có lỗi JavaScript',not errs,errs[:3])
    b.close()
  code=0 if not bad else 1
finally:
  srv.terminate()
print(f'KẾT QUẢ: {len(ok)} đạt, {len(bad)} lỗi'); sys.exit(code)
