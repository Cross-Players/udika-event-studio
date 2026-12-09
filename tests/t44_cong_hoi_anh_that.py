import sys, os, glob, json, hashlib
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# ĐỢT 26 (18:25): cổng hơi phải đúng ảnh sản phẩm thật – không tự thiết kế lại. Kiểm:
#  1) mọi khoá cổng (kể cả bản __v1/__v2 và mẫu trùng) dựng bằng udxRelief từ đúng ảnh của chính nó → tải lại dự án cũ cũng ra bản đúng;
#  2) dữ liệu cổng đã đối chiếu không bị đổi ngầm (dấu vân tay = quality/golden-assets/cong-hoi-anh-that-1900.json);
#  3) số đo so sánh ảnh gốc ↔ render cùng góc đạt ngưỡng cho mẫu được duyệt; mẫu chưa đạt không được duyệt;
#  4) có tờ so sánh + ảnh 6 góc + ảnh nguồn cho từng khoá; ảnh nét cao có trong assets/relief/.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info if not cond else '')
GOLD=json.load(open(R+'/quality/golden-assets/cong-hoi-anh-that-1900.json'))
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>{ udxApplyApprovals(); const out={};
     Object.entries(UDX_RELIEF_MAP).forEach(([k,r])=>{ const vs=[k,k+'__v1',k+'__v2'].filter(x=>M3[x]); const rel=vs.map(x=>{ const rec=[], _u=window.udxRelief; window.udxRelief=function(g,key,o){ rec.push(key); return _u(g,key,o); }; try{ buildModel(x); } finally{ window.udxRelief=_u; } return [x,rec.length===1?rec[0]:rec.join('+')||null]; });
       const q=UDX_QA[k]||{}; out[k]={r,rel,status:q.status,ref:q.ref||[],approved:udxIsApproved(k),alias:!!M3[k].alias}; });
     const sp={}; Object.entries(UDX_RELIEF).forEach(([r,s])=>sp[r]={d:s.d,lo:s.lo,W:s.W,H:s.H,D:s.D,hi:s.hi,hiB:s.hiB}); return {out,sp}; }""")
  o=d['out']; sp=d['sp']
  check('13 khoá cổng (và mọi bản __v1/__v2) đều dựng từ đúng ảnh của mình (udxRelief)', all(all(f==v['r'] for x,f in v['rel']) for v in o.values()), {k:v['rel'] for k,v in o.items() if not all(f==v['r'] for x,f in v['rel'])})
  h=lambda s: hashlib.sha256(s.encode()).hexdigest()[:16]
  drift=[r for r,g in GOLD['relief'].items() if r in sp and (h(sp[r]['d'])!=g['d'] or h(sp[r]['lo'])!=g['lo'])]
  check('Dữ liệu cổng đã đối chiếu ảnh không bị đổi ngầm (so dấu vân tay)', not drift, drift)
  M=GOLD['metrics']; badm=[k for k,v in o.items() if str(v['status']).startswith('AUTO_APPROVED') and not (M[v['r']]['iou']>=.93 and M[v['r']]['dE_median']<=15)]
  check('Mẫu được duyệt đều đạt ngưỡng so ảnh (IoU bóng ≥ 0,93; ΔE trung vị ≤ 15)', not badm, badm)
  check('Mẫu chưa đạt (NEEDS_REWORK) không được duyệt', all(not v['approved'] for v in o.values() if v['status']=='NEEDS_REWORK'))
  check('Mỗi cổng có ảnh nguồn', all(v['ref'] and all(os.path.exists(R+'/'+f) for f in v['ref']) for v in o.values()), [k for k,v in o.items() if not v['ref'] or not all(os.path.exists(R+'/'+f) for f in v['ref'])])
  check('Ảnh nét cao mặt trước/sau có trong assets/relief/', all(os.path.exists(R+'/'+s['hi']) and os.path.exists(R+'/'+s['hiB']) for s in sp.values()), [r for r,s in sp.items() if not (os.path.exists(R+'/'+s['hi']) and os.path.exists(R+'/'+s.get('hiB','x')))])
  b.close()
miss=[k for k in o if not glob.glob(R+f'/audit/cong-anh-that-1900/{k}_sosanh_*.jpg') or not glob.glob(R+f'/audit/**/{k}_6goc*.jpg',recursive=True)]
check('Có tờ so sánh ảnh gốc ↔ render và ảnh 6 góc cho từng khoá', not miss, miss)
check('Không lỗi JS khi tải ứng dụng', not errs, errs[:2])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
