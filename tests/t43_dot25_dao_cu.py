import sys, os, glob
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# ĐỢT 25 (26/11 16:20–17:21): ~45 đạo cụ mới theo ảnh/bản vẽ anh gửi; không dựng nhân vật có bản quyền (Pikachu, Angry Birds).
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info if not cond else '')
KEYS=['ud_costume_shark','ud_costume_ballerina','ud_costume_trexride','ud_horsehop_tube','ud_teamtube_5','ud_helmet_ballcup','ud_stool_plastic','ud_stickball_tower','ud_rainbowtunnel_6','ud_obst8_climb','ud_obst10_frame','ud_obst18','ud_airstool_gate','ud_airball_50','ud_airstool_set','ud_obst13_rainbow','ud_bowlinglane','ud_bowlpins10','ud_bowlball_soft','ud_bowlinglane_set','ud_clawsnack_giant','ud_wallclimb_rope','ud_wallclimb_set5','ud_balldrop7','ud_crawlframe_camo','ud_buttonpillar7','ud_animaltarp','ud_airhammer','ud_hammertarp_set','ud_welcomearch_geo','ud_welcomearch_forest','ud_welcomearch_space','ud_waterslide2_yellow','ud_waterslide2_white','ud_kidsslide_palm','ud_welcomearch_candy','ud_welcomearch_castle','ud_welcomearch_v','ud_tosswall_12','ud_airpin_orange','ud_airpin_yellow','ud_airpin_red','ud_airpin_pink','ud_airpins4_set']
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""(K)=>{ udxApplyApprovals(); const out={}; K.forEach(k=>{ let built=false, air=null, err=null; try{ const g=buildModel(k); built=!!g; const A=g.userData.air; air=A?udxAirCheck(A).ok:null; }catch(e){ err=String(e).slice(0,120); }
      const q=UDX_QA[k]||{}; out[k]={exists:!!M3[k],name:M3[k]&&M3[k].n,built,air,err,status:q.status,kind:q.kind||'',ref:(q.ref||[]).length,approved:udxIsApproved(k)}; });
    return {out, coll:['ud_airstool_set','ud_hammertarp_set','ud_wallclimb_set5','ud_obst18','ud_bowlinglane_set','ud_airpins4_set'].map(k=>[k,!!UDX_COLL[k]]), ver:APP_VERSION,
      copyright:Object.keys(M3).filter(k=>/pikachu|angry|angrybird/i.test(k+' '+(M3[k].n||''))) }; }""",KEYS)
  o=d['out']
  check('44 khoá mới có trong kho, dựng được, không lỗi', all(o[k]['exists'] and o[k]['built'] and not o[k]['err'] for k in KEYS), [ (k,o[k]['err']) for k in KEYS if not (o[k]['exists'] and o[k]['built'] and not o[k]['err'])])
  check('Mọi khoá mới có trạng thái kiểm định + nguồn ảnh', all(o[k]['status'] and o[k]['ref']>0 for k in KEYS), [k for k in KEYS if not (o[k]['status'] and o[k]['ref'])])
  check('Đồ hơi duyệt tự động: hệ khí ĐẠT', all(o[k]['air'] for k in KEYS if o[k]['status'].startswith('AUTO_APPROVED') and o[k]['kind']!='rigid'), [k for k in KEYS if o[k]['status'].startswith('AUTO_APPROVED') and o[k]['kind']!='rigid' and not o[k]['air']])
  check('Cổng rừng + cổng vũ trụ: đã dựng lại theo ảnh thật (18:25) và có trạng thái kiểm định', all(o[k]['status'] and o[k]['built'] for k in ['ud_welcomearch_forest','ud_welcomearch_space']))
  check('Bộ món rời có bảng cụm (chọn riêng từng món)', all(x[1] for x in d['coll']), d['coll'])
  check('Không có mẫu nhân vật bản quyền (Pikachu/Angry Birds)', not d['copyright'], d['copyright'])
  check('Tên trụ ném bóng rổ / bộ trụ lấy bóng đúng tên anh gọi', 'Bộ ném bóng rổ hơi' in o['ud_airstool_set']['name'] and 'Bộ trụ tròn lấy bóng' in o['ud_stickball_tower']['name'])
  check('Phiên bản ứng dụng đã nâng', d['ver']>='2026.11.26-1730', d['ver'])
  b.close()
miss=[k for k in KEYS if not glob.glob(R+f'/audit/**/{k}_6goc*.jpg',recursive=True)]
check('Ảnh 6 góc của mọi khoá mới có trong audit/', not miss, miss)
check('Không lỗi JS khi tải ứng dụng', not errs, errs[:2])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
