import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Sửa nguyên nhân gốc 25/11 22:45: tách cụm ĐÃ ĐẶT (dự án cũ), nhóm/bỏ nhóm/tách khỏi nhóm, duyệt bản sửa áp vào mã chính, gỡ mẫu trùng, hiện phiên bản.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
ACT="(a)=>{ const b=document.createElement('button'); b.dataset.act=a; document.body.appendChild(b); b.click(); b.remove(); }"
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  # B. dự án cũ: cụm 4 ngựa đã đặt là 1 đối tượng, xoay 90°
  d=pg.evaluate("""()=>{ const it={id:'old1',name:'Gậy hơi đầu ngựa (bộ 4)',qty:1,unit:'bộ',calc:'fixed',area:'Chung',model:'ud_horsestick',place:{mode:S.mode,inst:[{id:'q1',x:3,z:2,r:Math.PI/2,sx:1,sy:1,sz:1}]}};
      S.items.push(it); const n=udxSplitPlaced(it,0); const ps=S.items.filter(i=>i.coll==='ud_horsestick');
      const C=UDX_COLL.ud_horsestick; const exp=C.m.map(m=>[+(3+m.z).toFixed(3),+(2-m.x).toFixed(3)]).sort().join('|');
      const got=ps.flatMap(i=>i.place.inst.map(q=>[q.x,q.z])).sort().join('|');
      return {n,items:ps.length,old:S.items.some(i=>i.id==='old1'),exp,got,g:[...new Set(ps.flatMap(i=>i.place.inst.map(q=>q.g)))],cols:ps.map(i=>JSON.stringify(i.colors||0)),model:[...new Set(ps.map(i=>i.model))]}; }""")
  check('B1. Cụm 4 ngựa ĐÃ ĐẶT (dự án cũ) → tách thành 4 con riêng', d['n']==4 and d['items']==4 and not d['old'], d)
  check('B2. Vị trí thế giới giữ đúng sau tách (có xoay 90°)', d['exp']==d['got'], [d['exp'],d['got']])
  check('B3. 4 con cùng 1 mẫu gốc, 4 màu khác nhau, chung 1 nhóm', d['model']==['ud_horsestick_1'] and len(set(d['cols']))==4 and len(d['g'])==1 and d['g'][0], d)
  d=pg.evaluate("""()=>{ const it={id:'old2',name:'Ống hơi 26',qty:1,unit:'bộ',calc:'fixed',area:'Chung',model:'ud_airtubes26',place:{mode:S.mode,inst:[{id:'q2',x:-4,z:0,r:0,sx:1,sy:1,sz:1}]}};
      S.items.push(it); return udxSplitPlaced(it,0); }""")
  check('B4. Cụm ống hơi đã đặt → tách từng ống', d>=3, d)
  # chọn 1 chiếc trong nhóm (nhấp đúp) rồi Tách khỏi nhóm
  d=pg.evaluate("""(ACT)=>{ const act=eval(ACT); const ps=S.items.filter(i=>i.coll==='ud_horsestick'); const a=ps[0], g=a.place.inst[0].g;
      R.sel={id:a.id,k:0,g}; const selAllG=S.items.reduce((s,i)=>s+(i.place&&i.place.inst||[]).filter((q,k)=>isSel(i,k)).length,0);
      R.sel={id:a.id,k:0,child:true}; const selChild=S.items.reduce((s,i)=>s+(i.place&&i.place.inst||[]).filter((q,k)=>isSel(i,k)).length,0);
      act('seldetach'); const left=S.items.reduce((s,i)=>s+(i.place&&i.place.inst||[]).filter(q=>q.g===g).length,0);
      return {selAllG,selChild,detached:!a.place.inst[0].g,left}; }""",ACT)
  check('A/B. Nhấp vào nhóm chọn cả 4, nhấp đúp chỉ chọn 1 chiếc', d['selAllG']==4 and d['selChild']==1, d)
  check('B5. "Tách khỏi nhóm" 1 con → còn 3 con trong nhóm', d['detached'] and d['left']==3, d)
  # C. nhóm 3 đạo cụ rời
  d=pg.evaluate("""(ACT)=>{ const act=eval(ACT); const mk=(m,x)=>{ const it={id:uid(),name:m,qty:1,unit:'cái',calc:'fixed',area:'Chung',model:m,colors:{'#ffffff':'#ff0000'},place:{mode:S.mode,inst:[{id:uid(),x,z:1,r:.5,sx:1.2,sy:1,sz:1.2}]}}; S.items.push(it); return it; };
      const L=[mk('ud_barriertube',0),mk('giantball_1',2),mk('ud_airtube26_1',4)]; const before=JSON.stringify(L.map(i=>[i.colors,i.place.inst[0].x,i.place.inst[0].r,i.place.inst[0].sx]));
      R.multi=L.map(i=>({id:i.id,k:0})); R.sel={id:L[2].id,k:0}; act('selgroup'); const g=L.map(i=>i.place.inst[0].g);
      const after=JSON.stringify(L.map(i=>[i.colors,i.place.inst[0].x,i.place.inst[0].r,i.place.inst[0].sx]));
      const nsel=L.filter(i=>isSel(i,0)).length; act('selungroup'); const ung=L.every(i=>!i.place.inst[0].g);
      return {g,same:before===after,nsel,ung,ids:L.map(i=>i.id)}; }""",ACT)
  check('C1. Nhóm 3 đạo cụ rời → cùng 1 mã nhóm', d['g'][0] and len(set(d['g']))==1, d['g'])
  check('C2. Nhóm không đổi vị trí, góc xoay, tỷ lệ, màu', d['same'])
  check('C3. Chọn 1 thành viên → chọn cả nhóm', d['nsel']==3, d['nsel'])
  check('C4. Bỏ nhóm → trả về 3 đạo cụ rời', d['ung'])
  # bảng chọn hiện nút + phiên bản
  h=pg.evaluate("""()=>{ const it=S.items.find(i=>i.coll==='ud_horsestick'&&i.place.inst[0].g); R.sel={id:it.id,k:0,g:it.place.inst[0].g}; R.multi=null; return udxSelRow(it,it.place.inst[0]); }""")
  check('Bảng chọn: nút Bỏ nhóm + mã đối tượng, Asset ID, bản mẫu, phiên bản ứng dụng, three', 'Bỏ nhóm' in h and 'Asset ud_horsestick_1' in h and 'Ứng dụng 2026.' in h and 'three r' in h, h[-260:])
  h=pg.evaluate("""()=>{ const it={id:'old3',name:'x',qty:1,calc:'fixed',model:'ud_horsestick',place:{inst:[{id:'q3',x:0,z:0}]}}; R.sel={id:'old3',k:0}; return udxSelRow(it,it.place.inst[0]); }""")
  check('Cụm cũ đã đặt hiện nút "Tách cụm thành 4 con riêng"', 'Tách cụm thành 4' in h, h[:120])
  # D. Kiểm tra vòng đời duyệt với mẫu thử, độc lập với quyết định loại mẫu thật.
  d=pg.evaluate("""async ()=>{ const k='qa_pending_revision'; defM(k,'Mẫu thử bản cũ',[],g=>{}); defPending(k,'Mẫu thử bản mới',[],g=>{},'Kiểm thử duyệt'); const b0=M3[k].b; const v2=M3[k+'__v2'].b; await udxSetApproved(k,true); const on=M3[k].b===v2&&M3[k+'__v2'].alias===true;
      const btn=udxApprBtn(k); await udxSetApproved(k,false); const off=M3[k].b===b0&&!M3[k+'__v2'].alias; return {on,off,btn,had:b0!==v2}; }""")
  check('D1. Duyệt bản sửa → dự án dùng mã chính dựng bản mới, bản __v2 rời mục Chờ duyệt', d['had'] and d['on'], d)
  check('D2. Bỏ duyệt → quay về bản cũ', d['off'] and 'Bỏ duyệt' in d['btn'], d)
  d=pg.evaluate("""async ()=>{ const k='qa_pending_new'; defNew(k,'Mẫu mới thử',[],g=>{}); const a=M3[k].pendingNew; await udxSetApproved(k,true); const b=M3[k].pendingNew; await udxSetApproved(k,false); return [a,b,M3[k].pendingNew]; }""")
  check('D3. Duyệt mẫu mới → rời Chờ duyệt; bỏ duyệt → trở lại', d==[True,False,True], d)
  d=pg.evaluate("""async()=>{ const k='dm_racegate'; await udxSetApproved(k,true);
    return !udxIsApproved(k)&&M3[k].alias&&M3[k+'__v2'].alias&&!udxApprBtn(k); }""")
  check('D4. Mẫu đã loại vẫn ẩn và nút duyệt không mở lại mẫu', d)
  # E. mẫu trùng
  d=pg.evaluate("""()=>{ const hid=Object.keys(UDX_DUP).filter(k=>M3[k]&&M3[k].alias); let built=0; hid.forEach(k=>{ try{ const g=buildModel(k); if(g) built++; }catch(e){} }); return {n:Object.keys(UDX_DUP).length,hid:hid.length,built}; }""")
  check('E. Gỡ mẫu trùng khỏi kho nhưng dự án cũ vẫn dựng được', d['hid']==d['n'] and d['built']==d['hid'], d)
  # lưu / mở lại giữ nhóm
  snap=pg.evaluate("JSON.stringify(S.items.filter(i=>i.coll).map(i=>[i.id,i.qty,i.colors||0,i.place.inst.map(q=>[q.id,q.x,q.z,q.r,q.g||0])]))")
  pg.wait_for_timeout(900); pg.reload(); pg.wait_for_timeout(1500)
  snap2=pg.evaluate("JSON.stringify(S.items.filter(i=>i.coll).map(i=>[i.id,i.qty,i.colors||0,i.place.inst.map(q=>[q.id,q.x,q.z,q.r,q.g||0])]))")
  check('Lưu → mở lại: giữ đối tượng đã tách, vị trí, góc, mã nhóm', snap==snap2 and len(snap)>20, len(snap))
  check('Không có lỗi JavaScript', not errs, errs[:3])
  b.close()
print('KẾT QUẢ:', 'ĐẠT' if not bad else 'LỖI '+', '.join(bad)); sys.exit(1 if bad else 0)
