# Hàng đợi ảnh 25/11 (quy trình: đối chiếu → dựng → mục "Chờ duyệt" → ảnh so sánh 6 góc → người dùng duyệt)

| Đợt | Trạng thái | Mẫu |
|---|---|---|
| 1 (12 ảnh 18:50) | ĐÃ DỰNG, đã gửi 13 ảnh so sánh – CHỜ DUYỆT | ud_beltball(_nguoi), ud_tankloop(_nguoi), ud_stringtower(_nguoi), ud_holeraft7/4, ud_ballswing, ud_airmaze_red, ud_obstacle_slide, ud_obstacle_ry/ryb |
| 2 (13 ảnh 18:57) | ĐÃ DỰNG, đã gửi 11 ảnh so sánh – CHỜ DUYỆT | ud_obstacle_bw, ud_twistarch(_tron), ud_airstick_band/yellow, ud_horsestick, ud_airtubes26/15, ud_xmastree_air, ud_snowman_air, ud_kidarch_candy, ud_spacearch, ud_tigerbounce, ud_airmaze_orange, ud_puzzlewall |
| 3 (20 ảnh 19:04) | ĐÃ DỰNG 12 mẫu, đã gửi 9 ảnh so sánh – CHỜ DUYỆT (chưa dựng: 4 bản render máy gắp người nhiều màu) | búa hơi trắng–cam; 3 cổng thiếu nhi; máy bắt gậy (2004/1205/Ø1460 mm, 10 gậy); máy đấm bốc 71×134×228 cm; máy gắp thú 850×780×2050 mm; máy gắp người khung 3000³ mm (+ bản hàng rào/bậc/hố bóng) |
| 4 (9 ảnh 19:10) | CHƯA DỰNG | bi lắc người hơi; ống hơi nhiều lỗ chân (1 hàng, 2 hàng, 4–6 lỗ); bục bấm chuông ABCD; trụ bấm nút phản xạ + LED |
| 5 (4 ảnh 19:12) | CHƯA DỰNG | ki bowling hơi 5 màu; đường dây điện Cross Fire 200×180 cm |
| 6 (6 ảnh 19:14) | CHƯA DỰNG | nhà bóng trong suốt (bubble house) |
| 7 (4 ảnh 19:16) | CHƯA DỰNG – đối chiếu dartboard, gg_dartblue trước | phi tiêu hơi khổng lồ (nhiều màu khung) |
| 8 (10 ảnh 19:22) | 2 ảnh đã dùng để SỬA mê cung cam + khung vượt tường; còn lại CHƯA DỰNG | xe chèo cạn bằng gậy (+ người, đường ván); nón lá nhiều cỡ (Ø30 cm có số đo) |
| 9 (18 ảnh 19:27) | CHƯA DỰNG | đồ sumo hơi; liên hoàn khung ống; bạt cờ cá ngựa; cầu trượt cầu vồng 3 làn + bể; vách leo cầu vồng; cầu trượt đỏ–đen; mê cung rằn ri; chướng ngại súng sơn; xe rùa 5 kiểu |
| 10 (9 ảnh 19:30) | CHƯA DỰNG – đối chiếu humanfoosball, vic_foosball trước | bi lắc người hơi cam–đen (sàn xanh); đường lốp xe + ống sọc; khung dây leo ngang nhiều thanh màu; ống chắn sọc vàng–đen; cổng đua đỏ caro (dáng gãy, chân xiên); vách leo cầu vồng + bể; bể hơi rằn ri + khung giàn treo đu; liên hoàn khung ống xanh–vàng–đỏ có bóng treo (rõ cấu tạo, bổ sung cho đợt 9) |

## Kiểm trùng 25/11 19:50
11 mẫu dựng hôm nay trùng sản phẩm đã có (2 trùng mã ud_spacearch, ud_tigerbounce) → đã chuyển thành bản sửa chờ duyệt (key__v2) của mẫu cũ: ud_twistarch→dm_rainbowgate, ud_xmastree_air→ud_xmastree, ud_snowman_air→ud_snowman, ud_kidarch_candy→ud_candyarch, ud_treearch_family→ud_familyarch, ud_treearch_rainbow→ud_junglearch, ud_spacearch, ud_tigerbounce, ud_puzzlewall→dm_wallcross, ud_holeraft7→ringfloat, ud_hammer_wo→ud_batball. Bảng đầy đủ: audit/UDIKA_doi_chieu_anh.xlsx (sheet Trùng lặp).

## Đợt 11–13 (19:52–19:56)
- fix8: `ud_sportarch__v2` – cổng hơi thể thao theo bản vẽ có số đo (khung bao đo được 8,06 × 1,76 × 4,27 m).
- fix9: `kt_woodboat__v2` – đua thuyền cạn (thuyền khung thép bọc bạt + làn ván), `ud_landboat_play` (có người), `ud_landboat5` (5 làn). Kích thước ước tính – cần số đo thật.
- fix10: `racearch__v2` (cổng tam giác đua xe chân gấp khúc), mới: `ud_barriertube`, `ud_barriertube_yb`, `ud_checkminiarch`, `ud_camotarp`, `ud_wirecrawl`.
- Ảnh so sánh: audit/evidence/dot4-2511/.
- Thấy trong phối cảnh nhưng CHƯA dựng (cần tên/kích thước): bảng xếp hình đứng 5 màu (so với dm_tetris), pháo xanh 2 kiểu (so với dm_cannon), bánh xe đỏ (so với vic_wheel), tấm đỏ đục lỗ có 2 tay vịn, xe đạp đua 4 bánh, lều tam giác xanh nhỏ, "xe tăng" ống đen phủ rằn ri, xe đẩy đỏ, thùng phuy vàng, cột màu cắm đế.

## Đợt 14 (21:55) – rà tỷ lệ + cụm lấy lẻ
- Đo khung bao 459 mẫu, so số ghi trong tên: 54 mẫu lệch >12% → `audit/UDIKA_ra_soat_ty_le_25-11.xlsx`.
- Đã chỉnh (chờ duyệt): gậy sọc (Ø0,2→0,09), ống cưỡi 2,6 m (Ø0,45→0,34), gậy đầu ngựa (dựng lại đầu), đường hầm vải đỏ (dựng lại), nhà trượt cây dừa (×0,82), cụm ông lùn (×0,8).
- Cụm lấy lẻ: 9 cụm, test t35 đạt. Ảnh "sau" chưa xuất vì máy tính ngắt kết nối khi đang dựng.

## Đợt 15–16 (22:30–23:00) – sửa nguyên nhân gốc
- Duyệt bản sửa ngay trong kho: áp vào mã chính cho mọi dự án; có nút bỏ duyệt.
- Tách cụm đã đặt (dự án cũ).
- Nhóm / Bỏ nhóm / Tách khỏi nhóm; nhấp đúp để chọn từng chiếc.
- Hiện phiên bản ứng dụng, Asset ID và mã bản mẫu.
- Gỡ 13 mẫu trùng khỏi kho; vẫn giữ builder cho dự án cũ.
- Dựng lại `dm_tetris`, `kt_obstacle14`, `ud_crawlover` theo ảnh thật. Ảnh so sánh trước/sau ở `audit/truoc-sau-2311/`.
- Đối chiếu 4 ảnh lỗi anh gửi với mã mẫu:
  - ống xanh + bóng = `ud_teamsack`
  - khung xám + que = `ud_strapnet`
  - `ud_crawlover`
  - `kt_obstacle14`
- Cả 4 mẫu đã có bản sửa nhưng chưa được duyệt, nên trang vẫn hiện bản cũ.
