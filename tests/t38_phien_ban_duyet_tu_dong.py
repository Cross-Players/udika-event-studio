import sys, os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Phiên bản mẫu: duyệt tự động KHÔNG nâng cấp dự án cũ; nâng cấp / quay lại từng đạo cụ; chủ sản phẩm bỏ duyệt được; lưu/mở lại giữ phiên bản.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files']); ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("()=>[udxIsApproved('kt_obstacle14'),udxIsApproved('dm_tetris'),udxIsApproved('dm_obstacle16'),M3.kt_obstacle14.b===M3.kt_obstacle14__v2.b, M3.dm_obstacle16.b!==M3.dm_obstacle16__v2.b]")
  check('Duyệt tự động đúng trạng thái kiểm định (2 mẫu đạt, mẫu thiếu ảnh không duyệt)', d==[True,True,False,True,True], d)
  # dự án cũ: đạo cụ chưa có dấu phiên bản → giữ bản trước
  d=pg.evaluate("""()=>{ S.project.avStamped=null; S.items.push({id:'legacy1',name:'Liên hoàn',qty:1,calc:'fixed',area:'Chung',model:'kt_obstacle14',place:{mode:S.mode,inst:[{id:'qL',x:2,z:3}]}}); udxPinLegacy(); const it=S.items.find(i=>i.id==='legacy1');
      return [it.model, M3[it.model].b===UDX_BASE.kt_obstacle14, it.place.inst[0].x]; }""")
  check('Dự án cũ không tự nâng cấp: đạo cụ cũ giữ bản trước, vị trí giữ nguyên', d[0]=='kt_obstacle14__v1' and d[1] and d[2]==2, d)
  d=pg.evaluate("""()=>{ const n=S.items.length; addFromLib('kt_obstacle14'); const it=S.items[S.items.length-1]; udxPinLegacy(); return [S.items.length>n, it.model, it.av===udxCurVer('kt_obstacle14')]; }""")
  check('Thêm mới từ kho dùng bản đã duyệt', d[0] and d[1]=='kt_obstacle14' and d[2], d)
  d=pg.evaluate("""()=>{ const it=S.items.find(i=>i.id==='legacy1'); R.sel={id:'legacy1',k:0}; const h1=udxSelRow(it,it.place.inst[0]); udxUpgrade(it); const m1=it.model; udxPinLegacy(); const m1b=it.model; const h2=udxSelRow(it,it.place.inst[0]); udxRollback(it); return [h1.includes('Nâng cấp lên bản mới'),m1,m1b,h2.includes('Quay lại bản trước'),it.model]; }""")
  check('Nâng cấp từng đạo cụ (xem trước) rồi quay lại bản trước', d==[True,'kt_obstacle14','kt_obstacle14',True,'kt_obstacle14__v1'], d)
  d=pg.evaluate("""async ()=>{ await udxSetApproved('dm_tetris',false); const a=udxIsApproved('dm_tetris'), b0=M3.dm_tetris.b===UDX_BASE.dm_tetris; await udxSetApproved('dm_tetris',true); return [a,b0,udxIsApproved('dm_tetris')]; }""")
  check('Chủ sản phẩm bỏ duyệt được mẫu duyệt tự động (ưu tiên hơn tự động)', d==[False,True,True], d)
  h=pg.evaluate("()=>{ const it=S.items.find(i=>i.model==='kt_obstacle14'); R.sel={id:it.id,k:0}; return udxSelRow(it,it.place.inst[0]); }")
  check('Bảng chọn hiện trạng thái kiểm định và loại kích thước', 'Duyệt kỹ thuật – kích thước ước tính' in h and 'ước tính' in h, h[-200:])
  snap=pg.evaluate("JSON.stringify(S.items.filter(i=>/kt_obstacle14/.test(i.model)).map(i=>[i.id,i.model,i.av||0]))")
  pg.wait_for_timeout(900); pg.reload(); pg.wait_for_timeout(1500)
  snap2=pg.evaluate("JSON.stringify(S.items.filter(i=>/kt_obstacle14/.test(i.model)).map(i=>[i.id,i.model,i.av||0]))")
  check('Lưu → mở lại: giữ đúng phiên bản từng đạo cụ (không quay về/nhảy bản)', snap==snap2 and 'kt_obstacle14__v1' in snap2, [snap,snap2])
  check('Không có lỗi JavaScript', not errs, errs[:3])
  b.close()
print('KẾT QUẢ:', 'ĐẠT' if not bad else 'LỖI '+', '.join(bad)); sys.exit(1 if bad else 0)
