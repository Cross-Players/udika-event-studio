import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 20:30: kho chính thức chỉ còn mẫu đã đặt cạnh ảnh gốc cùng góc và khớp; mẫu duyệt theo luật cũ ẩn khỏi kho nhưng dự án cũ dựng y nguyên.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>{ delete S.libQaOnly; const keys=Object.keys(M3).filter(k=>!M3[k].alias&&!M3[k].custom); const shown=keys.filter(k=>libMatch(k)&&!/^bd_/.test(k));   /* khung Backdrop thông minh (đợt 30) là khung kỹ thuật, ảnh do người dùng tải → luôn hiện, không phải mẫu dựng theo ảnh */
    const officialSet=keys.filter(k=>typeof udxOfficial==='function'&&udxOfficial(k)).sort();
    return {shown:shown.sort(),officialSet,photoVer:UDX_PHOTO_VERIFIED.slice().sort(),recheck:keys.filter(k=>UDX_QA[k]&&UDX_QA[k].recheck).length,recheckAll:UDX_RECHECK.length,obstApproved:udxIsApproved('kt_obstacle14'),horse:udxIsApproved('vic_horse'),lib:vLib().includes('('+officialSet.length+')'),views:VIEWS.lib===vLib}; }""")
  print(json.dumps(d,ensure_ascii=False)[:800])
  # Đợt 41: anh mở rộng kho chính thức cho khách thấy cả thư viện → view mặc định = mọi mẫu đã qua kiểm định (udxOfficial), vẫn gồm trọn nhóm ảnh thật (UDX_PHOTO_VERIFIED)
  check('Kho chính thức (mặc định) = đúng các mẫu đã qua cổng kiểm định (udxOfficial); vẫn gồm trọn nhóm dựng theo ảnh thật', d['shown']==d['officialSet'] and set(d['photoVer']).issubset(set(d['shown'])) and len(d['shown'])>len(d['photoVer']), {'shown-not-official':[k for k in d['shown'] if k not in d['officialSet']],'photoVer-not-shown':[k for k in d['photoVer'] if k not in d['shown']]})
  check('37 mẫu kho (duyệt theo luật cũ) gắn cờ làm lại theo ảnh', d['recheck']==37, d['recheck'])
  check('Ẩn khỏi kho nhưng KHÔNG đổi phiên bản dự án cũ (bản dựng lại gần nhất vẫn dùng)', d['obstApproved'] and d['horse'])
  check('Ô lọc hiện đúng số mẫu chính thức trong tab Kho', d['lib'] and d['views'])
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
