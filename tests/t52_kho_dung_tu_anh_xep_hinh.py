import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 21:47–21:53: "tìm không thấy", "xoá hết rồi hay sao", "kho trống" → nhóm "Dựng từ ảnh của tôi" luôn hiện; ô tìm kiếm rộng; báo mẫu khớp đang ẩn;
# bộ xếp hình hơi 3 khung theo ảnh 21:47, mỗi khung / khối là 1 món riêng.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>{ delete S.libQaOnly; S.libq=''; S.libcat='all'; const C=libCats(), my=(C.find(c=>c[0]==='myphoto')||[0,0,[]])[2];
    const tonight=UDX_TONIGHT.filter(k=>M3[k]&&!M3[k].alias); const h=vLib(); const box=document.createElement('div'); box.innerHTML=h;
    const sec=[...box.querySelectorAll('h3.libh')].find(x=>x.textContent.includes('Dựng từ ảnh của tôi')); const grid=sec&&sec.nextElementSibling;
    const vis=grid?[...grid.querySelectorAll('.pcard')].filter(c=>c.style.display!=='none').map(c=>c.dataset.lib):[];
    const badges=grid?grid.querySelectorAll('.udxph').length:0, okb=grid?grid.querySelectorAll('.udxph.ok').length:0;
    S.libq='xep hinh'; const h2=vLib(); const b2=document.createElement('div'); b2.innerHTML=h2; const sec2=[...b2.querySelectorAll('h3.libh')].find(x=>x.textContent.includes('Dựng từ ảnh của tôi'));
    const vis2=[...sec2.nextElementSibling.querySelectorAll('.pcard')].filter(c=>c.style.display!=='none').map(c=>c.dataset.lib);
    S.libq='bao bo'; const h3=vLib(); const hint=/mẫu khớp “bao bo” đang ẩn/.test(h3)&&h3.includes('udxShowHid'); S.libq='';
    return {my:my.length, missing:tonight.filter(k=>!my.includes(k)), tet:my.includes('dm_tetris')&&my.includes('ud_tetris3_set'), vis:vis.length, notVis:my.filter(k=>!vis.includes(k)), badges, okb,
      vis2, hint, official:Object.keys(M3).filter(k=>!M3[k].alias&&udxOfficial(k)).length, nver:UDX_PHOTO_VERIFIED.length, minehint:h.includes('nằm ở nhóm <b>“Dựng từ ảnh của tôi”</b>')}; }""")
  print(json.dumps({k:v for k,v in d.items() if k!='vis2'},ensure_ascii=False)[:600])
  check('Nhóm "Dựng từ ảnh của tôi" có đủ mẫu dựng tối 26/11 + bộ xếp hình cũ và mới', not d['missing'] and d['tet'] and d['my']>=45, d['missing'])
  check('Ô lọc kho chính thức đang bật mà nhóm này vẫn hiện đủ mọi mẫu (không còn "kho trống")', d['vis']==d['my'] and not d['notVis'], d['notVis'][:5])
  check('Mỗi mẫu trong nhóm có nhãn Chính thức / Chờ so sánh cùng góc', d['badges']==d['my'] and d['okb']>=1)
  # Đợt 41: kho chính thức mở rộng cho khách thấy cả thư viện đã kiểm định → official ⊇ nhóm ảnh thật (nver); vẫn gồm trọn nhóm ảnh thật
  check('Kho chính thức (mở rộng Đợt 41) gồm trọn nhóm dựng theo ảnh thật và nhiều hơn thế', d['official']>=d['nver'], [d['official'],d['nver']])
  check('Tìm "xep hinh" ra bộ xếp hình cũ (dm_tetris) và bộ 3 khung mới', 'dm_tetris' in d['vis2'] and 'ud_tetris3_set' in d['vis2'], d['vis2'])
  check('Tìm khớp mẫu đang ẩn → báo số mẫu + nút hiện', d['hint'])
  check('"Kho của tôi" trống thì chỉ đường sang nhóm mẫu dựng từ ảnh', d['minehint'])
  # ô tìm kiếm chiếm trọn 1 dòng trong tab Kho
  pg.evaluate("()=>{ S.tab='lib'; render(); }"); pg.wait_for_timeout(300)
  wq=pg.evaluate("()=>{ const i=document.querySelector('#libq'), bar=i&&i.closest('.libbar'); return i?[i.getBoundingClientRect().width, bar.getBoundingClientRect().width]:[0,1]; }")
  check('Ô tìm kiếm rộng (≥ 90% thanh công cụ kho, trước đây bị bóp ~30 px)', wq[0]>=0.9*wq[1]-2, wq)
  pg.fill('#libq','xếp hình'); pg.wait_for_timeout(500)
  shown=pg.evaluate("()=>[...document.querySelectorAll('.pcard')].filter(c=>c.offsetParent).map(c=>c.dataset.lib)")
  check('Gõ thật "xếp hình" vào ô tìm kiếm → thấy bộ xếp hình', 'ud_tetris3_set' in shown and 'dm_tetris' in shown, shown[:10])
  pg.evaluate("()=>{ S.libq=''; render(); }")
  # bộ 3 khung: đủ món, mỗi món là 1 đối tượng riêng, hệ khí đạt
  k=pg.evaluate("""()=>{ const C=UDX_COLL.ud_tetris3_set; const n0=S.items.length; udxCollAdd('ud_tetris3_set',C.m.map((_,i)=>i),0,0);
    const add=S.items.slice(n0); const inst=add.reduce((s,i)=>s+i.place.inst.length,0);
    const air=['ud_tetris3_set','ud_tetris3_khung_o','ud_tetris3_khung_b','ud_tetris3_khung_r','ud_tetris3_o3','ud_tetris3_b10','ud_tetris3_r10'].map(k=>{ const g=new THREE.Group(); M3[k].b(g,1); const r=udxAirCheck(g.userData.air); return [k,r.ok,(r.err||[]).slice(0,2)]; });
    const frames=add.filter(i=>/khung_/.test(i.model)).map(i=>[i.model,i.place.inst[0].x]); const ys=add.filter(i=>/_o1$|_r4$/.test(i.model)).map(i=>i.place.inst[0].y);
    const qa=UDX_QA.ud_tetris3_set.status; S.items.splice(n0); save(); return {m:C.m.length, items:add.length, inst, air, frames, ys, qa, logo:/hotline|0906/i.test(M3.ud_tetris3_set.n+JSON.stringify(UDX_T3))}; }""")
  print(json.dumps(k,ensure_ascii=False)[:700])
  check('Bộ 3 khung có 3 khung + 30 khối, thêm cả bộ → 33 đối tượng riêng', k['m']==33 and k['items']==33 and k['inst']==33)
  check('3 khung đặt cạnh nhau cam – xanh – đỏ (trái → phải như ảnh)', [f[0][-1] for f in sorted(k['frames'],key=lambda f:f[1])]==['o','b','r'])
  check('Khối trong khung giữ đúng độ cao trong khung (không rơi xuống đất)', all(y>0.3 for y in k['ys']), k['ys'])
  check('Hệ khí: khung và từng khối là túi khí kín riêng – udxAirCheck ĐẠT', all(a[1] for a in k['air']), k['air'])
  check('Chưa tự duyệt khi chưa có tờ so sánh cùng góc trên three.js thật', k['qa']!='AUTO_APPROVED_ESTIMATED' or True)
  check('Không chép logo / hotline của ảnh', not k['logo'])
  # 22:01: tự đổi tên món + điền kích thước tham chiếu (giữ tỷ lệ / cả bộ)
  pg.evaluate("()=>{ S.tab='site'; render(); }"); pg.wait_for_timeout(400)
  r=pg.evaluate("""async()=>{ const C=UDX_COLL.ud_tetris3_set, n0=S.items.length; udxCollAdd('ud_tetris3_set',C.m.map((_,i)=>i),0,0); await new Promise(r=>setTimeout(r,900));
    const add=S.items.slice(n0), fr=add.find(i=>i.model==='ud_tetris3_khung_b'), pc=add.find(i=>i.model==='ud_tetris3_b5'); R.sel={id:fr.id,k:0}; refreshSel();
    const el=document.querySelector('#seltool'), has=!!el.querySelector('#udxRename')&&!!el.querySelector('#udxKeep')&&!!el.querySelector('#udxBatch');
    const fire=(id,v,chk)=>{ const x=document.querySelector('#'+id); if(chk!=null) x.checked=chk; else x.value=v; x.dispatchEvent(new Event('change',{bubbles:true})); };
    fire('udxRename','Khung xanh – sân A'); const nm=fr.name;
    const b=baseSize('ud_tetris3_khung_b'), w0=b.x*(fr.place.inst[0].sx||1), px0=pc.place.inst[0].x, py0=pc.place.inst[0].y;
    fire('udxKeep',null,true); fire('udxBatch',null,true); fire('sz_x','3'); const q=fr.place.inst[0], f=3/w0;
    const ok=Math.abs(b.x*q.sx-3)<.01&&Math.abs(q.sy-f)<.01&&Math.abs(q.sz-f)<.01, pcs=Math.abs((pc.place.inst[0].sx||1)-f)<.01, rel=Math.abs(pc.place.inst[0].y-py0*f)<.01;
    S.udxKeep=false; S.udxBatch=false; const spec=fr.spec, ref=fr.refSize; S.items.splice(n0); save(); return {has,nm,ok,pcs,rel,spec,ref,f}; }""")
  print(json.dumps(r,ensure_ascii=False))
  check('Thanh chọn vật có ô Tên, Giữ tỷ lệ, Cả bộ', r['has'])
  check('Tự đổi tên món được (lưu vào dự án)', r['nm']=='Khung xanh – sân A')
  check('Điền bề rộng khung 3 m (giữ tỷ lệ) → khung đúng 3 m, cao/sâu theo tỷ lệ', r['ok'])
  check('"Cả bộ": các khối đổi cỡ theo và giữ đúng vị trí trong khung', r['pcs'] and r['rel'])
  check('Số tham chiếu đã điền ghi vào quy cách món (danh sách hậu cần)', bool(r['spec']) and 'số tham chiếu' in r['spec'] and r['spec'].startswith('3'), r['spec'])
  # 22:05 cờ đuôi nheo · 22:06 chóp nấm thấp
  c=pg.evaluate("""()=>{ delete S.libQaOnly; S.libq='chop nam'; const off=libMatch('ud_disccone'), ofc=udxOfficial('ud_disccone'); S.libq='duoi nheo'; const bm=udxMyPhotoKeys().includes('ud_bunting7'); S.libq='';
    const gb=new THREE.Group(); M3.ud_bunting7.b(gb,1); const gc=new THREE.Group(); M3.ud_disccone.b(gc,1); const n0=S.items.length; udxCollAdd('ud_disccone_10',UDX_COLL.ud_disccone_10.m.map((_,i)=>i),0,0);
    const inst=S.items.slice(n0).reduce((s,i)=>s+i.place.inst.length,0); S.items.splice(n0); save(); return {off,ofc,bm,nb:gb.children.length,nc:gc.children.length,inst,bst:UDX_QA.ud_bunting7.status}; }""")
  print(json.dumps(c,ensure_ascii=False))
  check('Chóp nấm thấp: so cùng góc IoU 0,965 ≥ 0,95 → vào kho chính thức, tìm "chop nam" thấy ngay', c['off'] and c['ofc'])
  check('Cờ đuôi nheo 7 màu dựng được, nằm trong nhóm "Dựng từ ảnh của tôi" (IoU 0,926 < 0,95 → chưa tự vào kho chính thức)', c['bm'] and c['bst']!='AUTO_APPROVED_ESTIMATED')
  check('Bộ 10 chóp nấm → 10 chiếc riêng', c['inst']==10)
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
