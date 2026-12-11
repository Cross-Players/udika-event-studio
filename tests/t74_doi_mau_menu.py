import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 44 (11/12): đặc tả nâng cấp – Thay thế mẫu (giữ vị trí/góc/kích thước) + menu chuột phải theo ngữ cảnh. three r128 thật.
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
  # --- Thay thế mẫu ---
  a=pg.evaluate("""()=>{ const out={};
    S.games=[];S.items=[];S.project.ground='yard';
    const keys=Object.keys(M3).filter(k=>udxOfficial&&udxOfficial(k));
    const k1=keys[0], k2=keys.find(k=>k!==k1);
    addFromLib(k1,2,3); const it=S.items[S.items.length-1];
    it.place.inst=[{x:2,z:3,ry:0.5,sx:1.2,sz:1.2}]; R.sel={id:it.id,k:0};
    const okr=udxReplaceModel(k2,it.id); const it2=S.items.find(i=>i.id===it.id);
    out.changed= okr && it2.model===k2 && it2.model!==k1;
    out.kept= it2.place.inst[0].x===2 && it2.place.inst[0].z===3 && it2.place.inst[0].ry===0.5 && it2.place.inst[0].sx===1.2;
    out.name= it2.name===M3[k2].n; out.dialog=typeof udxReplaceDialog==='function';
    return out; }""")
  check('Đổi mẫu: model thay đổi sang mẫu mới', a['changed'], a)
  check('Đổi mẫu: giữ nguyên vị trí X/Z, góc xoay, tỷ lệ', a['kept'], a)
  check('Đổi mẫu: cập nhật tên theo mẫu mới; có hộp thoại chọn mẫu', a['name'] and a['dialog'], a)
  # --- Menu chuột phải theo ngữ cảnh ---
  c=pg.evaluate("""()=>{ const out={};
    const it=S.items[0]; it.place.inst=[{x:0,z:0}];
    R.sel={id:it.id,k:0}; R.multi=null; udxCtxShow(100,100);
    let m=document.getElementById('udxCtx'); out.sel1=m?[...m.querySelectorAll('div')].map(d=>d.textContent).filter(t=>t).length:0;
    out.hasReplace=!!(m&&[...m.querySelectorAll('div')].some(d=>/Đổi mẫu/.test(d.textContent)));
    it.place.inst=[{x:0,z:0},{x:3,z:0}]; R.multi=[{id:it.id,k:0},{id:it.id,k:1}]; udxCtxShow(100,100);
    m=document.getElementById('udxCtx'); out.hasGroup=!!(m&&[...m.querySelectorAll('div')].some(d=>/Gom nhóm/.test(d.textContent)));
    out.hasAlign=!!(m&&[...m.querySelectorAll('div')].some(d=>/Căn trái/.test(d.textContent)));
    R.sel=null; R.multi=null; udxCtxShow(100,100);
    m=document.getElementById('udxCtx'); out.emptyAdd=!!(m&&[...m.querySelectorAll('div')].some(d=>/Thêm từ thư viện/.test(d.textContent)));
    out.fn=typeof udxCtxShow==='function';
    return out; }""")
  check('Menu chuột phải: có hàm + hiện khi chọn 1 vật', c['fn'] and c['sel1']>=4, c)
  check('Menu khi chọn 1 vật có "Đổi mẫu"', c['hasReplace'], c)
  check('Menu khi chọn nhiều vật có "Gom nhóm" + "Căn trái"', c['hasGroup'] and c['hasAlign'], c)
  check('Menu khi không chọn gì có "Thêm từ thư viện"', c['emptyAdd'], c)
  check('Không lỗi trang', len(errs)==0, errs[:3])
  b.close()
print(f"KẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})")
sys.exit(0 if not bad else 1)
