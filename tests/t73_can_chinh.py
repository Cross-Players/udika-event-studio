import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 44 (11/12): đặc tả nâng cấp – căn chỉnh 9 kiểu + dàn đều 2 trục cho vật thể chọn nhiều. three r128 thật.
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
    S.games=[];S.items=[];S.project.ground='yard';
    const key=Object.keys(M3).find(k=>udxOfficial&&udxOfficial(k));
    addFromLib(key,0,0); const it=S.items[S.items.length-1];
    const reset=()=>{ it.place.inst=[{x:0,z:0},{x:5,z:2},{x:10,z:-3}]; it.qty=3; it.calc='fixed'; R.sel={id:it.id,k:0}; R.multi=[{id:it.id,k:0},{id:it.id,k:1},{id:it.id,k:2}]; };
    const xs=()=>it.place.inst.map(q=>+(+q.x).toFixed(2)), zs=()=>it.place.inst.map(q=>+(+q.z).toFixed(2));
    const same=a=>a.every(v=>Math.abs(v-a[0])<0.02);
    reset(); udxAlignSel('lx'); out.lx=same(xs())&&Math.abs(xs()[0]-0)<0.05;
    reset(); udxAlignSel('cx'); out.cx=same(xs())&&Math.abs(xs()[0]-5)<0.05;
    reset(); udxAlignSel('rx'); out.rx=same(xs())&&Math.abs(xs()[0]-10)<0.05;
    reset(); udxAlignSel('tz'); out.tz=same(zs())&&Math.abs(zs()[0]-(-3))<0.05;
    reset(); udxAlignSel('mz'); out.mz=same(zs())&&Math.abs(zs()[0]-(-0.33))<0.05;
    reset(); udxAlignSel('bz'); out.bz=same(zs())&&Math.abs(zs()[0]-2)<0.05;
    it.place.inst=[{x:0,z:0},{x:3,z:0},{x:10,z:0}]; R.multi=[{id:it.id,k:0},{id:it.id,k:1},{id:it.id,k:2}]; udxEvenSel('x'); const dx=xs(); out.distx=Math.abs(dx[1]-5)<0.05&&Math.abs(dx[2]-10)<0.05;
    out.fn=typeof udxAlignSel==='function';
    return out; }""")
  check('Có hàm căn chỉnh udxAlignSel', a['fn'], a)
  check('Căn mép trái (lx): các vật về cùng mép trái nhỏ nhất', a['lx'], a)
  check('Căn giữa ngang (cx): các tâm X về trung bình', a['cx'], a)
  check('Căn mép phải (rx): các vật về cùng mép phải lớn nhất', a['rx'], a)
  check('Căn mép trên (tz): các vật về cùng mép trên (Z nhỏ nhất)', a['tz'], a)
  check('Căn giữa dọc (mz): các tâm Z về trung bình', a['mz'], a)
  check('Căn mép dưới (bz): các vật về cùng mép dưới (Z lớn nhất)', a['bz'], a)
  check('Dàn đều ngang (X): khoảng cách giữa các vật bằng nhau', a['distx'], a)
  # nút UI trong khung chọn nhiều
  btn=pg.evaluate("""()=>{ const it=S.items[0]; R.sel={id:it.id,k:0}; R.multi=[{id:it.id,k:0},{id:it.id,k:1}]; try{refreshSel();}catch(e){}
    return document.querySelectorAll('[data-mx3]').length; }""")
  check('Khung chọn nhiều có đủ 8 nút căn chỉnh/dàn đều (data-mx3)', btn>=8, {'btn':btn})
  check('Không lỗi trang', len(errs)==0, errs[:3])
  b.close()
print(f"KẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})")
sys.exit(0 if not bad else 1)
