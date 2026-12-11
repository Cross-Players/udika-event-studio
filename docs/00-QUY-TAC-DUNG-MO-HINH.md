# QUY TẮC BẮT BUỘC KHI DỰNG / SỬA MÔ HÌNH ĐẠO CỤ 3D – UDIKA STUDIO
*(ghim theo yêu cầu ngày 25/11/2026 – áp dụng cho MỌI mẫu, mọi đợt, không ngoại lệ)*

## 0. Nguyên tắc gốc
- **Chính xác trước, hiệu năng sau.** Không dùng khối đơn giản thay cho cấu tạo thật.
- **Không chỉ đổi màu / ánh sáng / chất liệu để che lỗi hình dáng – cấu tạo.**
- **Không ảnh hưởng mô hình & dự án đã có:** mẫu cũ giữ nguyên; bản sửa là `key__v2` (defPending), mẫu mới là `defNew` – tất cả nằm trong mục **"Chờ duyệt"**, chỉ vào thư viện chính thức khi người dùng duyệt (thêm vào `UDX_APPROVED`).
- **Không tự nhận "đã duyệt", không ghi số liệu không đo được.**

## 1. Đối chiếu trước khi dựng
1. Tìm ảnh thật của đúng sản phẩm trong **toàn bộ tư liệu đã nhận** (người dùng không cần ghi tên):
   ảnh trong đoạn chat · Báo giá KingTool (PDF) · Báo giá Diamond Event 2025 (PDF) · LIST VIC (Excel) · BẢN THẢO trò chơi (docx) · video. Bảng ghép: `audit/UDIKA_doi_chieu_anh.xlsx`.
2. Tra kho: mẫu đã có → sửa thành bản chờ duyệt; chưa có → thêm mới. Kiểm **trùng lặp** trước khi thêm: (a) tra tên/từ khóa trong toàn bộ 500+ mẫu (gồm cả mẫu đang chờ duyệt); (b) chạy kiểm **trùng mã** – không mã nào được định nghĩa 2 lần. Ngày 25/11 đã phát hiện 11 mẫu dựng trùng (2 trùng mã) → đã chuyển thành bản sửa chờ duyệt.
3. Ghi rõ nguồn ảnh và **số đo**: ưu tiên số đo trên ảnh/báo giá; không có → ghi "ước tính theo người/xe trong ảnh".

## 2. Dựng đúng sản phẩm – danh sách kiểm (mỗi mẫu phải ĐẠT đủ)
- [ ] Hình dáng tổng thể và **tỉ lệ** khớp ảnh (so cạnh nhau, cùng góc nhìn).
- [ ] **Cấu tạo:** đủ bộ phận, đúng số lượng (cột, vòm, gậy, lỗ, dây…), đúng thứ tự, đúng hướng lắp (VD: đầu búa vuông góc cán; thanh nằm ngang không đứng; máng hở lên trên).
- [ ] Màu, chất liệu (hơi/vải/gỗ/thép/nhựa), chi tiết đặc trưng (viền, quai, núm leo, sọc in).
- [ ] Kích thước khớp số đo (nếu có) – kiểm bằng khung bao đo được.
- [ ] Đặt đúng mặt đất: đáy y ≈ 0, không lún/lơ lửng; không xuyên vật thể; không NaN.
- [ ] Không chép logo, chữ thương hiệu, số điện thoại, nhân vật bản quyền.

## 3. Kiểm tra đa góc (bắt buộc trước khi gửi)
Render GPU thật **6 góc: trước · sau · trái · phải · chéo 3/4 · trên xuống** + ảnh lớn chéo 3/4. Tự soi từng góc; góc nào sai → sửa, render lại.

## 4. Không tự suy diễn
Phần ảnh không thấy (mặt sau, số đo, bố cục) → ghi **"ước tính"** và liệt kê **"còn thiếu"** trong ảnh so sánh; không bịa chi tiết.

## 5. Hiệu năng
Gộp theo vật liệu (`udxCompact`), cache vật liệu, giảm phân đoạn hợp lý; ghi số tam giác / mesh. Không hy sinh hình dáng để giảm tam giác.

