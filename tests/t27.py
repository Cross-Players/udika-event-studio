import os
T=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH={'executable_path':os.environ['CHROME']} if os.environ.get('CHROME') else {}
# Nghiệm thu chức năng của bản tối ưu (THREE giả): đếm lượt dựng, dùng lại cảnh nền/nhóm/đạo cụ,
# thêm/xóa/nhân bản, lưu lại sau khi tải trang, ảnh nhỏ kho chỉ xử lý thẻ trong vùng nhìn, hủy hàng đợi.
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8766'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
mock=open(T+'mock.js').read()
ok=[]; bad=[]
def check(name,cond,info=''):
  (ok if cond else bad).append(name); print(('ĐẠT  ' if cond else 'LỖI  ')+name, info)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**CH,args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':1400,'height':900}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if (r.request.url.startswith('http') and 'localhost' not in r.request.url) else r.continue_()))
    pg.goto('http://localhost:8766/index.html'); pg.wait_for_timeout(2500)
    pg.evaluate("applyProject('bv73hff0e'); S.mode='day'; saveUI(); render(); scheduleBuild(true);"); pg.wait_for_timeout(1200)
    B=lambda: pg.evaluate("({f:UDIKA_PERF.full,p:UDIKA_PERF.partial,last:UDIKA_PERF.last[0]})")
    def act(js,wait=250):
      b0=B(); pg.evaluate(js); pg.wait_for_timeout(wait); b1=B(); return b1['f']-b0['f'], b1['p']-b0['p'], b1['last']
    f,pp,l=act("camPreset('top'); camPreset('front'); camPreset('3d');")
    check('Đổi góc nhìn: 0 lượt dựng',f==0 and pp==0,(f,pp))
    f,pp,l=act("const it=S.items[0]; it.done=!it.done; save(); it.note='ghi chú thử'; save(); S.project.date='2026-12-01'; save();")
    check('Tích checklist / ghi chú / ngày: 0 lượt dựng',f==0 and pp==0,(f,pp))
    f,pp,l=act("S.project.name='Tên thử nghiệm'; save();")
    check('Đổi tên chương trình: không dựng toàn cảnh, giữ nền',f==0 and pp==1 and l['env'],l)
    f,pp,l=act("const it=S.items.find(i=>i.place&&(i.place.mode||'day')==='day'); it.place.inst[0].x+=1; save();")
    check('Kéo 1 đạo cụ: chỉ dựng lại 1 đạo cụ, giữ nền + nhóm trạm',f==0 and pp==1 and l['env'] and l['grp'] and l['built']==1,l)
    pos=pg.evaluate("(()=>{const it=S.items.find(i=>i.place&&(i.place.mode||'day')==='day'); const o=R.props.find(p=>p.userData.iid===it.id); return [it.place.inst[0].x, o&&o.position.x]})()")
    if pos[1] is not None: check('Vật 3D đúng vị trí dữ liệu sau khi kéo',abs(pos[0]-pos[1])<1e-6,pos)  # THREE giả không có toạ độ → kiểm trên máy thật
    f,pp,l=act("const it=S.items.find(i=>i.place&&(i.place.mode||'day')==='day'); it.colors={'#ffffff':'#ff0000'}; save();")
    check('Đổi màu 1 đạo cụ: chỉ dựng lại đạo cụ đó',f==0 and l['built']==1 and l['env'] and l['grp'],l)
    n0=pg.evaluate("R.props.length")
    f,pp,l=act("addFromLib('ud_'+Object.keys(M3).find(k=>k.startsWith('ud_')).slice(3),0,0);",400)
    n1=pg.evaluate("R.props.length")
    check('Thêm đạo cụ từ kho: chỉ dựng đạo cụ mới, giữ nền + nhóm trạm',f==0 and pp==1 and l['env'] and l['grp'] and l['built']==1,l)
    f,pp,l=act("const it=S.items.filter(i=>i.place&&(i.place.mode||'day')==='day').at(-1); R.sel={id:it.id,k:0}; document.querySelector('[data-act=seldup]')&&document.querySelector('[data-act=seldup]').click();",400)
    n2=pg.evaluate("R.props.length")
    check('Nhân bản đạo cụ: cảnh có thêm 1 vật',n2==n1+1,(n1,n2,l))
    idd=pg.evaluate("S.items.filter(i=>i.place&&(i.place.mode||'day')==='day').at(-1).id")
    f,pp,l=act("R.sel={id:%s,k:0}; deleteSel();"%json.dumps(idd),400)
    n3=pg.evaluate("R.props.length"); left=pg.evaluate("R.props.filter(p=>p.userData.iid===%s).length"%json.dumps(idd))
    check('Xóa đạo cụ: vật biến khỏi cảnh',left<n2-n1+1 and n3<n2,(n2,n3,left))
    f,pp,l=act("S.teams.count=4; commit();",400)
    check('Đổi số đội: dựng lại nhóm trạm/khu tập kết, giữ nền',f==0 and pp==1 and l['env'] and not l['grp'],l)
    pg.evaluate("applyProject('l2fbmzyp0'); S.mode='day'; render(); scheduleBuild(true);"); pg.wait_for_timeout(600)
    nst=pg.evaluate("S.positions&&Object.keys(S.positions).length")
    if True:
      f,pp,l=act("window.__su=0; const o=stationUnits; window.stationUnits=function(){ __su++; return o.apply(this,arguments); }; const g=Object.keys(S.positions)[0]; S.positions[g]={x:S.positions[g].x+1,z:S.positions[g].z}; save();",400)
      su=pg.evaluate("__su")
      check('Kéo 1 trạm game: chỉ dựng lại trạm đó',nst>1 and f==0 and su==1,(su,nst,l))
    pg.evaluate("applyProject('bv73hff0e'); S.mode='day'; render(); scheduleBuild(true);"); pg.wait_for_timeout(600)
    # hoàn tác / làm lại
    x0=pg.evaluate("(()=>{ HIST.t=0; const it=S.items.find(i=>i.place&&(i.place.mode||'day')==='day'); const x=it.place.inst[0].x; it.place.inst[0].x=x+3; save(); return x; })()")
    pg.wait_for_timeout(300); pg.keyboard.press('Control+z'); pg.wait_for_timeout(300)
    x1=pg.evaluate("S.items.find(i=>i.place&&(i.place.mode||'day')==='day').place.inst[0].x")
    pg.click('[data-act="redo"]'); pg.wait_for_timeout(300)
    x2=pg.evaluate("S.items.find(i=>i.place&&(i.place.mode||'day')==='day').place.inst[0].x")
    check('Hoàn tác (Ctrl+Z) và làm lại',abs(x1-x0)<1e-6 and abs(x2-(x0+3))<1e-6,(x0,x1,x2))
    f,pp,l=act("commit(false);")
    check('commit(false): không yêu cầu dựng',f==0 and pp==0,(f,pp))
    f,pp,l=act("S.site.w+=5; commit();",400)
    check('Đổi kích thước sân: dựng lại nền (không phải toàn cảnh)',f==0 and pp==1 and not l['env'],l)
    # lưu bền + mở lại
    snap=pg.evaluate("JSON.stringify({x:S.items.find(i=>i.place&&(i.place.mode||'day')==='day').place.inst[0].x,n:S.items.length,name:S.project.name,col:S.items.find(i=>i.place&&(i.place.mode||'day')==='day').colors})")
    pg.wait_for_timeout(1200)
    keys=pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('teamstage_projects_v2'))")
    check('Bộ nhớ máy: mỗi dự án một khoá',any(':p:' in k for k in keys) and 'teamstage_projects_v2' not in keys,keys[:4])
    pg.reload(); pg.wait_for_timeout(2500)
    snap2=pg.evaluate("applyProject('bv73hff0e'); JSON.stringify({x:S.items.find(i=>i.place&&(i.place.mode||'day')==='day').place.inst[0].x,n:S.items.length,name:S.project.name,col:S.items.find(i=>i.place&&(i.place.mode||'day')==='day').colors})")
    check('Mở lại trang: dữ liệu đã lưu còn nguyên',snap==snap2,(snap,snap2))
    st=pg.evaluate("UDIKA_PERF.full+'/'+UDIKA_PERF.partial")
    check('Khởi động: đúng 1 lượt dựng toàn cảnh',st.split('/')[0]=='1',st)
    # kho đạo cụ
    pg.evaluate("S.tab='lib'; S.libq=''; saveUI(); render();"); pg.wait_for_timeout(2500)
    r=pg.evaluate("({cards:document.querySelectorAll('#panel img[data-thumb]').length,made:TQ.made,hit:TQ.hit,withSrc:[...document.querySelectorAll('#panel img[data-thumb]')].filter(i=>i.getAttribute('src')).length})")
    check('Mở kho: chỉ dựng ảnh thẻ trong vùng nhìn',r['made']>0 and r['made']<r['cards']/3,r)
    g0=pg.evaluate("TQ.gen"); pg.evaluate("TQ.q.push('x1','x2'); S.tab='site'; saveUI(); render();"); pg.wait_for_timeout(200)
    r2=pg.evaluate("({gen:TQ.gen,q:TQ.q.length})")
    check('Đổi tab: hàng đợi ảnh cũ bị hủy',r2['gen']>g0 and r2['q']==0,(g0,r2))
    pg.evaluate("S.tab='lib'; saveUI(); render();"); pg.wait_for_timeout(2500)
    r3=pg.evaluate("({made:TQ.made,hit:TQ.hit})")
    check('Mở lại kho: dùng ảnh đã có, không dựng lại',r3['made']==r['made'],(r,r3))
    pg.reload(); pg.wait_for_timeout(2500); pg.evaluate("S.tab='lib'; saveUI(); render();"); pg.wait_for_timeout(2500)
    r4=pg.evaluate("({made:TQ.made,hit:TQ.hit})")
    check('Tải lại trang: ảnh nhỏ lấy từ cache bền (IndexedDB)',r4['hit']>0 and r4['made']<r['made'],r4)
    real=[e for e in errs if 'length is not a function' not in e and 'non-finite' not in e]
    check('Không lỗi JavaScript',not real,real[:3])
    b.close()
finally: srv.terminate()
print(f'\nKẾT QUẢ: {len(ok)} đạt, {len(bad)} lỗi')
sys.exit(1 if bad or not ok else 0)
