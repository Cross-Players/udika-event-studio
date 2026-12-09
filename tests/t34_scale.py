import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đo kiến trúc lưu trữ hiện tại với 100 / 1.000 / 10.000 / 100.000 dự án (chỉ phần dữ liệu, CPU máy chạy thử, three.js giả).
# Mỗi lần: trình duyệt mới, nạp sẵn N dự án vào kho IndexedDB cục bộ, mở ứng dụng, đo thời gian tới khi thao tác được,
# bộ nhớ JS, dung lượng localStorage, có lưu được không.
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
PORT=8776
srv=subprocess.Popen(['python3','-m','http.server',str(PORT)],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read()
URL=f'http://localhost:{PORT}/index.html'
NS=[int(x) for x in (sys.argv[1:] or ['100','1000','10000','100000'])]
def route(pg):
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
res=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox','--enable-precise-memory-info'])
    # 1. lấy một dự án mẫu thực tế (dự án bãi biển + 50 đạo cụ đặt tự do)
    ctx=b.new_context(); pg=ctx.new_page(); route(pg); pg.goto(URL); pg.wait_for_timeout(2500)
    sample=pg.evaluate("""(()=>{ const keys=Object.keys(M3).filter(k=>!M3[k].custom).slice(0,20); const {w,d}=S.site;
      for(let i=0;i<50;i++){ const key=keys[i%20]; const it={id:'s'+i,name:M3[key].n,spec:'',qty:1,unit:'cái',calc:'fixed',area:'Chung',model:key,owner:'',note:'',done:false,src:''}; it.place={mode:'day',inst:makeInst(it,(i%8)*4-14,Math.floor(i/8)*4-12)}; S.items.push(it); }
      return JSON.stringify(snapshotProject()); })()""")
    ctx.close(); print('dự án mẫu', len(sample), 'ký tự')
    for N in NS:
      ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
      route(pg)
      # trang trống cùng nguồn để nạp dữ liệu trước khi ứng dụng chạy
      pg.goto(f'http://localhost:{PORT}/tests/qa.png')
      t0=time.time()
      pg.evaluate("""async ([N,s])=>{ const db=await new Promise((res,rej)=>{ const r=indexedDB.open('udika_local_db',1); r.onupgradeneeded=()=>r.result.createObjectStore('docs'); r.onsuccess=()=>res(r.result); r.onerror=rej; });
        const base=JSON.parse(s); const SEP='\\u0001'; let i=0; while(i<N){ await new Promise((res,rej)=>{ const tx=db.transaction('docs','readwrite'), st=tx.objectStore('docs'); for(let k=0;k<5000&&i<N;k++,i++){ const d={...base,project:{...base.project,name:'Dự án '+i},updatedAt:1700000000000+i}; st.put(d,'projects'+SEP+'p'+i); } tx.oncomplete=res; tx.onerror=rej; }); } db.close(); }""",[N,sample])
      seed=time.time()-t0
      t0=time.time(); pg.goto(URL)
      # sẵn sàng: đã nhận ảnh chụp dự án từ kho + giao diện vẽ xong
      ok=True
      try: pg.wait_for_function("typeof dbStatus!=='undefined' && (dbStatus==='saved'||dbStatus==='localerr'||dbStatus==='error'||dbStatus==='quota') && Object.keys(PJ).length>=%d"%min(N,N), timeout=600000, polling=200)
      except Exception as e: ok=False
      ready=time.time()-t0
      pg.wait_for_timeout(1500)
      m=pg.evaluate("""(()=>({pj:Object.keys(PJ).length,status:dbStatus,heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,
        lsMB:+(Object.keys(localStorage).reduce((s,k)=>s+k.length+(localStorage.getItem(k)||'').length,0)*2/1048576).toFixed(2),
        lsProjects:Object.keys(localStorage).filter(k=>k.includes(':p:')).length, hd:(document.querySelector('#hdSave')||{}).textContent}))()""")
      # mở một dự án khác (đổi dự án)
      t1=time.time(); pg.evaluate("(()=>{ const ids=Object.keys(PJ); const id=ids[Math.floor(ids.length/2)]; S.cur=id; applyProject(id); render(); })()"); sw=time.time()-t1
      # danh sách dự án (tab Dự án)
      t1=time.time(); pg.evaluate("S.tab='project'; render()"); lst=time.time()-t1
      # một lần sửa → lưu
      t1=time.time(); pg.evaluate("S.project.name+=' *'; save(false); saveLocal();"); sv=time.time()-t1
      dom=pg.evaluate("document.getElementsByTagName('*').length")
      r=dict(N=N,nap_du_lieu_s=round(seed,1),mo_ung_dung_s=round(ready,2),xong=ok,doi_du_an_ms=round(sw*1000),ve_danh_sach_ms=round(lst*1000),luu_ms=round(sv*1000),dom=dom,loi=errs[:2],**m)
      print(json.dumps(r,ensure_ascii=False)); res.append(r); ctx.close()
    b.close()
finally:
  srv.terminate()
open('/tmp/t34.json','w').write(json.dumps(res,ensure_ascii=False))