## 6. Kiểm định & phê duyệt
Xuất **ảnh so sánh** (ảnh thật trái – mô hình 6 góc phải – ghi chú ước tính/còn thiếu) vào `audit/evidence/<đợt>/`, gửi người dùng. Chỉ khi người dùng duyệt mới đưa vào `UDX_APPROVED`. Mẫu bị chê "không giống" → dựng lại cấu tạo, không vá màu.

## 7. Lỗi đã từng mắc – KHÔNG ĐƯỢC LẶP LẠI
| Mẫu | Lỗi | Cách đúng |
|---|---|---|
| ud_teamsack / bao bố | khối hộp, không ra hình bao | bao vải mềm có miệng, cao tới hông, người cầm mép |
| ud_strapnet | cả khung bị dịch lên 2,25 m | đáy chạm đất, kiểm minY |
| kt_obstacle14 | chỉ sửa xoắn slab, không giống ảnh | dựng lại toàn bộ kết cấu theo ảnh |
| ud_crawlover | cọc/ống sai thứ tự | 2 đế ống vàng ⟂ ống xanh, 2 cọc đỏ kẹp 3 ống xanh mũi tên |
| kt_halfpipe (máng nước) | ống tròn đứng có sọc đen | máng **hở nửa ống**, nằm ngang, nối tiếp nhau |
| slab chéo (slabAB) | mặt bị xoắn | dùng slabAB2 / pillowGeo |
| kt_stickcatch | cung tròn 12 gậy | thanh cong 1205 mm, 10 gậy, cao 2004 mm, vòng Ø1460 |
| mê cung cam | vách đen tự đoán | vách vải trắng theo ảnh ngang |
| khung vượt tường | lỗ zíc-zắc tự đoán | lỗ hình người, 2 làn |
| bộ ống/khung có dây | dây/vòng lơ lửng khi không có người | đặt xuống đất hoặc có người giữ |

> Không thể cam kết máy móc "100% không sai" với mọi ảnh; cam kết là **quy trình này luôn được áp dụng**, và **mọi sai sót bị chặn ở bước "Chờ duyệt"** – không mẫu nào vào thư viện chính thức nếu chưa qua ảnh so sánh và người dùng duyệt.

## Bổ sung 25/11 – học từ phối cảnh 3D chuyên nghiệp (14 + 9 ảnh mẫu)
- **Có số đo thì dựng đúng số đo trước** (vd. cổng thể thao 8037,7 × 1763,6 × 4275,9 mm), đo lại khung bao trên mô hình và ghi vào phiếu so sánh.
- **Hình khối hơi phải phồng**: góc bo, mép bevel, chân đế dạng vòm/bán nguyệt; không dùng hộp vuông cứng cho đồ bơm hơi.
- **Đồ họa = mảng màu lớn + dải chéo + mũi tên/chấm**, vẽ lại bằng canvas; **không chép chữ, logo, tên chương trình, số điện thoại** trong ảnh mẫu.
- **Tỉ lệ theo người**: phối cảnh không có số đo → ước tính theo người/vật cạnh bên và ghi rõ "ước tính" trong tên mẫu.
- **Đạo cụ phụ cũng là đạo cụ**: ống chắn sọc, cổng mini, bạt căng, giàn lưới… dựng riêng từng món để ghép sân.
- **Một mẫu có thể trùng công năng mẫu cũ khác kích thước/hình dáng** → dựng mẫu mới nhưng ghi rõ "có thể trùng …, bạn chọn".

## Bổ sung 25/11 tối – TỶ LỆ & KÍCH THƯỚC (lỗi chiếm số đông)
- Mỗi mẫu tách 2 loại lỗi: (1) hình dáng/cấu tạo; (2) tỷ lệ/kích thước. Phân nhóm: **A** chỉ sai tỷ lệ → chỉnh scale tổng + từng bộ phận; **B** sai tỷ lệ + một phần cấu tạo → chỉnh tỷ lệ trước rồi sửa chi tiết; **C** sai hoàn toàn → dựng lại theo ảnh + thông số.
- Bắt buộc đo: khung bao (R × S × C), đáy y, và **tỷ lệ chi tiết**: độ dày ống/khung/vách, đường kính, bề rộng lối đi, chiều cao thành, so với người 1,7 m và với đạo cụ cùng nhóm.
- Ảnh không có số đo → đo **tỷ lệ trên ảnh** (ví dụ dài/đường kính gậy ≈ 22–27, ống cưỡi ≈ 7,5) và người/vật chuẩn đứng cạnh; ghi rõ "ước tính".
- Không dùng một tỷ lệ chung cho nhiều đạo cụ khác nhau; thu/phóng đều cả mẫu chỉ khi hình dáng và tỷ lệ bộ phận đã đúng.
- Khung bao có quạt thổi, dây neo, làn chạy… thì ghi rõ để không kết luận nhầm.
- Không mẫu nào "đạt" khi chưa kiểm cả tỷ lệ tổng lẫn tỷ lệ chi tiết.

