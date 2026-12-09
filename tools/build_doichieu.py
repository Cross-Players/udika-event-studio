import json,io,openpyxl
from openpyxl.drawing.image import Image as XI
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from PIL import Image
rows=json.load(open('map.json')); F='Arial'
H=Font(name=F,bold=True,color='FFFFFF'); HF=PatternFill('solid',fgColor='24323F'); th=Side(style='thin',color='BFBFBF'); B=Border(left=th,right=th,top=th,bottom=th)
def grp(k):
    for p,n in [('sk_','Sân khấu – nhà bạt – tiệc'),('kt_','KingTool'),('dm_','Diamond Event'),('vic_','VIC'),('gg_','Ảnh Google'),('ud_','UDIKA'),('tr_','Cây'),('palm','Cây')]:
        if k.startswith(p): return n
    return 'Mẫu gốc / bối cảnh'
wb=openpyxl.Workbook(); t=wb.active; t.title='Tổng hợp'
DUP_DONE=[('ud_twistarch','dm_rainbowgate','Cùng cổng cầu vồng xoắn bóng chân (Diamond 10×6 m). Bản mới dựng theo bản vẽ 10 × 5,5 m.'),
('ud_xmastree_air','ud_xmastree','Cùng cây thông Noel hơi.'),('ud_snowman_air','ud_snowman','Cùng người tuyết hơi.'),('ud_kidarch_candy','ud_candyarch','Cùng cổng kẹo ngọt.'),
('ud_treearch_family','ud_familyarch','Cùng cổng "gia đình" tán cây.'),('ud_treearch_rainbow','ud_junglearch','Cùng cổng rừng thú.'),('ud_spacearch (bản 19:15)','ud_spacearch','TRÙNG MÃ – bản mới đã đổi thành bản sửa, bản cũ giữ nguyên.'),
('ud_tigerbounce (bản 19:15)','ud_tigerbounce','TRÙNG MÃ – bản mới đã đổi thành bản sửa, bản cũ giữ nguyên.'),('ud_puzzlewall','dm_wallcross','Cùng bộ chui tường hơi hình người.'),
('ud_holeraft7','ringfloat','Cùng phao tròn nhiều lỗ.'),('ud_hammer_wo','ud_batball','Cùng chày hơi trắng–cam (ud_batball có thêm bóng).')]
DUP_ASK=[('humanfoosball','vic_foosball','Bi lắc người hơi 12×6 m – 2 mẫu cùng sản phẩm.','Giữ 1'),('sumo','kt_sumored','Bộ sumo.','Giữ 1'),
('dartboard','dm_kickdart, gg_dartblack, gg_dartblue','Phi tiêu / sút bóng dính hơi – khác màu khung.','Giữ làm biến thể màu'),('bubble','dm_bubble','Bóng bubble.','Giữ 1'),
('dm_twister','ud_twister','Thảm twister.','Giữ 1'),('ud_goosehat','ud_goosehats','Mũ ngỗng ném vòng.','Giữ 1'),('ud_crane','ud_stringcrane','Cùng ảnh 255 (bàn gỗ nhiều dây).','Giữ 1'),
('climbwall','kt_climbwall, dm_climb10','Tường leo hơi.','Giữ theo nhà cung cấp'),('kt_slingshot','dm_slingshot','Ná bắn (sắt / gỗ).','Khác chất liệu – giữ'),
('dm_golf','kt_golfmat','Bộ golf thảm.','Giữ 1'),('parachute','kt_chute3, kt_chute5','Bạt / dù sắc màu – khác cỡ.','Giữ theo cỡ'),('ud_nonla','kt_nonla','Nón lá.','Giữ 1'),
('blindfold','ud_blindfold','Khăn bịt mắt.','Giữ 1'),('pvcpipe','ud_waterpipe','Ống PVC đục lỗ.','Giữ 1'),('tire','dm_tires, ud_tires','Lốp xe.','Giữ theo cách xếp'),
('walkingtrack','dm_fabricwheel, ud_tankloop','Bánh xe / băng chuyền vải tập thể – khác cỡ.','Cần anh xác nhận'),('kt_airtubes','vic_airtube, ud_airtubes26, ud_airtubes15','Ống hơi – khác dài.','Giữ theo cỡ'),
('dm_hanoi','kt_hanoiround','Tháp Hà Nội gỗ.','Giữ 1'),('bowlingset','kt_bowlplastic','Bowling nhựa.','Giữ 1'),('vic_giantball','giantballs, kt_earthball, ud_handleball','Bóng hơi khổng lồ 2–2,5 m.','Giữ có/không tay cầm'),
('ud_airladder','kt_airladder, ud_cloudladder','Thang hơi.','Cần anh xác nhận'),('dm_wallcross','gg_wallcross_blue','Chui tường hơi hình người – khác màu.','Giữ làm biến thể màu'),
('dragonland','ud_dragonyellow','Rồng hơi vàng.','Giữ 1'),('ud_bigbasket','kt_giantbasket','Bóng rổ khổng lồ hơi.','Cần anh xác nhận'),('easel','kt_easel, vic_easelwhite','Giá vẽ.','Giữ 1–2'),
('archery','vic_archery, kt_bow, ud_bow','Cung tên.','Khác loại – giữ'),('ud_airmaze_orange','kt_airmaze','Mê cung hơi cam – có thể cùng sản phẩm KingTool.','Cần anh xác nhận'),
('ud_obstacle_bw','vic_obstacle','Liên hoàn trắng–xanh.','Cần anh xác nhận'),('gg_animalride','vic_horse','gg_animalride (con sâu) đang ghép nhầm ảnh 212 (ngựa hơi).','Sửa ghép ảnh')]
lv=['Có ảnh riêng','Có ảnh theo nhóm','Đồ phổ thông – không cần ảnh riêng','CHƯA CÓ ẢNH']
L=['ĐỐI CHIẾU ẢNH THẬT CHO TOÀN BỘ KHO 3D (25/11/2026)','',
 'Nguồn đã rà: ảnh trong đoạn chat (23–25/11), Báo giá KingTool (PDF), Báo giá Diamond Event 2025 (PDF), LIST VIC (Excel), BẢN THẢO trò chơi (2 file docx).',
 'Anh/chị không cần ghi tên ảnh – bảng này do tôi tự ghép. Ảnh nhỏ ở sheet "Đối chiếu ảnh" là ảnh nguồn để kiểm tra nhanh.','',
 'Kết quả theo mức:']
