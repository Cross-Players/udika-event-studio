import sys, os, json
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# 09/12 20:15: "Xếp bàn tiệc theo số khách: cho phần gala tối sau team building" → thẻ "Xếp bàn tiệc theo số khách" ở Mặt bằng › Gala tối.
#  Dự án cũ giữ cách xếp cũ cho tới khi bấm "Bật xếp bàn chi tiết".
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read(); ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, '' if cond else info)
OLD="""()=>{ const {w,d}=S.site, st=S.stage, pitch=S.seat>10?3.6:3.3, aisle=2.4; const stageFront=-d/2+2+st.d;
  const cols=Math.max(2,Math.floor((w-4-aisle)/pitch)), left=Math.floor(cols/2); const n=Math.ceil(S.project.pax/S.seat), rows=Math.ceil(n/cols), pos=[]; const z0=stageFront+4.5;
  for(let i=0;i<n;i++){ const r=Math.floor(i/cols), c=i%cols; const x=c<left?-(aisle/2+pitch/2+(left-1-c)*pitch):aisle/2+pitch/2+(c-left)*pitch; pos.push([x,z0+r*pitch]); }
  const lastZ=z0+(rows-1)*pitch; return JSON.stringify({pos,fits:lastZ<=d/2-4,rows,cols,lastZ}); }"""
NOOV="""(L)=>{ const T=L.tables.filter(q=>q.type!=='vip'); let bad=0; for(let i=0;i<T.length;i++) for(let j=i+1;j<T.length;j++){ const a=T[i], b=T[j]; if(Math.abs(a.x-b.x)<2*L.hx-1e-6&&Math.abs(a.z-b.z)<2*L.hz-1e-6) bad++; } return bad; }"""
# Đợt 37 (10/12): mở lần đầu nay là sân trống + chế độ Vẽ. Bài này kiểm chức năng của chế độ ⚙ Đầy đủ trên dự án mẫu Bãi biển + Gala
#  → mở như máy đã chọn Đầy đủ và mẫu khởi đầu "beach" (localStorage udika_start_tpl).
PRE37="(()=>{ try{ if(!localStorage.getItem('udika_start_tpl')) localStorage.setItem('udika_start_tpl','beach'); const k='teamstage_ui_v2', u=JSON.parse(localStorage.getItem(k)||'{}'); if(!u.ui){ u.ui='full'; localStorage.setItem(k,JSON.stringify(u)); } }catch(e){} })()"
def menu_click(pg,sel):   # nút nằm trong bảng 📤 Xuất của thanh công cụ 3D
  pg.click('[data-udxmenu="out"]'); pg.click('#udxMenuOut '+sel)
