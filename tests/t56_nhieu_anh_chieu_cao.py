import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Master Prompt 22:23 – phần A mục 6: nhiều ảnh cùng địa điểm, đo chiều cao công trình từ ảnh mặt đứng, kiểm tra nhất quán giữa các ảnh
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); ctx=b.new_context(viewport={'width':1400,'height':1000}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  ctx.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  pg.evaluate("()=>{ S.venue={id:'DD-T56',name:'Thử',v:1,on:true,img:{key:'x',w:100,h:100,chunks:0},lic:{src:'user',note:''},rot:0,crop:null,persp:null,ghost:true,cal:{pairs:[],est:80},bnd:[],objs:[{id:'b1',t:'building',name:'Nhà A',pts:[[0,0],[10,0],[10,10],[0,10]],h:7,hs:'est'}],view:'3dp'}; S.tab='site'; render(); }"); pg.wait_for_timeout(300)
  card=pg.evaluate("()=>document.body.innerText.includes('Nhiều ảnh cùng địa điểm')")
  check('Thẻ địa điểm có mục "Nhiều ảnh cùng địa điểm" + chiều cao tham khảo', card)
  pg.evaluate("()=>udxVPhotoModal()"); pg.set_input_files('#vphFile',[T+'bd/logo.png',T+'bd/design.jpg']); pg.wait_for_timeout(900)
  n=pg.evaluate("()=>udxVPhotos().length"); check('Thêm nhiều ảnh một lần (2 ảnh), lưu vào địa điểm', n==2, n)
  def measure(i,pts,L):
    pg.click(f'[data-vph="{pg.evaluate("(i)=>udxVPhotos()[i].id",i)}"]'); pg.wait_for_timeout(300)
    pg.fill('#vphL',str(L)); bb=pg.query_selector('#vphCv').bounding_box()
    for (fx,fy) in pts: pg.mouse.click(bb['x']+bb['width']*fx, bb['y']+bb['height']*fy); pg.wait_for_timeout(60)
    hint=pg.evaluate("()=>document.querySelector('#vphHint').textContent"); pg.click('#vphSave'); pg.wait_for_timeout(150); return hint
  h1=measure(0,[(.5,.8),(.5,.6),(.3,.9),(.3,.3)],2.1)
  o1=pg.evaluate("()=>{ const o=S.venue.objs[0]; return {h:o.h,hs:o.hs,src:o.hsrc,n:(o.hm||[]).length,c:udxHCheck(o)}; }")
  check('Ảnh 1: bấm 4 điểm (cửa 2,1 m, nhà) → chiều cao 6,3 m, đánh dấu "đo từ 1 ảnh"', abs(o1['h']-6.3)<.15 and o1['hs']=='user' and o1['c']['st']=='one', [h1,o1])
  measure(1,[(.6,.85),(.6,.65),(.2,.92),(.2,.33)],2.1)
  o2=pg.evaluate("()=>{ const o=S.venue.objs[0]; return {h:o.h,src:o.hsrc,c:udxHCheck(o)}; }")
  check('Ảnh 2 đối chiếu: 2 ảnh lệch ≤ 10 % → "đã đối chiếu nhiều ảnh", chiều cao = trung bình', o2['c']['st']=='ok' and o2['src']=='photo-multi' and 6.0<o2['h']<6.6, o2)
  measure(1,[(.6,.85),(.6,.65),(.2,.92),(.2,.6)],2.1)
  o3=pg.evaluate("()=>udxHCheck(S.venue.objs[0])")
  check('Ảnh đo lệch nhiều → cảnh báo KHÔNG nhất quán', o3['st']=='bad' and 'KHÔNG nhất quán' in o3['txt'], o3)
  check('Công thức: chiều cao = chiều dài chuẩn × (điểm ảnh công trình / điểm ảnh chuẩn)', abs(pg.evaluate("()=>udxFacadeH([0,100],[0,0],[5,500],[5,0],2)")-10)<1e-9)
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