for i,x in enumerate(L,1): t.cell(i,1,x).font=Font(name=F,bold=i==1,size=13 if i==1 else 11)
n=len(rows)+1
for j,x in enumerate(lv): t.cell(8+j,1,x).font=Font(name=F); t.cell(8+j,2,f"=COUNTIF('Đối chiếu ảnh'!E2:E{n},A{8+j})").font=Font(name=F)
t.cell(12,1,'Tổng số mẫu').font=Font(name=F,bold=True); t.cell(12,2,'=SUM(B8:B11)').font=Font(name=F,bold=True)
t.cell(14,1,'Ghi chú:').font=Font(name=F,bold=True)
for i,x in enumerate(['"Có ảnh theo nhóm": mẫu được dựng từ một nhóm ảnh (sân khấu, cây, ảnh ghép nhiều đạo cụ) – chưa gắn từng ảnh riêng.',
 '"Đồ phổ thông": đèn, loa, bàn ghế, giấy, băng keo… – mẫu chung, chỉ cần ảnh nếu muốn đúng một sản phẩm cụ thể.',
 '"CHƯA CÓ ẢNH": không tìm thấy trong các nguồn trên; có thể nằm trong video đã gửi (chưa rà video). Danh sách ở sheet "Cần ảnh".',
 'Sheet "Trùng lặp": mẫu cùng một sản phẩm bị dựng 2 lần – 11 cặp đã gộp thành "bản sửa chờ duyệt"; các cặp còn lại cần anh/chị chọn giữ mẫu nào.'],15):
    t.cell(i,1,x).font=Font(name=F)
