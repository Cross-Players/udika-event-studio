import sys, os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 19:17 (MASTER PROMPT VI–IX): ẩn/hiện, khoá, xoá vật cảnh nền có lưu, độ phân giải ảnh xuất. Kiểm phần logic (three.js giả);
# phần chọn bằng chuột / vòng xoay phải thử bằng chuột thật trên bản chạy thử (ghi trong HUONG-DAN-TRIEN-KHAI.md).
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info if not cond else '')
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  route=lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.route('**/*',route); pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>{ const out={};
    const it={id:'t46',name:'Đạo cụ thử',qty:2,unit:'cái',calc:'fixed',area:'Chung',model:'ud_airball_50',place:{mode:S.mode,inst:[{id:'a',x:1,z:1,r:0},{id:'b',x:3,z:1,r:0}]}}; S.items.push(it);
    R.sel={id:'t46',k:0}; S.selAll=false;
    document.body.insertAdjacentHTML('beforeend','<button id="h1" data-act="udxlock"></button><button id="h2" data-act="udxhide"></button><button id="h3" data-act="udxunhide"></button>');
    document.getElementById('h1').click(); out.locked=!!it.place.inst[0].lock;
    it.place.inst[0].x=9; it.place.inst[0].r=1.2; save(); out.lockKeepsPos=it.place.inst[0].x===1&&it.place.inst[0].r===0;
    const n0=it.place.inst.length; deleteSel(); out.lockBlocksDelete=S.items.includes(it)&&it.place.inst.length===n0;
    document.getElementById('h1').click(); out.unlocked=!it.place.inst[0].lock;
    R.sel={id:'t46',k:1}; document.getElementById('h2').click(); out.hidden=!!it.place.inst[1].hid;
    out.chips=sceneChips().includes('Hiện lại 1 đạo cụ đã ẩn');
    document.getElementById('h3').click(); out.unhidden=!it.place.inst[1].hid;
    S.envDel={'beach@4,8':1}; save(); const snap=snapshotProject(); out.envSaved=!!(snap.envDel&&snap.envDel['beach@4,8']);
    out.pkeys=PKEYS.includes('envDel');
    S.photoRes='3840x2160'; out.res=JSON.stringify(window.UDX_PHOTO); S.photoRes='';
    out.resUI=(()=>{ const r=document.querySelector('#udxMenuOut #udxres'); return !!r&&r.textContent.includes('4K 3840 × 2160'); })();   /* Đợt 37: độ phân giải ảnh chuyển sang 📤 Xuất */
    out.envChip=sceneChips().includes('Khôi phục 1 vật nền đã xoá');
    const unv=Object.keys(M3).find(k=>!M3[k].alias&&!M3[k].custom&&!(UDX_QA[k]&&/^AUTO_APPROVED/.test(UDX_QA[k].status))), okk=Object.keys(M3).find(k=>!M3[k].alias&&UDX_QA[k]&&/^AUTO_APPROVED/.test(UDX_QA[k].status)&&!UDX_QA[k].recheck); /* 20:30: mẫu duyệt luật cũ (recheck) không còn trong kho chính thức */
    delete S.libQaOnly; out.libDefaultHidesUnverified=!libMatch(unv)&&libMatch(okk); S.libQaOnly=false; out.libToggleShowsAll=libMatch(unv); delete S.libQaOnly;
    S.items=S.items.filter(i=>i!==it); S.envDel={}; save(); return out; }""")
  check('Khoá đối tượng', d['locked'])
  check('Đối tượng khoá: kéo/xoay nhầm không đổi vị trí, góc khi lưu', d['lockKeepsPos'])
  check('Đối tượng khoá: không xoá nhầm', d['lockBlocksDelete'])
  check('Mở khoá', d['unlocked'])
  check('Ẩn đối tượng + ☰ Cảnh hiện nút "Hiện lại đạo cụ đã ẩn"', d['hidden'] and d['chips'])
  check('Hiện lại đạo cụ đã ẩn', d['unhidden'])
  check('Vật cảnh nền đã xoá được lưu trong dự án (envDel trong khoá lưu) → tải lại không mọc lại', d['envSaved'] and d['pkeys'])
  check('☰ Cảnh có nút khôi phục vật nền đã xoá', d['envChip'])
  check('Chọn độ phân giải ảnh xuất Full HD / 2K / 4K', d['res']=='{"w":3840,"h":2160}' and d['resUI'], d['res'])
  check('Kho chính thức MẶC ĐỊNH chỉ hiện mẫu đã kiểm định đạt; bỏ chọn lọc mới thấy mẫu chưa đối chiếu', d['libDefaultHidesUnverified'] and d['libToggleShowsAll'])
  b.close()
check('Không lỗi JS khi tải ứng dụng', not errs, errs[:2])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
