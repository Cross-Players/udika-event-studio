import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); fake=open(T+'fakeclaude2.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(fake)
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
    pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(800)
    pg.evaluate("openCard('ud_crawlring')") if pg.evaluate("typeof openCard")=='function' else print('no openCard', pg.evaluate("Object.keys(window).filter(k=>/card/i.test(k))"))
    pg.wait_for_timeout(400)
    print('qa selects',pg.locator('[data-qa]').count())
    pg.select_option('[data-qa="shape"]','ok'); pg.select_option('[data-qa="color"]','bad'); pg.fill('#c_qanote','tay cầm thiếu đường may')
    pg.select_option('#c_status','verified'); pg.wait_for_timeout(100); print('warn:',pg.inner_text('#c_stwarn'))
    pg.click('[data-act="cardsave"]'); pg.wait_for_timeout(500)
    print('meta',pg.evaluate("JSON.stringify({s:lm('ud_crawlring').status,qa:lm('ud_crawlring').qa,n:lm('ud_crawlring').qaNote})"))
    pg.evaluate("openStudio('ud_crawlring')"); pg.wait_for_timeout(400)
    print('studio qa:',pg.inner_text('.modal p >> nth=1')[:160]); print('s6 btn',pg.locator('[data-act="s6"]').count())
    pg.screenshot(path='qa.png')
    print('errs',errs[:5]); b.close()