t.column_dimensions['A'].width=120; t.column_dimensions['B'].width=12
s=wb.create_sheet('Đối chiếu ảnh'); hd=['Mã mẫu','Tên đạo cụ','Nhóm','Nguồn ảnh đã ghép','Mức','Ảnh nguồn (thu nhỏ)']
for j,x in enumerate(hd,1): c=s.cell(1,j,x); c.font=H; c.fill=HF; c.border=B
order={x:i for i,x in enumerate(['CHƯA CÓ ẢNH','Có ảnh riêng','Có ảnh theo nhóm','Đồ phổ thông – không cần ảnh riêng'])}
rows.sort(key=lambda r:(order[r[3]],grp(r[0]),r[0]))
fill={'CHƯA CÓ ẢNH':'F8D7DA','Có ảnh riêng':'D4EDDA','Có ảnh theo nhóm':'FFF3CD','Đồ phổ thông – không cần ảnh riêng':'E2E3E5'}
for i,(k,nm,src,l,files) in enumerate(rows,2):
    for j,v in enumerate([k,nm,grp(k),src,l],1):
        c=s.cell(i,j,v); c.font=Font(name=F); c.border=B; c.alignment=Alignment(wrap_text=True,vertical='top')
    s.cell(i,5).fill=PatternFill('solid',fgColor=fill[l])
    if files:
        im=Image.open(files[0]).convert('RGB'); im.thumbnail((150,100)); bio=io.BytesIO(); im.save(bio,'JPEG',quality=70); bio.seek(0)
        x=XI(bio); x.anchor=f'F{i}'; s.add_image(x); s.row_dimensions[i].height=78
for col,w in zip('ABCDEF',[22,46,22,60,22,24]): s.column_dimensions[col].width=w
s.freeze_panes='B2'; s.auto_filter.ref=f'A1:E{n}'
d=wb.create_sheet('Trùng lặp')
d.cell(1,1,'A. ĐÃ GỘP – mẫu mới chuyển thành "bản sửa chờ duyệt" của mẫu đã có (mẫu cũ giữ nguyên tới khi anh/chị duyệt)').font=Font(name=F,bold=True)
for j,x in enumerate(['Mẫu dựng hôm nay','Mẫu đã có trong kho','Ghi chú'],1): c=d.cell(2,j,x); c.font=H; c.fill=HF
for i,r in enumerate(DUP_DONE,3):
    for j,v in enumerate(r,1): d.cell(i,j,v).font=Font(name=F)
r0=len(DUP_DONE)+5; d.cell(r0,1,'B. CÙNG SẢN PHẨM / CÙNG LOẠI ĐANG CÓ NHIỀU MẪU – đề xuất').font=Font(name=F,bold=True)
for j,x in enumerate(['Mẫu','Mẫu trùng / cùng loại','Nhận xét','Đề xuất','Anh/chị chọn'],1): c=d.cell(r0+1,j,x); c.font=H; c.fill=HF
for i,r in enumerate(DUP_ASK,r0+2):
    for j,v in enumerate(r,1): d.cell(i,j,v).font=Font(name=F)
    d.cell(i,5).fill=PatternFill('solid',fgColor='FFF2CC')
for col,w in zip('ABCDE',[26,40,60,24,22]): d.column_dimensions[col].width=w
c=wb.create_sheet('Cần ảnh'); 
for j,x in enumerate(['Mã mẫu','Tên đạo cụ','Ảnh tìm được (tên file / link)','Kích thước thật'],1): h=c.cell(1,j,x); h.font=H; h.fill=HF
need=[r for r in rows if r[3]=='CHƯA CÓ ẢNH']
for i,r in enumerate(need,2):
    c.cell(i,1,r[0]).font=Font(name=F); c.cell(i,2,r[1]).font=Font(name=F)
    for j in (3,4): c.cell(i,j).fill=PatternFill('solid',fgColor='FFF2CC')
for col,w in zip('ABCD',[22,50,40,20]): c.column_dimensions[col].width=w
wb.save('UDIKA_doi_chieu_anh.xlsx'); print(len(need))
