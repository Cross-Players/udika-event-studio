## 2026.12.11-1620 – Sửa trình chiếu và kiểm định kho

- Esc và nút thoát kết thúc trình chiếu theo trạm, khôi phục camera và chế độ đang làm việc. Chế độ xem cho khách giữ toàn màn hình.
- Quyết định duyệt thủ công được lưu riêng trong hồ sơ mẫu. Bộ lọc kho chính thức chỉ hiện mẫu đạt đối chiếu ảnh cùng góc. Những mã đã loại vẫn dựng khi mở dự án cũ.

## 2026.12.11-1615 – Đợt 44g: thước đo 2 điểm (hoàn tất GĐ1 đặc tả)

- **📏 Thước đo** (menu ⋯ Thêm): bấm 2 điểm trên sân → vẽ đường + nhãn khoảng cách (m / cm). Raycast lên mặt sân, Esc để thoát.
- Nghiệm thu t77. ✅ Hoàn tất toàn bộ Giai đoạn 1 của đặc tả nâng cấp.

## 2026.12.11-1600 – Đợt 44f: Virtual Tour + xuất video (GĐ3 đặc tả)

- **🎬 Tham quan / Xuất video** (menu 📤 Xuất): 5 chế độ camera — **Orbit** (xoay 360°), **Flycam** (bay trên cao), **Walkthrough** (đi trong sân, tầm mắt), **Overview** (toàn cảnh thu gần), Ngày/đêm. Dùng chính camera của app, không thêm vật thể/ánh sáng ngoài phương án.
- **Xuất video** bằng MediaRecorder trên canvas: ưu tiên **MP4** (nếu trình duyệt hỗ trợ), nếu không WebM. Chọn thời lượng (15–60s) + FPS; tải file về.
- Nghiệm thu t76: 7/7 ĐẠT (gồm ghi + xuất file MP4 thật).

## 2026.12.11-1545 – Đợt 44e: bóc tách thống kê → xuất Excel (GĐ2 đặc tả)

- Nút **📊 Xuất Excel bóc tách** (cạnh Tải file Excel): gom đạo cụ theo khu vực → **Tên, Mã Asset, Kích thước (tự đo từ mô hình), Số lượng, Đơn vị, Đơn giá, Thành tiền (công thức =SL×Đơn giá), TỔNG CỘNG (SUM)**.
- Xuất định dạng SpreadsheetML 2003 (.xls) – Excel mở được, có công thức thật, không cần thư viện ngoài.
- Nghiệm thu t75: 7/7 ĐẠT.

## 2026.12.11-1530 – Đợt 44d: nhân vật người nam/nữ cho mọi mẫu kèm người

- udxPerson tự xen kẽ **nam/nữ** + kiểu tóc (ngắn/dài/đuôi ngựa/búi) theo vị trí (ổn định, ~50/50), áp cho TẤT CẢ mẫu có người mà không phải sửa từng mẫu. Giữ áo bib chia đội của từng mẫu.
- (Nối tiếp Đợt: dựng lại thân người ra dáng người – cổ/vai/eo/khuỷu/bàn tay/mặt – ở các commit trước.)

## 2026.12.11-1520 – Đợt 44c: thay thế mẫu + menu chuột phải (GĐ1 đặc tả)

- **Thay thế mẫu** (⇄ Đổi mẫu): đổi vật sang mẫu khác trong kho (có ô tìm kiếm), **giữ nguyên vị trí, góc, kích thước**. Nút trong khung chọn + trong menu chuột phải.
- **Menu chuột phải theo ngữ cảnh**: chỉ bật lệnh phù hợp vùng chọn — 1 vật (Nhân bản / Copy nhiều / Đổi mẫu / Xoá), nhiều vật (thêm Gom nhóm / Căn trái–phải / Dàn đều), trống (Thêm từ thư viện). Lớp chống-copy vẫn chặn menu mặc định của trình duyệt.
- Nghiệm thu t74: 8/8 ĐẠT.

## 2026.12.11-1500 – Đợt 44b: căn chỉnh 9 kiểu + dàn đều 2 trục (GĐ1 đặc tả)

- Khung chọn nhiều ⚙ thêm: **Căn mép trái/phải, giữa X; mép trên/dưới, giữa Z** và **Dàn đều X / Z** (hàm udxAlignSel). Căn theo mép bao hoặc theo tâm.
- Nghiệm thu t73: 9 thao tác căn/dàn đều đúng toạ độ; đủ 8 nút UI (10/10 ĐẠT).

## 2026.12.11-1430 – Đợt 44: nhân bản thông minh (Giai đoạn 1 – theo đặc tả nâng cấp)

