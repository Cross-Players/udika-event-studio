import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 09/12 12:27–12:29: "những thao tác bên kia làm gọn … cái này có chưa" → "tất":
#  1) nhập số lượng + khoảng cách, bấm thẻ ra cả hàng; 2) sửa cả cụm: nâng hạ, nghiêng, tổng chiều dài, giãn đều, thẳng hàng;
#  3) tạo đội: số người, số hàng, hướng, màu áo; 4) cảnh xung quanh từ ảnh 360°.
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)

  # ---------- 1) chèn thành hàng ----------
  a=pg.evaluate("""()=>{ const out={}; S.tab='lib'; render();
    out.ui=!!document.querySelector('#libgap')&&!!document.querySelector('#liblay');
    const add=(lay,gap,n)=>{ S.liblay=lay; S.libgap=gap; S.libn=n; render(); const n0=S.items.length; addFromLib('inflatearch',0,0); const it=S.items[S.items.length-1]; const P=it.place.inst.map(q=>({x:q.x,z:q.z})); S.items.splice(n0); return {P,b:baseSize('inflatearch'),sx:it.place.inst[0].sx||1,sz:it.place.inst[0].sz||1}; };
    const r=add('row',1,4), c=add('col',.5,3), g=add('grid',.5,4), d=add('grid','',4);
    const bx=r.b.x*r.sx, bz=c.b.z*c.sz;
    out.row=r.P.every(q=>Math.abs(q.z-r.P[0].z)<1e-6)&&r.P.slice(1).every((q,i)=>Math.abs(q.x-r.P[i].x-(bx+1))<1e-3); out.rowP=r.P;
    out.col=c.P.every(q=>Math.abs(q.x-c.P[0].x)<1e-6)&&c.P.slice(1).every((q,i)=>Math.abs(q.z-c.P[i].z-(bz+.5))<1e-3); out.colP=c.P;
    out.grid=new Set(g.P.map(q=>q.x.toFixed(3))).size===2&&new Set(g.P.map(q=>q.z.toFixed(3))).size===2&&Math.abs(Math.abs(g.P[1].x-g.P[0].x)-(bx+.5))<1e-3;
    const cols=Math.ceil(Math.sqrt(4)), gap0=Math.max(.15,Math.min(d.b.x,d.b.z)*.3); out.def=Math.abs(Math.abs(d.P[1].x-d.P[0].x)-(d.b.x*d.sx+gap0))<1e-2;
    S.liblay='row'; S.libgap=1.5; saveUI(); const u=JSON.parse(localStorage.getItem(UIKEY)); out.saved=u.liblay==='row'&&u.libgap===1.5; S.liblay='grid'; S.libgap=''; S.libn=1; saveUI(); render(); return out; }""")
  print(json.dumps({k:v for k,v in a.items() if not k.endswith('P')},ensure_ascii=False))
  check('Kho 3D có ô "Hở (m)" + chọn Xếp lưới / Hàng ngang / Hàng dọc cạnh ô SL', a['ui'])
  check('SL 4 + Hàng ngang + hở 1 m → 4 vật trên 1 hàng, cách mép nhau đúng 1 m', a['row'], a['rowP'])
  check('SL 3 + Hàng dọc + hở 0,5 m → 3 vật trên 1 cột, hở đúng 0,5 m', a['col'], a['colP'])
  check('Xếp lưới + hở 0,5 m → lưới 2 × 2 đúng khoảng hở', a['grid'])
  check('Để trống ô hở + Xếp lưới → giữ nguyên cách xếp cũ (không đổi dự án cũ)', a['def'])
  check('Lựa chọn hở / cách xếp được nhớ sau khi tải lại trang', a['saved'])

  # ---------- 2) sửa cả cụm ----------
  g=pg.evaluate("""()=>{ const out={}; S.liblay='row'; S.libgap=1; S.libn=4; S.tab='site'; render(); const n0=S.items.length; addFromLib('inflatearch',0,0); const it=S.items[S.items.length-1];
    const L=it.place.inst.map((q,k)=>({id:it.id,k})); udxSelSet(L); refreshSel();
    out.ui=['#mxLift','#mxTx','#mxTz','#mxLen','#mxAx','[data-mx2="even"]','[data-mx2="line"]'].every(s=>!!document.querySelector(s));
    udxLiftSel(.5,L); out.lift=it.place.inst.every(q=>Math.abs(q.y-.5)<1e-6); udxLiftSel(-2,L); out.lift0=it.place.inst.every(q=>q.y===0);
    udxTiltSel(10,-5,L); out.tilt=it.place.inst.every(q=>q.rx===10&&q.rz===-5);
    const r=udxLengthSel(20,'x',L); out.len=r.ok&&Math.abs(udxExtent(L,'x')-20)<1e-3; out.lenv=udxExtent(L,'x');
    const r2=udxLengthSel(.2,'x',L); out.short=!r2.ok&&/Không thể ngắn hơn/.test(r2.why);
    const xs0=it.place.inst.map(q=>q.x); it.place.inst[1].x+=1.3; udxEvenSel('x',L); const xs=it.place.inst.map(q=>q.x).sort((a,b)=>a-b); const d=xs.slice(1).map((x,i)=>x-xs[i]); out.even=d.every(v=>Math.abs(v-d[0])<1e-3)&&Math.abs(xs[0]-Math.min(...xs0))<1e-6;
    it.place.inst[0].z+=.8; it.place.inst[2].z-=.4; udxLineSel('x',L); out.line=it.place.inst.every(q=>Math.abs(q.z-it.place.inst[0].z)<1e-6);
    it.place.inst[3].lock={x:1}; const y3=it.place.inst[3].y; udxLiftSel(1,L); out.lock=it.place.inst[3].y===y3&&it.place.inst[0].y===1;
    out.hist=typeof histGo==='function'; S.items.splice(n0); udxSelSet([]); S.liblay='grid'; S.libgap=''; S.libn=1; saveUI(); return out; }""")
  print(json.dumps(g,ensure_ascii=False))
  check('Bảng ⚙ khi chọn nhiều có: Nâng/hạ cả cụm, Nghiêng trước/sau – trái/phải, Tổng dài, Giãn đều, Xếp thẳng hàng', g['ui'])
  check('Nâng cả cụm 0,5 m; hạ quá mặt đất thì dừng ở 0', g['lift'] and g['lift0'])
  check('Nghiêng từng vật trong cụm (trước/sau 10°, trái/phải −5°)', g['tilt'])
  check('Đặt tổng chiều dài cụm 20 m (đo cả bề rộng vật, không đổi cỡ đạo cụ)', g['len'], g['lenv'])
  check('Tổng dài ngắn hơn chính các vật → báo, không làm méo', g['short'])
  check('Giãn đều: khoảng cách giữa các vật bằng nhau, giữ vật ở đầu', g['even'])
  check('Xếp thẳng hàng: mọi vật về cùng một đường', g['line'])
  check('Vật đã khoá không bị nâng/dịch theo cụm', g['lock'])

  # ---------- 3) tạo đội người ----------
  t=pg.evaluate("""()=>{ const out={}; S.tab='lib'; render(); out.ui=!!document.querySelector('#udxTeam')&&document.querySelectorAll('[data-tgcol]').length===8&&!!document.querySelector('[data-tgadd]');
    const n0=S.items.length; const A=udxTeamAdd({n:20,rows:2,dir:'row',gap:.8,col:'red',name:'Đại Bàng'}); const it=A[0];
    out.one=A.length===1&&it.place.inst.length===20&&it.model==='person_red'&&it.unit==='người'&&/Đại Bàng/.test(it.name)&&/áo đỏ/.test(it.name)&&it.area==='Người tham gia (minh họa)';
    out.rows=new Set(it.place.inst.map(q=>q.z.toFixed(3))).size===2&&new Set(it.place.inst.map(q=>q.x.toFixed(3))).size===10;
    const xs=[...new Set(it.place.inst.map(q=>+q.x.toFixed(3)))].sort((a,b)=>a-b); out.gap=Math.abs(xs[1]-xs[0]-.8)<1e-3;
    const B=udxTeamAdd({n:50,rows:5,dir:'col',gap:1,col:'blue',name:'Cá Mập'}); out.big=B.length===Math.ceil(50/MAXI)&&B.reduce((s,i)=>s+i.place.inst.length,0)===50&&new Set(B.flatMap(i=>i.place.inst.map(q=>q.g))).size===1;
    out.col=new Set(B.flatMap(i=>i.place.inst.map(q=>q.x.toFixed(3)))).size===5;
    out.hidden=!libCats().some(c=>c[2].some(k=>/^person_/.test(k))); out.oldPerson=String(M3.person.b).includes('Math.random'); out.guess=!/^person_/.test(guessModel('Người tham gia'));
    /* bấm trên giao diện: chọn áo xanh lá, 6 người, 2 hàng → thêm */
    render(); document.querySelector('#tgN').value=6; document.querySelector('#tgRows').value=2; document.querySelector('[data-tgcol="green"]').click(); document.querySelector('[data-tgadd]').click();
    const L=S.items[S.items.length-1]; out.click=L.model==='person_green'&&L.place.inst.length===6;
    out.list=/NGƯỜI THAM GIA \\(MINH HỌA\\)/.test(propsText());
    S.items.splice(n0); save(); render(); return out; }""")
  print(json.dumps(t,ensure_ascii=False))
  check('Kho 3D có thẻ "👥 Tạo đội người": tên đội, số người, số hàng, hướng, cách nhau, 8 màu áo', t['ui'])
  check('Đội 20 người áo đỏ, 2 hàng ngang → 1 món 20 người, 2 hàng × 10, cách nhau đúng 0,8 m', t['one'] and t['rows'] and t['gap'])
  check('Đội 50 người hàng dọc → chia phần (mỗi món ≤ MAXI hình) nhưng chung 1 nhóm, đủ 50 người, 5 hàng', t['big'] and t['col'])
  check('Mẫu người theo màu áo là mẫu mới, ẩn khỏi kho; mẫu "Người (minh họa)" cũ giữ nguyên; không cướp nhận diện tên đạo cụ', t['hidden'] and t['oldPerson'] and t['guess'])
  check('Bấm trên giao diện (chọn áo xanh lá, 6 người) → thêm đúng đội', t['click'])
  check('Danh sách hậu cần ghi riêng mục "Người tham gia (minh họa)"', t['list'])

  # ---------- 4) ảnh 360° ----------
  q=pg.evaluate("""async()=>{ const out={}; out.ui0=sceneChips().includes('Tải ảnh 360');
    const c=document.createElement('canvas'); c.width=64; c.height=32; const x=c.getContext('2d'); const gd=x.createLinearGradient(0,0,0,32); gd.addColorStop(0,'#3a7bd5'); gd.addColorStop(1,'#d8c49a'); x.fillStyle=gd; x.fillRect(0,0,64,32); const url=c.toDataURL('image/jpeg',.9);
    await udxPanoSet(url,'bai-bien-360.jpg',2); const p=S.site.pano; out.set=!!p&&/^pano_/.test(p.key)&&p.name==='bai-bien-360.jpg'; out.db=typeof DBX!=='undefined'&&!!DBX; out.chunks=p&&p.chunks;
    if(DBX&&p.chunks){ let s=''; for(let i=0;i<p.chunks;i++){ const sn=await DBX.collection('modelfiles').doc(p.key+'_'+i).get(); s+=sn.exists?sn.data().d:''; } out.read=s===url; }
    out.ui1=sceneChips().includes('Bỏ ảnh 360')&&sceneChips().includes('id="panoYaw"');
    out.key=[...document.scripts].some(s=>s.textContent.includes("S.site.pano?S.site.pano.key+'@'"));
    S.plain=false; const s1=udxPanoApply(new THREE.Group(),false); S.plain=true; const s2=udxPanoApply(new THREE.Group(),false); out.apply=!!s1&&s2===null; S.plain=null;
    out.inProject=!!snapshotProject().site.pano; out.k=p.key; return out; }""")
  print(json.dumps(q,ensure_ascii=False))
  check('Cảnh xung quanh có nút "📷 Tải ảnh 360°"', q['ui0'])
  check('Đặt ảnh 360° → dự án giữ tham chiếu (không nhét ảnh vào dự án), ảnh lưu theo khối trong kho máy', q['set'] and q['inProject'] and (not q['db'] or (q['chunks']>=1 and q.get('read'))), q)
  check('Có thanh "Xoay ảnh" và nút "✕ Bỏ ảnh 360°"', q['ui1'])
  check('Đổi / xoay ảnh 360° làm mới cảnh xung quanh (khoá bộ nhớ cảnh có ảnh 360°)', q['key'])
  check('Bật "Bối cảnh gọn" thì ảnh 360° ẩn như cảnh xung quanh', q['apply'])
  pg.reload(); pg.wait_for_timeout(1500)
  r=pg.evaluate("""async()=>{ const p=S.site.pano; if(!p) return {ok:false}; let s=''; if(DBX&&p.chunks){ for(let i=0;i<p.chunks;i++){ const sn=await DBX.collection('modelfiles').doc(p.key+'_'+i).get(); s+=sn.exists?sn.data().d:''; } }
    const ok=p.key===%s&&(!p.chunks||s.startsWith('data:image/jpeg')); udxPanoRemove(); return {ok,after:!S.site.pano}; }""" % json.dumps(q['k']))
  check('Tải lại trang: ảnh 360° vẫn còn; Bỏ ảnh 360° thì mất khỏi dự án', r['ok'] and r.get('after'), r)
  check('Không lỗi JS', not errs, errs[:3])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
