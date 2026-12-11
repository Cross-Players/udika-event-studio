import sys, os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 41 (11/12 07:44–07:50): anh chọn (A) mở rộng kho chính thức cho khách thấy cả thư viện đã kiểm định; loại mẫu đồ hơi không đúng quy cách (khối rời/lơ lửng/trùng). KD-040.
#  Mẫu đạt chuẩn (qua kiểm định liền khối) → duyệt chính thức, hiện cho khách. Mẫu sai → ẩn (dự án cũ vẫn dựng). Mẫu chưa đạt (bể bơi, nhân vật, kèm người, thiếu khí) → giữ Chờ duyệt.
from playwright.sync_api import sync_playwright
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
  pg=b.new_page(viewport={'width':1200,'height':820}); errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2500)
  a=pg.evaluate("""()=>{ if(typeof udxApplyApprovals==='function') udxApplyApprovals();
     const REMOVE=Object.keys(window.UDX_REMOVE41||{}), KEEP=window.UDX_KEEP41||[];
     const removed=REMOVE.map(k=>({k,hid:!!(M3[k]&&M3[k].alias),why:!!(M3[k]&&M3[k].hiddenReason),build:(()=>{try{return !!buildModel(k);}catch(e){return false;}})()}));
     const kept=KEEP.map(k=>({k,pend:!!(M3[k]&&M3[k].pendingNew),vis:!!(M3[k]&&!M3[k].alias)}));
     const off=Object.keys(window.UDX_OFFICIAL||{}); const notAppr=off.filter(k=>typeof udxIsApproved==='function'&&!udxIsApproved(k));
     const official=Object.keys(M3).filter(k=>!M3[k].alias&&typeof udxOfficial==='function'&&udxOfficial(k));
     return {removed,kept,nOff:off.length,notAppr,nOfficial:official.length,nPhoto:UDX_PHOTO_VERIFIED.length}; }""")
  check('Loại khỏi kho các mẫu không đúng quy cách (ẩn + ghi lý do), nhưng dự án cũ vẫn dựng được', all(x['hid'] and x['why'] and x['build'] for x in a['removed']) and len(a['removed'])>=10, [x for x in a['removed'] if not (x['hid'] and x['why'] and x['build'])])
  check('Mẫu chưa đạt chuẩn (bể bơi/nhân vật/kèm người/thiếu khí) giữ ở Chờ duyệt, chưa loại khỏi kho', all(x['pend'] and x['vis'] for x in a['kept']) and len(a['kept'])>=15, [x for x in a['kept'] if not (x['pend'] and x['vis'])])
  check('Mẫu đã duyệt đều tính là chính thức (udxIsApproved), và duyệt số lượng lớn', a['notAppr']==[] and a['nOff']>50, a)
  check('Kho chính thức mở rộng: nhiều hơn hẳn nhóm "dựng theo ảnh thật" (khách thấy cả thư viện đã kiểm định)', a['nOfficial']>=2*a['nPhoto'] and a['nOfficial']>=35, [a['nOfficial'],a['nPhoto']])
  # mẫu mới hiện ở chế độ ✏ Vẽ cho khách
  a2=pg.evaluate("""()=>{ document.body.classList.add('udx-ve'); if(typeof udxApplyApprovals==='function') udxApplyApprovals();
     return ['ud_bpad15','ud_foos125','ud_arch2_win','ud_hippo4','ud_horsehops'].map(k=>({k,pend:!!M3[k].pendingNew})); }""")
  check('Mẫu đạt chuẩn (kể cả arch2/hippo đã sửa, bộ ngựa) hiện cho khách ở chế độ Vẽ', all(not x['pend'] for x in a2), a2)
  # dự án cũ có món đã loại vẫn dựng đủ
  a3=pg.evaluate("""async()=>{ const k=Object.keys(window.UDX_REMOVE41||{})[0]; S.games=[]; S.items=[]; S.fx=Object.fromEntries(Object.keys(FXN).map(x=>[x,{del:1}])); addFromLib(k,0,0); save(); render(); scheduleBuild(true); await new Promise(r=>setTimeout(r,1500));
     return {k, n:R.props.filter(o=>o.userData.iid!==undefined).length, model:(S.items[0]||{}).model}; }""")
  check('Dự án cũ chứa mẫu đã loại vẫn dựng đủ (không mất món, giữ mã cũ)', a3['n']>=1 and a3['model']==a3['k'], a3)
  check('Anh vẫn tự bỏ duyệt 1 mẫu (LM.approved=false được tôn trọng)', pg.evaluate("""()=>{ const k=Object.keys(window.UDX_OFFICIAL)[0]; LM[k]=Object.assign({},LM[k],{approved:false}); const r=udxIsApproved(k); LM[k]=Object.assign({},LM[k],{approved:null}); return r===false; }"""))
  check('Không lỗi trang', not errs, errs[:3])
  b.close()
print(f'\n{len(ok)}/{len(ok)+len(bad)} ĐẠT'); sys.exit(1 if bad else 0)
