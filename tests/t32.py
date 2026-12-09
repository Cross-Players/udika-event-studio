import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Quy trình đạo cụ mới trong "Kho của tôi": ghép khối, sửa, nhập file 3D, đặt lên mặt bằng, tải lại trang, xoá, sao lưu/khôi phục.
# Chạy như bản web độc lập (kho IndexedDB trên máy). Trình đọc glTF được thay bằng bản giả (THREE giả không đọc được file thật).
import subprocess,time,sys,json,tempfile
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8772'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read(); ok=[]; bad=[]
FAKE_GLTF="THREE.GLTFLoader=function(){}; THREE.GLTFLoader.prototype.parse=function(buf,p,ok,err){ const u=new Uint8Array(buf); if(u[0]!==0x67) return err(new Error('bad')); const g=new THREE.Group(); const m=new THREE.Mesh(new THREE.BoxGeometry(2,1,1),new THREE.MeshStandardMaterial()); g.add(m); ok({scene:g,scenes:[g]}); };"
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
def route(pg):
  pg.route('**/*',lambda r: r.fulfill(body=(FAKE_GLTF if 'GLTFLoader' in r.request.url else mock),content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
URL='http://localhost:8772/index.html'
code=1
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox']); ctx=b.new_context(accept_downloads=True); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    route(pg); pg.goto(URL); pg.wait_for_timeout(2500)
    # 1. Ghép khối: tạo mẫu mới
    pg.evaluate("S.tab='lib'; render()"); pg.wait_for_timeout(300)
    pg.click('[data-act="umnew"] >> nth=0'); pg.wait_for_timeout(400)
    pg.fill('#ed_name','Cổng thử nghiệm 4 m')
    pg.click('[data-act="padd"]'); pg.wait_for_timeout(200)
    pg.fill('[data-pf="1|w"]','4'); pg.dispatch_event('[data-pf="1|w"]','input'); pg.dispatch_event('[data-pf="1|w"]','change')
    pg.click('[data-act="edsave"]'); pg.wait_for_timeout(1200)
    r=pg.evaluate("(()=>{ const ids=Object.keys(UM).filter(k=>UM[k].name==='Cổng thử nghiệm 4 m'); const id=ids[0]; return {n:ids.length, id, parts:id?UM[id].parts.length:0, w:id?UM[id].parts[1].w:null, inLib:!!document.querySelector('[data-lib=\"u_'+id+'\"]')||!!M3['u_'+id]}; })()")
    check('Ghép khối: lưu mẫu 2 khối vào Kho của tôi',r['n']==1 and r['parts']==2 and str(r['w'])=='4' and r['inLib'],r)
    uid=r['id']
    # 2. Đặt lên mặt bằng
    pg.evaluate(f"addFromLib('u_{uid}',3,4)"); pg.wait_for_timeout(800)
    r=pg.evaluate(f"(()=>{{ const it=S.items.find(i=>i.model==='u_{uid}'); return {{placed:!!(it&&it.place), inScene:R.props.some(o=>it&&o.userData.iid===it.id)}}; }})()")
    check('Đặt mẫu mới lên mặt bằng',r['placed'] and r['inScene'],r)
    # 3. Sửa mẫu: đổi rộng khối, đạo cụ đã đặt cập nhật
    v0=pg.evaluate(f"thumbVer('u_{uid}')")
    pg.evaluate(f"partsEditor('{uid}')"); pg.wait_for_timeout(400)
    pg.fill('[data-pf="1|w"]','6'); pg.dispatch_event('[data-pf="1|w"]','input'); pg.dispatch_event('[data-pf="1|w"]','change')
    pg.click('[data-act="edsave"]'); pg.wait_for_timeout(1200)
    r=pg.evaluate(f"(()=>{{ const it=S.items.find(i=>i.model==='u_{uid}'); return {{w:UM['{uid}'].parts[1].w, v1:thumbVer('u_{uid}'), inScene:R.props.some(o=>it&&o.userData.iid===it.id), one:Object.values(UM).filter(d=>d.name==='Cổng thử nghiệm 4 m').length}}; }})()")
    check('Sửa mẫu: lưu đè đúng mẫu, ảnh nhỏ đổi phiên bản, đạo cụ trên mặt bằng vẫn còn',str(r['w'])=='6' and r['v1']!=v0 and r['inScene'] and r['one']==1,(v0,r))
    # 4. Nhập file 3D (.glb)
    f=tempfile.NamedTemporaryFile('wb',suffix='.glb',delete=False); f.write(b'glTF'+bytes(600000)); f.close()
    g=tempfile.NamedTemporaryFile('wb',suffix='.glb',delete=False); g.write(b'xxxx'+bytes(100)); g.close()
    pg.evaluate("S.tab='lib'; render()"); pg.wait_for_timeout(300); pg.click('[data-act="umimport"] >> nth=0'); pg.wait_for_timeout(300)
    pg.evaluate("()=>{"+FAKE_GLTF+"}")
    pg.set_input_files('#imp_file',g.name); pg.wait_for_timeout(800)
    bad_msg=pg.evaluate("$('#m_err').textContent")
    check('Nhập file hỏng: báo lỗi, không lưu',bool(bad_msg) and pg.evaluate("$('#imp_save').disabled"),bad_msg[:60])
    pg.set_input_files('#imp_file',f.name); pg.wait_for_timeout(1000)
    pg.fill('#imp_name','Sân khấu nhập file'); pg.fill('#imp_w','8'); pg.dispatch_event('#imp_w','change')
    pg.click('#imp_save'); pg.wait_for_timeout(2500)
    r=pg.evaluate("(()=>{ const id=Object.keys(UM).find(k=>UM[k].name==='Sân khấu nhập file'); const d=id&&UM[id]; return {id, kind:d&&d.kind, scale:d&&d.scale, chunks:d&&d.chunks, scene:!!(id&&GLB[id]&&GLB[id].scene)}; })()")
    check('Nhập file 3D: lưu vào kho, co giãn theo rộng thật, chia khối dữ liệu',r['kind']=='file' and r['scale']>0 and r['chunks']>=4 and r['scene'],r)
    fid=r['id']
    pg.evaluate(f"addFromLib('u_{fid}',-5,2)"); pg.wait_for_timeout(800)
    pg.evaluate("flushNow&&flushNow()"); pg.wait_for_timeout(1500)
    # 5. Tải lại trang: cả hai mẫu còn, file 3D đọc lại từ kho
    pg.reload(); pg.wait_for_timeout(3500); pg.evaluate("()=>{"+FAKE_GLTF+"}")
    r=pg.evaluate(f"(()=>{{ return {{parts:!!UM['{uid}'], file:!!UM['{fid}'], m3:!!M3['u_{uid}']&&!!M3['u_{fid}'], items:S.items.filter(i=>i.model==='u_{uid}'||i.model==='u_{fid}').length }}; }})()")
    pg.evaluate(f"delete GLB['{fid}']; loadGLB('{fid}')"); pg.wait_for_timeout(1500)
    r['glb']=pg.evaluate(f"!!(GLB['{fid}']&&GLB['{fid}'].scene)")
    check('Tải lại trang: 2 mẫu và 2 đạo cụ còn nguyên, file 3D đọc lại được',r['parts'] and r['file'] and r['m3'] and r['items']==2 and r['glb'],r)
    # 5b. Sửa mẫu file 3D: đổi tên và chiều rộng thật, không nhập lại file
    s0=pg.evaluate(f"UM['{fid}'].scale"); mv0=pg.evaluate(f"MODV['u_{fid}']||0")
    pg.evaluate("S.tab='lib'; render()"); pg.wait_for_timeout(300)
    pg.evaluate(f"document.querySelector('[data-umedit=\"{fid}\"]').click()"); pg.wait_for_timeout(800)
    pg.fill('#fm_name','Sân khấu nhập file (đã sửa)'); pg.fill('#fm_w','4'); pg.click('[data-act="fmsave"]'); pg.wait_for_timeout(1200)
    r=pg.evaluate(f"({{name:UM['{fid}'].name, scale:UM['{fid}'].scale, mv:MODV['u_{fid}']||0, chunks:UM['{fid}'].chunks}})")
    check('Sửa mẫu file 3D: đổi tên + rộng 8 m → 4 m (tỉ lệ còn một nửa), đạo cụ đã đặt cập nhật, dữ liệu file giữ nguyên',r['name']=='Sân khấu nhập file (đã sửa)' and abs(r['scale']-s0/2)<1e-6 and r['mv']>mv0 and r['chunks']>=4,(s0,r))
    # 5c. Mẫu thêm bằng mã (defM) mà chưa xếp nhóm vẫn hiện trong nhóm "Khác"
    r=pg.evaluate("(()=>{ defM('zz_mau_moi','Mẫu mới thêm bằng mã',['mau moi'],(g,h)=>h.box(1,1,1,0x2ec4a6,0,.5,0)); const c=libCats().find(x=>x[0]==='other'); return c[2].includes('zz_mau_moi'); })()")
    check('Mẫu mới thêm bằng mã chưa xếp nhóm vẫn hiện trong nhóm "Khác"',r,r)
    # 6. Sao lưu có mẫu tự tạo + dữ liệu file 3D
    pg.evaluate("S.tab='project'; render()"); pg.wait_for_timeout(300)
    with pg.expect_download(timeout=20000) as dl: pg.click('[data-act="dbexport"]')
    j=json.load(open(dl.value.path(),encoding='utf-8')); cols=j['collections']
    nm=[d['id'] for d in cols.get('models',[])]; nf=[d['id'] for d in cols.get('modelfiles',[]) if d['id'].startswith(fid)]
    check('Sao lưu chứa mẫu ghép khối, mẫu file và dữ liệu file',uid in nm and fid in nm and len(nf)>=4,(len(nm),len(nf)))
    bk=tempfile.NamedTemporaryFile('w',suffix='.json',delete=False); json.dump(j,bk); bk.close()
    # 6b. Tab thứ hai thấy mẫu mới ngay, không cần tải lại
    pB=ctx.new_page(); route(pB); pB.on('pageerror',lambda e:errs.append('B '+str(e))); pB.goto(URL); pB.wait_for_timeout(3000); pB.evaluate("()=>{"+FAKE_GLTF+"}")
    pg.evaluate("S.tab='lib'; render()"); pg.click('[data-act="umnew"] >> nth=0'); pg.wait_for_timeout(300); pg.fill('#ed_name','Mẫu từ tab A'); pg.click('[data-act="edsave"]'); pg.wait_for_timeout(1500)
    r=pB.evaluate("(()=>{ const id=Object.keys(UM).find(k=>UM[k].name==='Mẫu từ tab A'); return {seen:!!id, m3:!!(id&&M3['u_'+id])}; })()")
    check('Tab thứ hai thấy mẫu vừa tạo ở tab kia, không cần tải lại',r['seen'] and r['m3'],r)
    pB.close()
    # 7. Xoá mẫu: đạo cụ chuyển về mô hình theo tên, không lỗi
    pg.evaluate("S.tab='lib'; render()"); pg.wait_for_timeout(300)
    pg.evaluate(f"document.querySelector('[data-umdel=\"{uid}\"]')?document.querySelector('[data-umdel=\"{uid}\"]').click():null"); pg.wait_for_timeout(300)
    has_btn=pg.evaluate("!!document.querySelector('[data-act=\"umdelok\"]')")
    if has_btn: pg.click('[data-act="umdelok"]')
    else: pg.evaluate(f"deleteUM('{uid}')")
    pg.wait_for_timeout(1200)
    r=pg.evaluate(f"(()=>{{ const it=S.items.find(i=>i.name==='Cổng thử nghiệm 4 m'); return {{gone:!UM['{uid}']&&!M3['u_{uid}'], model:it&&it.model, inScene:it&&R.props.some(o=>o.userData.iid===it.id)}}; }})()")
    check('Xoá mẫu: đạo cụ đang dùng vẫn hiện (mô hình theo tên), không lỗi',r['gone'] and r['model']=='' and r['inScene'],(has_btn,r))
    # 8. Khôi phục từ sao lưu ở máy khác (ngữ cảnh mới)
    ctx2=b.new_context(); p2=ctx2.new_page(); route(p2); p2.on('pageerror',lambda e:errs.append('p2 '+str(e)))
    p2.goto(URL); p2.wait_for_timeout(2500); p2.evaluate("S.tab='project'; render()"); p2.wait_for_timeout(300)
    p2.set_input_files('#dbimport',bk.name); p2.wait_for_timeout(600); p2.click('.modal .btn.pri'); p2.wait_for_timeout(4500); p2.evaluate("()=>{"+FAKE_GLTF+"}")
    r=p2.evaluate(f"(()=>{{ return {{parts:!!UM['{uid}'], file:!!UM['{fid}']}}; }})()")
    p2.evaluate(f"delete GLB['{fid}']; loadGLB('{fid}')"); p2.wait_for_timeout(1500); r['glb']=p2.evaluate(f"!!(GLB['{fid}']&&GLB['{fid}'].scene)")
    check('Khôi phục ở máy khác: có lại 2 mẫu, file 3D đọc được',r['parts'] and r['file'] and r['glb'],r)
    check('Không có lỗi JavaScript',not errs,errs[:3])
    b.close()
  code=0 if not bad else 1
finally:
  srv.terminate()
print(f'KẾT QUẢ: {len(ok)} đạt, {len(bad)} lỗi'); sys.exit(code)
