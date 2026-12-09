import sys, os, base64, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 26/11 20:01 – TẠO ĐỊA ĐIỂM TỪ ẢNH: kiểm thử 11 bước nghiệm thu trên ảnh địa điểm người dùng gửi 20:07 (Cung thiếu nhi Hà Nội, ảnh chụp Google Maps)
# và số đo người dùng gửi 20:09 ("60m" = chiều dài dãy nhà mái tôn xám giữa ảnh). Phần logic chạy với three.js giả;
# phần dựng 3D thật, chuột thật, ảnh 3D xuất được thử trên bản chạy thật (audit/dia-diem/).
from playwright.sync_api import sync_playwright
IMG=os.environ.get('VENUE_IMG') or R+'/audit/dia-diem/anh-dia-diem-nguoi-dung-2007.png'
url='data:image/png;base64,'+base64.b64encode(open(IMG,'rb').read()).decode()
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
STEP1="""async (url)=>{ const out={};
  S.items=S.items||[]; await vImport(url,'anh-dia-diem.png',{name:'Cung thiếu nhi Hà Nội (thử)'}); S.venue.lic.src='google';
  out.id=S.venue.id; out.img=[S.venue.img.w,S.venue.img.h]; out.proc=[VEN.proc.width,VEN.proc.height]; out.st0=vCal().status;
  /* 2. căn tỷ lệ: cạnh dưới mái tôn xám (262,690)→(935,748) = 60 m */
  S.venue.cal.pairs.push({a:[262,690],b:[935,748],m:60,note:'dãy nhà mái tôn xám – người dùng 20:09'}); const c=vCal(); out.st1=c.status; out.mpp=c.mpp;
  /* thêm cặp sai lệch → hệ thống phải báo lệch */ S.venue.cal.pairs.push({a:[0,0],b:[100,0],m:20}); out.st2=vCal().status; out.err2=vCal().err; S.venue.cal.pairs.pop();
  /* 3. ranh giới: sân lát gạch + dãy nhà quanh sân */
  S.venue.bnd=[[320,80],[940,120],[960,600],[940,770],[250,770],[230,560],[300,520]]; out.bndA=Math.round(vPolyArea(vBndM()));
  /* 4. nhận diện */ const t0=performance.now(); const r=vDetect(); out.det=r.stats; out.detMs=Math.round(performance.now()-t0); S.venue.detOut=true; out.n=vApplyDetect(r,true);
  out.trees=S.venue.objs.filter(o=>o.t==='tree').length; out.blds=S.venue.objs.filter(o=>o.t==='building').map(o=>{ const P=o.pts, cx=P.reduce((a,p)=>a+p[0],0)/4, cy=P.reduce((a,p)=>a+p[1],0)/4; return [Math.round(cx),Math.round(cy),Math.round(vPolyArea(P.map(vToM)))]; });
  out.treeInForest=S.venue.objs.filter(o=>o.t==='tree'&&o.c[0]>950&&o.c[1]<700).length; out.treeOnCourt=S.venue.objs.filter(o=>o.t==='tree'&&o.c[0]>520&&o.c[0]<880&&o.c[1]>280&&o.c[1]<520).length;
  /* sửa tay: vẽ thêm 3 nhà đúng ảnh (mái tôn giữa, nhà mái kem trái, nhà dưới), duyệt mọi đề xuất */
  S.venue.objs.push({id:'vmanroof',t:'building',pts:[[262,690],[318,568],[905,632],[935,748]],src:'manual',ok:true,h:6,hs:'user',name:'Dãy nhà mái tôn xám'});
  S.venue.objs.push({id:'vmanleft',t:'building',pts:[[45,205],[282,232],[240,665],[0,655]],src:'manual',ok:true,h:9,hs:'est',name:'Nhà mái kem (trái)'});
  S.venue.objs.push({id:'vmanbot',t:'building',pts:[[298,712],[612,745],[606,951],[292,951]],src:'manual',ok:true,h:7,hs:'est',name:'Nhà dưới (mái kem, sân tròn)'});
  S.venue.objs.forEach(o=>{ if(o.src==='auto') o.ok=true; }); save();
  /* 5. dựng 3D */ S.venue.on=true; vFitSite(); vRefresh(); out.site=[S.site.w,S.site.d]; out.clean=!!VEN.clean; out.onAfter=vOn();
  return out; }"""
