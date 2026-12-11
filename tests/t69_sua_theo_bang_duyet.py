import sys, os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 40 (11/12 01:05–01:26): anh duyệt bảng giữ / sửa / ẩn 154 mẫu đồ hơi: "#21, #50, #39 là chưa được, các cái khác ok … triển khai đồng loạt".
#  01:26: "những cái mà sai như #21, #39, #50 thì chủ động xóa luôn ở trong kho"; 01:28–01:29 "cả cái #4 … #24", "những cái sai thì bỏ đi luôn".
#  → mẫu sửa là mẫu MỚI dựng theo sản phẩm thật (không đè builder cũ); ẩn obstaclecastle + ud_obstacle_ry; đổi tên ngắn dm_plane. KD-036. three r128 thật.
from playwright.sync_api import sync_playwright
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
NEW={'ud_bpad15':'gg_bouncepad','ud_cater9':'walkingtrack','ud_climb2':'vic_climbtower','ud_foos125':'vic_foosball','ud_obst_bw25':'vic_obstacle','ud_obst_ob16':'dm_obstacle16','ud_obst_ry2b':'ud_obstacle_ryb'}
KEYS=list(NEW)
VER={'ud_bpad15':(1.5,1.5,None),'ud_foos125':(12.5,6.5,2.5)}
COURSE=['ud_obst_bw25','ud_obst_ob16','ud_obst_ry2b']
HIDE=['obstaclecastle','ud_obstacle_ry']+list(NEW.values())
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
  pg=b.new_page(viewport={'width':1200,'height':800}); errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.add_init_script("try{ const u=JSON.parse(localStorage.getItem('teamstage_ui_v2')||'{}'); u.ui='full'; localStorage.setItem('teamstage_ui_v2',JSON.stringify(u)); }catch(e){}")
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2500)
  a=pg.evaluate("""(K)=>{ const out={}; K.forEach(k=>{ const m=M3[k]; if(!m){ out[k]={miss:1}; return; } let g, e=''; try{ g=buildModel(k); }catch(x){ e=String(x); }
      if(!g){ out[k]={err:e}; return; } const b=new THREE.Box3(); g.updateMatrixWorld(true); g.traverse(o=>{ if(!o.isMesh) return; let q=o, skip=false; while(q&&q!==g){ if(q.userData&&(q.userData.blower||q.userData.acc)) skip=true; q=q.parent; } if(!skip) b.expandByObject(o); }); const s=new THREE.Vector3(); b.getSize(s);
      const A=g.userData&&g.userData.air, ac=A?udxAirCheck(A):null, cc=udxCourseCheck(g), q=UDX_QA[k]||{};
      out[k]={pend:!!m.pendingNew, appr:(typeof udxIsApproved==='function'&&udxIsApproved(k)), fam:m.fam||'', qa:q.status||'', rep:q.replaces||'', ref:(q.ref||[]).join(' '), dims:q.dims||'', short:!!(UDX_SHORT[k]), y0:+b.min.y.toFixed(3), sx:+s.x.toFixed(2), sy:+s.y.toFixed(2), sz:+s.z.toFixed(2),
        air:ac?ac.ok:null, airErr:ac?ac.err.slice(0,3):[], course:cc?cc.ok:null, courseErr:cc?cc.err.slice(0,3):[], belt:g.userData.belt||null, cL:g.userData.udxCourse?g.userData.udxCourse.L:null, cW:g.userData.udxCourse?g.userData.udxCourse.W:null,
        vc:(()=>{ let n=0; g.traverse(o=>{ if(o.isMesh&&o.geometry&&o.geometry.index) n+=o.geometry.index.count/3; }); return Math.round(n); })()}; }); return out; }""",KEYS)
  miss=[k for k in KEYS if 'miss' in a[k] or 'err' in a[k]]
  check('7 mẫu sửa (Đợt 40) có trong kho và dựng được, không lỗi', not miss and not errs, [miss,[a[k] for k in miss],errs[:2]])
  # Đợt 41: 7 mẫu sửa đã duyệt chính thức (hiện cho khách); vẫn là mẫu MỚI, ghi mẫu cũ được thay + nguồn
  check('Mẫu sửa đã duyệt chính thức, có tên ngắn, ghi mẫu cũ được thay và nguồn đối chiếu (link)', all(not a[k].get('pend') and a[k].get('short') and a[k].get('qa','').startswith('AUTO_APPROVED') and a[k].get('rep')==NEW[k] and ('http' in a[k].get('ref','') or 'ảnh' in a[k].get('ref','')) for k in KEYS), {k:(a[k].get('pend'),a[k].get('qa'),a[k].get('rep')) for k in KEYS})
  check('Đáy chạm đất y = 0', all(abs(a[k].get('y0',9))<=0.06 for k in KEYS), {k:a[k].get('y0') for k in KEYS})
  check('Hệ khí hợp lệ (udxAirCheck) – không khoang rời, khoang kín có van', all(a[k].get('air') for k in KEYS), {k:a[k].get('airErr') for k in KEYS if not a[k].get('air')})
  check('3 nhà hơi liên hoàn dựng bằng udxCourse và qua kiểm tra đường chạy (không chồng lấn, không chặn lối)', all(a[k].get('course') is True for k in COURSE), {k:a[k].get('courseErr') for k in COURSE})
  def near(v,t,tol): return t is None or abs(v-t)<=tol
  bd={}
  for k,(L,W,H) in VER.items():
    d=a[k]; dims=sorted([d['sx'],d['sz']],reverse=True); want=sorted([L,W],reverse=True)
    if not (near(dims[0],want[0],max(.15,want[0]*.06)) and near(dims[1],want[1],max(.15,want[1]*.08)) and near(d['sy'],H,max(.3,(H or 0)*.15))): bd[k]=(d['sx'],d['sz'],d['sy'],(L,W,H))
  bt=a['ud_cater9'].get('belt') or {}
  ob=a['ud_obst_ob16']
  check('Kích thước theo NSX: đệm tâng bóng Ø 1,5 m; bi lắc 12,5 × 6,5 × 2,5 m; liên hoàn cam đen đệm 16 × 4 m (theo báo giá); đai bánh xích dài 9,2 m rộng 0,45 m', not bd and abs(bt.get('len',0)-9.2)<.1 and abs(bt.get('width',0)-.45)<.01 and ob['cL']==16 and ob['cW']==4 and abs(ob['sx']-16)<.2, [bd,bt,ob])
  bw=a['ud_obst_bw25']; check('Liên hoàn xanh trắng: đệm ~25 × 3,6 m (dài theo LIST VIC)', bw['cL']==25 and bw['cW']==3.6 and abs(bw['sx']-25)<.2, bw)
  check('Số tam giác vừa phải (mỗi mẫu < 160 nghìn)', all(a[k]['vc']<160000 for k in KEYS), {k:a[k]['vc'] for k in KEYS})
  # mẫu cũ: builder giữ nguyên, vẫn dựng được; 2 mẫu ẩn khỏi kho (cả bản __v2) nhưng dự án cũ vẫn dựng
  pg.wait_for_timeout(300)
  a=pg.evaluate("""([H,OLD])=>{ udxApplyApprovals(); const lib=Object.keys(M3).filter(k=>!M3[k].alias); const r={};
      H.forEach(k=>{ r[k]={hid:!lib.includes(k)&&!(M3[k+'__v2']&&lib.includes(k+'__v2')), why:M3[k].hiddenReason||'', build:!!buildModel(k)}; });
      const old={}; OLD.forEach(k=>{ let ok=false; try{ ok=!!buildModel(k); }catch(e){} old[k]={ok, inLib:lib.includes(k), newIn:Object.keys(M3).some(n=>M3[n].replaces===k&&!M3[n].alias)}; });
      const s1=udxSearch('máy bay bơm hơi').map(x=>x.k||x.key||x).slice(0,8), s2=udxSearch('tên lửa bơm hơi').map(x=>x.k||x.key||x).slice(0,8);
      return {r,old,name:M3.dm_plane.n,s1:JSON.stringify(s1),s2:JSON.stringify(s2)}; }""",[HIDE,list(NEW.values())])
  check('Gỡ khỏi kho 9 mẫu sai (obstaclecastle, ud_obstacle_ry + 7 mẫu đã có mẫu thay, kể cả bản __v2), có lý do; vẫn dựng được cho dự án cũ', all(v['hid'] and v['why'] and v['build'] for v in a['r'].values()), a['r'])
  check('7 mẫu cũ được thay: builder giữ nguyên, vẫn dựng; mẫu mới thay thế có trong kho', all(v['ok'] and not v['inLib'] and v['newIn'] for v in a['old'].values()), a['old'])
  check('#36 dm_plane đổi tên ngắn "Tên lửa bơm hơi"; tìm "máy bay bơm hơi" và "tên lửa bơm hơi" đều ra', a['name'].startswith('Tên lửa') and 'dm_plane' in a['s1'] and 'dm_plane' in a['s2'], a)
  # dự án cũ có món mẫu ẩn: mở lại vẫn dựng đúng mã cũ
  a=pg.evaluate("""async()=>{ S.games=[]; S.items=[]; S.fx=Object.fromEntries(Object.keys(FXN).map(k=>[k,{del:1}])); addFromLib('ud_obstacle_ry',0,0); addFromLib('gg_bouncepad',-8,0); addFromLib('ud_bpad15',8,0); save(); render(); scheduleBuild(true); await new Promise(r=>setTimeout(r,1800));
      return {n:R.props.filter(o=>o.userData.iid!==undefined).length, models:S.items.map(i=>i.model)}; }""")
  check('Dự án có món mẫu đã gỡ vẫn dựng đủ (không mất món, không đổi mã)', a['n']>=3 and 'ud_obstacle_ry' in a['models'] and 'gg_bouncepad' in a['models'], a)
  check('Không lỗi trang', not errs, errs[:3])
  b.close()
print(f'\n{len(ok)}/{len(ok)+len(bad)} ĐẠT'); sys.exit(1 if bad else 0)
