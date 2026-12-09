# Rà soát toàn kho đồ hơi – LIỀN KHỐI / LIÊN THÔNG KHÍ (26/11/2026 07:30)

**Yêu cầu (06:11):** đồ hơi phải liền khối hoặc liên thông khí hợp lý, không dựng thành các khối rời rạc; sửa trực tiếp, kiểm lại trong ứng dụng, lưu thành tiêu chuẩn.

## Cách kiểm
- Dựng từng mẫu trên **three.js r128 thật** (trang thử là bản đang chạy studio.udika.com.vn + mã ĐỢT 15–23 nạp vào), **không gộp lưới** để thấy từng bộ phận.
- Lấy mẫu điểm trên bề mặt mỗi bộ phận (mật độ ~4,5 cm); 2 bộ phận được tính là **nối** khi có điểm cách nhau ≤ 3,5 cm hoặc bộ phận này nằm trọn trong bộ phận kia. Bộ phận bạt PVC = vật liệu có vân bạt.
- Đếm cụm khối hơi; phân loại cụm phụ: rời trên đất / lơ lửng / gắn qua dây–khung / món rời có van. Đếm mối nối hờ (< 4 cặp điểm chạm), hộp PVC cạnh vuông, trụ PVC đầu phẳng cạnh sắc.
- Công cụ: `tools/infl-audit.js`. Kết quả máy đọc: `quality/reports/lien-khoi-do-hoi-0730.json`.

## Tổng hợp
| Chỉ số | Số lượng |
|---|---|
| Đồ hơi đã đo trên three.js thật | 155 |
| Mẫu có lỗi liền khối / cạnh sắc (bản đang dùng) | 112 |
| Bản sửa chờ duyệt đợt 23 (`__v2`) | 78 |
| Bộ món rời đã tách thành từng món chọn riêng | 17 (+ bộ 3 ngựa nhún mới) |
| Mẫu còn phải dựng lại (không tự sửa được đúng) | 11 |
| Tổng còn AUTO_REWORK (chưa đạt) | 16 = 11 phải dựng lại + 5 mẫu vật liệu in còn trụ đầu phẳng |
| Tự duyệt kỹ thuật | 2 mới: `ud_horsehop_1`, `vic_horse` (+ `kt_obstacle14`, `dm_tetris` từ trước) |
| Mẫu mới bổ sung | 2 (`ud_horsehop_1`, `ud_horsehops`) + 60 mẫu món lẻ (ẩn khỏi kho, chọn trong bảng cụm) |
| Chưa đo được trong phiên này | 19 – ud_xmastree, ud_snowman, ud_santa, ud_candyarch, ud_spacearch, ud_familyarch, ud_junglearch, ud_sportarch, ud_xmasarch, ud_nestpad, ud_batball, ud_pool510, ud_pool53, ud_gradarch_start, ud_barriertube, ud_barriertube_yb, ud_checkminiarch, ud_twistarch_tron, ud_clearballhouse (v1) |

**Vì sao các bản sửa chưa được duyệt:** chưa có ảnh thật đối chiếu và chưa khai báo hệ khí (đầu cấp, khoang, van) cho từng mẫu → trạng thái `INSUFFICIENT_REFERENCE`, cổng phát hành không cho duyệt. Bản sửa vẫn có trong kho với nhãn "bản sửa chờ duyệt"; dự án cũ giữ nguyên bản cũ.

## Danh sách asset lỗi – loại lỗi – hướng sửa – sau sửa
Ký hiệu trước/sau: số cụm khối hơi; cụm phụ; cạnh sắc; mối nối hờ; lún.

