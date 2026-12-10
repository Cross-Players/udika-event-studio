import sys, os, json
from datetime import datetime
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 09/12 11:44: "kho đồ đạo cụ ở studio xấu hơn ảnh bên kia" – nhiều ô trống (cổng "We are Family!", vũ trụ, WELCOME…).
# Nguyên nhân: ảnh ô chụp ngay khi ảnh in trên đạo cụ (TextureLoader) chưa tải xong → đạo cụ đen trên nền tối, rồi bị lưu bền (IndexedDB).
# Sửa: ảnh chưa tải xong thì chờ rồi chụp lại, không lưu ảnh hỏng; khoá phiên bản t2 để máy cũ bỏ ảnh hỏng đã lưu; kiểu chụp mới.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""async()=>{
    const tex=(image,extra)=>Object.assign({isTexture:true,image,dispose(){}},extra||{});
    const grp=(mats)=>({traverse(f){ mats.forEach(m=>f({isMesh:true,material:m})); }});
    const img=new Image(); img.src='data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='; await new Promise(r=>{ img.onload=r; setTimeout(r,500); });
    const res={};
    res.appv=THUMB_APPV; const k0=Object.keys(M3).find(k=>!k.startsWith('u_')&&!/rtList|ARCHIMG|bbImage|RA\\.|raOn/.test(String(M3[k].b))); res.ver=thumbVer(k0);
    res.pNoImg=thumbTexPending(grp([{map:tex(undefined),dispose(){}}]));
    res.pLoading=thumbTexPending(grp([{map:tex(Object.assign(new Image(),{})),dispose(){}}]));
    res.pReady=thumbTexPending(grp([{map:tex(img),dispose(){}}]));
    res.pCanvas=thumbTexPending(grp([{map:tex(undefined,{isCanvasTexture:true}),dispose(){}}]));
    res.pArray=thumbTexPending(grp([[{map:tex(img),dispose(){}},{map:tex(undefined),dispose(){}}]].map(a=>a)));
    /* ảnh in chưa tải xong → không chụp, không ghi THUMB, hẹn chụp lại */
    const bm=buildModel, key='qa_thumb_wait'; M3[key]={key,n:'thử',kw:[],b:()=>{}};
    window.buildModel=()=>grp([{map:tex(undefined),dispose(){}}]);
    delete THUMB[key]; delete THUMB_WAIT[key];
    const im0=document.createElement('img'); im0.dataset.thumb=key; document.body.appendChild(im0);   /* thẻ đang hiện trong kho, chưa có ảnh */
    const u1=thumb(key); res.u1=u1; res.thumbSet=(key in THUMB)&&!!THUMB[key]; res.wait1=THUMB_WAIT[key]||0;
    await new Promise(r=>setTimeout(r,1200)); res.wait2=THUMB_WAIT[key]||0;
    /* chờ quá 16 lần thì thôi chờ (không lặp vô hạn) */
    im0.remove(); await new Promise(r=>setTimeout(r,500)); TQ.q.length=0; TQ.queued.clear();
    THUMB_WAIT[key]=16; let threw=null; try{ thumb(key); }catch(e){ threw=String(e); } res.threw=threw; res.wait3=THUMB_WAIT[key];
    window.buildModel=bm; delete M3[key];
    /* thumbRun: ảnh rỗng thì không lưu bền */
    let puts=0; const tp=thumbPut; window.thumbPut=async()=>{ puts++; };
    const im=document.createElement('img'); im.dataset.thumb=key; document.body.appendChild(im);
    M3[key]={key,n:'thử',kw:[],b:()=>{}}; window.buildModel=()=>grp([{map:tex(undefined),dispose(){}}]); delete THUMB[key]; delete THUMB_WAIT[key];
    TQ.q.push(key); TQ.queued.add(key); thumbRun(); await new Promise(r=>setTimeout(r,400));
    res.puts=puts; res.src=im.getAttribute('src'); im.remove(); window.buildModel=bm; window.thumbPut=tp; delete M3[key];
    res.app=APP_VERSION;
    return res; }""")
  print(json.dumps(d,ensure_ascii=False))
  check('Khoá phiên bản ảnh ô đổi sang t2 → ảnh hỏng đã lưu trên máy (t1) tự bị bỏ', d['appv']=='t2' and str(d['ver']).startswith('t2.'), [d['appv'],d['ver']])
  check('Nhận ra ảnh in CHƯA tải (chưa có ảnh / ảnh đang tải)', d['pNoImg'] and d['pLoading'], d)
  check('Ảnh đã tải xong, ảnh vẽ bằng canvas → không phải chờ', (not d['pReady']) and (not d['pCanvas']), d)
  check('Vật liệu nhiều lớp (mảng) vẫn kiểm từng lớp', d['pArray'])
  check('Ảnh in chưa tải → không chụp, không ghi ảnh hỏng vào bộ nhớ', d['u1']=='' and not d['thumbSet'], d)
  check('Hẹn chụp lại sau khi chờ (đếm số lần chờ tăng)', d['wait1']>=1 and d['wait2']>d['wait1'], [d['wait1'],d['wait2']])
  check('Chờ quá 16 lần thì dừng chờ, không lặp vô hạn, không lỗi', d['threw'] is None and d['wait3']==16, d)
  check('Không lưu bền (IndexedDB) ảnh rỗng / ảnh hỏng', d['puts']==0 and not d['src'], d)
  try:
    released = datetime.strptime(d['app'], '%Y.%m.%d-%H%M')
  except (TypeError, ValueError):
    released = datetime.min
  check('Phiên bản ứng dụng từ bản sửa ảnh ô trở đi', released >= datetime(2026, 12, 9, 12, 40), d['app'])
  check('Không lỗi JS', not errs, errs[:2])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
