import sys, os, json, glob
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# ĐỢT 23 – đồ hơi phải liền khối / liên thông khí; món rời thật phải chọn riêng được; ngựa hơi nhún theo ảnh thật.
# Phần hình học (tiếp xúc bề mặt) đo trên three.js THẬT bằng tools/infl-audit.js → quality/reports/lien-khoi-do-hoi-0730.json;
# bài này kiểm phần chạy được trong môi trường giả lập: dữ liệu vá, bản sửa chờ duyệt, cụm món rời, hệ khí ngựa, báo cáo.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info if not cond else '')
rep=json.load(open(R+'/quality/reports/lien-khoi-do-hoi-0730.json'))
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>({ fix:Object.keys(UDX_INFL_FIX).length, fixOk:Object.values(UDX_INFL_FIX).every(f=>/^\\d+:[0-9a-z]+$/.test(f.sig)&&f.snap.every(s=>Array.isArray(s[0])&&s[1].length===3&&s[1].every(Number.isFinite))),
     maxMove:Math.max(...Object.values(UDX_INFL_FIX).flatMap(f=>f.snap.map(s=>Math.hypot(...s[1])))),
     notes:Object.keys(UDX_INFL_NOTE), pend:Object.keys(UDX_INFL_NOTE).filter(k=>M3[k+'__v2']&&M3[k+'__v2'].pending===k&&/ĐỢT 23/.test(UDX_PENDING[k].note)),
     approvedUntouched:['kt_obstacle14','dm_tetris'].every(k=>!(UDX_PENDING[k]&&/ĐỢT 23/.test(UDX_PENDING[k].note||''))),
     sets:Object.keys(UDX_INFL_SETDEF).filter(k=>!(typeof UDX_DEFECT!=='undefined'&&UDX_DEFECT[k])).map(k=>({k,coll:!!UDX_COLL[k],n:UDX_COLL[k]?UDX_COLL[k].m.length:0,pieces:UDX_COLL[k]?UDX_COLL[k].m.every(m=>M3[m.piece]&&M3[m.piece].alias):false})),
     fns:['udxDeferBuild','udxSoften','udxSoftCylGeo','udxInflV2','udxMeshSig','udxIsPVC'].every(n=>typeof window[n]==='function'),
     horse:['ud_horsehop_1','vic_horse__v2'].map(k=>{ const g=buildModel(k); const r=udxAirCheck(g.userData.air); return {k,ok:r.ok,err:r.err,valves:r.valves}; }),
     horseQA:[UDX_QA.ud_horsehop_1.status,UDX_QA.vic_horse.status,udxIsApproved('vic_horse')], horseColl:UDX_COLL.ud_horsehops&&UDX_COLL.ud_horsehops.m.length })""")
  check('Bảng vá nối liền: 19 mẫu, dữ liệu hợp lệ (chữ ký lưới + véc-tơ số)', d['fix']==19 and d['fixOk'], d['fix'])
  check('Không véc-tơ dời nào vượt 1 m (bộ phận hơi ≤ 0,36 m; quạt thổi dời ngang ≤ 0,9 m; hở lớn hơn phải dựng lại)', d['maxMove']<1.0, d['maxMove'])
  check('Mọi mẫu được sửa đều thành BẢN SỬA CHỜ DUYỆT (__v2) – dự án cũ không tự đổi', len(d['pend'])==len(d['notes'])==78, [len(d['pend']),len(d['notes'])])
  check('Mẫu đã duyệt (kt_obstacle14, dm_tetris) không bị thay ngầm', d['approvedUntouched'])
  check('15 bộ món rời còn dùng (2 bộ đã bị loại 15:30) → cụm chọn từng món, mỗi món là 1 mẫu riêng', all(s['coll'] and s['n']>=2 and s['pieces'] for s in d['sets']) and len(d['sets'])==15, [s for s in d['sets'] if not (s['coll'] and s['pieces'])])
  check('Hàm dựng không gộp lưới / bo mềm / chữ ký có trong ứng dụng', d['fns'])
  check('Ngựa hơi nhún (2 bản theo ảnh thật): hệ khí van bơm → thân → cổ ĐẠT', all(h['ok'] and h['valves']==1 for h in d['horse']), d['horse'])
  check('Ngựa hơi nhún tự duyệt ESTIMATED (đủ ảnh thật + 6 góc + kiểm định)', d['horseQA'][0]==d['horseQA'][1]=='AUTO_APPROVED_ESTIMATED' and d['horseQA'][2], d['horseQA'])
  check('Bộ 3 ngựa chọn được từng con', d['horseColl']==3)
  # bộ nhiều món khác nhau: thêm từ bảng cụm → mỗi món 1 dòng, đúng mẫu món
  r=pg.evaluate("""()=>{ const n=S.items.length; udxCollAdd('kt_airbowling',[0,3,5],0,0); return S.items.slice(n).map(i=>({m:i.model,q:i.qty,coll:i.coll})); }""")
  check('Bộ bowling: chọn ki 1 + bóng + ki 5 → 3 dòng, đúng mẫu từng món', len(r)==3 and {x['m'] for x in r}=={'kt_airbowling_m1','kt_airbowling_m4','kt_airbowling_m6'} and all(x['coll']=='kt_airbowling' for x in r), r)
  r=pg.evaluate("""()=>{ const n=S.items.length; udxCollAdd('giantballs',[0,1,2],0,0); const it=S.items.slice(n); return it.map(i=>[i.model,i.place.inst[0].x]); }""")
  check('Bộ 3 bóng khổng lồ: 3 quả là 3 đối tượng riêng, giữ vị trí bày', len(r)==3 and sorted(x[1] for x in r)==[-1.7,0,1.7], r)
  sp=pg.evaluate("""()=>{ const n0=S.items.length; S.items.push({id:'tsplit',name:'x',qty:1,unit:'bộ',calc:'fixed',model:'dm_tetris',place:{mode:S.mode,inst:[{id:'q1',x:10,z:0,r:0,sx:1,sy:1,sz:1}]}}); const c=udxSplitPlaced(S.items.find(i=>i.id==='tsplit')); return {c,left:!!S.items.find(i=>i.id==='tsplit'),models:S.items.slice(n0).map(i=>i.model)}; }""")
  check('Tách bộ Tetris đã đặt → 2 khung + 7 khối, mỗi món 1 mẫu', sp['c']==9 and not sp['left'] and len(set(sp['models']))==9, sp)
  b.close()
# báo cáo đo trên three.js thật
fixed=[k for k,v in rep['assets'].items() if v['v']=='v2-đợt23']
check('Báo cáo three.js thật: ≥ 150 đồ hơi được đo, có danh sách chưa đo', len(rep['assets'])>=150 and len(rep['not_measured'])>0, len(rep['assets']))
still=[k for k,v in rep['assets'].items() if v['a'][1] and any(c in v['a'][1] for c in 'RL') and k not in rep['sets'] and k not in rep['manual'] and k not in rep['not_set_ok']]
check('Sau sửa: không còn khối hơi rời/lơ lửng ngoài danh sách bộ món rời và danh sách phải dựng lại', not still, still)
hard=[k for k,v in rep['assets'].items() if v['a'][2] and k not in rep['hard_exception']]
check('Sau sửa: không còn hộp PVC cạnh vuông / trụ đầu phẳng (trừ mặt bia in phẳng đã ghi ngoại lệ)', not hard, hard)
check('Ảnh 6 góc ngựa hơi nhún có trong audit/', all(glob.glob(R+f'/audit/**/{k}_6goc*.jpg',recursive=True) for k in ['ud_horsehop_1','vic_horse']))
check('Không lỗi JS khi tải ứng dụng', not errs, errs[:2])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
