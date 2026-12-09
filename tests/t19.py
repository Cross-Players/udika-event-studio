import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
import sys
from playwright.sync_api import sync_playwright
cat=sys.argv[1]; pre=sys.argv[2]
mock=open(T+'mock.js').read(); fake=open(T+'fakeclaude2.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(fake)
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
    pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(800)
    pg.click('[data-tab="lib"]'); pg.click(f'[data-libcat="{cat}"]'); pg.wait_for_timeout(300)
    ks=pg.evaluate("p=>[...document.querySelectorAll('[data-lib]')].map(e=>e.dataset.lib).filter(k=>k.startsWith(p))",pre); print(cat,len(ks))
    for k in ks: pg.click(f'[data-lib="{k}"]'); pg.wait_for_timeout(30)
    pg.click('[data-tab="site"]'); pg.wait_for_timeout(500)
    n_items=pg.evaluate("S.items.length"); print('items',n_items,'models',pg.evaluate("Object.keys(M3).length"))
    real=[e for e in errs if 'length is not a function' not in e and 'non-finite' not in e]
    print('errs',real[:5]); b.close()
    import sys as _s; ok=not real and n_items>=len(ks); print('KẾT QUẢ:', 'ĐẠT' if ok else 'LỖI'); _s.exit(0 if ok else 1)