with sync_playwright() as p:
  b=p.chromium.launch(**CH,args=['--no-sandbox']); pg=b.new_page(viewport={'width':1400,'height':900}); pg.add_init_script(PRE37); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
  pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
  pg.evaluate("()=>{ window.NOOV="+NOOV+"; S.project.gala=true; delete S.project.galaT; S.project.pax=300; S.seat=10; S.site.w=40; S.site.d=30; S.stage={w:12,d:5,h:1,ledW:10,ledH:4}; S.mode='night'; S.tab='site'; save(); render(); }")
  a=pg.evaluate("()=>{ const o={}; o.same=JSON.stringify(tableLayout())===("+OLD+")(); o.card=!!document.querySelector('#udxGT [data-gt=\"on\"]'); o.seatOld=!!document.querySelector('[data-k=\"seat\"]'); return o; }")
  check('Chưa bật: cách xếp bàn cũ giữ y nguyên (dự án cũ không đổi)', a['same'], a)
  check('Mặt bằng › Gala tối có thẻ "Xếp bàn tiệc theo số khách" + nút Bật xếp bàn chi tiết', a['card'] and a['seatOld'], a)
  pg.click('#udxGT [data-gt="on"]'); pg.wait_for_timeout(200)
  a=pg.evaluate("""()=>{ const q=s=>!!document.querySelector(s); return {on:!!S.project.galaT,ui:['[data-gtk="guests"]','[data-gtseat]','[data-gtv="type"][data-v="round"]','[data-gtv="type"][data-v="long"]','[data-gtv="dia"]','[data-gtk="px"]','[data-gtk="pz"]','[data-gtk="aisle"]','[data-gtk="front"]','[data-gtsel="vip"]','[data-gtsel="order"]','[data-gtc="stagger"]','[data-gtc="cabaret"]','[data-gtk="prefix"]','[data-gtk="perRow"]'].filter(s=>!q('#udxGT '+s)),
    dupSeat:q('[data-k="seat"]'),saved:!!PJ[S.cur].project.galaT}; }""")
  check('Bấm Bật → có đủ: số khách, ghế/bàn, kiểu bàn tròn/dài, đường kính, khoảng cách ngang/dọc, lối đi, cách sân khấu, VIP, đánh số, so le, cabaret, tiền tố, tối đa bàn/hàng', a['on'] and a['ui']==[], a)
  check('Không còn ô "Số ghế / bàn" trùng ở thẻ sân khấu; lựa chọn được lưu vào dự án', not a['dupSeat'] and a['saved'], a)

  a=pg.evaluate("""()=>{ const L=udxTableLayout(), T=L.tables, half=S.site.w/2-1.5, A=2.4; return {n:L.n,seats:L.seats,guests:L.guests,inside:T.every(q=>Math.abs(q.x)+L.hx<=half+1e-6),aisle:T.every(q=>Math.abs(q.x)>=A/2+L.hx-1e-6),ov:NOOV(L),
    front:Math.min(...T.map(q=>q.z))-L.hz-(-S.site.d/2+2+S.stage.d),fits:L.fits,tables:galaInfo().tables,stat:(document.querySelector('#udxGT').textContent.match(/Bàn khách(\\d+)/)||[])[1]}; }""")
  check('300 khách × 10 ghế bàn tròn → 30 bàn, 300 ghế', a['n']==30 and a['seats']==300 and a['guests']==300 and a['tables']==30, a)
  check('Mọi bàn nằm trong bề ngang sân, chừa lối đi giữa 2,4 m, không bàn nào chồng nhau', a['inside'] and a['aisle'] and a['ov']==0, a)
  check('Hàng đầu cách mép sân khấu đúng 3,5 m (mặc định)', abs(a['front']-3.5)<1e-6, a)
  pg.evaluate("()=>{ const i=document.querySelector('#udxGT [data-gtk=\"guests\"]'); i.value='420'; i.dispatchEvent(new Event('change',{bubbles:true})); }"); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>{ const L=udxTableLayout(); return {n:L.n,g:S.project.galaT.guests,ui:(document.querySelector('#udxGT [data-gtk=\"guests\"]')||{}).value}; }")
  check('Gõ số khách gala 420 (khác số người team building) → 42 bàn', a['n']==42 and a['g']==420 and a['ui']=='420', a)
  pg.click('#udxGT [data-gtc="cabaret"]'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>{ const L=udxTableLayout(); return {per:L.seatsPer,n:L.n,cab:L.cab}; }")
  check('Cabaret: bỏ ghế quay lưng sân khấu (10 → 7 ghế/bàn) → 60 bàn cho 420 khách', a['cab'] and a['per']==7 and a['n']==60, a)
  pg.click('#udxGT [data-gtc="cabaret"]'); pg.wait_for_timeout(100)
  pg.click('#udxGT [data-gtv="type"][data-v="long"]'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>{ const L=udxTableLayout(); return {round:L.round,Lt:L.Lt,n:L.n,ov:NOOV(L),inside:L.tables.every(q=>Math.abs(q.x)+L.hx<=S.site.w/2-1.5+1e-6),cab:!!document.querySelector('#udxGT [data-gtc=\"cabaret\"]')}; }")
  check('Bàn dài: 10 ghế → bàn 3,4 × 0,8 m, 42 bàn, không chồng nhau, nằm trong sân', not a['round'] and abs(a['Lt']-3.4)<1e-6 and a['n']==42 and a['ov']==0 and a['inside'], a)
  check('Bàn dài thì ẩn tuỳ chọn cabaret', not a['cab'], a)
  pg.click('#udxGT [data-gtv="type"][data-v="round"]'); pg.wait_for_timeout(100)
  pg.evaluate("()=>{ const i=document.querySelector('#udxGT [data-gtk=\"perRow\"]'); i.value='6'; i.dispatchEvent(new Event('change',{bubbles:true})); }")
  a=pg.evaluate("()=>{ const L=udxTableLayout(), R={}; L.tables.forEach(q=>R[q.row]=(R[q.row]||0)+1); return {rows:L.rows,max:Math.max(...Object.values(R)),cols:L.cols,fits:L.fits,need:L.needD}; }")
  check('Tối đa 6 bàn mỗi hàng → 7 hàng × 6 bàn', a['max']==6 and a['rows']==7 and a['cols']==6, a)
  check('Sân 30 m không đủ sâu cho 7 hàng → báo và tính được chiều sâu cần', (not a['fits']) and a['need']>30, a)
  pg.click('#udxGT [data-gt="fit"]'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>({d:S.site.d,fits:udxTableLayout().fits,w:warnings().some(x=>/Không đủ chiều sâu/.test(x))})")
  check('Bấm "Nới sân cho vừa bàn" → sân đủ sâu, hết cảnh báo', a['fits'] and not a['w'], a)
  pg.click('#udxGT [data-gtc="stagger"]'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>{ const L=udxTableLayout(); const r0=L.tables.filter(q=>q.row===0).map(q=>q.x), r1=L.tables.filter(q=>q.row===1).map(q=>q.x); return {r0,r1,ov:NOOV(L)}; }")
  check('Xếp so le: hàng lẻ lệch nửa khoảng bàn so với hàng chẵn', not set(a['r0'])&set(a['r1']) and a['ov']==0, a)
  pg.click('#udxGT [data-gtc="stagger"]'); pg.wait_for_timeout(100)
  pg.select_option('#udxGT [data-gtsel="vip"]','1'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>{ const L=udxTableLayout(), V=L.tables.filter(q=>q.type==='vip'), first=Math.min(...L.tables.filter(q=>q.type!=='vip').map(q=>q.z)); return {nv:L.nVip,n:L.n,seats:L.seats,vlab:V.map(q=>q.label),front:V.every(q=>q.z<first),sug:suggestItems().filter(x=>x.area==='Bàn tiệc').map(x=>x.name+':'+x.qty)}; }")
  check('1 hàng VIP dài phía trước → bàn VIP đánh số "VIP 1…", đứng trước bàn khách, trừ chỗ VIP khỏi số bàn khách', a['nv']>0 and a['vlab'][0]=='VIP 1' and a['front'] and a['n']==-(-(420-4*a['nv'])//10), a)
  check('Danh sách đạo cụ gợi ý theo bàn mới (ghế = tổng ghế, có dòng bàn VIP)', ('Ghế:%d'%a['seats']) in a['sug'] and any(x.startswith('Bàn VIP') for x in a['sug']), a)
  pg.select_option('#udxGT [data-gtsel="vip"]','0'); pg.wait_for_timeout(100)
  a=pg.evaluate("""()=>{ const o={}; const lab=()=>udxTableLayout().tables.map(q=>[q.label,q.row,q.x]);
    o.row=lab(); udxGTSet('order','zig'); o.zig=lab(); udxGTSet('order','col'); o.col=lab(); udxGTSet('order','row'); udxGTSet('prefix','Bàn '); o.pre=udxTableLayout().tables[0].label; return o; }""")
  r0=[x for x in a['row'] if x[1]==0]; z1=[x for x in a['zig'] if x[1]==1]
  check('Đánh số theo hàng: B1 ở trái hàng đầu, tăng dần sang phải', a['row'][0][0]=='B1' and all(r0[i][2]<r0[i+1][2] for i in range(len(r0)-1)), a['row'][:8])
  check('Đánh số zíc zắc: hàng thứ 2 đánh ngược từ phải sang trái', all(z1[i][2]>z1[i+1][2] for i in range(len(z1)-1)), z1)
  check('Đánh số theo cột: đi từ cột trái nhất, từ sân khấu ra sau', all(a['col'][i][2]<=a['col'][i+1][2] for i in range(len(a['col'])-1)), a['col'][:8])
  check('Đổi tiền tố số bàn thành "Bàn " → Bàn 1, Bàn 2…', a['pre']=='Bàn 1', a)
  a=pg.evaluate("""async()=>{ scheduleBuild(true); await new Promise(r=>setTimeout(r,400)); const g=R.props.find(o=>o.userData&&o.userData.fx==='tables'); const L=udxTableLayout();
    return {tables:!!g,foh:!!R.props.find(o=>o.userData&&o.userData.fx==='foh'),notab:UDX_NOTAB,proj:(VIEWS.project()).match(/Bàn gala<\\/small><b>([^<]*)/)[1],n:L.n+L.nVip}; }""")
  check('Dựng cảnh gala: có khối bàn tiệc + FOH, dựng xong trả cờ về bình thường', a['tables'] and a['foh'] and a['notab']==False, a)
  check('Tab Dự án hiển thị đúng số bàn gala mới', str(a['n'])==a['proj'], a)
  pg.click('#udxGT [data-gt="off"]'); pg.wait_for_timeout(100)
  a=pg.evaluate("()=>({off:!S.project.galaT,same:JSON.stringify(tableLayout())===("+OLD+")()})")
  check('"Về cách cũ" → bỏ cấu hình mới, xếp bàn như trước', a['off'] and a['same'], a)
  check('Không lỗi JS', not errs, errs[:3])
  b.close()
print(f"\nKẾT QUẢ: {'ĐẠT' if not bad else 'LỖI'} ({len(ok)}/{len(ok)+len(bad)})"); sys.exit(1 if bad else 0)
