import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 44 (11/12): đặc tả nâng cấp GĐ2 – bóc tách thống kê → xuất Excel (SpreadsheetML, có công thức). three r128 thật.
from playwright.sync_api import sync_playwright
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
  pg=b.new_page(viewport={'width':1200,'height':820}); errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.add_init_script("try{ const u=JSON.parse(localStorage.getItem('teamstage_ui_v2')||'{}'); u.ui='full'; localStorage.setItem('teamstage_ui_v2',JSON.stringify(u)); }catch(e){}")
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2500)
  a=pg.evaluate("""()=>{ const out={};
    S.games=[];S.items=[];S.project={name:'Gala Test',place:'Hà Nội',pax:200};
    const keys=Object.keys(M3).filter(k=>udxOfficial&&udxOfficial(k));
    addFromLib(keys[0],0,0); const i1=S.items[S.items.length-1]; i1.qty=5; i1.price=120000;
    addFromLib(keys[1],2,0); const i2=S.items[S.items.length-1]; i2.qty=3; i2.price=50000;
    const rows=udxBomRows(); out.nrows=rows.length;
    out.cols = rows[0] && ['stt','area','name','code','size','qty','unit','price'].every(k=>k in rows[0]);
    out.sizeMeasured = !!(rows[0] && /\\d.*m/.test(rows[0].size));
    const xml=udxBomXls(true); out.len=xml.length;
    out.headers=['STT','Mã Asset','Kích thước','Số lượng','Đơn giá','Thành tiền'].every(h=>xml.includes(h));
    out.formula=xml.includes('=RC[-3]*RC[-1]');
    out.sum=/=SUM\\(R5C9:R6C9\\)/.test(xml);
    out.total=xml.includes('TỔNG CỘNG');
    out.fn=typeof udxBomXls==='function';
    return out; }""")
  check('Bóc tách đủ dòng đạo cụ', a['nrows']==2, a)
  check('Mỗi dòng có: tên, mã, kích thước, SL, đơn vị, đơn giá', a['cols'], a)
  check('Kích thước được TỰ ĐO từ mô hình (… m)', a['sizeMeasured'], a)
  check('Excel có đủ cột: STT/Mã/Kích thước/SL/Đơn giá/Thành tiền', a['headers'], a)
  check('Thành tiền là CÔNG THỨC Excel (=SL×Đơn giá)', a['formula'], a)
  check('Có dòng TỔNG CỘNG với công thức SUM', a['sum'] and a['total'], a)
  check('Không lỗi trang', len(errs)==0, errs[:3])
  b.close()
print(f"KẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})")
sys.exit(0 if not bad else 1)