## Cụm đạo cụ (25/11)
- Cụm chỉ là cách trưng bày. Loại A (ống, gậy, ngựa, bóng, phao…) phải lấy lẻ được; Loại B (nhà hơi liên hoàn, cổng, khung giàn) không tách bộ phận; Loại C (bộ cho thuê theo bộ) cho đặt từng món nhưng ghi rõ quy tắc cấp phát.
- Mỗi cụm Loại A cần 1 mẫu "1 chiếc" làm Asset gốc; không tạo bản sao mô hình cho từng chiếc.

## 7. ẢNH SẢN PHẨM THẬT LÀ CHUẨN CAO NHẤT (lệnh 26/11 18:25 – ghi nhớ vĩnh viễn)
**KHI ĐÃ CÓ ẢNH SẢN PHẨM THẬT, TUYỆT ĐỐI KHÔNG ĐƯỢC TỰ THIẾT KẾ LẠI THEO Ý TƯỞNG RIÊNG.**

Đây là việc **dựng lại đúng sản phẩm có sẵn**, không phải việc thiết kế mới.

### 7.1. Phải giữ nguyên theo ảnh
- Hình dáng tổng thể và kết cấu (vòm, chân, khung).
- Màu từng khu vực.
- Số lượng, vị trí và hình dáng từng nhân vật.
- Hoa văn, chữ in thật của mẫu, vị trí bảng tên.
- Tỉ lệ giữa các chi tiết.
- Chất liệu và độ phồng.

### 7.2. Không được
- Thêm hoặc bớt nhân vật, hoa, sao, tên lửa, hành tinh.
- Thay nhân vật bằng khối cầu, trụ, hộp, hay hình hoạt hình sơ sài.
- Dùng ảnh của mẫu này để dựng mẫu khác.
- Trộn chi tiết của nhiều mẫu.

### 7.3. Vật liệu đúng bản chất
- **Đồ hơi:** phồng, bo cong, liền mạch. Mọi phần hơi phải có đường lấy khí; không có khối hơi rời; không có thanh hộp cứng thay cho phần hơi.
- **Thép:** có khung chịu lực.
- **Nhựa:** ra chất nhựa, có độ dày.
- **Gỗ:** mặt phẳng, có cạnh, liên kết đúng.
- **Bạt, lưới:** mềm, phủ, rũ hoặc căng đúng thực tế.
- Trang trí may hoặc dán lên thân không mặc định là một khoang khí riêng.

### 7.4. Cách dựng khi hình học cơ bản không đủ
Không hạ chất lượng để giữ hàm dựng cũ. Dùng phương pháp phù hợp hơn:
- **Ảnh chiếu + phồng theo bóng ảnh** (`udxRelief`, công cụ ở `tools/relief/`). Dùng cho đồ hơi dạng tấm như cổng chào, tường, bảng; hiện đã dùng cho cổng chào. Cách làm:
  - tách đúng phần đạo cụ khỏi nền ảnh;
  - phồng theo khoảng cách tới mép, từng mảng màu phồng riêng như hàng may thật;
  - chiếu đúng ảnh gốc lên mặt trước. Mặt sau dùng ảnh góc sau; nếu chưa có ảnh góc sau thì mặt sau trơn theo mảng màu, không lật ngược ảnh trước.
- **Lưới tạc, curve/surface, GLB/glTF:** khi cần hình khối 3D thật (thú hơi, ngựa, cầu trượt…).

