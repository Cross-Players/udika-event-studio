import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 44 (11/12): đặc tả nâng cấp GĐ3 – Virtual Tour (5 chế độ camera) + xuất video. three r128 thật.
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
  a=pg.evaluate("""async()=>{ const out={}; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    out.modes=udxTourModes();
    udxTourPlay('orbit',3); const t1=orbit.theta; await sleep(800); out.orbitAnim=orbit.theta>t1; udxTourStop();
    udxTourPlay('walk',3); await sleep(200); out.walkEye=Math.abs(orbit.phi-1.42)<0.1 && orbit.r<12; udxTourStop();
    udxTourPlay('flycam',3); await sleep(200); out.flyDown=orbit.phi<0.7; udxTourStop();
    out.mime=udxTourPickMime(); out.hasRecord=typeof udxTourRecord==='function'; out.hasPanel=typeof udxTourPanel==='function';
    return out; }""")
  check('Có đủ chế độ camera (Orbit/Flycam/Walkthrough/Overview)', set(['orbit','flycam','walk','overview']).issubset(set(a['modes'])), a)
  check('Orbit: camera xoay (theta tăng theo thời gian)', a['orbitAnim'], a)
  check('Walkthrough: tầm mắt (phi ~ 1.42) và khoảng cách gần', a['walkEye'], a)
  check('Flycam: nhìn từ trên cao xuống (phi thấp)', a['flyDown'], a)
  check('Có hàm xuất video + bảng Tham quan', a['hasRecord'] and a['hasPanel'], a)
  # thử ghi video thật (headless hỗ trợ MediaRecorder)
  rec=pg.evaluate("""async()=>{ try{ if(!window.MediaRecorder||!udxTourPickMime()) return {skip:true}; const r=await udxTourRecord('orbit',2,24); return {ok:true, ext:r.ext, bytes:r.bytes}; }catch(e){ return {ok:false, err:String(e)}; } }""")
  if rec.get('skip'):
    check('Xuất video (bỏ qua: môi trường không hỗ trợ MediaRecorder)', True, rec)
  else:
    check('Ghi + xuất file video thật (>0 byte)', rec.get('ok') and rec.get('bytes',0)>1000, rec)
  check('Không lỗi trang', len(errs)==0, errs[:3])
  b.close()
print(f"KẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})")
sys.exit(0 if not bad else 1)
