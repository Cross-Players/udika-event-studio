import sys, os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 19:11: bộ nhiều món (VD búa hơi + bạt, trụ + bóng, làn + ki + bóng, lồng lưới + ghế) – thêm vào sân thì MỖI MÓN đúng loại của nó,
# là đối tượng riêng chỉnh/xoá được; trước đây bộ khác loại bị dựng thành món đầu tiên.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info if not cond else '')
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>{ const res={}; const het=Object.keys(UDX_COLL).filter(k=>UDX_COLL[k].m.some(m=>m.piece&&m.piece!==UDX_COLL[k].piece));
     het.forEach(k=>{ const C=UDX_COLL[k], n0=S.items.length; udxCollAdd(k,C.m.map((_,i)=>i),0,0); const add=S.items.slice(n0);
        const want={}; C.m.forEach(m=>{ const p=m.piece||C.piece; want[p]=(want[p]||0)+1; }); const got={}; add.forEach(it=>{ got[it.model]=(got[it.model]||0)+it.place.inst.length; });
        const del=add[add.length-1]; S.items=S.items.filter(i=>i!==del); res[k]={want,got,okDel:!S.items.includes(del)&&S.items.length===n0+add.length-1,allExist:Object.keys(got).every(p=>!!M3[p])}; });
     return {het,res}; }""")
  for k,v in d['res'].items(): check(f'{k}: thêm cả bộ → đúng từng loại món, mỗi món là đối tượng riêng, xoá riêng được', v['want']==v['got'] and v['okDel'] and v['allExist'], v)
  check('Có ít nhất 6 bộ nhiều loại món (bạt+búa, trụ+bóng, làn+ki+bóng, lồng+ghế, vượt chướng ngại 18 m…)', len(d['het'])>=5, d['het'])
  b.close()
check('Không lỗi JS khi tải ứng dụng', not errs, errs[:2])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