### 7.5. Bắt buộc so ảnh trước khi duyệt
Với từng mẫu, làm tờ so sánh gồm:
1. ảnh gốc;
2. render cùng góc;
3. bộ 6 góc;
4. số đo tự động: IoU bóng ≥ 0,93 và ΔE màu trung vị ≤ 15. Công cụ: `tools/relief/compare.py`; tờ so sánh lưu ở `audit/cong-anh-that-1900/`.

Sau đó tự soi bằng mắt:
- bố cục, từng chi tiết, màu, tỉ lệ;
- vị trí nhân vật, cấu tạo;
- ghi rõ chỗ lệch.

Mẫu còn khác rõ thì không được duyệt: giữ `NEEDS_REWORK` và ghi lý do. Ví dụ: cổng cầu vồng xoắn vì ảnh nguồn chụp chéo.

### 7.6. Chống đổi ngầm mẫu đã đạt
- Dữ liệu của mẫu đã đối chiếu có dấu vân tay trong `quality/golden-assets/`.
- Test t44 chặn mọi thay đổi chưa so lại ảnh.
- Mỗi khi sửa mã dựng 3D phải chạy lại `python3 quality/gate.py`.

### 7.7. Mẫu sai và mẫu trùng
- **Mẫu sai hình:** thay hẳn, kể cả bản `__v1`/`__v2` của dự án cũ, để tải lại dự án là thấy bản đúng.
- **Mẫu trùng:** giữ mẫu đúng nhất. Mẫu còn lại ẩn khỏi kho, nhưng dự án cũ vẫn mở được.

### 7.8. Bối cảnh ảnh và bản quyền
- Chỉ dựng phần thuộc đạo cụ. Bỏ nền sân, cây, người, xe, dây điện, watermark, số điện thoại.
- Chữ là thành phần thật của mẫu thì giữ.
- Nhân vật in trên chính sản phẩm của anh (ảnh anh gửi) được chiếu theo ảnh.
- Nhân vật thương hiệu nổi tiếng (Pikachu, Angry Birds, Disney…) không bao giờ dựng hay in lại.

## 8. QUY TẮC THEO VẬT LIỆU (MASTER PROMPT 19:17)
| Vật liệu | Hình học bắt buộc | Không được |
|---|---|---|
| PVC bơm hơi | Phồng, bo cong, căng khí. Mép là đường hàn hoặc may. Mọi khoang nối thông khí hoặc có van riêng. Có quạt hoặc van ở vị trí thật. | Hộp cạnh vuông; trụ đầu phẳng; khối hơi rời không có đường lấy khí |
| Vải, bạt, lưới | Có độ dày mỏng. Rủ hoặc căng theo điểm buộc. Lưới thấy xuyên. | Tấm cứng phẳng như gỗ |
| Nhựa cứng / dẻo | Thành dày 2–5 mm. Có gân và bo góc đúc khuôn. | Chất liệu mờ như vải |
| Gỗ, tre, nứa | Mặt phẳng, cạnh rõ. Vân gỗ. Liên kết bằng mộng, đinh hoặc bu lông. | Bo phồng như đồ hơi |
| Sắt, thép, nhôm, inox | Tiết diện ống hoặc hộp đúng cỡ. Có chân đế, mối hàn, bát nối. | Cột lơ lửng; thanh không có điểm đỡ |
| Cao su, xốp | Mềm, bo cạnh lớn. Màu mờ. | Bóng loáng như nhựa |
| Dây thừng, dây dù, dây đai | Có điểm neo hai đầu. Căng thẳng hoặc chùng có độ võng. | Dây lơ lửng không có neo |

### 8b. Vẻ ngoài chất liệu khi dựng (đợt 38 – anh 10/12 22:01–22:03: "nhìn chất liệu bạt PVC để biết độ xù xì… khi vẽ thì tuân thủ đúng chất liệu")
Ảnh bạt PVC thật anh gửi: mặt **bán bóng (satin)**, có **vân dệt chéo** của lớp sợi polyester dưới lớp PVC, đồ hơi căng có **gợn nhẹ**; không bóng loáng như nhựa, không mờ như giấy.

