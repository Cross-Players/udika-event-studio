import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
    pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1000)
    pg.click('[data-tab="lib"]'); pg.wait_for_timeout(300)
    print('models',pg.evaluate("Object.keys(M3).length"),'tabs',pg.locator('[data-tab]').count(),'errs',errs[:3]); b.close()