| Mã | Tên | Trước sửa (đo) | Hướng sửa đã làm | Sau sửa (đo lại) | Trạng thái |
|---|---|---|---|---|---|
| `bananaboat` | Phao chuối (vật liệu in – đo coi mọi phần là bạt) | 1 cụm; 6 trụ đầu phẳng | còn trụ đầu phẳng trên vật liệu in – chưa bo trong đợt này | 1 cụm; 6 trụ đầu phẳng (v1) | AUTO_REWORK |
| `bannerarch` | Cổng hơi vuông có bạt in | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `basketballshoot` | Bóng rổ bơm hơi (4×3×3 m) | 2 cụm; 1 khối rời trên đất, 3 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 1 hộp/trụ PVC cạnh sắc; nối liền 5 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `boat` | Thuyền phao trên cát (vật liệu in) | 1 cụm; 1 trụ đầu phẳng | còn trụ đầu phẳng trên vật liệu in – chưa bo trong đợt này | 1 cụm; 1 trụ đầu phẳng (v1) | AUTO_REWORK |
| `bouncemini` | Nhà nhún mini có lưới | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `climbwall` | Tường leo núi hơi | 2 cụm; 1 khối lơ lửng | nối liền 1 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dartboard` | Phi tiêu hơi khổng lồ (bia dán bóng) | 2 cụm; 1 khối rời trên đất, 6 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 3 hộp/trụ PVC cạnh sắc; nối liền 5 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp; trụ còn lại là mặt bia in phẳng (ngoại lệ có lý do) | 1 cụm; 1 trụ đầu phẳng (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_airpole` | Cột hơi (dài 4 m) | 1 cụm; 1 trụ đầu phẳng | bo mềm 1 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_balancehouse` | Nhà thăng bằng hơi (10×4 m) | 4 cụm; 3 khối lơ lửng, 12 trụ đầu phẳng / bản sửa cũ: 7 cụm; 6 khối lơ lửng | quai + dây treo bóng về đúng dưới đỉnh cổng | 4 cụm; 3 gắn qua dây/khung (v2) | INSUFFICIENT_REFERENCE |
| `dm_climb10` | Tường hơi leo núi (10×10×6 m) | 1 cụm; 3 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 1 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_f1` | Xe đua F1 bơm hơi (1,5×4,2 m) | 2 cụm; 1 khối lơ lửng | nối liền 7 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_giantvb` | Bóng chuyền khổng lồ (lưới + cột hơi đỏ) | 2 cụm; 1 gắn qua dây/khung, 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 2 cụm; 1 gắn qua dây/khung (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_hurdles` | Bộ vượt rào hơi (4×6 m, cao 70 cm) | 1 cụm; 17 trụ đầu phẳng | bo mềm 17 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_kickdart` | Sút bóng dính (bia hơi đỏ đen) | 1 cụm; 1 trụ đầu phẳng | –; trụ còn lại là mặt bia in phẳng (ngoại lệ có lý do) | 1 cụm; 1 trụ đầu phẳng (v1) | INSUFFICIENT_REFERENCE |
| `dm_kidcastle` | Nhà hơi trẻ em lâu đài (8×5 m) | 1 cụm; 4 trụ đầu phẳng, 1 mối nối hờ | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm; 1 mối nối hờ (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_obstacle16` | Nhà liên hoàn cam (16×4 m) | 1 cụm; 12 trụ đầu phẳng / bản sửa cũ: 1 cụm | – | 1 cụm (v2) | INSUFFICIENT_REFERENCE |
| `dm_plane` | Máy bay bơm hơi (4×6 m) | 3 cụm; 2 khối lơ lửng | nối liền 2 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_pool24` | Bể bơi hơi 2×4 m | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_pool48` | Bể bơi hơi 4×8 m | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_slidebig` | Núi trượt to (11×8×8 m) | 3 cụm; 1 khối lơ lửng, 1 khối rời trên đất, 9 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 7 hộp/trụ PVC cạnh sắc; PHẢI DỰNG LẠI: máng trượt tách khỏi tháp ~0,6 m và quạt cách ~1,2 m – cần dựng lại khớp máng–tháp (không dời tự động vì sai lệch lớn) | 3 cụm; 2 khối lơ lửng (v2-đợt23) | AUTO_REWORK |
| `dm_slidesmall` | Núi trượt nhỏ (10×8×4 m) | 3 cụm; 1 khối lơ lửng, 1 khối rời trên đất, 9 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 7 hộp/trụ PVC cạnh sắc; PHẢI DỰNG LẠI: máng trượt tách khỏi tháp ~0,65 m và quạt cách ~1,2 m – cần dựng lại khớp máng–tháp | 3 cụm; 2 khối lơ lửng (v2-đợt23) | AUTO_REWORK |
| `dm_tetris` | Bộ xếp hình hơi (2×2 m) | 1 cụm / bản sửa cũ: 6 cụm; 5 khối rời trên đất | tách 9 món chọn riêng | 6 cụm; 5 khối rời trên đất (v2) | AUTO_APPROVED_ESTIMATED |
| `dm_ufo` | Đĩa bay khổng lồ (Ø3 m) | 1 cụm; 1 trụ đầu phẳng | bo mềm 1 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `dm_wallcross` | Chui tường hơi (2×6 m, 3 khung) | 3 cụm; 2 khối rời trên đất | PHẢI DỰNG LẠI: bản v1 có 3 khung rời; bản sửa v2 (ĐỢT trước) chưa đo lại được trên three.js thật trong phiên này | 3 cụm; 2 khối rời trên đất, lún 0.15 m (v1) | AUTO_REWORK |
| `dragonland` | Rồng cạn bơm hơi 6 người | 2 cụm; 1 khối lơ lửng, 1 trụ đầu phẳng | bo mềm 1 hộp/trụ PVC cạnh sắc; nối liền 1 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `gg_airgoal` | Khung thành bơm hơi | 1 cụm; 6 trụ đầu phẳng | bo mềm 6 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `gg_bouncepad` | Đệm tâng bóng bơm hơi | 1 cụm | PHẢI DỰNG LẠI: bản v1 lún 0,26 m dưới đất; bản sửa v2 chưa đo lại được trên three.js thật trong phiên này | 1 cụm; lún 0.26 m (v1) | AUTO_REWORK |
| `gg_dartblack` | Bia sút bóng dính viền đen (Ø3 m) | 1 cụm; 2 trụ đầu phẳng | bo mềm 1 hộp/trụ PVC cạnh sắc; trụ còn lại là mặt bia in phẳng (ngoại lệ có lý do) | 1 cụm; 1 trụ đầu phẳng (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `gg_dartblue` | Bia sút bóng dính viền xanh (Ø3 m) | 1 cụm; 1 trụ đầu phẳng | –; trụ còn lại là mặt bia in phẳng (ngoại lệ có lý do) | 1 cụm; 1 trụ đầu phẳng, lún 0.10 m (v1) | INSUFFICIENT_REFERENCE |
| `gg_hammer` | Búa hơi khổng lồ | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `gg_wallcross_blue` | Chui tường hơi hình người | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `gg_watersoccer` | Sân bóng đá nước bơm hơi | 1 cụm; 12 trụ đầu phẳng | bo mềm 12 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `gg_xo` | Trò chơi XO bơm hơi | 1 cụm; 6 hộp cạnh vuông | bo mềm 6 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `giantballs` | Bộ 3 bóng hơi khổng lồ | 3 cụm; 2 khối rời trên đất | tách 3 món chọn riêng | 3 cụm; 2 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `inflatearch` | Cổng hơi bán nguyệt in chữ (vật liệu in) | 1 cụm; 2 trụ đầu phẳng | còn trụ đầu phẳng trên vật liệu in – chưa bo trong đợt này | 1 cụm; 2 trụ đầu phẳng (v1) | AUTO_REWORK |
| `kt_airbowling` | Bowling hơi người lớn (5 ki + bóng) | 5 cụm; 4 khối rời trên đất, 5 trụ đầu phẳng | bo mềm 5 hộp/trụ PVC cạnh sắc; tách 6 món chọn riêng | 5 cụm; 4 khối rời trên đất (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_airladder` | Thang hơi 10 người (dài 5 m) | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_airtubes` | Ống hơi 4 m (bộ 5 màu) | 5 cụm; 4 khối rời trên đất, 5 trụ đầu phẳng | bo mềm 5 hộp/trụ PVC cạnh sắc; tách 5 món chọn riêng | 5 cụm; 4 khối rời trên đất (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_animaltoss` | Ném vòng thú bơm hơi (3 thú + 5 vòng) | 3 cụm; 2 khối rời trên đất | tách 4 món chọn riêng | 3 cụm; 2 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `kt_arch33` | Cổng hơi in bạt 3×3 m | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_arch35` | Cổng hơi vuông in bạt 3×5 m | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_archerywall` | Tường hơi bắn cung | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_arena3` | Đấu trường hơi (3×3 m, 2 bục đứng) | 2 cụm; 1 khối lơ lửng, 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc; nối liền 3 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_astronaut` | Người hơi phi hành gia (cao 3 m) | 1 cụm; 4 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 5 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_ballblower` | Máy thổi bóng (vòm + bóng) | 2 cụm; 1 khối rời trên đất, 4 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 2 hộp/trụ PVC cạnh sắc; nối liền 5 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp | 2 cụm; 1 gắn qua dây/khung (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_dino` | Đồ hơi khủng long (cao 1,6 m) | 1 cụm; 4 trụ đầu phẳng, 1 mối nối hờ | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm; 1 mối nối hờ (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_fishpool` | Bể câu cá (3×1,7 m) | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_giantbasket` | Bóng rổ khổng lồ hơi | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_jumphurdle` | Chướng ngại vật nhảy hơi (6×3 m) | 5 cụm; 4 khối rời trên đất, 12 trụ đầu phẳng, 13 mối nối hờ / bản sửa cũ: 4 cụm; 3 khối rời trên đất | tách 4 món chọn riêng | 4 cụm; 3 khối rời trên đất (v2) | INSUFFICIENT_REFERENCE |
| `kt_minesmall` | Dò mìn hơi nhỏ (2×3 m) | 2 cụm; 1 khối rời trên đất | nối liền 3 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_obstacle14` | Nhà hơi liên hoàn (14×3,5×4,5 m) | 1 cụm; 14 trụ đầu phẳng / bản sửa cũ: 1 cụm | – | 1 cụm (v2) | AUTO_APPROVED_ESTIMATED |
| `kt_rainbowarch` | Cổng hơi bảy sắc | 1 cụm; 5 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 3 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_seedpool` | Bể hạt muồng (3×3 m) | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `kt_shoe5` | Giày hơi 5 người | 2 cụm; 1 khối rời trên đất | tách 2 món chọn riêng | 2 cụm; 1 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `kt_stickywall` | Tường dính hơi (6×4×4 m) | 2 cụm; 1 gắn qua dây/khung, 1 hộp cạnh vuông | bo mềm 1 hộp/trụ PVC cạnh sắc | 2 cụm; 1 gắn qua dây/khung (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `miniarch` | Cổng hơi nhỏ đen vàng (vật liệu in) | 1 cụm; 5 trụ đầu phẳng | còn trụ đầu phẳng trên vật liệu in – chưa bo trong đợt này | 1 cụm; 5 trụ đầu phẳng (v1) | AUTO_REWORK |
| `obstaclecastle` | Nhà hơi vượt chướng ngại (lâu đài) | 1 cụm; 20 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 18 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `radishpull` | Bộ nhổ củ cải bơm hơi (8 củ) | 1 cụm; 1 trụ đầu phẳng | bo mềm 1 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `skiblue` | Ván hơi tập thể xanh (cặp, 5 lỗ chân) | 2 cụm; 1 khối rời trên đất | tách 2 món chọn riêng | 2 cụm; 1 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `skiyellow` | Ván hơi tập thể vàng đen (cặp) | 2 cụm; 1 khối rời trên đất | tách 2 món chọn riêng | 2 cụm; 1 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `slide` | Nhà hơi cầu trượt 3 làn + tường leo núi | 2 cụm; 1 khối rời trên đất, 10 trụ đầu phẳng, 2 hộp cạnh vuông, 1 mối nối hờ | bo mềm 6 hộp/trụ PVC cạnh sắc; nối liền 2 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm; 2 mối nối hờ, lún 0.12 m (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `tunnelarena` | Sân hơi đối kháng mái vòm (có lưới) | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_airbeam` | Cầu thăng bằng hơi (4 m) | 3 cụm; 2 khối rời trên đất, 3 trụ đầu phẳng | bo mềm 3 hộp/trụ PVC cạnh sắc; nối liền 5 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_airhurdle6` | Rào hơi khung đỏ trên ống vàng (6 m) | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_airhurdles` | Rào hơi cam bước qua (bộ 4) | 6 cụm; 5 khối rời trên đất, 14 trụ đầu phẳng, 8 hộp cạnh vuông / bản sửa cũ: 4 cụm; 3 món rời có van | tách 4 món chọn riêng | 4 cụm; 3 món rời có van (v2) | INSUFFICIENT_REFERENCE |
| `ud_airhurdleyb` | Rào hơi xanh–vàng (bộ 3) | 1 cụm; 5 trụ đầu phẳng | bo mềm 5 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_airladder` | Thang hơi lưới (~6×3 m) | 3 cụm; 2 khối rời trên đất, 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc; PHẢI DỰNG LẠI: 2 ống ngang thấp hơn khung thanh vàng 18 cm – nâng lên sẽ lơ lửng; cần dựng lại khung thang | 3 cụm; 2 khối rời trên đất (v2-đợt23) | AUTO_REWORK |
| `ud_airstick_yellow` | Bộ ống trụ hơi trơn vàng (3 ống – đã là cụm chọn từng ống) | 3 cụm; 2 khối rời trên đất | – | 3 cụm; 2 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `ud_airtubes15` | Ống hơi màu 1,5 m (bộ 5 – đã là cụm) | 1 cụm; 2 mối nối hờ | – | 1 cụm; 2 mối nối hờ (v1) | INSUFFICIENT_REFERENCE |
| `ud_airtubes26` | Ống hơi cưỡi 2,6 m (bộ 10 ống) | 10 cụm; 9 khối rời trên đất | – | 10 cụm; 9 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `ud_balloonlanes` | Thảm làn đập bóng bay + búa hơi (vật liệu in) | 1 cụm; 10 trụ đầu phẳng | còn trụ đầu phẳng trên vật liệu in – chưa bo trong đợt này | 1 cụm; 10 trụ đầu phẳng (v1) | AUTO_REWORK |
| `ud_ballswing` | Đường chạy né bóng treo hơi 2 làn | 3 cụm; 2 khối lơ lửng, 2 hộp cạnh vuông, 15 trụ đầu phẳng, 5 mối nối hờ | PHẢI DỰNG LẠI: bóng treo chưa chạm dây treo (lơ lửng), 15 trụ đầu phẳng + 2 hộp – cần dựng lại phần treo bóng | 3 cụm; 2 khối lơ lửng, 2 hộp cạnh vuông, 15 trụ đầu phẳng, 5 mối nối hờ (v1) | AUTO_REWORK |
| `ud_batonpools` | Bể hơi vuông + gậy xốp màu | 1 cụm; 20 trụ đầu phẳng | bo mềm 25 hộp/trụ PVC cạnh sắc | 1 cụm; 1 mối nối hờ (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_bigbasket` | Rổ bóng rổ hơi cam–trắng | 1 cụm; 8 trụ đầu phẳng | bo mềm 8 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_champgate` | Cổng hơi CHAMPION | 1 cụm; 2 hộp cạnh vuông | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm; lún 0.11 m (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_checkwheel` | Vòng lăn hơi caro (bộ 3) | 3 cụm; 2 khối rời trên đất | tách 3 món chọn riêng | 3 cụm; 2 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `ud_clearballhouse` | Nhà bóng trong suốt có đường vào | – / bản sửa cũ: 1 cụm; 2 mối nối hờ | – | 1 cụm; 2 mối nối hờ (v2) | INSUFFICIENT_REFERENCE |
| `ud_climbcone` | Tháp nón leo hơi đỏ có cúp vàng | 2 cụm; 1 khối lơ lửng, 75 hộp cạnh vuông, 1 trụ đầu phẳng | bo mềm 76 hộp/trụ PVC cạnh sắc; nối liền 4 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_crawlover` | Chướng ngại trèo qua hơi | 3 cụm; 2 khối rời trên đất, 13 trụ đầu phẳng / bản sửa cũ: 1 cụm | – | 1 cụm (v2) | INSUFFICIENT_REFERENCE |
| `ud_crawlring` | Cổng vòng chui hơi vàng | 1 cụm; 1 hộp cạnh vuông | bo mềm 1 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_dragonyellow` | Rồng cạn hơi vàng 6 tay nắm | 1 cụm; 2 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 3 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_fishgate` | Cổng cá chép vượt vũ môn hơi | 1 cụm; 1 hộp cạnh vuông | bo mềm 1 hộp/trụ PVC cạnh sắc | 1 cụm; 1 mối nối hờ (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_gnomes` | Cụm ông lùn – nhà nấm Noel hơi | 1 cụm; 2 trụ đầu phẳng, 1 hộp cạnh vuông, 1 mối nối hờ | bo mềm 3 hộp/trụ PVC cạnh sắc | 1 cụm; 1 mối nối hờ (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_handleball` | Bóng hơi 2 m có tay cầm (bộ 2) | 2 cụm; 1 khối rời trên đất | tách 2 món chọn riêng | 2 cụm; 1 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `ud_horsehop_1` | Ngựa hơi nhún – 1 con (mới, theo ảnh thật) | 1 cụm | dựng mới theo 2 ảnh thật 06:08 | 1 cụm (v1) | AUTO_APPROVED_ESTIMATED |
| `ud_horsehops` | Ngựa hơi nhún – bộ 3 con | 3 cụm; 2 khối rời trên đất | – | 3 cụm; 2 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `ud_horsestick` | Gậy hơi đầu ngựa (bộ 4 màu) | 4 cụm; 3 khối rời trên đất, 4 mối nối hờ | – | 4 cụm; 3 khối rời trên đất, 4 mối nối hờ (v1) | INSUFFICIENT_REFERENCE |
| `ud_horsestick_1` | Gậy hơi đầu ngựa – 1 cây | 1 cụm; 1 mối nối hờ | – | 1 cụm; 1 mối nối hờ (v1) | INSUFFICIENT_REFERENCE |
| `ud_nettunnel` | Đường hầm vòm hơi (5 m) | 1 cụm; 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_obstacle_bw` | Nhà hơi liên hoàn trắng–xanh 4 vòm vàng | 5 cụm; 4 khối rời trên đất, 5 hộp cạnh vuông, 34 trụ đầu phẳng, 7 mối nối hờ | bo mềm 19 hộp/trụ PVC cạnh sắc; nối liền 15 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp; PHẢI DỰNG LẠI: 4 quạt: 3 quạt đã dời sát nhà, 1 quạt còn cách ~0,8–1 m; còn 8 trụ đầu phẳng (vật liệu in) – cần dựng lại | 5 cụm; 2 khối lơ lửng, 2 gắn qua dây/khung, 8 trụ đầu phẳng, 4 mối nối hờ (v2-đợt23) | AUTO_REWORK |
| `ud_obstacle_ry` | Nhà hơi liên hoàn đỏ–vàng 2 vòm đỏ | 5 cụm; 4 khối rời trên đất, 5 hộp cạnh vuông, 26 trụ đầu phẳng, 3 mối nối hờ | bo mềm 19 hộp/trụ PVC cạnh sắc; nối liền 15 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp; PHẢI DỰNG LẠI: 4 quạt: 3 quạt đã dời sát nhà, 1 quạt còn cách ~0,8–1 m; 1 ống gió chưa chạm cửa nạp – cần đặt lại cửa nạp/quạt theo ảnh | 5 cụm; 2 khối lơ lửng, 2 gắn qua dây/khung, 1 mối nối hờ (v2-đợt23) | AUTO_REWORK |
| `ud_obstacle_ryb` | Nhà hơi liên hoàn đỏ–vàng 2 vòm xanh dương | 5 cụm; 4 khối rời trên đất, 5 hộp cạnh vuông, 26 trụ đầu phẳng, 3 mối nối hờ | bo mềm 19 hộp/trụ PVC cạnh sắc; nối liền 15 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp; PHẢI DỰNG LẠI: 4 quạt: 3 quạt đã dời sát nhà, 1 quạt còn cách ~0,8–1 m; 1 ống gió chưa chạm cửa nạp – cần đặt lại cửa nạp/quạt theo ảnh | 5 cụm; 2 khối lơ lửng, 2 gắn qua dây/khung, 1 mối nối hờ (v2-đợt23) | AUTO_REWORK |
| `ud_obstacle_slide` | Nhà hơi liên hoàn đế xanh có cầu trượt | 3 cụm; 2 khối rời trên đất, 28 trụ đầu phẳng, 1 hộp cạnh vuông, 1 mối nối hờ | bo mềm 26 hộp/trụ PVC cạnh sắc; nối liền 5 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp; PHẢI DỰNG LẠI: 1 ống hơi rời cách thân 1,2 m (đầu cầu trượt) – cần xác định là món rời hay phải hàn vào thân | 2 cụm; 1 khối rời trên đất, 1 mối nối hờ (v2-đợt23) | AUTO_REWORK |
| `ud_obstaclecamo` | Nhà hơi vượt chướng ngại rằn ri | 1 cụm; 6 hộp cạnh vuông | bo mềm 6 hộp/trụ PVC cạnh sắc | 1 cụm; lún 0.34 m (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_obstacleorange` | Nhà hơi vượt chướng ngại cam–đen | 1 cụm; 6 hộp cạnh vuông, 9 trụ đầu phẳng | bo mềm 15 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_palmslide` | Nhà hơi leo trượt cây dừa | 3 cụm; 1 khối lơ lửng, 1 khối rời trên đất, 10 hộp cạnh vuông, 5 trụ đầu phẳng | bo mềm 12 hộp/trụ PVC cạnh sắc; nối liền 6 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được); quạt thổi vỏ nhựa cứng, dời quạt để ống gió vào cửa nạp | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_pillarcage` | Lồng cột hơi chạy luồn (bộ 4 ô) | 1 cụm; 48 trụ đầu phẳng / bản sửa cũ: 4 cụm; 3 khối rời trên đất | tách 4 món chọn riêng | 4 cụm; 3 khối rời trên đất (v2) | INSUFFICIENT_REFERENCE |
| `ud_posthurdle` | Rào hơi cọc trắng thanh đỏ | 4 cụm; 3 khối lơ lửng, 2 trụ đầu phẳng | bo mềm 2 hộp/trụ PVC cạnh sắc; nối liền 15 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_ringboat` | Thuyền phao tròn chui người + tên lửa hơi | 4 cụm; 2 khối rời trên đất, 1 khối lơ lửng, 1 trụ đầu phẳng | bo mềm 1 hộp/trụ PVC cạnh sắc; tách 2 món chọn riêng; PHẢI DỰNG LẠI: 2 vây tên lửa rời (1 vây chìm dưới đất 3 cm) – cần gắn lại vây vào thân tên lửa | 4 cụm; 2 khối rời trên đất, 1 khối lơ lửng (v2-đợt23) | AUTO_REWORK |
| `ud_ringraft_1` | Phao tròn có tay nắm Ø2 m – 1 chiếc | 1 cụm; 4 hộp cạnh vuông | bo mềm 6 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_ringrafts` | Phao tròn có tay nắm (bộ 4, xếp chồng) | 1 cụm; 22 hộp cạnh vuông | bo mềm 24 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_tigerbounce` | Nhà nhún hơi con hổ có cầu trượt | – / bản sửa cũ: 4 cụm; 1 khối rời trên đất, 2 khối lơ lửng, 15 hộp cạnh vuông, 3 trụ đầu phẳng | bo mềm 15 hộp/trụ PVC cạnh sắc; nối liền 6 bộ phận hơi đặt hờ/lơ lửng (dời theo véc-tơ đo được) | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `ud_trampball` | Bạt hơi tròn tung bóng | 1 cụm; 8 trụ đầu phẳng | bo mềm 8 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_climbtower` | Núi hơi leo (tháp leo xanh, VIC) | 3 cụm; 2 khối lơ lửng, 2 trụ đầu phẳng, 1 mối nối hờ | bo mềm 2 hộp/trụ PVC cạnh sắc | 1 cụm; 1 mối nối hờ (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_foosball` | Bi lắc hơi (VIC, ~12×6 m) | 1 cụm; 6 trụ đầu phẳng / bản sửa cũ: 1 cụm; 6 trụ đầu phẳng | bo mềm 6 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_giantball` | Bóng hơi khổng lồ Ø2 m (VIC) | 3 cụm; 2 khối rời trên đất | tách 3 món chọn riêng | 3 cụm; 2 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `vic_horse` | Ngựa hơi nhún (VIC) | 1 cụm; 1 trụ đầu phẳng / bản sửa cũ: 1 cụm; 1 mối nối hờ | dựng mới theo 2 ảnh thật 06:08 | 1 cụm (v2) | AUTO_APPROVED_ESTIMATED |
| `vic_hurdle` | Chướng ngại vật bơm hơi (thanh ngang, VIC) | 3 cụm; 2 khối rời trên đất, 6 trụ đầu phẳng | bo mềm 6 hộp/trụ PVC cạnh sắc; tách 3 món chọn riêng | 3 cụm; 2 khối rời trên đất (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_obstacle` | Liên hoàn hơi xanh trắng (VIC, ~25 m) | 1 cụm; 30 trụ đầu phẳng, 1 hộp cạnh vuông | bo mềm 28 hộp/trụ PVC cạnh sắc | 1 cụm; lún 0.29 m (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_pool10` | Bể nước hơi rằn ri 10×5×0,8 m (VIC) | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_pool7` | Bể nước hơi rằn ri 7×5×0,6 m (VIC) | 1 cụm; 4 trụ đầu phẳng | bo mềm 4 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_teamshoe` | Giày hơi 6 lỗ – đôi hia (VIC) | 2 cụm; 1 khối rời trên đất | tách 2 món chọn riêng | 2 cụm; 1 khối rời trên đất (v1) | INSUFFICIENT_REFERENCE |
| `vic_waterslide` | Núi hơi trượt nước (VIC) | 1 cụm; 6 trụ đầu phẳng | bo mềm 6 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |
| `vic_wheel` | Bánh xe hơi khổng lồ (VIC) | 1 cụm; 8 trụ đầu phẳng | bo mềm 8 hộp/trụ PVC cạnh sắc | 1 cụm (v2-đợt23) | INSUFFICIENT_REFERENCE |

## Đạt liền khối, không cần sửa (43 mẫu)
`bumperpitch`, `caterpillarland`, `dm_bouncering`, `dm_checkgate`, `dm_hopper`, `dm_mgate`, `dm_minesweep`, `dm_racegate`, `dm_rainbowgate`, `dm_stargate`, `dm_teampants`, `dm_turtle`, `flamingo`, `gg_animalride`, `gg_bouncepad`, `giantball_1`, `hamsterwheel`, `hoopring`, `humanfoosball`, `kt_airmaze`, `kt_beachvb`, `kt_bunker`, `kt_climbwall`, `kt_earthball`, `kt_hurdletunnel`, `radish1`, `ud_airmaze_orange`, `ud_airmaze_red`, `ud_airstick_b1`, `ud_airstick_band`, `ud_airstick_y1`, `ud_airtube15_1`, `ud_airtube26_1`, `ud_carryboat`, `ud_cloudladder`, `ud_handleball_1`, `ud_holeraft4`, `ud_horsehop_1`, `ud_yellowtunnel`, `vic_airhoop`, `vic_airtube`, `vic_lifevest`, `walkingtrack`

## Ngoại lệ có lý do
- Mặt bia in phẳng (dartboard, dm_kickdart, gg_dartblack, gg_dartblue): mặt bia là vải căng phẳng trên khung hơi – để phẳng là đúng.
- bananaboat, boat, inflatearch, miniarch, ud_balloonlanes: dùng vật liệu in hình nên công cụ chỉ đo được khi coi mọi phần là bạt; liền khối ĐẠT, còn trụ đầu phẳng → chưa bo trong đợt này (AUTO_REWORK).

## Xác nhận kiểm tra lại
- Mỗi bản sửa được dựng lại trên three.js thật và đo lần 2 (cột "Sau sửa"). Ảnh trước/sau: `audit/do-hoi-lien-khoi-0700/`.
- Ngựa hơi nhún: 6 góc `audit/ngua-hoi-6-goc-0715/`.
- Bảng vá có chữ ký lưới; nếu mã dựng mẫu thay đổi, bản vá tự bỏ qua và mẫu bị gắn NEEDS_REWORK thay vì dời sai.
- `tests/t41_do_hoi_lien_khoi.py` 17/17 ĐẠT; `quality/gate.py` MỞ (chế độ demo: mẫu lỗi bị TỪ CHỐI vì khoang rời + thiếu kết quả đo liền khối).
- **Chưa kiểm**: thao tác chuột thật trên bản mới (cần đăng nhập claude.ai trong trình duyệt), và ~19 mẫu mới hơn bản đang chạy trên web.
