import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 40 (11/12 01:33): anh "làm sao để người khác không copy paste được". Lớp CẢN copy nhanh (deterrent) – không khoá tuyệt đối (app chạy trong trình duyệt).
#  Yêu cầu: chặn chuột phải/Xem nguồn/Lưu trang/DevTools + bôi đen chép khối lớn; KHÔNG chặn phím tắt của app (Ctrl+Z/Y, Ctrl+C/V/D/G); vẫn chép được trong ô nhập. KD-037.
from playwright.sync_api import sync_playwright
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
  pg=b.new_page(viewport={'width':1200,'height':800}); errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2000)
  src=open(R+'/index.html',encoding='utf-8').read()
  check('Có dòng bản quyền UDIKA ở đầu tệp (ghi rõ không được sao chép)', 'Bản quyền © UDIKA' in src and 'Không sao chép' in src)
  check('Có lớp chặn (__udxGuard) đã chạy', pg.evaluate("()=>!!window.__udxGuard") is True)
  a=pg.evaluate("""()=>{ const fire=(type,init)=>{ const e=new (type==='contextmenu'?MouseEvent:KeyboardEvent)(type,Object.assign({bubbles:true,cancelable:true},init)); document.body.dispatchEvent(e); return e.defaultPrevented; };
    const r={}; r.ctx=fire('contextmenu',{}); r.f12=fire('keydown',{key:'F12'}); r.viewSrc=fire('keydown',{key:'u',ctrlKey:true}); r.save=fire('keydown',{key:'s',ctrlKey:true}); r.dev=fire('keydown',{key:'i',ctrlKey:true,shiftKey:true});
    r.appCopy=fire('keydown',{key:'c',ctrlKey:true}); r.plainG=fire('keydown',{key:'g'}); r.plainV=fire('keydown',{key:'v'}); r.ctrlShiftG=false; /* app dùng Ctrl+Shift+G, guard KHÔNG được chặn thêm */
    // guard chỉ tự chặn 5 tổ hợp trên; các phím khác do app (nếu có) xử lý, guard không đụng
    const inp=document.createElement('input'); document.body.appendChild(inp); inp.focus(); const ce=new MouseEvent('contextmenu',{bubbles:true,cancelable:true}); inp.dispatchEvent(ce); r.inputCtx=ce.defaultPrevented; inp.remove();
    return r; }""")
  check('Chặn chuột phải, F12, Ctrl+U (Xem nguồn), Ctrl+S (Lưu trang), Ctrl+Shift+I (DevTools)', a['ctx'] and a['f12'] and a['viewSrc'] and a['save'] and a['dev'], a)
  check('Guard KHÔNG tự chặn phím của app: Ctrl+C và các phím thường (g, v) không bị guard chặn', not a['appCopy'] and not a['plainG'] and not a['plainV'], a)
  check('Vẫn dùng chuột phải trong ô nhập liệu (không chặn người dùng gõ)', not a['inputCtx'], a)
  check('Không lỗi trang', not errs, errs[:3])
  b.close()
print(f'\n{len(ok)}/{len(ok)+len(bad)} ĐẠT'); sys.exit(1 if bad else 0)