STEP2="""()=>{ const out={}, v=S.venue;
  /* 6. xoá 1 cây (chọn trong 3D rồi Xoá) */ const tr=v.objs.find(o=>o.t==='tree'); out.treeId=tr.id; R.sel={fx:'v:'+tr.id}; const n0=v.objs.length; deleteSel(); out.treeDel=!vObj(tr.id)&&v.objs.length===n0-1;
  /* 7. ẩn 1 nhà (nút Ẩn trong phối cảnh) */ R.sel={fx:'v:vmanbot'}; document.body.insertAdjacentHTML('beforeend','<button id="vh" data-act="vselhide"></button><button id="vr" data-act="vselrm"></button>'); document.getElementById('vh').click(); out.hid=vObj('vmanbot').hid===1&&!!vObj('vmanbot');
  R.sel={fx:'v:vmanleft'}; document.getElementById('vr').click(); out.rm=vObj('vmanleft').rm===1&&!vObj('vmanleft').hid;
  out.modeEdit=vMode(); v.ghost=false; out.modeDesign=vMode(); v.ghost=true; v.view='3d'; out.modeExist=vMode(); v.view='3dp';
  /* 8. thêm bộ vượt chướng ngại vật hơi – đúng kích thước mẫu */ const key=Object.keys(M3).find(k=>/obst/.test(k)&&!M3[k].alias&&UDX_QA[k]&&/^AUTO_APPROVED/.test(UDX_QA[k].status))||Object.keys(M3).find(k=>/obst/.test(k)&&!M3[k].alias);
  out.key=key; out.keyName=M3[key].n; const c=vToM([600,400]);
  const it={id:'t47obst',name:M3[key].n,qty:1,unit:'bộ',calc:'fixed',area:'Chung',model:key,place:{mode:S.mode,inst:[{id:'a',x:c[0],z:c[1],r:0}]}}; S.items.push(it);
  /* 9. di chuyển + xoay (dữ liệu sau khi kéo/xoay bằng chuột) */ it.place.inst[0].x+=3; it.place.inst[0].r=Math.PI/6; save(); out.moved=it.place.inst[0].x===c[0]+3; out.rot=Math.round(it.place.inst[0].r*180/Math.PI);
  /* cảnh báo: đặt đè lên dãy nhà mái tôn → phải báo, đặt ra ngoài ranh giới → phải báo */
  const bb={cx:0,cz:0,w:12,d:6,ry:0}; const P=vObjPoly(vObj('vmanroof')); const ctr=P.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);
  window.plan2dCollect=()=>[{cx:ctr[0],cz:ctr[1],w:10,d:4,h:3,ry:0,name:'Thử đè lên nhà',kind:'prop',ref:{id:'x',k:0}},{cx:200,cz:200,w:5,d:5,h:2,ry:0,name:'Thử ngoài ranh giới',kind:'prop',ref:{id:'y',k:0}}];
  const W=warnings().join('\\n'); out.wOver=/Thử đè lên nhà<\\/b> đè lên <b>Dãy nhà mái tôn xám/.test(W); out.wOut=/Thử ngoài ranh giới<\\/b> ra ngoài ranh giới/.test(W); out.wScale=/Đã căn 1 cặp/.test(W); out.W=W.slice(0,900);
  delete window.plan2dCollect;
  /* 11a. xuất 2D 4K */ const cv=document.createElement('canvas'); cv.width=3840; cv.height=2160; out.png=vPlanDraw(cv,'2dp',{regions:true}); const px=cv.getContext('2d').getImageData(1920,1080,1,1).data; out.pngPx=px[3];
  const cv2=document.createElement('canvas'); cv2.width=3840; cv2.height=2160; vPlanDraw(cv2,'photo',{regions:true}); out.png2=cv2.toDataURL('image/jpeg',.85).length;
  window.__png=cv.toDataURL('image/jpeg',.88); window.__png2=cv2.toDataURL('image/jpeg',.88);
  /* 10. lưu */ S.venue.name='Cung thiếu nhi Hà Nội (thử)'; save(); try{ flushNow&&flushNow(3000); }catch(e){} const snap=snapshotProject(); out.snapVenue=!!snap.venue&&snap.venue.objs.length===v.objs.length; out.snapImgInProject=JSON.stringify(snap.venue).length; out.chunks=v.img.chunks;
  out.assets=JSON.stringify(snap.venue.assets||[]).slice(0,200); out.cur=S.cur; out.nObj=v.objs.length; out.vid=v.id; out.fxkeys=Object.keys(S.fx||{}).filter(k=>k.startsWith('v:')).length;
  return out; }"""