- **Nhân bản thông minh** (ưu tiên #1 của spec): nâng cấp "Copy nhiều" thành ma trận cột×hàng + 4 hướng, thêm:
  - Kiểu khoảng cách **khe hở mép** / **tâm–tâm**.
  - **Điểm neo**: từ vật gốc (góc) / căn giữa vật gốc.
  - **Xoay mỗi bản** (độ) để tạo dãy xoay dần.
  - **Cảnh báo chồng lấn** khi khoảng cách nhỏ hơn kích thước; xem trước số bản + vùng chiếm; chỉ ghi khi bấm Tạo; **Undo = 1 bước**.
- **Nâng giới hạn hiển thị MAXI 24 → 200** để hỗ trợ layout sự kiện (nghiệm thu spec: 1 vật → 8×5 = 40 bản). *Lưu ý: event quy mô 800+ ghế cần dựng InstancedMesh (Giai đoạn 2) để đảm bảo hiệu năng.*
- Nghiệm thu t71: 8×5=40, Undo về 1; tâm–tâm; chồng lấn; cắt tại MAXI. t58/t62 vẫn ĐẠT với MAXI mới (xếp bàn tiệc 25/25).
- *Đồng bộ GitHub với main mới nhất đã thực hiện trước đó.*

# CHANGELOG – UDIKA Event Studio

## 2026.12.11-0752 – Đợt 41b: mở rộng kho chính thức cho khách + loại mẫu không đúng quy cách (anh chọn A)

- **Mở rộng kho chính thức**: mọi mẫu đồ hơi đã qua kiểm định liền khối (1 khối hơi liền hoặc bộ nhiều món, không khối rời/lơ lửng, không cạnh sắc, hệ khí ĐẠT) nay là **chính thức – hiện cho khách** (kể cả chế độ ✏ Vẽ), không còn giới hạn "chỉ mẫu dựng theo ảnh của mình". Số mẫu chính thức tăng từ 14 → 40.
- **Sửa 3 mẫu lỗi thật trước khi duyệt**: 2 cổng hơi 2 lớp (hạ chân khung vào đế — hết khối lơ lửng), hà mã đớp bóng (đổi bể giữa từ trụ đầu phẳng sang mặt bo cạnh — hết cạnh sắc). Đã xuất 6 góc.
- **Loại khỏi kho 11 mẫu đơn không đúng quy cách** (khối rời/lơ lửng, hoặc trùng mẫu mới dựng theo ảnh thật): cổng lâu đài cầu vồng, đường hầm cầu vồng, nhà leo trượt cây dừa, ổ gà, cổng Giáng sinh, mê cung đỏ, liên hoàn có cầu trượt, liên hoàn trắng xanh (trùng mẫu mới), cổng mini caro, cây thông Noel, đưa bóng dây đai. Dự án cũ vẫn dựng, khôi phục được.
- **Giữ ở Chờ duyệt 18 mẫu** (ẩn với khách, chưa loại — chờ anh quyết hoặc sửa tiếp): bể bơi 5×3/5×10, ông già Noel, cụm ông lùn, người tuyết, các biến thể "kèm người", và vài mẫu mới còn thiếu khai báo khí.
- **Chờ ảnh**: nhà nhún con hổ, nhà bóng trong suốt (thiếu ảnh thật để đối chiếu).
- KD-040, kiểm thử t72; t49/t52/t68/t69 cập nhật theo nghĩa kho chính thức mở rộng. Cổng phát hành ĐẠT.

## 2026.12.11-0710 – Đợt 41: gắn thương hiệu UDIKA cho mọi tên hiển thị (anh 06:58)

- Mọi tên mẫu hiển thị cho khách (tên ngắn trong kho + tên dài) **bỏ tên đơn vị khác** (Mai Sơn, Channal, Kuoye, Winway, Thùy Linh, Diamond…) và mã sản phẩm nhà sản xuất, rồi **gắn hậu tố " - UDIKA"** (ví dụ: *Bi lắc người hơi - UDIKA*). Kiểm tra: không còn tên đơn vị khác lọt ra tên hiển thị.
- **Giữ nguyên** link nguồn và tờ đối chiếu trong hồ sơ kiểm định (UDX_QA.ref, audit/) — đây là hồ sơ truy xuất nội bộ cho đội kỹ thuật (⚙ Đầy đủ), khách hàng không thấy; và giữ **từ khoá tìm kiếm** cũ để vẫn tìm được bằng tên cũ.
- KD-039, kiểm thử t66 (đo độ dài tên bỏ hậu tố " - UDIKA" để tên mô tả vẫn ngắn gọn). Cổng phát hành ĐẠT toàn bộ.

> Lưu ý: yêu cầu "duyệt toàn bộ cho khách xem, đừng để chờ duyệt" CHƯA áp dụng — việc này mở rộng kho chính thức (đang chỉ gồm mẫu đã so ảnh thật) và khi thử đã phát hiện một số mẫu còn lỗi thật (2 cổng hơi 2 lớp có khối lơ lửng, 1 hà mã trụ đầu phẳng, 2 mẫu thiếu ảnh thật). Đã đo liền khối bổ sung 23 mẫu sạch, sẵn sàng duyệt khi anh quyết định mở rộng kho chính thức.

## 2026.12.11-0140 – Đợt 40: sửa đồ hơi sai theo bảng anh duyệt + copy nhiều theo ý + chống copy mã (anh 01:05 – 01:38)

**Sửa đồ hơi sai so với hàng thật** (anh xem bảng 154 mẫu: "#21, #50, #39 là chưa được, các cái khác ok", "triển khai đồng loạt", "những cái sai như #21/#39/#50… #4… #24 thì chủ động xoá luôn ở trong kho"):
- Dựng **7 mẫu mới theo sản phẩm thật** (ảnh anh / trang nhà sản xuất xem qua Chrome, có link nguồn), hình khối 3D thật – mẫu tham số, vào mục *Chờ duyệt*:
  - **Đệm tâng bóng hơi** (bát giác nhiều màu, mặt bạt căng, 8 quai đai, bóng hơi) – Mai Sơn, Ø 1,5 m → thay `gg_bouncepad` (#50).
  - **Bánh xích hơi tập thể** (đai nhiều múi, cả đội đứng trong vòng) – Channal CHSP727, đai 9,2 × 0,45 m → thay `walkingtrack` (#14).
  - **Núi hơi leo 2 làn** (mặt leo vàng/xanh có bậc bám, chóp sọc cầu vồng, lưới an toàn) – Thùy Linh No1 → thay `vic_climbtower` (#24).
  - **Bi lắc người hơi** (thành ống, sàn, 2 khung thành có lưới, 8 thanh ngang có dây cầm) – Kuoye SP248, 12,5 × 6,5 × 2,5 m → thay `vic_foosball` (#25).
  - **Liên hoàn xanh đậm – trắng – vàng ~25 m** (cổng vào, rừng cột, vây zíc zắc, ống trụ, 2 leo–trượt có vòm, 2 vòng chui) – Mai Sơn → thay `vic_obstacle` (#21).
  - **Liên hoàn cam – đen 16 × 4 m** (cổng 2 cửa, 3 rừng cột, vách tròn đồng tâm, khung cửa sổ cột cam xà đen, leo–trượt có tay vịn) – Winway / báo giá Diamond → thay `dm_obstacle16` (#39).
  - **Liên hoàn đỏ – vàng vòm xanh** (bố cục theo ảnh anh gửi 22:17, vòm + viền xanh dương) → thay `ud_obstacle_ryb` (#107).
- **Gỡ khỏi kho các mẫu sai**: `obstaclecastle` (#4), `ud_obstacle_ry` (#106) và 7 mẫu cũ ở trên (kể cả bản `__v2`). Dự án cũ vẫn dựng đúng mã cũ, khôi phục được – **không xoá dữ liệu khách**.
- **#36 `dm_plane`**: đổi tên ngắn thành "Tên lửa bơm hơi (máy bay)" (nhìn giống tên lửa chở người); giữ nguyên mô hình và Asset ID, tên cũ "máy bay bơm hơi" vẫn tìm được.
- **#143/#144 cổng chào rừng / vũ trụ**: KHÔNG gỡ – đây là mẫu đã so ảnh gốc, chỉ thiếu *nhân vật trang trí*, cần **file thiết kế nhân vật** mới dựng đủ như ảnh; đánh dấu cần bổ sung trong kiểm định.
- Mỗi mẫu có tờ so ảnh thật – 3D cùng góc + 6 góc ở `audit/dot40-sua-theo-duyet-1112/`; bảng đối chiếu toàn kho `audit/dot39-thu-vien-1012/so-sanh-toan-kho-do-hoi-1012.xlsx`. KD-036, kiểm thử t69.

**Copy nhiều theo ý + phím tắt như app thiết kế** (anh 01:37): khung chọn vật thêm nút **⧉⁺ Copy nhiều** → chọn **số cột (ngang) × số hàng (dọc)**, **phía** (phải/trái, dưới/trên), **khoảng cách ngang/dọc (m)** → tạo dãy hoặc lưới bản sao (tối đa 24 vật/loại). **Phím mũi tên** nhích vật đang chọn (Shift = bước lớn), **[ ]** xoay 15°; giữ Ctrl+Z/Y hoàn tác, Ctrl+D nhân bản. KD-038, kiểm thử t71.

**Chống copy mã nguồn** (anh 01:33): thêm dòng **bản quyền UDIKA** ở đầu tệp và **lớp cản** (chặn chuột phải, F12, Ctrl+U xem nguồn, Ctrl+S lưu trang, Ctrl+Shift+I/J/C DevTools, chặn bôi đen chép khối lớn) – không ảnh hưởng phím tắt của app và ô nhập. **Lưu ý thật: app chạy trong trình duyệt nên không thể khoá tuyệt đối** – muốn chắc phải xuất bản bản rút gọn/rối mã (obfuscate) khi triển khai, xem `HUONG-DAN-TRIEN-KHAI.md`. KD-037, kiểm thử t70.

- Không đổi mô hình, Asset ID của mẫu cũ nào; builder cũ giữ nguyên. Thêm t69, t70, t71 vào cổng phát hành (gate ĐẠT toàn bộ). Chưa thử trên điện thoại thật.

## 2026.12.10-2340 – Đợt 39: thư viện đạo cụ tham số, dựng theo sản phẩm thật (anh yêu cầu 22:12 – 22:30)
- **Khảo sát 17 web nhà sản xuất** (Channal, Chinee, Aoqi, Kuoye, Tonle, Rainbow, Barry, Ruichen, Hongli, Ace, Minye, XiangHe, Winway, Asia, WL, YG, Qimoquan) + Facebook Thùy Linh qua Chrome của anh: **706 mẫu** (tên, mã, link, kích thước theo web hoặc ghi "web không ghi"), bỏ mẫu in nhân vật bản quyền. Spring Amusement không vào được (trang lỗi); link Qimoquan anh gửi báo lỗi hệ thống, trang 1 vào được. Bảng `audit/dot39-thu-vien-1012/khao-sat-dao-cu-NSX-1012.xlsx`.
- **Mẫu tham số** (đề xuất của anh 22:29): 10 họ – cổng hơi chân choãi / đế hộp, cổng 2 lớp chữ A, xe tăng hơi, vòng hơi nhiều khúc, đường chạy nhiều làn (dây chun / đua ngựa), hà mã đớp bóng, đấu trường (đấu gậy / sumo), ống cưỡi đua, thảm kéo, curling. Bấm đạo cụ → 📐 Thông số: rộng, cao, đường kính thân, độ choãi, số làn / nhánh / khúc, màu từng phần, hoa văn caro / sọc, gắn logo. Dựng lại hình, ống vẫn tròn, không kéo méo; giá trị bị chặn trong khoảng hợp lý; ↺ Về mẫu gốc.
- **20 mẫu thử** (Chờ duyệt): 12 theo ảnh anh gửi (5 cổng Thùy Linh, 4 xe tăng hơi, vòng cầu vồng 14 khúc, liên hoàn đỏ – vàng 2 module, quạt thổi vàng) + 8 theo trang nhà sản xuất có kích thước (chạy dây chun 2 làn 10,6 × 3,3 × 2,4 m, đua ngựa 4 làn 10 × 5 × 2,5 m, hà mã đớp bóng 9 × 9 × 1,8 m, đấu gậy 6 × 6 × 1,5 m, võ đài sumo 4,45 × 4,55 m, ống cưỡi 2,8 × 0,5 m, thảm bay 2,6 × 2 m, curling 8,5 × 2 × 0,2 m). Tờ so sánh ảnh – 3D cùng góc + 6 góc ở `audit/dot39-thu-vien-1012/`.
- Mẫu cũ không đổi; chưa ẩn mẫu cũ sai (chờ anh xem đợt so sánh toàn kho). Kiểm thử mới t68 (13 mục) vào cổng. KD-035.

## 2026.12.10-2220 – Đợt 38: nhìn thật hơn, đúng chất liệu (anh yêu cầu 21:36 – 22:03)
- So cùng kiểu bố trí với ảnh phối cảnh anh gửi: UDIKA "ảo" chủ yếu do ánh sáng và nền (cỏ xanh chói phẳng, bóng ngắn nhạt, đồ không có bóng tiếp đất, bạt PVC mờ như giấy, nền xám) – KD-034.
- **Nắng chiều thấp hơn**: bóng dài, đậm, ánh sáng trời dịu hơn nên khối rõ (ban ngày, không áp khi đang dùng trời HDRI có hướng nắng riêng, không áp trong hội trường).
- **Mặt cỏ, cỏ sân bóng, cát vẽ lại** màu tự nhiên, nhiều lớp chi tiết (ngọn cỏ, lá khô; hạt cát, gợn gió) + **lớp loang lớn** phủ sân và xung quanh nên không còn lộ ô lặp.
- **Bối cảnh gọn** (mặc định trên điện thoại / máy yếu): có trời và mặt cỏ / cát chạy tới chân trời thay cho nền xám trơn; vẫn nhẹ.
- **Bóng tiếp đất** mềm dưới mọi đạo cụ và vật dựng sẵn cao từ 35 cm, tính theo phần chạm đất (cổng hơi có bóng ở 2 chân, không có vệt đen giữa cổng); vật nằm sát đất (gậy, vòng nằm, thảm) không có; đi theo khi kéo; không chặn chuột chọn / đặt đồ.
- **Chất liệu đúng thực tế** (anh gửi ảnh bạt PVC 22:01, "khi vẽ thì tuân thủ đúng chất liệu" 22:03): bạt PVC bán bóng (độ nhám 0,56) có vân dệt chéo ~3,5 mm (thấy khi nhìn gần), sần lớp phủ ~1,2 cm và gợn căng ~30 cm tính theo kích thước thật, không theo UV nên không bị kéo giãn; chi tiết nhỏ hơn 2 điểm ảnh tự tắt nên nhìn xa không lấp lánh. Nhựa, cao su / xốp, kim loại giữ đúng vật liệu mẫu đã khai báo; vải / cờ / lưới / rèm mờ; ảnh in (backdrop, thiết kế của anh) giữ đúng màu tệp. Áp ngay khi dựng mô hình nên cảnh, ảnh nhỏ trong kho, Studio giống nhau. Quy tắc dựng mẫu mới: `docs/00-QUY-TAC-DUNG-MO-HINH.md` mục 8b.
- **📷 Ảnh chụp và ảnh bàn giao**: dựng 8 lượt cộng dồn (nắng xê dịch rất nhỏ, lệch dưới 1 điểm ảnh) → cạnh mịn, bóng mềm; máy yếu tự giảm số lượt để không chờ lâu.
- Không đổi hình khối, kích thước, Asset ID của mẫu nào. Kiểm thử mới t67 (11 mục, three r128 thật) vào cổng.
- Ảnh trước / sau ở `audit/dot38-nhin-that-1012/`. Chưa thử trên điện thoại thật; tốc độ trên điện thoại thật chưa đo (bóng tiếp đất là 1 lần vẽ cho cả cảnh, shader bạt PVC thêm vài phép tính mỗi điểm ảnh).

## 2026.12.10-2110 – Đợt 37: gọn, dễ dùng cho mọi người (anh yêu cầu 19:29 – 20:27)
- **Mở phần mềm = sân trống** (KD-032): lần đầu mở và "+ Dự án mới" mặc định là *Sân trống* – không trạm game, không cổng chào, lều, sân khấu, bàn tiệc hay đạo cụ có sẵn. Mẫu Bãi biển / Sân cỏ / Hội trường vẫn chọn được ở "+ Dự án mới". Cổng chào, khu tập kết, lều nước – y tế, lều điều phối (ban ngày) và sân khấu, bàn tiệc, FOH (gala) đặt lại 1 chạm ở *Mặt bằng › Vật dựng sẵn*.
- **Hai chế độ giao diện** (nút trên đầu trang, nhớ theo máy): **✏ Vẽ** (mặc định) chỉ còn 3 tab Dự án · Mặt bằng · Kho 3D; **⚙ Đầy đủ** giữ mọi chức năng như trước (Kho game, Danh sách đạo cụ cho hậu cần, quản lý / duyệt mẫu, quyền).
- **Thanh công cụ 3D 1 hàng** (KD-033): ☀/☾ · ＋ Đạo cụ · 🌄 Nền & cảnh · 📤 Xuất · ↶ ↷ · ⋯. 📤 gom Chụp ảnh, Trình chiếu, Bàn giao, File .glb, độ phân giải ảnh; ⋯ gom góc nhìn, mặt bằng 2D, kéo chọn vùng (kèm kiểu chọn), tên đạo cụ, lưới, chế độ nhẹ, độ sáng. Nút "Kéo chọn vùng" và hộp kiểu chọn không còn nổi đè lên khung 3D (chỉ hiện nút tắt khi đang bật). Điện thoại: từ 4 hàng (~40% khung 3D) còn 1 hàng.
- **Bảng chọn vật 1 hàng**: tên · ⟲ · ⧉ · 🗑 · ⚙ · ⋯ · ✕; ⋯ giữ Xem riêng 3D, Gỡ khỏi mặt bằng, Studio, Ẩn, Khoá.
- **🌄 Nền & cảnh gọn một chỗ**: mẫu nhanh (Bãi biển, Resort sân cỏ, Công viên, Sân trường, Hội trường, Nền trơn), mặt sân, cảnh xung quanh chia 3 nhóm (Biển / Cỏ – công viên / Công trình), giờ nhanh (8:00 · 12:00 · 15:30 · 17:30) + thanh kéo, công tắc "Hiện cảnh xung quanh". Chọn một cảnh là tự hiện cảnh (trước đây phải tắt "Bối cảnh gọn" mới thấy). Cảnh thật HDRI, vật cảnh nền đã ẩn nằm ở "Nâng cao" (chế độ Đầy đủ). Tab Mặt bằng chỉ còn 1 dòng tóm tắt + "Đổi cảnh". Điện thoại: bảng cảnh mở từ dưới lên, không bị thanh công cụ che.
- **Cây, nhà, dừa của cảnh nền không mọc đè lên trạm game, đạo cụ, vật dựng sẵn** (ảnh anh gửi 20:23): bỏ cây trong khu đã dùng (cả cây dựng hàng loạt), mặt biển / bãi cát giữ nguyên; trạm dời chỗ thì cảnh nền tự dựng lại 1 lần (sau 0,7 s).
- **Tên đạo cụ ngắn, chuyên nghiệp** (582 mẫu): bỏ kích thước, chú thích, "(UDIKA GAME)", "bản sửa chờ duyệt" khỏi tên; giữ "– bộ N", "(kèm người)". Kích thước thành dòng nhỏ dưới tên, ghi rõ *ước tính* / *đo thật* / *chưa đối chiếu* (số ước tính không ghi thành đo thật). Tên dài cũ vẫn tìm được (cả theo kích thước trong tên cũ) và có nút "↺ Dùng lại tên dài" ở 🏷. Tên anh đã tự đổi trong kho được ưu tiên; "Bộ ném bóng rổ hơi", "Bộ trụ tròn lấy bóng" giữ đúng tên anh gọi. Không đổi Asset ID, không đổi mô hình; dự án cũ giữ tên món đã đặt. Bảng đối chiếu tên: `audit/dot37-gon-1012/doi-ten-kho-dot37.xlsx`.
- **Kho 3D ở chế độ Vẽ**: bấm tên mẫu là đặt vào sân (đổi tên ở chế độ Đầy đủ); ẩn nhóm kỹ thuật, "Chờ duyệt", quyền, tạo / nhập mẫu, nút ⓘ, ✎ trên thẻ; "Placeholder" ghi "Mẫu tạm"; thẻ ngoài màn hình không vẽ (content-visibility) cho cuộn mượt hơn trên điện thoại. Thanh "Hở / Xếp" chỉ hiện khi SL > 1.
- Dòng hướng dẫn "Kéo nền để xoay…" chỉ hiện 3 lần mở đầu, có nút ✕ tắt hẳn; thông báo lỗi 3D vẫn luôn hiện. Đầu trang điện thoại chỉ hiện biểu tượng 💾 (chữ đầy đủ khi giữ / di chuột). Sân trống ở chế độ Vẽ không báo ⚠ "Chưa chọn game trạm".
- Không đổi mô hình đạo cụ nào. Kiểm thử mới t66 (32 mục) vào cổng. Bài t46, t51, t55, t63, t64 bấm nút ở chỗ mới (📤 / ⋯); t54 (đổi tên tại chỗ trong kho) mở ở chế độ Đầy đủ; t62–t64 mở bằng chế độ Đầy đủ + mẫu Bãi biển (`localStorage udika_start_tpl`) vì mở lần đầu nay là sân trống – nội dung kiểm giữ nguyên.
- Chạy thật bằng three r128 (Chrome không giao diện, SwiftShader), điện thoại 390 × 844 và máy tính 1440 × 900: ảnh trước / sau ở `audit/dot37-gon-1012/`. Chưa thử trên điện thoại thật.
## 2026.12.10-2100 – Tải lại Studio và xử lý ảnh địa điểm

- Gói web tách JavaScript theo mã băm để trình duyệt dùng lại khi mở Studio. Three.js, tài nguyên 3D và dữ liệu mẫu đi kèm gói triển khai.
- Ảnh địa điểm chỉ được dọn nền khi có vùng cần xử lý và hình dạng vùng thay đổi.

## 2026.12.10-2030 – Đợt 36: kiểm tra phương án, bàn giao 1 nút, trình chiếu, xếp bàn tiệc (anh yêu cầu 20:15)
- **🔎 Kiểm tra phương án + sửa 1 nút** (tab Mặt bằng, trên mục Cảnh báo; số mục cộng vào ô ⚠ trên đầu trang). Xét đạo cụ của chế độ đang xem (ban ngày / gala):
  - đồ hơi cần quạt thổi mà **không có điểm điện** (máy phát / tủ điện / ổ điện) trong tầm dây → ✔ Sửa thêm máy phát điện cạnh cụm đồ hơi (ngoài vùng an toàn, không đè vật khác, mỗi máy một dòng ghi rõ cấp cho đồ hơi nào) + dòng "Dây điện kéo + ổ cắm" vào danh sách hậu cần;
  - **thiếu khoảng an toàn quanh đồ hơi** (vật khác hoặc khu trạm game khác lấn vào) → ✔ Sửa dời vật ra chỗ trống gần nhất; không còn chỗ thì báo rõ để nới sân / dời trạm;
  - **lối đi quá hẹp** giữa các vật lớn hoặc giữa hai trạm game → ✔ Sửa nới đủ;
  - **vật / cụm / trạm vượt ra ngoài sân** → ✔ Sửa đưa vào trong (cả cụm đã nhóm dời cùng nhau). Vật đang khoá thì không tự dời.
  - Mỗi mục có 👁 Xem (camera tới chỗ đó, chọn vật), ✔ Sửa, Bỏ qua (lưu trong dự án, có "Hiện lại"); có ✔ Sửa tất cả. Ngưỡng **ước tính** chỉnh được theo dự án: khoảng an toàn 1,5 m, lối đi 1,2 m, dây điện 25 m; công suất quạt ghi "ước tính ~1 kW/quạt". Số quạt lấy từ hệ khí đã khai báo (`userData.air.inlets`), mẫu chưa khai báo thì nhận theo tên.
- **📦 Bàn giao cho khách** (nút trên thanh 3D và tab Mặt bằng): tự chụp bộ ảnh 1920 × 1080 có chú thích (toàn cảnh, mặt bằng từ trên, cổng chào, từng trạm game, cụm đạo cụ; dự án có gala thêm toàn cảnh gala, sân khấu, khu bàn tiệc, góc nhìn từ bàn khách cuối), ghép **tờ tổng hợp**, đóng gói .zip (ảnh + `xem-3d-tren-dien-thoai.html` + `THONG-TIN.txt`). Chụp xong trả về đúng chế độ và góc đang làm việc.
- **Link xem 3D trên điện thoại**: `studio.udika.com.vn/#xem=…` – dữ liệu phương án nén ngay trong link (~2–3 nghìn ký tự với dự án mẫu), phần sau dấu # không gửi lên máy chủ, không cần tài khoản. Mở link → chế độ chỉ xem toàn màn hình (▶ Trình chiếu, ☀ Ban ngày / ☾ Gala, 3D / Từ trên), chạm chỉ để xoay / phóng to, **không ghi gì vào dự án của máy đang mở**; "Lưu bản sao vào máy này" mới tạo dự án "(bản nhận)". Link không mang ghi chú nội bộ, người phụ trách, ảnh 360° / ảnh tự tải; mẫu tự nhập hiện mẫu gần đúng. Link bị cắt đuôi → báo rõ, không hỏng dữ liệu. Link chỉ chạy khi studio đã có bản này.
- **▶ Trình chiếu**: toàn màn hình, camera tự bay (bay vòng, dừng ~4 giây, xoay chậm) qua toàn cảnh → cổng chào → khu tập kết → từng trạm game (tên, loại, thời lượng, diện tích, mô tả) → cụm đạo cụ theo khu → mặt bằng; gala: toàn cảnh, sân khấu, khu bàn tiệc, góc nhìn từ bàn khách. Nút ◀ ❚❚ ▶ ✕, phím ← → cách Esc; người xem tự kéo xoay thì tạm dừng; hết lộ trình có ↻ Xem lại / ☾ Xem tiếp Gala tối. Màn hình dọc (điện thoại) tự lùi camera cho vừa khung.
- **🍽 Xếp bàn tiệc theo số khách** (Mặt bằng › Gala tối, bấm "Bật xếp bàn chi tiết"): số khách gala riêng, ghế/bàn, bàn tròn (1,5 / 1,6 / 1,8 / 2 m) hoặc bàn dài, khoảng cách tâm ngang/dọc, lối đi giữa, hàng đầu cách sân khấu, tối đa bàn mỗi hàng, xếp so le, cabaret (bỏ ghế quay lưng sân khấu), hàng bàn VIP dài trước sân khấu, đánh số theo hàng / zíc zắc / theo cột, tiền tố số bàn; báo thiếu chiều sâu + "Nới sân cho vừa bàn". Cảnh 3D dựng bàn phủ khăn, ghế bọc áo có nơ, hoa giữa bàn, số bàn; mặt bằng 2D vẽ từng bàn + số. Danh sách đạo cụ gợi ý, số bàn ở tab Dự án theo cách xếp mới. **Dự án cũ giữ cách xếp cũ** cho tới khi bấm; "Về cách cũ" trả lại.
- Va chạm giữa các khối cố định (sân khấu ↔ bàn tiệc ↔ FOH) kiểm lại bằng khung thật – bỏ báo va chạm giả do chùm tia đèn và bản sao instanced.
- **Sửa lỗi KD-031** (tìm thấy khi kiểm thử, có trên bản đang chạy): "+ Dự án mới" chọn mẫu báo "undefined is not valid JSON" và không tạo được dự án.
- Không đổi mô hình đạo cụ nào. Kiểm thử mới t61–t65 (90 mục) vào cổng.
- Chạy thật bằng three r128 (Chrome không giao diện, SwiftShader), máy tính 1600 × 960 và điện thoại 390 × 844: ảnh ở `audit/dot36-ban-giao-0912/`. Chưa thử trên điện thoại thật và chưa thử link trên studio thật (cần triển khai bản này).

## 2026.12.10-1630 – Phối cảnh bãi biển từ ảnh chụp ngang

- **Dựng phối cảnh bãi biển** ở bước 5 của trình nhập ảnh địa điểm dùng vân cát từ ảnh và dựng biển, sóng, hàng dừa 3D quanh bố trí hiện tại. Vị trí cảnh quan là ước tính.
- Thêm kiểm thử t60 cho thao tác nhập ảnh, chuyển chế độ xem và mở lại dự án. Bài t54 chọn hết văn bản bằng phím tắt phù hợp trên macOS, Windows và Linux.

## 2026.12.09-1400 – Đợt 35: bảng chọn vật gọn (anh phản ánh 13:42)
- Bấm vào vật trước đây mở luôn cả bảng chỉnh (~290 px, che gần nửa khung 3D). Nay **mặc định chỉ 1 dòng**: tên + nút nhanh (⟲ 45°, 3D, nhân bản, Studio, ẩn, khoá, xoá, ✕). Vẫn hiện dòng thao tác chọn nhiều và dòng backdrop.
- Nút **⚙ Chỉnh ▾** mở đủ (tên, mã đối tượng, kích thước, xoay / nghiêng / nâng, màu, ⚙ chọn nhiều); **⚙ Thu gọn ▴** về 1 dòng. Lựa chọn được nhớ (`S.selFull`). Không bỏ chức năng nào.
- Lỗi đã biết KD-029. Kiểm thử mới t59 (9 mục) vào cổng; t53 bấm "⚙ Chỉnh ▾" như người dùng trước khi sửa kích thước. Cổng MỞ.
- Ảnh trước / sau (three r128 thật): `audit/dot35-bang-chon-vat-0912/`.

## 2026.12.09-1330 – Đợt 34: 4 thao tác gọn (anh yêu cầu 12:27–12:29)
- **Chèn thành hàng**: Kho 3D thêm ô **Hở (m)** và chọn **Xếp lưới / Hàng ngang / Hàng dọc** cạnh ô SL. Ví dụ SL 4 + Hàng ngang + hở 2,5 m → bấm thẻ ra 4 cổng hơi trên một hàng, mép cách nhau đúng 2,5 m. Để trống ô hở + Xếp lưới = cách xếp cũ. Lựa chọn được nhớ.
- **Sửa cả cụm** (bảng ⚙ khi chọn nhiều / nhóm): Nâng / Hạ cả cụm (không xuống dưới mặt đất), Nghiêng trước/sau – trái/phải từng vật, **Đặt tổng dài** (m, đo cả bề rộng vật, không đổi cỡ đạo cụ; ngắn hơn chính các vật thì báo), **Giãn đều**, **Xếp thẳng hàng**. Vật đã khoá không bị đổi. Hoàn tác được như mọi thao tác.
- **👥 Tạo đội người** (Kho 3D): tên đội, số người (tối đa 100), số hàng, hàng ngang / dọc, cách nhau, 8 màu áo → thêm đội vào giữa khung nhìn. Đội đông chia thành nhiều món (mỗi món ≤ 24 hình) nhưng chung một nhóm. Ghi ở mục "Người tham gia (minh họa)", đánh dấu đã xong – không phải đạo cụ cần chuẩn bị. Mẫu người theo màu áo là mẫu mới `person_<màu>` (ẩn khỏi kho, không nhận diện tên đạo cụ); mẫu "Người (minh họa)" cũ không đổi.
- **Ảnh 360° làm cảnh xung quanh** (Mặt bằng → Cảnh xung quanh): 📷 Tải ảnh 360° (toàn cảnh 2:1, tự thu về 4096 × 2048 / 2048 × 1024), thanh **Xoay ảnh**, Đổi ảnh, ✕ Bỏ ảnh 360°. Ảnh lưu theo khối trong kho máy (`modelfiles`, khoá `pano_<mã>_<khối>`), dự án chỉ giữ tham chiếu `S.site.pano` như ảnh địa điểm. Ảnh chưa tải xong thì giữ bầu trời cũ; bật "Bối cảnh gọn" thì ẩn như cảnh xung quanh. Khoá bộ nhớ cảnh (`ek`) có thêm ảnh 360° + góc xoay.
- Không đổi mô hình đạo cụ nào; dự án cũ mở y nguyên.
- Kiểm thử mới t58 (27 mục) thêm vào cổng; t57 không còn ghim số phiên bản. Cổng MỞ.
- Chạy thật bằng three r128 (Chrome không giao diện, llvmpipe): ảnh ở `audit/dot34-thao-tac-0912/` (cảnh bãi biển + 4 cổng hơi 1 hàng + 4 đội 20 người, bảng sửa cả cụm, thẻ tạo đội, cảnh ảnh 360° mẫu tự vẽ). Chưa thử bằng chuột thật trên máy anh.

## 2026.12.09-1240 – Ảnh ô kho đạo cụ (t2)
- **Sửa lỗi ô trống trong kho** (anh phản ánh 09/12 11:44): các mẫu có ảnh in trên thân (dựng từ ảnh: cổng "We are Family!", cổng vũ trụ, cổng WELCOME…) bị chụp ô khi ảnh in chưa tải xong → đạo cụ màu đen trên nền tối, chỉ còn chấm trắng (ống quạt), rồi bị lưu bền vào IndexedDB nên lần nào mở cũng trống. Nay `thumb()` kiểm tra ảnh in (`thumbTexPending`): chưa tải xong thì không chụp, không lưu, hẹn chụp lại (tối đa 16 lần × 0,45 s).
- **Kiểu chụp ô mới** (`thumbRig` + `thumbFrame`): nền sáng kiểu chụp sản phẩm, đèn mặt trời có hướng + bóng đổ mềm dưới chân (ShadowMaterial), góc 3/4, đạo cụ tự căn giữa và chiếm ~84 % khung, ảnh 320 px (gấp đôi) cho màn hình điện thoại. Mẫu dẹt (thảm, sân) nhìn cao hơn.
- `THUMB_APPV` t1 → t2: ảnh ô cũ (kể cả ảnh hỏng) đã lưu trên máy khách tự bị bỏ và chụp lại kiểu mới. Không xoá dữ liệu dự án.
- Không đổi mô hình / builder nào; dự án cũ dựng y nguyên.
- Thử trên studio thật (Chrome + three r128, card Intel UHD 630): nhóm Đạo cụ hơi hiện đủ, ảnh trung bình ~8 KB/ô; ảnh trước/sau ở `audit/kho-anh-o-t2-0912/`.
- Kiểm thử mới t57 (10 mục) thêm vào cổng; cổng MỞ.

## 2026.11.26-2300 (22:20 → 23:00)
- **Smart Backdrop** (22:20): nhóm "Backdrop thông minh" 10 loại khung; THAY THIẾT KẾ BACKDROP (JPG/PNG/WebP/SVG, kéo thả, nhiều tệp); Fit / Fill / Crop (kéo + thu phóng) / Stretch (cảnh báo) / khung theo tỷ lệ ảnh; FLAT 2D ↔ BACKDROP 3D; kích thước 3×2 · 4×3 · 6×3 · 8×4 / tự nhập; dày, bục cao/sâu, màu khung, vật liệu mặt, chân đỡ, cánh (góc mở, trải liền), lớp / khối nổi (độ sâu, vị trí), tách lớp tự động (cắt theo hình); Asset ID riêng, nhân bản độc lập; thư viện thiết kế của dự án (đặt tên, phiên bản, khôi phục, xoá thiết kế không dùng); cảnh báo dpi khi in; Asset ID + ảnh thu nhỏ trên mặt bằng 2D; xuất ảnh phối cảnh Full HD / 4K. Đo trên three.js thật: logo không méo, màu đúng tệp, tương quan 0,9995 (audit/backdrop-2300/).
- **Kho đạo cụ** (22:23–22:24): bấm tên để đổi tại chỗ (Enter lưu · Esc huỷ · nhấp ra ngoài lưu); tên thư viện ≠ tên món trong dự án; tên thay thế, tags, chất liệu, lịch sử đổi tên + khôi phục; tìm thông minh có dấu/không dấu, tên cũ, mã asset, danh mục, chất liệu, gần đúng; 11 bộ lọc kết hợp; 5 cách sắp xếp; yêu thích, dùng gần đây; quyền trên máy (Quản lý kho / Biên tập / Chỉ xem). 0,6 ms/lần tìm trên ~655 mẫu, 2,8 ms trên 5.655 mẫu.
- **Chọn nhiều / nhóm** (22:31, 22:48): Shift + nhấp cả 2D; kéo vùng "giao khung" / "trọn trong khung" / "theo tâm", Shift cộng thêm, Shift + kéo 2D; bảng kéo vùng có 🗑 Xoá + ⧉ Nhân đôi; Ctrl+C / Ctrl+V (sang dự án khác) / Ctrl+D; Shift + kéo tạo bản sao; kéo cả cụm trên 2D (mới: kéo di chuyển trên mặt bằng 2D); dịch chính xác; xoay cụm quanh tâm / tâm tự chọn; tỷ lệ cụm có khoá tỷ lệ + cảnh báo; Ctrl+G / Ctrl+Shift+G, nhóm lồng nhau, thêm vào nhóm.
- **Địa điểm nhiều ảnh**: thêm nhiều ảnh mặt đứng / thực địa; đo chiều cao công trình từ ảnh bằng vật chuẩn; đối chiếu nhiều ảnh (lệch ≤ 10 %), cảnh báo không nhất quán.
- Kiểm thử mới: t53 (23), t54 (22), t55 (16), t56 (7); cổng MỞ.

## 2026.11.26-2200 (21:47 → 22:14)
- Kho 3D không còn "trống": ô tìm kiếm tách 1 dòng riêng (trước bị bóp còn ~30 px, không gõ được); nhóm mới **"Dựng từ ảnh của tôi"** ngay sau "Kho của tôi" gom mọi mẫu dựng từ ảnh anh gửi (luôn hiện, nhãn ✔ Chính thức / ⏳ Chờ so sánh cùng góc – không tính vào kho chính thức); tìm khớp mẫu đang ẩn → báo số mẫu + nút "Hiện các mẫu này". Không mẫu nào bị xoá.
- Bộ xếp hình hơi 3 khung cam – xanh – đỏ (ud_tetris3_set) dựng theo toạ độ ống trong ảnh 21:47: 3 khung + 30 khối, mỗi món là 1 đối tượng riêng. So cùng góc IoU 0,868 < 0,95 → CHƯA vào kho chính thức (tờ so sánh audit/tetris3-2200/). Bộ cũ dm_tetris giữ nguyên cho dự án cũ.
- Thanh chọn vật: ô **Tên** (tự đổi tên món); kích thước thật Rộng/Cao/Sâu **tự điền số tham chiếu**, "Giữ tỷ lệ", "Cả bộ" (khung + khối đổi cỡ cùng nhau, giữ vị trí tương đối); số đã điền ghi vào quy cách món ở danh sách hậu cần.
- Chóp nấm thấp (ud_disccone + bộ 10): so cùng góc IoU 0,965 → **vào kho chính thức** (14 mẫu). Cờ đuôi nheo 7 màu (ud_bunting7): IoU 0,926 → nhóm "Dựng từ ảnh của tôi", chờ duyệt.
- Kiểm thử: t52 (24 mục) thêm vào cổng; cổng MỞ.

## 2026.11.26-2130e (bản giao lập trình viên – gộp mọi bản sửa tối 26/11)
- 2130b: ảnh địa điểm trên mặt bằng 2D hiện rõ (trước bị làm mờ 55%); thanh chế độ xem địa điểm chữ đậm, dễ đọc.
- 2130c: xoá được dãy nhà dài > 40 m (trường học, nhà xưởng) và cây ở cảnh nền; địa điểm chưa tách đối tượng có nút "🔍 Tách cây, nhà thành đối tượng", Dựng 3D tự tách; bấm chọn cây/nhà trên mặt bằng 2D.
- 2130d: sửa lỗi kẹt ở chế độ "🗺 2D" (thanh nút Chỉ 3D bị mặt bằng 2D che) – lỗi có từ trước.
- 2130e: kéo chuột khoanh vùng chọn mọi đối tượng (3D + 2D), 🗑 Xoá tất cả / Delete, 🙈 Ẩn, một bước Hoàn tác; Shift + kéo cũng được.
- Kiểm thử mới t50, t51; cổng phát hành t35–t51 MỞ.

## 2026.11.26-2130
- Tạo địa điểm từ ảnh (vệ tinh / drone / hiện trường / bản vẽ): căn tỷ lệ nhiều cặp điểm + sai số, phối cảnh 4 điểm, ranh giới, nhận diện đề xuất, dựng 3D đối tượng riêng, ẩn ≠ đề xuất tháo dỡ, cảnh báo theo vật thật, 6 chế độ xem, xuất 2D 4K, lưu theo mã địa điểm.
- Bản vẽ mặt bằng 2D → bố trí 3D: nhận khối/khu vực theo màu, gán mẫu kho → đạo cụ thật; khối chưa có mẫu giữ đúng kích thước.
- Kho chính thức chỉ còn 13 mẫu đã so ảnh gốc cùng góc; 37 mẫu luật cũ gắn cờ làm lại; sửa ô lọc kho không hiện.
- Kiểm thử mới t47, t48, t49 (cổng phát hành).

## 2026.11.26-2045
- **Vì sao mẫu sai vẫn còn trong kho (rà soát lúc 19:36):**
  - Trước đây kho hiện **mọi** mẫu. Chỉ những mẫu đã bị phát hiện sai (UDX_DEFECT, NEEDS_REWORK) mới bị ẩn.
  - Có 468 mẫu chưa từng được đối chiếu với ảnh thật nhưng vẫn hiện như mẫu chính thức.
  - Cổng kiểm định chỉ chặn mẫu tự nhận "đã duyệt"; mẫu chưa kiểm định thì không bị chặn.
- **Sửa:** kho chính thức **mặc định chỉ hiện mẫu đã kiểm định đạt**. Mẫu chưa đối chiếu ảnh chỉ hiện khi bỏ chọn ô lọc, kèm cảnh báo "có thể sai". Lựa chọn lọc được lưu lại sau khi tải lại trang.
  - Mẫu tự tạo / tự nhập của anh vẫn luôn hiện.
  - Dự án cũ vẫn dựng được mọi mẫu.
- Lựa chọn "bắt góc 15°" và độ phân giải ảnh xuất cũng được lưu sau khi tải lại trang.
- t46 thêm kiểm tra: kho mặc định ẩn mẫu chưa kiểm định.
- t30 chọn thẻ đang hiện trong kho thay cho thẻ đầu tiên. Nội dung kiểm tra không đổi.

## 2026.11.26-2030 (MASTER PROMPT 19:17 – đợt 1)
- **Cây, dừa, nhà, chòi, ghế, ô dù, đèn của cảnh nền tự động:**
  - Bấm để chọn, rồi "Xoá khỏi cảnh". Khôi phục trong ☰ Cảnh.
  - Lưu trong dự án (`S.envDel`), tải lại không mọc lại.
  - Thử bằng chuột thật trên trang thật: chọn 1 nhà, xoá, nhà biến khỏi cảnh.
- **Mọi đạo cụ:**
  - Ẩn/Hiện; hiện lại qua ☰ Cảnh.
  - Khoá/Mở khoá: không kéo, không xoay, không xoá nhầm; vị trí, góc, cỡ được giữ khi lưu.
- **Xoay bằng chuột:** vòng xoay màu cam quanh đạo cụ đang chọn.
  - Kéo vòng là xoay đạo cụ; kéo nền vẫn là xoay camera.
  - Giữ Shift hoặc bật "Bắt góc 15°".
  - Thử bằng chuột thật: kéo vòng xoay ống hơi 0° → 89°, vị trí không đổi, camera không quay.
- **Ảnh xuất:** chọn độ phân giải trong ☰ Cảnh: Full HD 1920 × 1080, 2K 2560 × 1440, 4K 3840 × 2160, hoặc theo khung hình.
- **Kho:**
  - 4 mẫu NEEDS_REWORK ẩn khỏi kho chính thức: decorarch, kt_jumphurdle, ud_crawlover, ud_twistarch_tron. Dự án cũ vẫn dựng được.
  - Thêm lọc "Chỉ mẫu đã kiểm định đạt".
- **Kiểm kê:** `audit/DANH-SACH-CHINH-THUC-2030.xlsx`, gồm 536 mẫu đang hiện và 666 tệp ảnh trong thư mục tải lên. Mỗi mẫu có: ảnh thật tương ứng, số ảnh, vật liệu, kích thước, mô hình hiện tại, lỗi/việc cần làm, trạng thái.
- **Quy chuẩn:** thêm mục 8 (vật liệu), 9 (chỉnh sửa), 10 (quy trình nhập asset); KD-015…KD-019; CLAUDE.md.
- **Test:** thêm t46 (ẩn, khoá, xoá cảnh nền có lưu, độ phân giải ảnh xuất). Cổng phát hành MỞ.

## 2026.11.26-1945
- **Bộ nhiều món chỉnh / xoá được từng món** (yêu cầu 19:11, ví dụ búa hơi có bóng bên cạnh). Mẫu vẫn dựng đúng như ảnh, đủ các món; khi đặt lên sân thì mỗi món là một đối tượng riêng, kéo, xoay, đổi kích thước hay xoá được riêng.
  - **Sửa lỗi:** bộ gồm nhiều loại món khác nhau (bạt + búa, trụ + bóng, làn + ki + bóng…) trước đây khi thêm vào sân đều dựng thành món đầu tiên. Nay mỗi món dựng đúng loại của nó.
  - Bảng chọn món hiện đúng tên và ảnh nhỏ của từng món.
- **Bộ trụ tròn lấy bóng:** đúng ảnh là lồng lưới đặt trên ghế nhựa, nay tách thành 2 món riêng.
- Thêm test t45 (bắt buộc): 21 bộ nhiều món, thêm cả bộ thì đúng từng loại món và xoá được từng món.

## 2026.11.26-1930
- **Đổi tên theo yêu cầu 19:02:** các tên Diamond / Diamond Event, VIC, KingTool hiển thị trong ứng dụng đều thành **UDIKA GAME**, gồm tên mẫu, ghi chú kiểm định và chữ in "Kingtool.vn" trên mô hình.
  - 3 nhóm "Diamond Event – kho thuê", "Kho VIC (công ty)", "KingTool – kho thuê" gộp thành 1 nhóm **UDIKA GAME**.
  - Mã mẫu (`dm_`, `vic_`, `kt_`) giữ nguyên để dự án cũ vẫn mở được.
- **Bộ ki bowling bơm hơi cỡ lớn:** dựng lại giống nguyên ảnh 6dfc6a59 bằng `udxRelief`.
  - Mặt trước lấy từ ảnh góc trước, mặt sau từ ảnh góc sau.
  - Giữ đúng sọc trắng và hình dán từng ki.
  - Mỗi ki là 1 túi khí có van; bộ 4 ki chọn riêng được.
  - Số đo so ảnh:
    - pin_o: IoU bóng 0.9509, ΔE 7.55
    - pin_y: IoU bóng 0.9524, ΔE 13.0
    - pin_r: IoU bóng 0.9527, ΔE 9.43
    - pin_p: IoU bóng 0.9488, ΔE 9.22
- **Tường ném bóng lọt lỗ:** sửa đúng ảnh.
  - Bản trước là 12 lỗ, sai so với ảnh; nay là **10 lỗ, 2 hàng × 5**.
  - Màu viền từng lỗ đúng ảnh.
  - Có chữ UDIKA / FOR THE SUCCESS trên đệm.
  - Các nhân vật Angry Birds trên vách có bản quyền nên không dựng, chỗ đó để trơn màu cam.
- Ảnh 6 góc cũ của mẫu sai được đổi tên thành `…_BAN-CU-…` để không bị lấy làm bằng chứng.

## 2026.11.26-1900
- **Dựng lại 13 khoá cổng hơi đúng ảnh sản phẩm thật** (lệnh 18:25: "đây là dựng lại sản phẩm có sẵn, không phải thiết kế mới"). Bản cũ ghép từ khối cầu/trụ/hộp đã bị thay hẳn, kể cả bản `__v1`/`__v2`, nên **tải lại dự án cũ là thấy bản đúng**.
  - **Lâu đài cầu vồng** – `ud_welcomearch_castle`: có ảnh trước và ảnh sau, kích thước theo bản vẽ 8,05 × 5,06 m.
  - **Kẹo ngọt – hoa** – `ud_welcomearch_candy`; `ud_candyarch` là mẫu trùng, đã ẩn: có ảnh trước và ảnh sau, kích thước theo bản vẽ 8,07 × 4,53 m.
  - **Vũ trụ vàng – tím** – `ud_welcomearch_space` theo ảnh chuẩn; `ud_spacearch` là bản in chữ "Strive For Excellence" theo ảnh sự kiện.
  - **Gia đình xanh lá "We are Family!"** – `ud_familyarch`.
  - **Rừng "Mysterious Adventure"** – `ud_welcomearch_forest`; `ud_junglearch` là mẫu trùng, đã ẩn.
  - **WELCOME chuyển màu – START** – `ud_gradarch_start`.
  - **Chữ V** – `ud_welcomearch_v`; `ud_welcomearch_geo` và `ud_sportarch` là mẫu trùng, đã ẩn: kích thước theo bản vẽ 8,04 × 4,28 m.
  - **Cầu vồng xoắn** – `ud_twistarch_tron`: **CHƯA DUYỆT** vì ảnh nguồn chụp chéo, chân phải to hơn chân trái; cần ảnh chính diện.
- **Cách dựng mới `udxRelief`:**
  - tách đúng phần đạo cụ khỏi nền ảnh;
  - phồng theo bóng ảnh (ống tròn ra tiết diện tròn, mảng rộng như gối hơi);
  - phồng riêng từng mảng màu (nhân vật, cánh hoa, sao);
  - chiếu đúng ảnh gốc lên mặt.
  - Cả cổng là 1 thân hơi liền với 1 quạt.
  - Ảnh nét cao nằm ở **`assets/relief/` (thư mục mới, phải đưa lên web cùng `index.html`)**. Nếu thiếu thư mục này, ứng dụng vẫn chạy bằng ảnh nhỏ nhúng sẵn.
- **So sánh ảnh gốc ↔ render cùng góc:** tờ so sánh và bộ 6 góc ở `audit/cong-anh-that-1900/`. Số đo:
  - castle: IoU bóng 0.9614, ΔE trung vị 10.1
  - candy: IoU bóng 0.9632, ΔE trung vị 10.25
  - space: IoU bóng 0.9646, ΔE trung vị 12.69
  - space440: IoU bóng 0.9587, ΔE trung vị 13.96
  - family: IoU bóng 0.9654, ΔE trung vị 10.49
  - forest: IoU bóng 0.9704, ΔE trung vị 11.18
  - welcome: IoU bóng 0.9558, ΔE trung vị 9.27
  - v: IoU bóng 0.9686, ΔE trung vị 7.81
  - twist: IoU bóng 0.9435, ΔE trung vị 9.43
- **Quy chuẩn và kiểm thử:**
  - Quy chuẩn thêm mục 7 "Ảnh thật là chuẩn cao nhất".
  - Thêm test t44: mọi khoá cổng dựng đúng ảnh của chính nó; chặn đổi ngầm dữ liệu đã đối chiếu (dấu vân tay `quality/golden-assets/cong-hoi-anh-that-1900.json`); mẫu duyệt phải đạt ngưỡng so ảnh.
  - Test t36 đổi mẫu thử của phần "duyệt bản sửa" từ `ud_sportarch` sang `dm_racegate`, vì `ud_sportarch` không còn bản chờ duyệt. Nội dung kiểm tra không đổi.
- **Rà toàn kho:** bảng `audit/ra-soat-toan-kho-1900.csv`, 540 mẫu.
  - 8 khoá cổng đã đối chiếu ảnh và đạt.
  - 1 khoá chưa đạt.
  - 409 mẫu có ảnh nhưng chưa đối chiếu lại theo quy tắc 18:25; làm tiếp theo đợt.
  - 122 mẫu chưa có ảnh thật.

## 2026.11.26-1730
- **Đợt 25 – 44 mẫu mới theo ảnh/bản vẽ anh gửi (16:20 → 17:21)**. Mỗi mẫu đều có mã `ud_…`, trạng thái kiểm định trong `UDX_QA`, ảnh nguồn ở `audit/ref-dot25/` và ảnh 6 góc ở `audit/dot25-1715/`:
  - **Trang phục hơi:** cá mập, ballerina, cõng khủng long.
  - **Ngựa, ống, mũ:** ngựa nhảy 1 ống, ống đồng đội 5 lỗ, mũ hứng bóng.
  - **Trụ lấy bóng:** bộ trụ tròn lấy bóng (lồng lưới trên ghế nhựa) và ghế nhựa.
  - **Theo bản vẽ:** hầm cầu vồng 6 vòm 12 × 6 × 4,1 m; vượt chướng ngại 18 m (8 m + 10 m); nhà hơi liên hoàn cầu vồng.
  - **Ném bóng rổ:** bộ ném bóng rổ hơi (3 trụ + 3 bóng).
  - **Bowling:** đường bowling hơi (đường, 10 ki, bóng); bộ 4 ki bowling hơi cỡ lớn.
  - **Đồ cứng:** máy gắp bim bim; bộ 5 vách gỗ leo dây; khung thả bóng 7 cột (bản vẽ inch); khung chui địa đạo; máy bấm nút sắc màu; búa hơi + bạt thú.
  - **Cổng chào:** hình học, rừng, vũ trụ, kẹo ngọt, lâu đài cầu vồng, chữ V.
  - **Trò nước, trẻ em:** cầu trượt nước 2 làn (13 m + bể 5 m, 7 m, 8 m) bản vàng và bản trắng; nhà hơi leo – trượt cây dừa 7 × 4 × 4 m; tường ném bóng 12 lỗ.
- **Kích thước:** mẫu có bản vẽ ghi `dims:'drawing'` và trạng thái AUTO_APPROVED_VERIFIED; mẫu chỉ có ảnh ghi `estimated`.
- **Cần làm lại (NEEDS_REWORK, không được duyệt):** cổng rừng và cổng vũ trụ, vì nhân vật chưa dựng hoặc mới dựng đơn giản; cần file thiết kế nhân vật.
- **Bản quyền:** không dựng Pikachu và không in các nhân vật Angry Birds lên tường ném bóng. Không chép logo, chữ hay số điện thoại trong ảnh mẫu. Biển chữ để trống.
- **Cổng phát hành, điều 6 (mới):** đồ cứng, không bơm hơi (`UDX_QA.kind='rigid'`) không bị đòi hệ khí và số đo liền khối. Vẫn bắt buộc có ảnh nguồn, ảnh 6 góc và không nằm trong UDX_DEFECT.
- Thêm test t43 vào REQUIRED. Báo cáo đo mới: `quality/reports/lien-khoi-do-hoi-1730.json`.
- **Cổng chặn bắt được lỗi thật:** ở `ud_obst13_rainbow`, cụm cột chồng lên dốc leo 0,15 m. Đã dời cụm cột 0,25 m. Ảnh 6 góc của mẫu này chụp trước khi dời.
- **Cầu trượt nước:** ống vách cuối làn bị chìm dưới đất 0,54 m. Đã nâng lên, ống thấp nhất nằm trên mặt đất.

## 2026.11.26-1530
- **Gậy hơi đầu ngựa làm lại** (lỗi anh gửi 15:10 – đầu rời gắn vào ống): 1 túi khí liền, đầu là gối 2 tấm PVC hàn mép (tai liền dáng cắt), miệng ống luồn vào cổ + đai hàn, bờm là dải PVC kẹp đường hàn, mắt/mũi in. Đối tượng mới dùng bản làm lại; dự án cũ ghim bản cũ.
- **Ống hơi cưỡi VIC làm lại**: 1 ống liền 2 chỏm (bản cũ là 4 khối hộp ghép).
- **Loại khỏi kho 14 mẫu lỗi nặng** chưa làm lại kịp (UDX_DEFECT, AUTO_REWORK, không bao giờ được duyệt): caterpillarland, dragonland, kt_animaltoss, dm_turtle, kt_giantbasket, bananaboat, ud_trampball, dm_bouncering, gg_animalride, dm_slidebig, dm_slidesmall, ud_airladder, ud_ringboat, ud_ballswing.
- Quy chuẩn thêm **câu hỏi xưởng may** (15:11), KD-014, gate điều 5, test t42, hàm dựng chuẩn `udxPanelPillow`.

## 2026.11.26-0730
- **Ngựa hơi nhún theo 2 ảnh thật (06:08)**: mẫu mới `ud_horsehop_1` (thân 2 phao xanh, đầu trắng bờm vàng), bộ 3 con `ud_horsehops` (chọn từng con), `vic_horse` dựng lại theo ảnh 2 (thân đỏ, đầu vàng, tai–bờm–tua xanh). Hệ khí: van bơm → thân 2 phao → cổ–đầu. Kích thước ước tính theo ảnh. Tự duyệt ESTIMATED (đủ ảnh thật, 6 góc, kiểm định). Không chép logo/số điện thoại trong ảnh.
- **Rà toàn kho đồ hơi – liền khối / liên thông khí (06:11)**: đo 155 mẫu trên three.js thật (`tools/infl-audit.js`). 78 bản sửa chờ duyệt (`__v2`): bo mềm hộp/trụ PVC, nối liền bộ phận hở ≤ 0,36 m theo véc-tơ đo, quạt thổi vỏ nhựa cứng + dời tới cửa nạp. 17 bộ món rời tách thành từng món chọn riêng. 11 mẫu ghi phải dựng lại. Báo cáo: `quality/reports/lien-khoi-do-hoi-0730.json`, `quality/reports/do-hoi-lien-khoi-0730.md`.
- dm_balancehouse (bản sửa): quai buộc + dây treo bóng chuyển về đúng dưới đỉnh cổng (trước đó quai lơ lửng 35 cm cạnh cổng).
- Cổng phát hành thêm điều 4 (liền khối đo trên three.js thật) và trạng thái AUTO_REWORK / BLOCKED; thêm t41; KD-010…KD-013.

## 2026.11.26-0045
- **Rà 12 mẫu trong ảnh 23:37** (lỗi chi tiết ở `quality/reports/12-mau-0045.md`). Đã sửa các mẫu sau, lưu dạng bản chờ duyệt `__v2`:
  - ud_yellowtunnel, ud_airhurdles, kt_jumphurdle, dm_balancehouse, ud_pillarcage
  - vic_airhoop, vic_foosball, dm_minesweep, dm_racegate
  - decorarch: chỉ cắt phần hình chìm đất; vẫn cần dựng lại thành cổng 3D thật.
- Hệ khí có thêm 2 mã lỗi `VISUAL_ONLY_CONNECTION`, `INVALID_INFLATION_LOGIC`. Hồ sơ khí đủ 7 trường; sản phẩm chỉ gồm khoang bơm kín qua van thì không cần quạt.
- Thêm `udxVisualAudit` để rà lỗi nhìn thấy ngay trên toàn kho.
- Thêm cổng phát hành `quality/gate.py`, CI, Stop hook, `CLAUDE.md`, `.claude/rules`, `.claude/skills`, `quality/known-defects`, MASTER standard.

## 2026.11.26-0010
- Hệ khí: `udxAirRec` / `udxAirCheck`.
- dm_tetris: chân chống sau là ống hơi rẽ nhánh từ khung.

## 2026.11.25-2345
- Nhà hơi liên hoàn liền khối (`udxCourse`).
- Phiên bản mẫu + duyệt kỹ thuật tự động (`UDX_QA`).
- Dự án cũ ghim bản trước.

## 2026.11.25-2245
- Duyệt bản sửa trong kho, tách cụm đã đặt, Nhóm/Bỏ nhóm, hiện phiên bản, ẩn 13 mẫu trùng.
