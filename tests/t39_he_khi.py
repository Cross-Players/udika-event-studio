import sys, os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Hệ khí đạo cụ hơi: mọi khoang tới được đầu cấp khí, mỗi cửa thông khí có tiếp xúc hình học, đầu cấp nằm trên khoang; bộ kiểm tra phải bắt được lỗi cố ý.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files']); pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  for k in ['kt_obstacle14__v2','dm_obstacle16__v2','dm_tetris__v2','kt_jumphurdle__v2','ud_yellowtunnel__v2','vic_airhoop__v2']:
    r=pg.evaluate("k=>udxAirCheck(buildModel(k).userData.air)",k)
    check(f'{k}: hệ khí liên thông, cửa thông khí có tiếp xúc, đầu cấp đúng khoang', r and r['ok'], r)
  r=pg.evaluate("()=>{ const A=buildModel('dm_tetris__v2').userData.air; return [A.inlets.length, Object.keys(A.ch).filter(k=>/chân chống/.test(k)).length, A.links.filter(l=>/chân chống/.test(l[0])).length, Object.keys(A.indep).length]; }")
  check('dm_tetris: 2 khung × (1 quạt + 2 chân chống thông khí với khung); khối xếp hình là sản phẩm rời', r==[2,4,4,13], r)
  r=pg.evaluate("""()=>{ const A=buildModel('kt_obstacle14__v2').userData.air; const B=JSON.parse(JSON.stringify(A)); B.links=B.links.filter(l=>!/^vòm #2/.test(l[0])); return udxAirCheck(B).err; }""")
  check('Bắt lỗi vòm mất cửa thông khí (vòm chỉ chạm hình) → VISUAL_ONLY_CONNECTION / DISCONNECTED_AIR_CHAMBER', any(('VISUAL_ONLY_CONNECTION vòm #2' in e) or ('DISCONNECTED_AIR_CHAMBER vòm #2' in e) for e in r), r)
  r=pg.evaluate("""()=>{ const A=buildModel('dm_tetris__v2').userData.air; const B=JSON.parse(JSON.stringify(A)); const c=B.ch['chân chống đỏ trái']; c.min[2]-=1; c.max[2]-=1; return udxAirCheck(B).err; }""")
  check('Bắt lỗi chân chống tách khỏi khung (dời 1 m) → AIR_LINK_NO_CONTACT', any('AIR_LINK_NO_CONTACT chân chống đỏ trái' in e for e in r), r)
  r=pg.evaluate("""()=>{ const A=buildModel('dm_tetris__v2').userData.air; const B=JSON.parse(JSON.stringify(A)); B.inlets[0].p=[9,9,9]; return udxAirCheck(B).err; }""")
  check('Bắt lỗi đầu cấp khí không nằm trên khoang → AIR_INLET_OFF_CHAMBER', any('AIR_INLET_OFF_CHAMBER' in e for e in r), r)
  r=pg.evaluate("""()=>{ const g=buildModel('dm_tetris__v2'); const A=g.userData.air; let mn=1e9; Object.values(A.ch).forEach(c=>mn=Math.min(mn,c.min[1])); return +mn.toFixed(3); }""")
  check('dm_tetris: không khoang khí nào chìm dưới đất (đế chân chống tì đúng mặt đất)', r>=-0.01, r)
  r=pg.evaluate("""()=>{ const A=buildModel('ud_yellowtunnel__v2').userData.air; const B=JSON.parse(JSON.stringify(A)); B.links=B.links.filter(l=>l[0]!=='đế quây phải'); return udxAirCheck(B).err; }""")
  check('Bắt lỗi khoang chạm hình nhưng không có cửa thông khí → VISUAL_ONLY_CONNECTION', any('VISUAL_ONLY_CONNECTION đế quây phải' in e for e in r), r)
  r=pg.evaluate("""()=>{ const A=buildModel('dm_tetris__v2').userData.air; const B=JSON.parse(JSON.stringify(A)); delete B.valves['khối đỏ 3']; return udxAirCheck(B).err; }""")
  check('Bắt lỗi khoang bơm riêng thiếu van → INVALID_INFLATION_LOGIC', any('INVALID_INFLATION_LOGIC khối đỏ 3' in e for e in r), r)
  r=pg.evaluate("()=>{ const s=udxAirSpec(buildModel('kt_obstacle14__v2').userData.air,['ảnh thật 55420404']); return Object.keys(s); }")
  check('Hồ sơ khí đủ 7 trường theo yêu cầu', r==['airSystemType','airInlet','airChambers','airConnections','inflatableParts','independentInflationUnits','referenceEvidence'], r)
  r=pg.evaluate("()=>{ const g=buildModel('kt_jumphurdle__v2'); const A=g.userData.air; return [A.inlets.length,Object.keys(A.ch).filter(k=>/^rào/.test(k)).length]; }")
  check('kt_jumphurdle: 4 rào, mỗi rào 1 khoang liền có quạt riêng', r==[4,4], r)
  check('Không có lỗi JavaScript', not errs, errs[:3])
  b.close()
print('KẾT QUẢ:', 'ĐẠT' if not bad else 'LỖI '+', '.join(bad)); sys.exit(1 if bad else 0)
