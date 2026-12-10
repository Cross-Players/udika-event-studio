import sys, os, json, base64
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Đợt 38 (10/12 21:36–22:03): "giải pháp nào để cho đạo cụ ở trong kho nó nhìn thật hơn không bị ảo" + 4 ảnh phối cảnh;
#  "nhìn chất liệu bạt PVC để biết nhìn độ xù xì" + ảnh bạt PVC; "để khi bạn vẽ thì tuân thủ đúng chất liệu".
# KD-034. Chạy bằng three r128 thật (SwiftShader) vì kiểm cả shader, bóng, ảnh chụp.
from playwright.sync_api import sync_playwright
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'])
  pg=b.new_page(viewport={'width':1200,'height':800}); errs=[]; cerr=[]
  pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: cerr.append(m.text[:300]) if m.type=='error' and ('THREE' in m.text or 'shader' in m.text.lower() or 'WebGL' in m.text) else None)
  pg.route('**/*',lambda r: r.abort() if r.request.url.startswith('http') else r.continue_())
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(2500)
  a=pg.evaluate("""async()=>{ if(THREE.REVISION!=='128') return {rev:THREE.REVISION};
    S.games=[]; S.items=[]; S.fx=Object.fromEntries(Object.keys(FXN).map(k=>[k,{del:1}])); S.plain=false; S.lite=false; saveUI(); S.project.ground='grass'; S.site.surround='park'; S.site.hour=15.5;
    addFromLib('kt_obstacle14',0,0); addFromLib('miniarch',-8,6); addFromLib('stripepole',6,8); addFromLib('hoopring',8,-6); addFromLib('bd_flat',-10,-8); addFromLib('featherflag',10,8);
    R.sel=null; save(); render(); invalidateEnv(); await new Promise(r=>setTimeout(r,3500));
    const ob=R.props.find(o=>{ const it=S.items.find(i=>i.id===o.userData.iid); return it&&it.model==='kt_obstacle14'; });
    const mats=[]; ob.traverse(m=>{ if(m.isMesh) mats.push(m.material); });
    const pvc=mats.filter(m=>m.userData&&m.userData.udx38==='pvc');
    /* vật liệu đúng chất liệu đã khai báo trong builder không bị đổi */
    const kinds={pl:PLASTIC(0xff0000),ru:RUBBER(0x00ff00),me:METALP(0x888888),vi:VINYL(0x2255ff)}; const g=new THREE.Group(); Object.values(kinds).forEach(m=>g.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,1),m)));
    udxApplyMats(g,'kt_obstacle14'); const out=g.children.map(c=>c.material.userData&&c.material.userData.udx38||'');
    const bd=R.props.find(o=>{ const it=S.items.find(i=>i.id===o.userData.iid); return it&&it.model==='bd_flat'; }); let basic=0, basicTouched=0; bd&&bd.traverse(m=>{ if(m.isMesh&&m.material&&m.material.isMeshBasicMaterial){ basic++; if(m.material.userData&&m.material.userData.udx38) basicTouched++; } });
    const fl=R.props.find(o=>{ const it=S.items.find(i=>i.id===o.userData.iid); return it&&it.model==='featherflag'; }); const flr=[]; fl&&fl.traverse(m=>{ if(m.isMesh&&m.material&&m.material.userData&&m.material.userData.udx38) flr.push([m.material.userData.udx38,m.material.roughness]); });
    /* shader biên dịch được: dựng một khung và kiểm chương trình */
    R.renderer.render(R.scene,R.camera); const progs=(R.renderer.info.programs||[]).map(p=>p.cacheKey||'').filter(k=>k.includes('udx38pvc')).length;
    /* ảnh nhỏ trong kho cũng dùng chất liệu mới */
    const tg=buildModel('kt_obstacle14'); let tp=0; tg.traverse(m=>{ if(m.isMesh&&m.material&&m.material.userData&&m.material.userData.udx38==='pvc') tp++; });
    return {rev:THREE.REVISION,n:mats.length,pvc:pvc.length,rough:[...new Set(pvc.map(m=>m.roughness))],obc:pvc.every(m=>typeof m.onBeforeCompile==='function'),kinds:out,basic,basicTouched,flr,progs,tp}; }""")
  check('Đồ hơi: thân bạt PVC dựng bán bóng (độ nhám 0,56) có vân dệt chéo + sần + gợn căng theo kích thước thật', a.get('rev')=='128' and a['pvc']>=a['n']*0.7 and a['rough']==[0.56] and a['obc'], a)
  check('Tuân thủ chất liệu đã khai báo: nhựa, cao su, kim loại giữ nguyên; VINYL thành bạt PVC; ảnh in MeshBasic (đúng màu tệp) không đụng', a['kinds']==['','','','pvc'] and a['basic']>0 and a['basicTouched']==0, a)
  check('Cờ / vải: mờ (độ nhám ≥ 0,9)', all(c=='fabric' and r>=0.9 for c,r in a['flr']) and len(a['flr'])>0, a['flr'])
  check('Shader bạt PVC biên dịch được (có chương trình udx38pvc, không lỗi WebGL); ảnh nhỏ trong kho cũng dùng chất liệu mới', a['progs']>=1 and a['tp']>0 and not cerr, [a['progs'],a['tp'],cerr[:2]])
  a=pg.evaluate("""()=>{ const t=groundTex('grass'), gb=groundTex('beach'); const mac=[]; R.scene.traverse(o=>{ if(o.userData&&o.userData.udxMacro) mac.push(o); });
    const sun=R.sun, d=sun.position.clone().sub(sun.target.position); const el=Math.atan2(d.y,Math.hypot(d.x,d.z))*180/Math.PI;
    return {g:!!(t.userData&&t.userData.d38),b:!!(gb.userData&&gb.userData.d38),w:t.image.width,mac:mac.length,macBlend:mac[0]&&mac[0].material.blending===THREE.MultiplyBlending,el:+el.toFixed(1)}; }""")
  check('Mặt cỏ / cát vẽ lại màu tự nhiên (512 px) + lớp loang lớn chống lặp ô', a['g'] and a['b'] and a['w']==512 and a['mac']==1 and a['macBlend'], a)
  check('Nắng chiều thấp hơn → bóng dài (góc nắng 15:30 dưới 40°)', 10<a['el']<40, a)
  a=pg.evaluate("""async()=>{ const im=R.udxBlob; if(!im) return {none:1}; const L=im.userData.L, ids=L.map(([o])=>{ const it=S.items.find(i=>i.id===o.userData.iid); return it&&it.model; });
    const by=k=>ids.filter(x=>x===k).length; const m=new THREE.Matrix4(), v=new THREE.Vector3(); const i0=ids.indexOf('miniarch'); im.getMatrixAt(i0,m); v.setFromMatrixPosition(m); const x0=v.x;
    const it=S.items.find(i=>i.model==='miniarch'); it.place.inst[0].x+=3; R.props.forEach(o=>{ if(o.userData.iid===it.id) o.position.x+=3; }); R.renderer.render(R.scene,R.camera); im.getMatrixAt(i0,m); v.setFromMatrixPosition(m);
    const ray=new THREE.Raycaster(new THREE.Vector3(0,20,0),new THREE.Vector3(0,-1,0)); ray.camera=R.camera; const hits=ray.intersectObjects(R.scene.children,true).filter(h=>h.object===im||h.object.userData.udxMacro).length;
    return {n:L.length,arch:by('miniarch'),ob:by('kt_obstacle14'),pole:by('stripepole'),ring:by('hoopring'),moved:+(v.x-x0).toFixed(2),hits,blend:im.material.blending===THREE.MultiplyBlending}; }""")
  check('Bóng tiếp đất: cổng hơi có bóng ở 2 chân, nhà hơi có bóng; gậy nằm, vòng nằm (thấp hơn 35 cm) không có', a.get('arch')==2 and a['ob']>=1 and a['pole']==0 and a['ring']==0 and a['blend'], a)
  check('Bóng tiếp đất đi theo vật khi kéo; không chặn chuột chọn vật / đặt đồ', abs(a['moved']-3)<0.01 and a['hits']==0, a)
  # ảnh chụp: cộng dồn nhiều lượt
  a=pg.evaluate("""async()=>{ DL=null; window.UDX_HQ_NOLIMIT=true; S.photoRes='1280x720'; await snapPhoto(); const i=document.querySelector('.modal img'); const r={hq:window.UDX_HQ_LAST,img:!!i&&i.src.length>10000};
    document.querySelector('.modal')?.remove(); window.UDX_HQ_NOLIMIT=false; return r; }""")
  check('📷 Ảnh chụp: dựng 8 lượt cộng dồn (cạnh mịn, bóng mềm) rồi mới xuất ảnh', a['img'] and a['hq'] and a['hq']['samples']==8, a)
  a=pg.evaluate("""async()=>{ S.plain=true; saveUI(); S.project.ground='grass'; save(); invalidateEnv(); await new Promise(r=>setTimeout(r,1500)); let sky=0, outerTex=false; R.scene.traverse(o=>{ if(o.userData&&o.userData.udxPlainSky) sky++; if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.width===900&&o.material&&o.material.map) outerTex=true; }); return {sky,outerTex,plain:plainOn()}; }""")
  check('Bối cảnh gọn (máy yếu, điện thoại): có trời + mặt cỏ chạy tới chân trời thay nền xám', a['plain'] and a['sky']==1 and a['outerTex'], a)
  check('Không lỗi JS', not errs, errs[:3])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
