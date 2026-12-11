import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 44 (11/12): đặc tả nâng cấp GĐ1 – thước đo 2 điểm trên sân (m/cm). three r128 thật.
from playwright.sync_api import sync_playwright
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
  pg=b.new_page(viewport={'width':1200,'height':820}); errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.add_init_script("try{ const u=JSON.parse(localStorage.getItem('teamstage_ui_v2')||'{}'); u.ui='full'; localStorage.setItem('teamstage_ui_v2',JSON.stringify(u)); }catch(e){}")
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2500)
  a=pg.evaluate("""()=>{ const out={};
    out.dist5 = Math.abs(udxMeasureDist(0,0,3,4)-5)<0.001;
    out.drawn = Math.abs(udxMeasureDraw(0,0,3,4)-5)<0.001;
    out.lineInScene = !!(R&&R.scene&&R.scene.children.some(o=>o.type==='Group'&&o.children.some(c=>c.type==='Line')));
    const t0=udxMeasureActive(); udxMeasure(); const t1=udxMeasureActive(); udxMeasure(); const t2=udxMeasureActive();
    out.toggle = (t0===false&&t1===true&&t2===false);
    udxMeasureClear(); out.cleared = !(R.scene.children.some(o=>o.type==='Group'&&o.children.some(c=>c.type==='Line')));
    out.fn=typeof udxMeasure==='function';
    return out; }""")
  check('Đo 2 điểm (0,0)-(3,4) = 5 m', a['dist5'], a)
  check('Vẽ đường đo vào cảnh + trả đúng khoảng cách', a['drawn'] and a['lineInScene'], a)
  check('Bật/tắt chế độ đo đúng', a['toggle'], a)
  check('Xoá đường đo được', a['cleared'], a)
  check('Không lỗi trang', len(errs)==0, errs[:3])
  b.close()
print(f"KẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})")
sys.exit(0 if not bad else 1)
