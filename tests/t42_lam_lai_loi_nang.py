import sys, os, glob
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# ĐỢT 24 (15:30): mẫu phi lý kiểu "đầu ngựa rời gắn vào ống hơi" – làm lại / loại khỏi kho; câu hỏi "xưởng may bạt PVC có làm được không?"
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info if not cond else '')
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>{ udxApplyApprovals(); return {
    repl:['ud_horsestick_1','ud_horsestick','vic_airtube'].map(k=>({k,useV2:M3[k].b===M3[k+'__v2'].b,base:typeof UDX_BASE[k]==='function',qa:UDX_QA[k].status})),
    air:(()=>{ const g=buildModel('ud_horsestick_1'); const r=udxAirCheck(g.userData.air); return {ok:r.ok,valves:r.valves,err:r.err}; })(),
    defect:Object.keys(UDX_DEFECT).map(k=>({k,hidden:(!M3[k]||M3[k].alias===true)&&(!M3[k+'__v2']||M3[k+'__v2'].alias===true),qa:UDX_QA[k]&&UDX_QA[k].status,approved:udxIsApproved(k),coll:!!UDX_COLL[k]})),
    coll:UDX_COLL.ud_horsestick&&UDX_COLL.ud_horsestick.piece,
    pin:(()=>{ const save=S.items; S.items=[{id:'x1',model:'ud_horsestick_1',av:udxHashFn(UDX_BASE.ud_horsestick_1),qty:1,place:{inst:[]}}]; S.project.avStamped=true; udxPinLegacy(); const m=S.items[0].model; S.items=save; return m; })() }; }""")
  check('Gậy hơi đầu ngựa + ống hơi VIC: đối tượng MỚI dùng bản làm lại', all(x['useV2'] and x['base'] for x in d['repl']), d['repl'])
  check('Bản làm lại chưa ghi "đã duyệt" (thiếu ảnh thật NSX)', all(x['qa']=='INSUFFICIENT_REFERENCE' for x in d['repl']), d['repl'])
  check('Dự án cũ có gậy ngựa bản cũ → giữ bản cũ (ghim __v1), không đổi hình ngầm', d['pin']=='ud_horsestick_1__v1', d['pin'])
  check('Gậy ngựa làm lại = 1 túi khí, van ở chỏm đuôi, hệ khí ĐẠT', d['air']['ok'] and d['air']['valves']==1, d['air'])
  check('14 mẫu lỗi nặng chưa làm lại: ẩn khỏi kho, AUTO_REWORK, không được duyệt, bỏ bảng cụm', len(d['defect'])==14 and all(x['hidden'] and x['qa']=='AUTO_REWORK' and not x['approved'] and not x['coll'] for x in d['defect']), [x for x in d['defect'] if not (x['hidden'] and x['qa']=='AUTO_REWORK')])
  check('Cụm 4 gậy ngựa vẫn chọn từng cây', d['coll']=='ud_horsestick_1')
  b.close()
check('Ảnh 6 góc gậy ngựa làm lại có trong audit/', bool(glob.glob(R+'/audit/**/ud_horsestick_1_6goc*.jpg',recursive=True)))
check('Không lỗi JS khi tải ứng dụng', not errs, errs[:2])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
