import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Kiểm tra lại các lỗi trong báo cáo kiểm tra 25/11: (A) sao lưu ngay sau khi sửa, (B) 2D khi không có WebGL,
# (C) ghi kho thất bại phải báo lỗi, (D) danh sách dự án ghi lỗi rồi ghi lại. Trả mã lỗi ≠ 0 nếu có mục không đạt.
import subprocess,time,sys,json,struct,zlib
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8768'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read()
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
def route(pg,extra=''):
  pg.route('**/*',lambda r: r.fulfill(body=mock+extra,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
def png_alpha_ok(path):
  from PIL import Image
  im=Image.open(path).convert('RGBA'); w,h=im.size; px=im.load()
  vis=sum(1 for x in range(0,w,50) for y in range(0,h,50) if px[x,y][3]>0); return w,h,vis>0
code=1
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    # ---- A. sao lưu ngay sau khi đổi tên ----
    ctx=b.new_context(accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); route(pg)
    pg.goto('http://localhost:8768/index.html'); pg.wait_for_timeout(2500)
    pg.evaluate("S.project.name='Tên cũ'; save();"); pg.wait_for_timeout(1500)
    pg.evaluate("S.tab='project'; saveUI(); render();"); pg.wait_for_timeout(300)
    pg.evaluate("S.project.name='Tên mới ngay'; save();")
    with pg.expect_download(timeout=20000) as dl: pg.click('[data-act="dbexport"]')
    pth=dl.value.path(); j=json.load(open(pth,encoding='utf-8'))
    cur=pg.evaluate("S.cur"); names=[d['data']['project']['name'] for d in j['collections']['projects'] if d['id']==cur]
    check('A. Sao lưu ngay sau khi sửa có tên mới',names==['Tên mới ngay'],names)
    # ---- C. ghi kho thất bại phải báo lỗi (giả lập giao dịch IndexedDB bị huỷ) ----
    r=pg.evaluate("""(async()=>{ const db=await claude.use('db'); const op=IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put=function(){ this.transaction.abort(); return {}; };
        let rejected=false; try{ await db.collection('projects').doc('zz_test').set({a:1}); }catch(e){ rejected=true; }
        IDBObjectStore.prototype.put=op; const g=await db.collection('projects').doc('zz_test').get(); return {rejected, exists:g.exists}; })()""")
    check('C. Ghi kho thất bại → báo lỗi, không có bản ghi ảo',r['rejected'] and not r['exists'],r)
    r=pg.evaluate("""(async()=>{ const op=IDBObjectStore.prototype.put; IDBObjectStore.prototype.put=function(){ this.transaction.abort(); return {}; };
        S.project.name='Thử lỗi ghi'; save(); await new Promise(r=>setTimeout(r,1500)); const st=document.getElementById('hdSave').textContent; IDBObjectStore.prototype.put=op; return st; })()""")
    check('C. Trạng thái lưu hiện lỗi khi ghi thất bại','Lỗi' in r or 'lỗi' in r,r)
    pg.wait_for_timeout(3500)
    st=pg.evaluate("document.getElementById('hdSave').textContent")
    check('C. Ghi lại thành công sau khi hết lỗi','Đã lưu' in st,st)
    # ---- D. danh sách dự án: lần ghi lỗi được ghi lại ----
    r=pg.evaluate("""(()=>{ const os=Storage.prototype.setItem; let fail=true; Storage.prototype.setItem=function(k,v){ if(fail&&k.endsWith(':idx')){ fail=false; throw new DOMException('full','QuotaExceededError'); } return os.call(this,k,v); };
        const id='zzidx'+Date.now(); PJ[id]={...snapshotProject(),updatedAt:Date.now()}; saveLocal(); const after1=JSON.parse(localStorage.getItem(LKEY+':idx')).includes(id);
        saveLocal(); const after2=JSON.parse(localStorage.getItem(LKEY+':idx')).includes(id); Storage.prototype.setItem=os; delete PJ[id]; saveLocal(); return {after1,after2}; })()""")
    check('D. Danh sách dự án ghi lỗi → lần sau ghi lại',(not r['after1']) and r['after2'],r)
    real=[e for e in errs if 'length is not a function' not in e and 'non-finite' not in e]
    check('Không lỗi JavaScript (A, C, D)',not real,real[:3])
    ctx.close()
    # ---- B. không có WebGL: mặt bằng 2D vẫn vẽ được, xuất PNG không trống ----
    ctx=b.new_context(accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    route(pg,";THREE.WebGLRenderer=function(){ throw new Error('Error creating WebGL context.'); };")
    pg.goto('http://localhost:8768/index.html'); pg.wait_for_timeout(2500)
    msg=pg.evaluate("(document.querySelector('#vp .nofx')||{}).textContent||''")
    check('B. Báo rõ khi không có WebGL','WebGL' in msg,msg[:60])
    pg.evaluate("applyProject('bv73hff0e'); S.mode='day'; render(); setView2d('2d');"); pg.wait_for_timeout(500)
    n=pg.evaluate("PLAN.items?PLAN.items.length:0")
    check('B. Mặt bằng 2D có nội dung khi không có 3D',n>0,n)
    with pg.expect_download(timeout=20000) as dl: pg.evaluate("plan2dPNG()")
    w,h,has=png_alpha_ok(dl.value.path())
    check('B. File PNG mặt bằng không trống',has,(w,h))
    real=[e for e in errs if 'length is not a function' not in e and 'non-finite' not in e]
    check('Không lỗi JavaScript (B)',not real,real[:3])
    b.close()
  code=1 if bad else 0
finally: srv.terminate()
print(f'\nKẾT QUẢ: {len(ok)} đạt, {len(bad)} lỗi'); sys.exit(code if ok else 1)
