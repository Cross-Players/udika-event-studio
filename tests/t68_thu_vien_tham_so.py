import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 39 (10/12 22:12–22:30): "những đạo cụ bạn tự tìm và so sánh với thực tế"; "nhà phao liên hoàn kiểm tra phải đúng với thực tế";
#  ảnh xe tăng hơi, liên hoàn đỏ vàng, vòng tròn hơi, cổng chào bơm hơi Thùy Linh, quạt thổi; bản nhiệm vụ thư viện 3D;
#  "xây dựng thư viện đạo cụ theo dạng mô hình 3D tham số … tùy chỉnh chiều cao, chiều rộng, đường kính thân cổng, màu sắc và logo".
# KD-035. Chạy three r128 thật (SwiftShader).
from playwright.sync_api import sync_playwright
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
KEYS=['ud_arch_start','ud_arch_redchk','ud_arch_racebox','ud_arch2_win','ud_arch2_grow','ud_tank_green','ud_tank_blue','ud_tank_black','ud_tank_orange','ud_ring14','ud_obst_ry2','ud_blower_y',
      'ud_bungee2','ud_horserace4','ud_hippo4','ud_gladarena','ud_sumoring','ud_rtube_red','ud_flycarpet','ud_curling']
VER={'ud_bungee2':(10.6,3.3,2.4),'ud_horserace4':(10,5,2.5),'ud_hippo4':(9,9,1.8),'ud_gladarena':(6,6,1.5),'ud_sumoring':(4.55,4.45,2.3),'ud_rtube_red':(2.8,0.5,0.5),'ud_flycarpet':(2.6,2,None),'ud_curling':(8.5,2,0.2)}
PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAECAYAAACzzX7wAAAAGklEQVR4nGP8z8Dwn4GBgYGJgYGBgYGBgQEAJ9wD/1gC5y8AAAAASUVORK5CYII='
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
  pg=b.new_page(viewport={'width':1200,'height':800}); errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.add_init_script("try{ const u=JSON.parse(localStorage.getItem('teamstage_ui_v2')||'{}'); u.ui='full'; localStorage.setItem('teamstage_ui_v2',JSON.stringify(u)); }catch(e){}")
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2500)
  a=pg.evaluate("""(K)=>{ const out={}; K.forEach(k=>{ const m=M3[k]; if(!m){ out[k]={miss:1}; return; } let g, e=''; try{ g=buildModel(k); }catch(x){ e=String(x); }
      if(!g){ out[k]={err:e}; return; } const b=new THREE.Box3(); g.updateMatrixWorld(true); g.traverse(o=>{ if(!o.isMesh) return; let q=o, skip=false; while(q&&q!==g){ if(q.userData&&(q.userData.blower||q.userData.acc)) skip=true; q=q.parent; } if(!skip) b.expandByObject(o); }); const s=new THREE.Vector3(); b.getSize(s); const A=g.userData&&g.userData.air, ac=A?udxAirCheck(A):null, cc=udxCourseCheck(g);
      out[k]={pend:!!m.pendingNew, appr:(typeof udxIsApproved==='function'&&udxIsApproved(k)), fam:m.fam||'', qa:(UDX_QA[k]||{}).status||'', short:!!(UDX_SHORT[k]), y0:+b.min.y.toFixed(3), sx:+s.x.toFixed(2), sy:+s.y.toFixed(2), sz:+s.z.toFixed(2), air:ac?ac.ok:null, airErr:ac?ac.err.slice(0,2):[], course:cc?cc.ok:null, vc:(()=>{ let n=0; g.traverse(o=>{ if(o.isMesh&&o.geometry&&o.geometry.index) n+=o.geometry.index.count/3; }); return Math.round(n); })()}; }); return out; }""",KEYS)
  miss=[k for k in KEYS if 'miss' in a[k] or 'err' in a[k]]
  check('20 mẫu thử Đợt 39 có trong kho và dựng được (không lỗi)', not miss and not errs, [miss,errs[:2]])
  # Đợt 41: mẫu đạt chuẩn đã duyệt chính thức (hiện cho khách); flycarpet chưa đạt chuẩn giữ ở Chờ duyệt
  KEEP68={'ud_flycarpet'}
  okf=lambda k: a[k].get('short') and a[k].get('qa') and ((k in KEEP68)==bool(a[k].get('pend'))) and ((k in KEEP68) or a[k].get('qa','').startswith('AUTO_APPROVED'))
  check('Mẫu đạt chuẩn đã duyệt chính thức, có tên ngắn; mẫu chưa đạt (flycarpet) còn ở Chờ duyệt', all(okf(k) for k in KEYS), {k:(a[k].get('pend'),a[k].get('qa')) for k in KEYS if not okf(k)})
  check('18 mẫu là mẫu tham số (quạt thổi và liên hoàn đỏ–vàng dựng cố định theo ảnh); đáy chạm đất y = 0', all(a[k].get('fam') for k in KEYS if k not in ('ud_blower_y','ud_obst_ry2')) and all(abs(a[k].get('y0',9))<=0.06 for k in KEYS), {k:(a[k].get('fam'),a[k].get('y0')) for k in KEYS if not (abs(a[k].get('y0',9))<=0.06 and (a[k].get('fam') or k in ('ud_blower_y','ud_obst_ry2')))})
  infl=[k for k in KEYS if k not in ('ud_blower_y','ud_flycarpet')]
  check('Đồ hơi: hệ khí hợp lệ (udxAirCheck) – không khoang rời, cửa thông khí có tiếp xúc', all(a[k].get('air') for k in infl), {k:a[k].get('airErr') for k in infl if not a[k].get('air')})
  check('Nhà hơi liên hoàn đỏ – vàng dựng bằng udxCourse và qua kiểm tra đường chạy', a['ud_obst_ry2'].get('course') is True, a['ud_obst_ry2'])
  def near(v,t,tol): return t is None or abs(v-t)<=tol
  bad_dims={}
  for k,(L,W,H) in VER.items():
    d=a[k]; dims=sorted([d['sx'],d['sz']],reverse=True); want=sorted([L,W],reverse=True)
    if not (near(dims[0],want[0],max(1.4,want[0]*.16)) and near(dims[1],want[1],max(1.2,want[1]*.3)) and near(d['sy'],H,max(.45,(H or 0)*.3))): bad_dims[k]=(d['sx'],d['sz'],d['sy'],(L,W,H))
  check('Mẫu theo trang nhà sản xuất: kích thước tổng khớp số ghi trên web (dung sai gồm quạt/bậc/gờ)', not bad_dims, bad_dims)
  check('Số tam giác vừa phải để đặt nhiều món (mỗi mẫu < 160 nghìn)', all(a[k]['vc']<160000 for k in KEYS), {k:a[k]['vc'] for k in KEYS})
  # tham số: đổi rộng cổng → mã phái sinh, rộng thêm ~2 m, ống vẫn tròn (không kéo méo), giới hạn hợp lý, về mẫu gốc
  a=pg.evaluate("""async()=>{ S.games=[]; S.items=[]; S.fx=Object.fromEntries(Object.keys(FXN).map(k=>[k,{del:1}])); addFromLib('ud_arch_start',0,0); const it=S.items[S.items.length-1]; save(); render(); scheduleBuild(true); await new Promise(r=>setTimeout(r,1500));
      const w0=new THREE.Box3().setFromObject(buildModel(it.model)).getSize(new THREE.Vector3()).x; const base=it.model, n0=M3[base].b.toString().length;
      udxPPSet(it,'W',10,false); await new Promise(r=>setTimeout(r,800)); const k1=it.model, w1=new THREE.Box3().setFromObject(buildModel(k1)).getSize(new THREE.Vector3()).x;
      udxPPSet(it,'D',1.3,false); const g2=buildModel(it.model); let tube=null; g2.traverse(o=>{ if(!tube&&o.isMesh&&o.geometry&&o.geometry.attributes.color) tube=o; }); const tb=new THREE.Box3().setFromObject(tube).getSize(new THREE.Vector3());
      udxPPSet(it,'W',100,false); const clamp=it.pp.W;
      const vis=R.props.some(o=>o.userData.iid===it.id); R.sel={id:it.id,k:0}; refreshSel(); await new Promise(r=>setTimeout(r,300)); const st=document.getElementById('seltool'); const html=st?st.innerHTML:'';
      const pal=modelPalette(it.model).length;
      return {base,k1,w0:+w0.toFixed(2),w1:+w1.toFixed(2),derived:k1.startsWith(base+'~')&&M3[k1].alias===true,baseSame:M3[base].b.toString().length===n0,tubeZ:+tb.z.toFixed(2),clamp,panel:html.includes('📐 Thông số')&&(html.match(/data-udxpp=/g)||[]).length>=10,pal,vis}; }""")
  check('Chỉnh thông số: rộng 8 → 10 m tạo mã phái sinh (ẩn khỏi kho), mô hình rộng thêm ~2 m, mẫu gốc giữ nguyên', a['derived'] and abs((a['w1']-a['w0'])-2)<0.3 and a['baseSame'], a)
  check('Đổi đường kính thân dựng lại ống tròn đúng cỡ (không kéo méo); giá trị vượt giới hạn bị chặn (100 → 14 m)', abs(a['tubeZ']-1.3*1.3)<0.25 and a['clamp']==14, a)
  check('Khung chọn đạo cụ có mục 📐 Thông số; bảng đổi màu cũ ẩn với mẫu tham số (màu đổi trong thông số)', a['panel'] and a['pal']==0, a)
  # lưu – mở lại: món giữ thông số, mô hình phái sinh tự đăng ký lại; logo người dùng gắn được; về mẫu gốc
  pg.evaluate("""(png)=>{ const it=S.items[S.items.length-1]; it.lg={lgtest:png}; UDX_LOGO_URL.lgtest=png; udxPPSet(it,'logo','lgtest',false); if(typeof saveLocalNow==='function') saveLocalNow(); else if(typeof saveLocal==='function') saveLocal(); }""",PNG)
  pg.wait_for_timeout(1200); pg.reload(); pg.wait_for_timeout(3000)
  a=pg.evaluate("""async()=>{ const it=S.items.find(i=>i.model&&i.model.startsWith('ud_arch_start')); if(!it) return {none:1}; render(); scheduleBuild(true); await new Promise(r=>setTimeout(r,1800));
      const o=R.props.find(p=>p.userData.iid===it.id); let logo=0; o&&o.traverse(m=>{ if(m.userData&&m.userData.udxLogo) logo++; });
      const k=it.model, pp=JSON.stringify(it.pp||{}); const w=new THREE.Box3().setFromObject(buildModel(k)).getSize(new THREE.Vector3()).x;
      R.sel={id:it.id,k:0}; refreshSel(); const btn=document.querySelector('[data-udxppreset]'); btn&&btn.click(); await new Promise(r=>setTimeout(r,400));
      return {k,pp,w:+w.toFixed(2),logo,derived:k.includes('~'),reset:it.model==='ud_arch_start'&&!it.pp&&!it.lg}; }""")
  check('Mở lại dự án: món giữ thông số đã chỉnh (mã phái sinh tự dựng lại) và logo người dùng hiện trên xà', a.get('derived') and a.get('logo',0)>=1 and a.get('w',0)>15, a)
  check('↺ Về mẫu gốc: bỏ hết thông số + logo, trở lại mã mẫu gốc', a.get('reset') is True, a)
  check('Không lỗi trang', not errs, errs[:3])
  b.close()
print(f'\n{len(ok)}/{len(ok)+len(bad)} ĐẠT'); sys.exit(1 if bad else 0)
