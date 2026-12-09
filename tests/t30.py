import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Độ bền khi dùng thương mại: (1) mạng chặn CDN thư viện 3D, (2) chèn mã qua chữ người dùng nhập,
# (3) file sao lưu hỏng / dự án sai kiểu dữ liệu, (4) hai tab cùng sửa một dự án. Trả mã lỗi ≠ 0 nếu có mục không đạt.
import subprocess,time,sys,json,tempfile
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8770'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
def route3(pg): pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
URL='http://localhost:8770/index.html'
code=1
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    # 1. Không tải được Three.js (mọi CDN bị chặn)
    ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_())
    pg.goto(URL); pg.wait_for_timeout(2500)
    tabs=pg.evaluate("[...document.querySelectorAll('nav [data-tab]')].map(b=>b.dataset.tab)")
    for t in tabs: pg.click(f'nav [data-tab="{t}"]'); pg.wait_for_timeout(300)
    pg.evaluate("S.tab='lib'; render()"); pg.wait_for_timeout(300); n0=pg.evaluate("S.items.length")
    # 19:36: kho mặc định ẩn mẫu chưa kiểm định → lấy thẻ đang hiện
    k=pg.evaluate("[...document.querySelectorAll('[data-lib]')].find(e=>e.offsetParent!==null).dataset.lib"); pg.click(f'[data-lib="{k}"]'); pg.wait_for_timeout(300)
    msg=pg.evaluate("document.querySelector('#vp').innerText")
    check('Mất CDN 3D: đủ 5 tab, vẫn thêm đạo cụ, có thông báo, không lỗi JS',len(tabs)==5 and pg.evaluate("S.items.length")==n0+1 and 'thư viện 3D' in msg and not errs,(len(tabs),errs[:2]))
    ctx.close()
    # 2. Chèn mã HTML qua chữ người dùng nhập
    ctx=b.new_context(accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); route3(pg)
    pg.goto(URL); pg.wait_for_timeout(2500)
    X='<img src=x onerror="window.__x=1">"\'><svg onload="window.__x=1">'
    pg.evaluate("X=>{ S.project.name=X; S.project.client=X; S.project.place=X; S.items.forEach(i=>{ i.name=X; i.note=X; i.spec=X; i.unit=X; i.owner=X; i.area=X; }); S.teams.names=S.teams.names.map(()=>X); save(); }",X)
    for t in ['project','site','lib','games','props']: pg.evaluate(f"S.tab='{t}'; render()"); pg.wait_for_timeout(300)
    pg.evaluate("S.mode='night'; render()"); pg.wait_for_timeout(400)
    check('Tên/ghi chú chứa mã HTML không chạy được',not pg.evaluate("window.__x||0") and not errs,errs[:2])
    # 3. File sao lưu hỏng và dự án sai kiểu dữ liệu
    broken={'collections':{'projects':[{'id':'bad1','data':{'project':None,'site':{'w':'abc','d':-5},'stage':7,'seat':'x','teams':'nhiều','games':['khongco',5],'positions':[],'items':[None,5,{'name':123,'qty':'NaN','place':{'inst':'sai'}},{'id':'ok1','name':'Ghế','qty':3,'model':'chair','place':{'mode':'day','inst':[{'x':1,'z':2},{'x':'a'}]}}],'fx':None,'updatedAt':9e12}},{'id':5},None],'models':'sai'}}
    f=tempfile.NamedTemporaryFile('w',suffix='.json',delete=False); json.dump(broken,f); f.close()
    g=tempfile.NamedTemporaryFile('w',suffix='.json',delete=False); g.write('{khong phai json'); g.close()
    pg.evaluate("S.tab='project'; render()"); pg.wait_for_timeout(300)
    pg.set_input_files('#dbimport',g.name); pg.wait_for_timeout(600)
    t=pg.evaluate("(document.querySelector('.modal')||{}).innerText||''")
    check('File không phải JSON: báo lỗi rõ ràng','Không đọc được' in t,t[:60])
    pg.evaluate("document.querySelectorAll('.modal').forEach(m=>m.remove())")
    pg.set_input_files('#dbimport',f.name); pg.wait_for_timeout(600)
    pg.click('.modal .btn.pri'); pg.wait_for_timeout(2500)
    pg.wait_for_timeout(2500)
    r=pg.evaluate("""()=>{ const has=!!PJ.bad1; if(!has) return {has}; S.cur='bad1'; applyProject('bad1'); render(); scheduleBuild(); return {has, w:S.site.w, d:S.site.d, name:S.project.name, items:S.items.length, inst:S.items.find(i=>i.id==='ok1').place.inst.length, teams:S.teams.count, games:S.games}; }""")
    pg.wait_for_timeout(800)
    for t in ['project','site','games','props']: pg.evaluate(f"S.tab='{t}'; render()"); pg.wait_for_timeout(250)
    check('Dự án hỏng trong file sao lưu: tự sửa, mở được, không lỗi JS',r.get('has') and r['w']==50 and r['d']==5 and r['items']==2 and r['inst']==1 and r['games']==[] and r['teams']==6 and not errs,(r,errs[:3]))
    ctx.close()
    # 4. Hai tab cùng sửa một dự án
    ctx=b.new_context(); a=ctx.new_page(); route3(a); errs=[]; a.on('pageerror',lambda e:errs.append(str(e)))
    a.goto(URL); a.wait_for_timeout(2500); cur=a.evaluate("S.cur")
    c=ctx.new_page(); route3(c); c.on('pageerror',lambda e:errs.append(str(e))); c.goto(URL); c.wait_for_timeout(2500)
    same=c.evaluate("S.cur")==cur
    a.evaluate("S.project.client='Sửa ở tab A'; save();"); a.wait_for_timeout(1200)
    r1=c.evaluate("S.project.client")
    c.evaluate("S.items[0].qty=77; save();"); c.wait_for_timeout(1200)
    r2=a.evaluate("({c:S.project.client,q:S.items[0].qty})")
    check('Hai tab: thay đổi tab này hiện ngay ở tab kia, không mất dữ liệu',same and r1=='Sửa ở tab A' and r2['c']=='Sửa ở tab A' and r2['q']==77 and not errs,(same,r1,r2,errs[:2]))
    b.close()
  code=0 if not bad else 1
finally:
  srv.terminate()
print(f'KẾT QUẢ: {len(ok)} đạt, {len(bad)} lỗi'); sys.exit(code)
