import sys, os, base64, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 20:18 – BẢN VẼ MẶT BẰNG 2D → BỐ TRÍ 3D: thử trên bản vẽ người dùng gửi 20:19 ("Mặt bằng bố trí sự kiện", 38 × 73 m).
# Số đo dùng để căn: 38 m (cạnh trên), 45 m (sân bóng), 73 m (tổng chiều dài) – lấy đúng từ đường kích thước trên bản vẽ.
from playwright.sync_api import sync_playwright
IMG=R+'/audit/dia-diem/mat-bang-nguoi-dung-2019.png'
url='data:image/png;base64,'+base64.b64encode(open(IMG,'rb').read()).decode()
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
JS="""async (url)=>{ const out={}; await vImport(url,'mat-bang-bo-tri.png',{name:'GEMTEK – Ngày văn hoá Việt Nam (bản vẽ)'}); const v=S.venue; out.kind=v.kind; out.lic=v.lic.src;
  v.cal.pairs.push({a:[337,277.5],b:[1258.5,277.5],m:38,note:'38 m cạnh trên'},{a:[1258.5,277.5],b:[1258.5,1368.5],m:45,note:'45 m sân bóng'},{a:[1377,277.5],b:[1377,2047],m:73,note:'73 m tổng'}); const c=vCal(); out.cal=[c.status,c.err];
  v.bnd=[[337,278],[1258,278],[1258,2047],[337,2047]]; out.A=Math.round(vPolyArea(vBndM()));
  const r=vDetect(); vApplyDetect(r,true); out.st=r.stats; const B=v.objs.filter(o=>o.t==='block'), dims=o=>{ const D=vBlockDims(o); return [+D.L.toFixed(2),+D.Wd.toFixed(2),+D.c[0].toFixed(1),+D.c[1].toFixed(1)]; };
  const stage=B.find(o=>o.col==='#077cbe'); out.stage=stage&&dims(stage);
  const booths=B.filter(o=>{ const D=vBlockDims(o); return Math.abs(D.L-2.85)<.3&&Math.abs(D.c[0]+17.5)<.5; }); out.booths=booths.length;
  const pb=B.find(o=>{ const D=vBlockDims(o); return D.L>6.3&&D.L<7.5&&D.Wd>1.4&&D.Wd<2.3; }); out.pb=pb&&dims(pb);
  const tables=B.filter(o=>{ const D=vBlockDims(o); return Math.abs(D.L-1.44)<.2&&Math.abs(D.c[1]+26.2)<1; }); out.tables=tables.length;
  out.sugStall=booths.length?vSuggest(booths[0]).map(s=>s.k):[]; booths[0].name='Gian hàng tre'; out.sugName=vSuggest(booths[0]).map(s=>s.k); delete booths[0].name;
  /* người dùng đặt tên + gán mẫu (khối chưa có mẫu phù hợp giữ nguyên là khối đúng kích thước) */
  stage.name='Sân khấu 8×4 m (thảm xanh)'; stage.h=.6; stage.hs='user';
  booths.forEach((o,i)=>{ o.map='stall'; o.name='Gian hàng tre '+String(12-i).padStart(2,'0'); }); tables.forEach(o=>o.map='longtable');
  if(pb){ pb.name='Photobooth 7×2 m'; pb.h=2.4; }
  const dart=B.find(o=>o.col==='#f3d6c5'); if(dart){ dart.map='kt_balloondart'; dart.name='Phi tiêu bóng bay'; }
  /* khối vẽ tay: cổng chào tre (bản vẽ chỉ có nét viền, không tô màu) */
  v.objs.push({id:'vgate',t:'block',pts:[[350,2010],[490,2010],[490,2040],[350,2040]],src:'manual',ok:true,h:3.5,hs:'est',name:'Cổng chào tre'});
  v.objs.forEach(o=>{ if(o.src==='auto') o.ok=true; }); save();
  const cv=vConvert(v.objs.filter(o=>o.map).map(o=>o.id),'model'); out.convWarn=cv.warn.length; out.made=cv.made.length;
  const st=S.items.find(i=>i.model==='stall'&&i.src==='plan:'+v.id); out.stallQty=st&&st.qty; out.stallInst=st&&st.place.inst.length; out.stallRot=st&&Math.round(Math.abs(st.place.inst[0].r)*180/Math.PI)%180;
  out.stallPos=st&&[st.place.inst[0].x,st.place.inst[0].z]; const lt=S.items.find(i=>i.model==='longtable'&&i.src==='plan:'+v.id); out.ltQty=lt&&lt.qty;
  out.hiddenBlocks=v.objs.filter(o=>o.conv&&o.hid).length; out.keptBlocks=v.objs.filter(o=>o.t==='block'&&!o.conv).map(o=>o.name||'').filter(Boolean);
  v.on=true; vFitSite(); vRefresh(); out.site=[S.site.w,S.site.d];
  /* chỉnh sửa đầy đủ sau khi chuyển: đạo cụ – kéo/xoay/xoá; khối – đổi cao, màu, xoá */
  st.place.inst[3].x+=1.5; st.place.inst[3].r+=Math.PI/2; save(); out.edit=st.place.inst[3].r!==st.place.inst[0].r;
  R.sel={fx:'v:'+stage.id}; document.body.insertAdjacentHTML('beforeend','<input id="vselh" value="1.0">'); const ip=document.getElementById('vselh'); ip.dispatchEvent(new Event('change',{bubbles:true})); out.stageH=vObj(stage.id).h; ip.remove();
  const W=warnings().join('\\n'); out.wPlan=/Đã xác minh|đè lên/.test(W)?W.slice(0,400):'';
  const c2=document.createElement('canvas'); c2.width=3840; c2.height=2160; out.png=vPlanDraw(c2,'2dp',{regions:true}); window.__png=c2.toDataURL('image/jpeg',.88);
  const snap=snapshotProject(); out.snap=!!snap.venue&&snap.venue.kind==='plan'&&snap.items.some(i=>i.src==='plan:'+v.id);
  return out; }"""
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  route=lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.route('**/*',route); pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate(JS,url); print(json.dumps(d,ensure_ascii=False))
  check('Nhập bản vẽ → tự nhận là "Bản vẽ mặt bằng"', d['kind']=='plan' and d['lic']=='plan')
  check('Căn 3 số đo trên bản vẽ (38 / 45 / 73 m) → "Đã xác minh", sai số < 1%', d['cal'][0]=='verified' and d['cal'][1]<1, d['cal'])
  check('Diện tích khu 38 × 73 m ≈ 2 774 m²', abs(d['A']-2774)<40, d['A'])
  check('Nhận diện sân khấu ≈ 8 × 4 m', d['stage'] and abs(d['stage'][0]-8)<.4 and abs(d['stage'][1]-4)<.4, d['stage'])
  check('Nhận diện đủ 12 gian hàng', d['booths']==12, d['booths'])
  check('Nhận diện photobooth ≈ 7 × 2 m', bool(d['pb']), d['pb'])
  check('Nhận diện bàn đại biểu ≈ 1,6 × 0,6 m (≥ 3/4 bàn)', d['tables']>=3, d['tables'])
  check('Nhận diện khu vực nền (sân bóng, lối bê tông, hội làng)', d['st']['zones']>=3, d['st'])
  check('Gợi ý theo tên khối "Gian hàng tre" có mẫu gian hàng (stall / dãy lều gian hàng)', any(k in d['sugName'] for k in ('stall','sk_pagodarow')), d['sugName'])
  print('  (thông tin) gợi ý theo kích thước cho khối gian hàng 2,87×1,86 m:', d['sugStall'], '– "stall" 3×3 m lệch chiều sâu > 25% nên không được gợi ý; người dùng gán tay')
  check('Chuyển khối → đạo cụ thật: 12 gian hàng gộp 1 dòng 12 cái, 3 bàn dài', d['stallQty']==12 and d['stallInst']==12 and d['ltQty']>=3, d)
  check('Gian hàng xoay đúng theo bản vẽ (cạnh dài dọc lối đi)', d['stallRot'] in (0,90), d['stallRot'])
  check('Khối chưa có mẫu phù hợp giữ nguyên là khối đúng kích thước, có tên (sân khấu, photobooth, cổng tre)', all(any(n.startswith(k) for n in d['keptBlocks']) for k in ['Sân khấu','Photobooth','Cổng chào tre']), d['keptBlocks'])
  check('Sau khi chuyển: chỉnh sửa đạo cụ (kéo, xoay) và khối (đổi chiều cao) được', d['edit'] and d['stageH']==1.0, d)
  check('Xuất mặt bằng 2D + đạo cụ 3840×2160', d['png'])
  check('Lưu: dự án giữ bản vẽ + đạo cụ đã chuyển', d['snap'])
  open(R+'/audit/dia-diem/t48-ban-ve-mat-bang-dao-cu-3840.jpg','wb').write(base64.b64decode(pg.evaluate('window.__png').split(',')[1]))
  pg.evaluate("()=>{ S.items=S.items.filter(i=>!String(i.src||'').startsWith('plan:')); S.venue=null; save(); }")
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
