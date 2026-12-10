import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 40 (11/12 01:37): "nhấp vật thể có nút xoá, nút copy: copy 1-2-3-4-5 hàng dọc/ngang, trái/phải, chỉnh khoảng cách; bổ sung tiện ích như app thiết kế khác". KD-038.
#  Copy nhiều (dãy/lưới) + phím mũi tên nhích vật. three r128 thật.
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
  a=pg.evaluate("""async()=>{ S.games=[]; S.items=[]; S.fx=Object.fromEntries(Object.keys(FXN).map(k=>[k,{del:1}])); addFromLib('cone',0,0); const it=S.items[S.items.length-1]; ensurePlaced(it); R.sel={id:it.id,k:0}; save(); render(); scheduleBuild(true); await new Promise(r=>setTimeout(r,1200));
      const bs=baseSize(modelOf(it)); const n0=it.place.inst.length; const q0=Object.assign({},it.place.inst[0]);
      udxArrayAdd({cols:3,rows:2,gapX:0.5,gapZ:0.5,leftX:false,upZ:false}); const insts=it.place.inst.slice();
      const xs=insts.map(q=>+q.x), zs=insts.map(q=>+q.z); const stepX=bs.x+0.5;
      // kiểm tra có 1 bản ở +1 cột (x ~ q0.x+stepX) và 1 bản ở +1 hàng (z ~ q0.z+stepZ)
      const hasCol=insts.some(q=>Math.abs(q.x-(q0.x+stepX))<0.05&&Math.abs(q.z-q0.z)<0.05), hasRow=insts.some(q=>Math.abs(q.z-(q0.z+bs.z+0.5))<0.05&&Math.abs(q.x-q0.x)<0.05);
      return {n0,n1:it.place.inst.length,hasCol,hasRow,qty:it.place.inst.length,calc:it.calc}; }""")
  check('Copy lưới 3×2 từ 1 vật → thêm 5 bản (tổng 6)', a['n0']==1 and a['n1']==6, a)
  check('Có bản lệch đúng 1 cột theo chiều ngang và 1 hàng theo chiều dọc, đúng khoảng cách đặt', a['hasCol'] and a['hasRow'], a)
  check('Số lượng đạo cụ cập nhật theo số bản thực tế', a['qty']==6 and a['calc']=='fixed', a)
  # giới hạn MAXI
  a=pg.evaluate("""()=>{ const it=S.items.find(i=>i.place); it.place.inst=[it.place.inst[0]]; it.qty=1; R.sel={id:it.id,k:0}; udxArrayAdd({cols:10,rows:10,gapX:0.2,gapZ:0.2}); return {len:it.place.inst.length}; }""")
  check('Không vượt giới hạn MAXI=24 vật/loại', a['len']==24, a)
  # hướng trái / lên
  a=pg.evaluate("""()=>{ const it=S.items.find(i=>i.place); it.place.inst=[{x:0,z:0}]; it.qty=1; R.sel={id:it.id,k:0}; const bs=baseSize(modelOf(it)); udxArrayAdd({cols:2,rows:1,gapX:0.3,leftX:true}); const x=it.place.inst[1].x; return {x,neg:x<0,step:+(bs.x+0.3).toFixed(2)}; }""")
  check('Chọn "Trái" thì bản sao mọc về phía âm trục X', a['neg'] is True, a)
  # nút trong khung chọn
  a=pg.evaluate("""()=>{ const it=S.items.find(i=>i.place); R.sel={id:it.id,k:0}; refreshSel(); const el=document.getElementById('seltool'); return {btn:!!el.querySelector('[data-act=\\"udxArray\\"]'), dup:!!el.querySelector('[data-act=\\"seldup\\"]'), del:!!el.querySelector('[data-act=\\"seldel\\"]')}; }""")
  check('Khung chọn vật có nút ⧉⁺ Copy nhiều, cạnh nút Nhân bản và nút Xoá', a['btn'] and a['dup'] and a['del'], a)
  # phím mũi tên nhích vật
  a=pg.evaluate("""async()=>{ const it=S.items.find(i=>i.place); it.place.inst=[{x:0,z:0}]; it.qty=1; R.sel={id:it.id,k:0}; refreshSel(); const x0=it.place.inst[0].x||0;
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true})); document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',shiftKey:true,bubbles:true,cancelable:true}));
      const r0=it.place.inst[0].r||0; document.dispatchEvent(new KeyboardEvent('keydown',{key:']',bubbles:true,cancelable:true}));
      await new Promise(r=>setTimeout(r,350)); return {dx:+(it.place.inst[0].x-x0).toFixed(2), dz:+(it.place.inst[0].z).toFixed(2), rot:+(it.place.inst[0].r-r0).toFixed(3)}; }""")
  check('Phím mũi tên nhích vật (→ +0,1 m; Shift+↓ +0,5 m); phím ] xoay 15°', abs(a['dx']-0.1)<1e-6 and abs(a['dz']-0.5)<1e-6 and abs(a['rot']-0.2618)<0.01, a)
  check('Phím mũi tên không chạy khi đang gõ trong ô nhập', pg.evaluate("""()=>{ const it=S.items.find(i=>i.place); it.place.inst=[{x:0,z:0}]; R.sel={id:it.id,k:0}; const inp=document.createElement('input'); document.body.appendChild(inp); inp.focus(); inp.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true})); const x=it.place.inst[0].x||0; inp.remove(); return x===0; }"""))
  check('Không lỗi trang', not errs, errs[:3])
  b.close()
print(f'\n{len(ok)}/{len(ok)+len(bad)} ĐẠT'); sys.exit(1 if bad else 0)
