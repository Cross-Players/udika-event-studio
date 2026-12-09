import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# (1) Cảnh Team building ban ngày và Gala tối tách riêng: đổi cảnh Gala (vd. hội trường) không làm đổi cảnh ban ngày.
# (2) Phông chữ tải xong chỉ vẽ lại texture chữ, không dựng lại toàn bộ cảnh. Trả mã lỗi ≠ 0 nếu có mục không đạt.
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8769'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
code=1
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox']); ctx=b.new_context(); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
    pg.goto('http://localhost:8769/index.html'); pg.wait_for_timeout(3500)
    full=pg.evaluate("UDIKA_PERF.last.filter(b=>b.full).length")
    check('Khởi động chỉ dựng toàn bộ cảnh 1 lần',full==1,full)
    pg.evaluate("S.mode='day'; S.project.ground='beach'; S.site.surround='beachresort'; delete S.site.night; S.tab='site'; saveUI(); save(); render();"); pg.wait_for_timeout(600)
    pg.click('#segMode [data-mode="night"]'); pg.wait_for_timeout(400)
    pg.evaluate("document.querySelector('[data-act=\"nighthall\"]')||(S.tab='site',render())"); pg.wait_for_timeout(300)
    pg.click('[data-act="nighthall"] >> nth=0'); pg.wait_for_timeout(800)
    r=pg.evaluate("({m:S.mode,s:surrOf(),g:gndOf(),dayG:S.project.ground,dayS:S.site.surround,n:S.site.night})")
    check('Gala trong hội trường: đêm = hội trường, sàn gỗ',r['m']=='night' and r['s']=='hall' and r['g']=='indoor',r)
    check('Cảnh ban ngày giữ nguyên (cát + biển resort)',r['dayG']=='beach' and r['dayS']=='beachresort',r)
    pg.click('#segMode [data-mode="day"]'); pg.wait_for_timeout(800)
    r=pg.evaluate("({s:surrOf(),g:gndOf(),ek:ENVC&&ENVC.key})")
    check('Về ban ngày: biển resort, mặt cát',r['s']=='beachresort' and r['g']=='beach',r)
    pg.click('[data-surr="park"] >> nth=0'); pg.wait_for_timeout(600)
    r=pg.evaluate("({day:S.site.surround,night:S.site.night.surround})")
    check('Đổi cảnh ban ngày không đụng Gala',r['day']=='park' and r['night']=='hall',r)
    pg.click('#segMode [data-mode="night"]'); pg.wait_for_timeout(500)
    pg.click('[data-surr="city"] >> nth=0'); pg.wait_for_timeout(600)
    r=pg.evaluate("({day:S.site.surround,night:S.site.night.surround,s:surrOf()})")
    check('Đổi cảnh Gala không đụng ban ngày',r['day']=='park' and r['night']=='city' and r['s']=='city',r)
    pg.evaluate("flushNow&&flushNow()"); pg.wait_for_timeout(1200); pg.reload(); pg.wait_for_timeout(3000)
    r=pg.evaluate("({day:S.site.surround,night:S.site.night&&S.site.night.surround,g:S.project.ground})")
    check('Mở lại dự án vẫn giữ 2 cảnh riêng',r['day']=='park' and r['night']=='city' and r['g']=='beach',r)
    pg.evaluate("S.mode='night'; S.tab='site'; saveUI(); render();"); pg.wait_for_timeout(400)
    pg.click('[data-act="nightsame"] >> nth=0'); pg.wait_for_timeout(600)
    r=pg.evaluate("({n:S.site.night||null,s:surrOf()})")
    check('Dùng chung lại: Gala theo cảnh ban ngày',r['n'] is None and r['s']=='park',r)
    r=pg.evaluate("""(async()=>{ FONTS_OK=false; const s=label('Thử phông'); const n1=FONTTEX.size; const w1=s.scale.x;
        const b0=UDIKA_PERF.last.filter(b=>b.full).length; fontsRedraw(); await new Promise(r=>setTimeout(r,800));
        return {n1, n2:FONTTEX.size, nb:UDIKA_PERF.last.filter(b=>b.full).length-b0, ok:FONTS_OK, w1}; })()""")
    check('Phông tải xong: vẽ lại chữ, 0 lần dựng toàn bộ',r['n1']==1 and r['n2']==0 and r['nb']==0 and r['ok'],r)
    check('Không có lỗi JavaScript',not errs,errs[:3])
    b.close()
  code=0 if not bad else 1
finally:
  srv.terminate()
print(f'KẾT QUẢ: {len(ok)} đạt, {len(bad)} lỗi'); sys.exit(code)
