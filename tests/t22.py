import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); fake=open(T+'fakeclaude2.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script(fake)
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
    pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(800)
    pg.click('[data-tab="lib"]'); pg.click('[data-libcat="udika"]'); pg.wait_for_timeout(200); pg.click('[data-lib="ud_crawlring"]'); pg.wait_for_timeout(600)
    print('props',pg.evaluate("R.props.length"))
    pg.evaluate("""(()=>{ const P=R.props.find(o=>o.userData.iid!==undefined); window.__P=P; THREE.Raycaster=function(){ return {setFromCamera(){}, ray:{intersectPlane(){return true}}, intersectObjects(){ return window.__NOHIT?[]:[{object:window.__P}]; }}; }; bindPointer(R.renderer.domElement); })()""")
    c=pg.locator('#vp canvas').first; bb=c.bounding_box(); pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
    before=pg.evaluate("(()=>{const it=S.items.find(i=>i.id===__P.userData.iid); return it.place?JSON.stringify(it.place.inst[__P.userData.k]||{}):'none'})()")
    print('dbg', pg.evaluate("""(()=>{ const el=R.renderer.domElement; el.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,clientX:600,clientY:400,bubbles:true,cancelable:true})); const it=S.items.find(i=>i.id===__P.userData.iid); return JSON.stringify({place:it.place&&it.place.inst&&it.place.inst[0], sel:R.sel, n:S.items.filter(i=>i.id===__P.userData.iid).length}); })()"""))
    print('same canvas', pg.evaluate("document.querySelector('#vp canvas')===R.renderer.domElement"))
    for i in range(4): pg.evaluate("R.renderer.domElement.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,clientX:600,clientY:400,bubbles:true,cancelable:true}))"); pg.wait_for_timeout(50)
    pg.wait_for_timeout(600)
    after=pg.evaluate("(()=>{const it=S.items.find(i=>i.id===__P.userData.iid); return JSON.stringify(it.place&&it.place.inst[__P.userData.k])})()")
    print('before',before); print('after',after); print('orbit',pg.evaluate("orbit.r"))
    pg.evaluate("window.__NOHIT=true"); r0=pg.evaluate("orbit.r"); pg.mouse.wheel(0,100); pg.wait_for_timeout(100); print('cam zoom', r0, pg.evaluate("orbit.r"))
    print('errs',errs[:5]); b.close()
