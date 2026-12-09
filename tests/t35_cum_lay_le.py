import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Cụm đạo cụ → lấy lẻ: 12 trường hợp nghiệm thu trong tài liệu "Tách và lựa chọn từng đạo cụ trong cụm".
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
JS_STEP="""async ([key,mode,arg])=>{ const n=S.items.length; addFromLib(key); await new Promise(r=>setTimeout(r,120)); const md=document.querySelector('.modal');
  if(!md||!md.querySelector('[data-ucmact]')) return {modal:false,added:S.items.length-n};
  if(mode==='sel') arg.forEach(i=>md.querySelector(`[data-ucm="${i}"]`).checked=true);
  if(mode==='n') md.querySelector('#ucm-n').value=arg;
  md.querySelector(`[data-ucmact="${mode}"]`).click(); await new Promise(r=>setTimeout(r,120));
  return {modal:true,items:S.items.slice(n).map(i=>({id:i.id,name:i.name,model:i.model,qty:i.qty,colors:i.colors||null,inst:i.place.inst.map(q=>({id:q.id,x:q.x,z:q.z}))}))}; }"""
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  pg.evaluate("S.tab='lib'; render()"); pg.wait_for_timeout(200)
  st=lambda k,m,a=None: pg.evaluate(JS_STEP,[k,m,a])
  r1=st('ud_airstick_yellow','one'); check('1. Chọn 1/3 ống trụ hơi', r1['modal'] and len(r1['items'])==1 and r1['items'][0]['qty']==1 and len(r1['items'][0]['inst'])==1, r1.get('items'))
  r2=st('ud_airstick_yellow','n',2); check('2. Chọn 2/3 ống trụ hơi', len(r2['items'])==1 and r2['items'][0]['qty']==2 and len(r2['items'][0]['inst'])==2)
  r3=st('ud_airstick_yellow','all'); check('3. Thêm cả 3 ống', len(r3['items'])==1 and r3['items'][0]['qty']==3 and len(r3['items'][0]['inst'])==3)
  r4=st('ud_horsestick','sel',[1]); check('4. Chọn 1/4 ngựa hơi', len(r4['items'])==1 and r4['items'][0]['qty']==1)
  r5=st('ud_horsestick','sel',[0,2,3]); cols=[json.dumps(i['colors']) for i in r5['items']]
  check('5. Chọn nhiều ngựa khác màu → mỗi màu 1 dòng, cùng 1 mẫu gốc', len(r5['items'])==3 and len(set(cols))==3 and len({i['model'] for i in r5['items']})==1, [i['name'] for i in r5['items']])
  ids=[q['id'] for it in r1['items']+r2['items']+r3['items']+r4['items']+r5['items'] for q in it['inst']]
  check('Mỗi đối tượng có mã riêng (Object ID)', len(ids)==len(set(ids)) and all(ids), len(ids))
  it3=r3['items'][0]['id']
  # 6. nhân bản
  d=pg.evaluate("""(id)=>{ R.sel={id,k:0}; S.selAll=false; const b=document.createElement('button'); b.dataset.act='seldup'; document.body.appendChild(b); b.click(); b.remove();
      const it=S.items.find(i=>i.id===id); normPlace(it); return {qty:it.qty,n:it.place.inst.length,ids:it.place.inst.map(q=>q.id)}; }""",it3)
  check('6. Nhân bản 1 đối tượng → 4 ống, mã không trùng', d['qty']==4 and d['n']==4 and len(set(d['ids']))==4, d)
  # 7. xoá 1 đối tượng
  d=pg.evaluate("(id)=>{ R.sel={id,k:1}; S.selAll=false; deleteSel(); const it=S.items.find(i=>i.id===id); return {qty:it.qty,n:it.place.inst.length}; }",it3)
  check('7. Xoá 1 đối tượng trong nhóm → còn 3', d['qty']==3 and d['n']==3, d)
  # 8. di chuyển độc lập
  d=pg.evaluate("""(id)=>{ const it=S.items.find(i=>i.id===id); const x0=it.place.inst[0].x; R.sel={id,k:1}; S.selAll=false; selTargets(it).forEach(q=>q.x=+(q.x+5).toFixed(2)); save();
      return {x0:it.place.inst[0].x===x0, moved:it.place.inst[1].x}; }""",it3)
  check('8. Di chuyển từng sản phẩm độc lập', d['x0'], d)
  # 9. nhóm / bỏ nhóm (chọn cả loại)
  d=pg.evaluate("(id)=>{ const it=S.items.find(i=>i.id===id); R.sel={id,k:0}; S.selAll=true; const a=selTargets(it).length; S.selAll=false; const b=selTargets(it).length; return [a,b,it.place.inst.length]; }",it3)
  check('9. Nhóm (chọn cả loại) và bỏ nhóm', d[0]==d[2] and d[1]==1, d)
  # 12. checklist / số lượng
  tot=pg.evaluate("S.items.filter(i=>i.model==='ud_airstick_y1').reduce((s,i)=>s+itemTotal(i),0)")
  check('12. Danh mục: tổng ống trụ hơi = 1 + 2 + 3 = 6 (không tính thành cụm)', tot==6, tot)
  horses=pg.evaluate("S.items.filter(i=>i.model==='ud_horsestick_1').map(i=>[i.name,itemTotal(i)])")
  check('12b. Ngựa hơi thống kê theo màu: 4 con', sum(h[1] for h in horses)==4, horses)
  # 11. mặt bằng 2D có từng đối tượng
  n2d=pg.evaluate("plan2dCollectData().filter(o=>o.ref&&S.items.some(i=>i.id===o.ref.id&&i.coll)).length")
  ninst=pg.evaluate("S.items.filter(i=>i.coll).reduce((s,i)=>s+i.place.inst.length,0)")
  check('11. Mặt bằng 2D vẽ từng đối tượng riêng', n2d==ninst and n2d>0, [n2d,ninst])
  # mẫu không phải cụm (Loại B / mẫu đơn) vẫn chèn thẳng
  r=st('ud_barriertube','all'); check('Mẫu đơn / liên kết cố định không mở bảng tách', r['modal']==False and r['added']==1, r)
  r=st('ud_obstacle_ry','all'); check('Nhà hơi liên hoàn (Loại B) không bị tách', r['modal']==False and r['added']==1, r)
  # 10. lưu rồi mở lại
  snap=pg.evaluate("JSON.stringify(S.items.filter(i=>i.coll).map(i=>[i.model,i.qty,i.colors||0,i.place.inst.map(q=>[q.id,q.x,q.z])]))")
  pg.wait_for_timeout(800); pg.reload(); pg.wait_for_timeout(1500)
  snap2=pg.evaluate("JSON.stringify(S.items.filter(i=>i.coll).map(i=>[i.model,i.qty,i.colors||0,i.place.inst.map(q=>[q.id,q.x,q.z])]))")
  check('10. Lưu dự án rồi mở lại: giữ nguyên số lượng, màu, vị trí, mã đối tượng', snap==snap2 and len(snap)>10, len(snap))
  check('Không có lỗi JavaScript', not errs, errs[:3])
  b.close()
print('KẾT QUẢ:', 'ĐẠT' if not bad else 'LỖI '+', '.join(bad)); sys.exit(1 if bad else 0)
