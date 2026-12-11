#!/usr/bin/env python3
"""CỔNG CHẶN PHÁT HÀNH – UDIKA Studio.
Chạy: python3 quality/gate.py            (kiểm tra thật, exit 1 nếu có lỗi)
      python3 quality/gate.py --demo     (thêm 1 asset CỐ Ý LỖI gắn nhãn AUTO_APPROVED để chứng minh cổng chặn được)
Cổng gồm:
 1. Chạy bộ kiểm thử hồi quy bắt buộc (tests/REQUIRED) – bất kỳ bài nào LỖI → chặn.
 2. Mọi asset có UDX_QA.status AUTO_APPROVED_*: phải có dữ liệu khí + udxAirCheck ĐẠT; nếu là nhà hơi liên hoàn phải qua udxCourseCheck;
    phải có ảnh 6 góc trong audit/ (tên <key>_6goc*.jpg); phải có nguồn ảnh thật (ref) – thiếu một điều → chặn, asset không được coi là đạt.
 3. Không asset nào vừa NEEDS_REWORK/AUTO_REWORK/INSUFFICIENT_REFERENCE/BLOCKED mà lại đang được duyệt tự động.
 5. (từ 26/11 15:30) Mẫu trong UDX_DEFECT (lỗi nặng: ghép khối phi lý, xưởng may không làm được) không bao giờ được duyệt.
 4. (từ 26/11) ĐỒ HƠI PHẢI LIỀN KHỐI / LIÊN THÔNG KHÍ: mọi asset AUTO_APPROVED_* phải có kết quả đo trên three.js thật
    (quality/reports/lien-khoi-do-hoi-*.json, do tools/infl-audit.js tạo): không còn khối hơi rời/lơ lửng (trừ bộ món rời đã tách),
    không còn hộp PVC cạnh vuông / trụ đầu phẳng (trừ ngoại lệ có ghi lý do). Thiếu kết quả đo → chặn.
 6. (từ 26/11 17:30) Đồ CỨNG/không bơm hơi (UDX_QA.kind='rigid': nhựa, gỗ, khung thép, lưới, bạt, xốp) không có hệ khí → không đòi điều kiện khí
    và kết quả đo liền khối; VẪN đòi nguồn ảnh thật + ảnh 6 góc + không nằm trong UDX_DEFECT.
Không có cờ bỏ qua kiểm thử."""
import sys, os, json, glob, subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T=R+'/tests/'
REQUIRED=['t35_cum_lay_le.py','t36_nhom_tach_duyet.py','t37_lien_ket_nha_hoi.py','t38_phien_ban_duyet_tu_dong.py','t39_he_khi.py','t40_12_mau_logic.py','t41_do_hoi_lien_khoi.py','t42_lam_lai_loi_nang.py','t43_dot25_dao_cu.py','t44_cong_hoi_anh_that.py','t45_bo_nhieu_mon.py','t46_chinh_sua_doi_tuong.py','t47_dia_diem_tu_anh.py','t48_ban_ve_mat_bang.py','t49_kho_chinh_thuc_anh_goc.py','t50_xoa_canh_quan_dia_diem.py','t51_keo_chon_vung.py','t52_kho_dung_tu_anh_xep_hinh.py','t53_smart_backdrop.py','t54_kho_doi_ten_tim_kiem.py','t55_chon_nhieu_nhom.py','t56_nhieu_anh_chieu_cao.py','t57_anh_o_kho_t2.py','t58_thao_tac_gon.py','t59_bang_chon_vat_gon.py','t60_phoi_canh_bai_bien.py','t61_kiem_tra_phuong_an.py','t62_xep_ban_tiec.py','t63_trinh_chieu.py','t64_ban_giao_link_3d.py','t65_tao_du_an_moi.py','t66_gon_de_dung.py','t66_dong_goi_web.py','t67_nhin_that_chat_lieu.py','t68_thu_vien_tham_so.py','t69_sua_theo_bang_duyet.py','t70_chong_copy.py','t71_copy_nhieu.py','t72_mo_rong_kho.py','t73_can_chinh.py','t74_doi_mau_menu.py','t75_boc_tach_excel.py','t76_virtual_tour.py','t77_thuoc_do.py']
REP=sorted(glob.glob(R+'/quality/reports/lien-khoi-do-hoi-*.json'))[-1] if glob.glob(R+'/quality/reports/lien-khoi-do-hoi-*.json') else None
demo='--demo' in sys.argv; fails=[]
for t in REQUIRED:
    r=subprocess.run([sys.executable,T+t],capture_output=True,text=True,timeout=300); last=(r.stdout.strip().splitlines() or ['?'])[-1]
    print(('ĐẠT  ' if r.returncode==0 else 'LỖI  ')+t+' – '+last)
    if r.returncode!=0: fails.append('test '+t)
