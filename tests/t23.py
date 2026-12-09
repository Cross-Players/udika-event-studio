import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); fake=open(T+'fakeclaude2.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]; warns=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: warns.append(m.text) if m.type in('warning','error') and ('beach' in m.text or 'park' in m.text) else None)
    pg.add_init_script(fake)
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
    pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(800)
    for k in ['factory','school','beachbay','beachresort','beachcity','beachwild','beach','parkresort','parkkarst','parkforest','parklake','parkcoast','park']:
        pg.evaluate(f"S.site.surround='{k}'; scheduleBuild()"); pg.wait_for_timeout(700)
    print('btns',pg.evaluate("SURR_UI.map(x=>x[0]).join(',')"))
    print('errs',errs[:5]); print('warns',warns[:5]); b.close()
