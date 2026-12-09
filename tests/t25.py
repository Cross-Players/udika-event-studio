import sys
import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
    ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
    pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
    print('local',pg.evaluate("!!(window.claude&&window.claude.__local)"),'DBX',pg.evaluate("!!DBX"),'status',pg.inner_text('#hdSave'))
    g0=pg.evaluate("S.games.length"); print('games',g0, 'stations',pg.evaluate("R?R.stations.length:-1"))
    g=pg.evaluate("S.games[0]"); pg.evaluate(f"R.sel={{st:'{g}'}}; deleteSel()"); pg.wait_for_timeout(400); g1=pg.evaluate("S.games.length"); print('after del games',g1)
    pg.click('[data-v2d="split"]'); pg.wait_for_timeout(500); print('plan hidden',pg.evaluate("$('#plan2d').hidden"),'items2d',pg.evaluate("PLAN.items.length"))
    pg.click('[data-tab="project"]') if pg.locator('[data-tab="project"]').count() else None; pg.wait_for_timeout(300); print('export btn',pg.locator('[data-act="dbexport"]').count())
    pg.reload(); pg.wait_for_timeout(1500); g2=pg.evaluate("S.games.length"); print('after reload games',g2,'view2d',pg.evaluate("S.view2d"),'idb docs',pg.evaluate("(async()=>{const d=await claude.use('db'); return 1})()"))
    print('errs',errs[:5]); b.close()
    bad=[m for m,c in [('xoá trạm',g1==g0-1),('giữ sau tải lại',g2==g1),('không lỗi JS',not errs)] if not c]
    print('KẾT QUẢ:', 'ĐẠT' if not bad else 'LỖI '+', '.join(bad)); sys.exit(1 if bad else 0)