from playwright.sync_api import sync_playwright
mock=open(T+'mock.js').read()
BROKEN="""(()=>{ defPending('qa_broken_demo','MẪU CỐ Ý LỖI (demo cổng chặn)',['qa demo'],(g,h)=>{ const A=udxAirRec(); A.cbox('đệm',0,.3,0,4,.6,3); A.cbox('vòm rời',0,3,0,3,.4,.4);
   A.seg('ống quạt',[2,.2,1.5],[2.5,.2,1.5],.1); A.link('ống quạt','đệm'); A.feed('ống quạt',[2.5,.2,1.5]); g.userData.air=A; });   /* vòm không có cửa thông khí, lơ lửng 3 m */
   UDX_QA.qa_broken_demo={status:'AUTO_APPROVED_ESTIMATED',dims:'estimated',ref:['ảnh giả'],checks:'demo'}; })()"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files']); pg=b.new_context().new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r: r.fulfill(body=mock,content_type='application/javascript') if 'three' in r.request.url else (r.abort() if r.request.url.startswith('http') else r.continue_()))
    pg.goto('file://'+R+'/index.html'); pg.wait_for_timeout(1500)
    if demo: pg.evaluate(BROKEN)
    res=pg.evaluate("""()=>Object.entries(UDX_QA).map(([k,q])=>{ const auto=/^AUTO_APPROVED/.test(q.status); if(!auto) return {k,status:q.status,approved:udxIsApproved(k)};
        const key=M3[k+'__v2']?k+'__v2':k; let air=null, course=null; if(q.kind==='rigid') return {k,status:q.status,auto,rigid:true,air:{ok:true,err:[]},course:null,ref:(q.ref||[]).length,approved:udxIsApproved(k),defect:(typeof UDX_DEFECT!=='undefined'&&UDX_DEFECT[k])||null}; try{ const g=buildModel(key); air=g.userData.air?udxAirCheck(g.userData.air):{ok:false,err:['NO_AIR_DATA']}; course=g.userData.udxCourse?udxCourseCheck(g):null; }catch(e){ air={ok:false,err:['BUILD_ERR '+e]}; }
        return {k,status:q.status,auto,air,course,ref:(q.ref||[]).length,approved:udxIsApproved(k),defect:(typeof UDX_DEFECT!=='undefined'&&UDX_DEFECT[k])||null}; })""")
    b.close()
for r in res:
    k=r['k']
    if r.get('auto'):
        why=[]
        if not r['air']['ok']: why+=r['air']['err']
        if r['course'] and not r['course']['ok']: why+=r['course']['err']
        if not r['ref']: why.append('thiếu nguồn ảnh thật')
        if not glob.glob(R+f'/audit/**/{k}_6goc*.jpg',recursive=True): why.append('thiếu ảnh 6 góc audit/**/'+k+'_6goc*.jpg')
        if r.get('defect'): why.append('MẪU LỖI NẶNG đã bị loại khỏi kho (UDX_DEFECT): '+r['defect'])
        rep=json.load(open(REP)) if REP else {'assets':{}}
        a=rep['assets'].get(k)
        if r.get('rigid') or k in rep.get('not_inflatable',[]): pass
        elif not a: why.append('chưa có kết quả đo LIỀN KHỐI trên three.js thật (chạy tools/infl-audit.js)')
        else:
            if any(c in a['a'][1] for c in 'RL') and k not in rep.get('sets',[]): why.append('KHỐI HƠI RỜI/LƠ LỬNG: '+a['a'][1])
            if a['a'][2] and k not in rep.get('hard_exception',[]): why.append('CẠNH SẮC (hộp/trụ đầu phẳng): '+a['a'][2])
        print(('CHẤP NHẬN  ' if not why else 'TỪ CHỐI   ')+k+' ['+r['status']+']'+('' if not why else ' – '+'; '.join(why)))
        if why: fails.append('asset '+k)
    elif r['approved'] and r['status'] in ('NEEDS_REWORK','AUTO_REWORK','INSUFFICIENT_REFERENCE','LICENSE_BLOCKED','BLOCKED'):
        print('TỪ CHỐI   '+k+' – đang được duyệt nhưng trạng thái '+r['status']); fails.append('asset '+k)
if errs: fails.append('lỗi JS: '+errs[0]); print('LỖI JS', errs[:2])
print('\nCỔNG PHÁT HÀNH:', 'MỞ – được phát hành' if not fails else 'ĐÓNG – không phát hành: '+', '.join(fails))
sys.exit(1 if fails else 0)