| Chất liệu | Hàm vật liệu phải dùng khi dựng | Vẻ ngoài khi dựng (lớp `udxMatFor`, đợt 38) |
|---|---|---|
| Bạt PVC bơm hơi, bạt PVC in | `VINYL(màu)` | độ nhám 0,56; vân dệt chéo ~3,5 mm (thấy khi nhìn gần ≤ 2 m) + sần lớp phủ ~1,2 cm + gợn căng ~30 cm, tính theo kích thước thật (không theo UV) |
| Nhựa cứng / dẻo | `PLASTIC(màu)` | giữ nguyên (độ nhám 0,5) |
| Cao su, xốp, EVA | `RUBBER(màu)` | giữ nguyên (độ nhám 0,88, mờ) |
| Sắt sơn, inox, nhôm | `METALP(màu)` / `MET` | giữ nguyên |
| Vải, cờ, lưới, rèm | `mat(màu)` trong mẫu có tên vải / cờ / lưới / rèm | độ nhám ≥ 0,9, ít phản chiếu |
| Ảnh in (backdrop, bạt in thiết kế của anh) | `MeshBasicMaterial`, `toneMapped:false` | không đụng – giữ đúng màu tệp |

- Mẫu mới: chọn đúng hàm vật liệu theo bảng; **không** dùng `mat()` chung chung cho thân đồ hơi. Mẫu cũ dựng bằng `mat()` (độ nhám 0,6–0,85) trong đồ hơi (có hệ khí `userData.air` hoặc tên có "hơi") được lớp đợt 38 coi là bạt PVC.
- Không ghi chữ, logo vào chất liệu (KD-006). Không đổi hình khối, kích thước, Asset ID.

## 9. CHỈNH SỬA ĐỐI TƯỢNG (bắt buộc cho mọi đạo cụ mới)
Mỗi đạo cụ đặt trên sân phải làm được các thao tác sau:
- Chọn; kéo; xoay bằng vòng xoay hoặc nhập số; bắt góc 15°.
- Đổi cỡ, đổi màu, nhân bản.
- Ẩn/hiện, khoá, xoá.
- Nhóm/bỏ nhóm; Undo/Redo.

Bộ nhiều món: thêm cả bộ thì mỗi món đúng loại và tách riêng (t45).

Vật cảnh nền (cây, nhà, dừa, ghế, đèn): chọn, xoá, khôi phục được; lưu trong dự án (t46).

## 10. NHẬP ASSET MỚI – QUY TRÌNH
1. Gom đủ ảnh của đúng sản phẩm. Ảnh AI nhiều góc chỉ để tham khảo.
2. Xác định vật liệu (mục 8) và nguyên lý vận hành.
3. Dựng đúng ảnh:
   - đồ hơi dạng tấm: `udxRelief`;
   - còn lại: dựng hình khối hoặc lưới GLB.
4. Đếm chi tiết so với ảnh (KD-016).
5. Làm tờ so sánh ảnh gốc ↔ render cùng góc + 6 góc.
6. Khai báo hệ khí (đồ hơi) hoặc `kind:'rigid'`.
7. Thêm `UDX_QA` với `ref` và `dims`.
8. Mẫu nhiều món: khai báo `UDX_COLL` với `piece` của từng món.
9. Cập nhật golden và chạy `quality/gate.py`.

## 11. ĐỊA ĐIỂM TỪ ẢNH / BẢN VẼ MẶT BẰNG (26/11 20:01 + 20:18)
- Ảnh vệ tinh / drone / hiện trường / bản vẽ → **căn tỷ lệ thật bằng cạnh đo** (≥ 2 cạnh khác hướng, sai số ≤ 3% mới là "Đã xác minh"). Không có số đo → trạng thái **"Chưa xác minh kích thước"**, mọi con số ghi "ƯỚC TÍNH".
- **Không được chỉ dán ảnh làm nền rồi gọi là 3D**: nhà → khối đùn có mái lấy vân đúng chỗ trên ảnh; cây → cây 3D; nền dưới nhà/cây được "dọn" để xoá vật thì thấy mặt đất; bản vẽ → nền trơn + khu vực theo màu bản vẽ (không dán chữ, số đo của bản vẽ lên nền 3D).
- Mỗi vùng là một đối tượng riêng (chọn, kéo, xoay, đổi cỡ, đổi màu, ẩn, xoá, nhân bản, nhóm, hoàn tác).
- **"Ẩn trong phối cảnh" ≠ "Đề xuất tháo dỡ / di dời"**: vật ẩn vẫn là vật thật (vẫn tính cảnh báo đè/sát); vật đề xuất tháo dỡ bị bỏ khỏi phối cảnh thiết kế và khỏi cảnh báo, hiện nét đứt đỏ trên mặt bằng.
- Nhận diện tự động = đề xuất (dấu "?"), người dùng duyệt. Chiều cao chưa đo = "tham khảo".
- Ảnh từ Google Maps/Earth: chỉ thử nội bộ, ghi nguồn trong dữ liệu (KD-021).
- Khối bản vẽ → đạo cụ: chỉ gán mẫu trong kho; khối chưa có mẫu phù hợp **giữ nguyên là khối đúng kích thước**, không thay bằng mẫu khác hình; mẫu lệch kích thước > 25% bị cảnh báo (KD-020).