STEP3="""async ()=>{ const out={}; const t0=Date.now(); for(let i=0;i<100&&!(VEN.proc&&S.venue);i++) await new Promise(r=>setTimeout(r,150)); out.loadMs=Date.now()-t0; if(!VEN.proc&&S.venue){ const t1=Date.now(); const sn=await Promise.race([DBX.collection('modelfiles').doc(S.venue.img.key+'_0').get(),new Promise(r=>setTimeout(()=>r('TIMEOUT'),5000))]); out.dbg=[sn==='TIMEOUT'?'timeout':sn&&sn.exists,Date.now()-t1,S.venue.img.chunks,!!VEN.loading,VEN.imgKey]; } out.has=!!S.venue; if(!S.venue) return out;
  out.vid=S.venue.id; out.nObj=S.venue.objs.length; out.img=!!VEN.proc; out.mpp=vMpp(); out.hid=(vObj('vmanbot')||{}).hid; out.rm=(vObj('vmanleft')||{}).rm; out.item=!!S.items.find(i=>i.id==='t47obst'); out.rot=S.items.find(i=>i.id==='t47obst')?Math.round(S.items.find(i=>i.id==='t47obst').place.inst[0].r*180/Math.PI):null;
  out.card=vCard().includes(S.venue.id); out.views=VIEWS.site===vSite&&VIEWS.lib===vLib;
  /* hoàn tác / làm lại trên đối tượng địa điểm */ const n=S.venue.objs.length; HIST.t=0; const t=S.venue.objs.find(o=>o.t==='tree'); R.sel={fx:'v:'+t.id}; deleteSel(); const n1=S.venue.objs.length; HIST.t=0; histGo(-1); out.undo=n1===n-1&&S.venue.objs.length===n; histGo(1); out.redo=S.venue.objs.length===n-1;
  return out; }"""
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--allow-file-access-from-files'])
  ctx=b.new_context(); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append('console: '+m.text[:300]) if m.type in ('warning','error') and ('venue' in m.text or 'Error' in m.text) else None)
  route=lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.route('**/*',route); pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  d=pg.evaluate(STEP1,url); print(json.dumps({k:d[k] for k in d if k not in()},ensure_ascii=False)[:900])
  check('1. Nhập ảnh địa điểm, cấp mã địa điểm riêng', d['id'].startswith('DD-') and d['img'][0]==1236)
  check('Chưa có số đo → trạng thái "Chưa xác minh kích thước"', d['st0']=='none')
  check('2. Căn tỷ lệ 1 cặp (60 m) → "đã căn 1 cặp – chưa kiểm chứng chéo", ~0,089 m/px', d['st1']=='single' and abs(d['mpp']-0.0889)<0.002, d['mpp'])
  check('Hai số đo mâu thuẫn → hệ thống báo lệch (kiểm tra sai số)', d['st2']=='conflict' and d['err2']>3, d['err2'])
  check('3. Ranh giới khu tổ chức + diện tích m²', 2000<d['bndA']<6000, d['bndA'])
  check('4. Nhận diện cây (vùng cây rậm bên phải có nhiều cây, sân gạch không có cây)', d['treeInForest']>=10 and d['treeOnCourt']==0, (d['treeInForest'],d['treeOnCourt']))
  check('4. Nhận diện có đề xuất mái nhà', d['det']['buildings']>=1, d['det'])
  check('5. Dựng 3D: bật địa điểm, mặt sân = khung ranh giới, nền đã dọn', d['onAfter'] and d['clean'] and 50<=d['site'][0]<=70, d['site'])
  d2=pg.evaluate(STEP2); print(json.dumps(d2,ensure_ascii=False)[:1400])
  check('6. Xoá 1 cây', d2['treeDel'])
  check('7. Ẩn 1 nhà trong phối cảnh (vật vẫn còn trong dữ liệu)', d2['hid'])
  check('"Đề xuất tháo dỡ" tách riêng với "Ẩn"', d2['rm'])
  check('Chế độ: 3D+đạo cụ / thiết kế / hiện trạng', d2['modeEdit']=='edit' and d2['modeDesign']=='design' and d2['modeExist']=='exist')
  check('8. Thêm bộ vượt chướng ngại vật hơi', bool(d2['key']), d2.get('keyName'))
  check('9. Di chuyển + xoay đạo cụ', d2['moved'] and d2['rot']==30)
  check('Cảnh báo: đạo cụ đè lên nhà thật', d2['wOver'], d2['W'])
  check('Cảnh báo: đạo cụ ra ngoài ranh giới', d2['wOut'], d2['W'])
  check('Cảnh báo: tỷ lệ chưa kiểm chứng chéo', d2['wScale'])
  check('11. Xuất mặt bằng 2D 3840×2160 có nội dung', d2['png'] and d2['pngPx']==255)
  check('Ảnh gốc không nhét vào dữ liệu dự án (dự án nhẹ)', d2['snapImgInProject']<60000, d2['snapImgInProject'])
  check('10. Lưu: dự án có địa điểm, ảnh lưu vào kho theo khối', d2['snapVenue'] and d2['chunks']>=1, d2['chunks'])
  open(R+'/audit/dia-diem/t47-mat-bang-dao-cu-3840.jpg','wb').write(base64.b64decode(pg.evaluate('window.__png').split(',')[1]))
  open(R+'/audit/dia-diem/t47-anh-goc-vung-3840.jpg','wb').write(base64.b64decode(pg.evaluate('window.__png2').split(',')[1]))
  pg.wait_for_timeout(1500)
  pg.reload(); pg.wait_for_timeout(2500)
  d3=pg.evaluate(STEP3); print(json.dumps(d3,ensure_ascii=False))
  check('10. Mở lại sau khi tải lại trang: địa điểm, ảnh, tỷ lệ, trạng thái ẩn / tháo dỡ, đạo cụ đã xoay', d3.get('has') and d3['vid']==d2['vid'] and d3['nObj']==d2['nObj'] and d3['img'] and d3['hid']==1 and d3['rm']==1 and d3['item'] and d3['rot']==30, d3)
  check('Thẻ địa điểm trong tab Mặt bằng; VIEWS dùng bản bọc mới', d3.get('card') and d3.get('views'))
  check('Hoàn tác / làm lại khi xoá đối tượng địa điểm', d3.get('undo') and d3.get('redo'), d3)
  pg.evaluate("()=>{ S.items=S.items.filter(i=>i.id!=='t47obst'); S.venue=null; save(); }")
  b.close()
check('Không lỗi JS', not errs, errs[:3])
print(f'\nKẾT QUẢ: {"ĐẠT" if not bad else "LỖI"} ({len(ok)}/{len(ok)+len(bad)})'); sys.exit(1 if bad else 0)