## 12. KHO CHÍNH THỨC (26/11 20:30)
- Chỉ mẫu đã **đặt cạnh ảnh gốc cùng góc và khớp** (tờ so sánh + IoU/ΔE đạt) mới ở kho chính thức: hiện 13 mẫu (8 cổng hơi + 4 ki bowling + bộ 4 ki).
- 37 mẫu duyệt theo luật cũ gắn cờ `recheck` (ẩn khỏi kho chính thức, dự án cũ dựng y nguyên); 468 mẫu chưa đối chiếu đã ẩn từ 19:36. Làm lại theo đợt, đạt mới bỏ cờ.
- Quyết định duyệt thủ công từ các đợt rà kho ghi ở `UDX_QA.userApproved` và `approvedBatch`. `AUTO_APPROVED_*` dành cho mẫu có hồ sơ thực đạt quality gate. Đưa mẫu vào kho chính thức cần thêm đối chiếu ảnh cùng góc đạt ngưỡng trong `UDX_PHOTO_VERIFIED`.

## 13. SMART BACKDROP (26/11 22:20)
- Quy trình: Kho → "Backdrop thông minh" → chọn khung (10 loại) → THAY THIẾT KẾ BACKDROP → Fit / Fill / Crop / Stretch / khung theo tỷ lệ ảnh → đặt → xuất ảnh.
- Ảnh gốc lưu NGUYÊN TỆP (không nén lại), ảnh xem trước nhỏ tách riêng. SVG vẽ lại tới 8192 px. Texture: mipmap + lọc dị hướng + sRGB; mặt in MeshBasic không tone-map → đúng màu tệp.
- Không méo chữ/logo: tỷ lệ giữ bằng UV + kích thước mặt in; Stretch phải cảnh báo và người dùng xác nhận.
- Mỗi backdrop: Asset ID riêng; nhân bản / dán = Asset ID mới; mỗi mặt ghim (thiết kế, phiên bản) → thay ảnh backdrop này không đổi backdrop khác.
- Cảnh báo độ phân giải in: ≥ 60 dpi đạt xem gần; 25–60 đạt xem ≥ 2–3 m; 12–25 chỉ xem xa; < 12 KHÔNG đủ.
- Tách lớp tự động = ĐỀ XUẤT (vùng khác màu nền), người dùng bỏ/sửa được; không tuyên bố là khối 3D chính xác.

## 14. KHO: TÊN, TÌM KIẾM, LỌC (26/11 22:23–22:24)
- Tên thư viện ≠ tên món trong dự án. Đổi tên không đổi Asset ID / GLB / ảnh / dự án cũ. Lưu lịch sử, khôi phục được.
- Quyền (trên máy): Quản lý kho đổi tên thư viện; Biên tập dự án đổi tên món; Chỉ xem không sửa. Phân quyền theo tài khoản thật cần máy chủ (KD-024).
- Không thêm từ khoá sai sản phẩm để tăng kết quả.

## 15. CHỌN NHIỀU / NHÓM (26/11 22:31 + 22:48)
- Chọn nhiều là tạm; nhóm lưu trong dự án. Bỏ nhóm giữ nguyên toạ độ, góc, kích thước, màu.
- Bản sao giữ vị trí tương đối, dịch 1–1,5 m, được chọn sẵn. Đổi tỷ lệ cụm có kích thước kỹ thuật cố định → cảnh báo trước.
