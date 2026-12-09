# Tối ưu hiệu năng UDIKA Event Studio – bản để duyệt

Ngày: 25/11/2026. Làm theo tài liệu "UDIKA Studio – Chẩn đoán tải trang và dựng cảnh chậm" và yêu cầu nghiệm thu kèm theo.

**Bản này chưa được đưa lên studio.udika.com.vn.** Lập trình viên duyệt bằng `changes/index-perf.diff`, chạy test, rồi mới triển khai (mục 6).

- Bản gốc: SHA-256 bắt đầu bằng `413aaf821b1c…` (bản đang chạy trên studio.udika.com.vn).
- Bản mới: `index.html`, SHA-256 bắt đầu bằng `9b7553623ba3…` (đã gồm đợt sửa 2–8, mục 7–13, và đợt kiểm định kho 3D 25/11 – xem docs/10).
- Tìm chữ `PERF` trong mã để thấy mọi chỗ đã sửa.

## 1. Số đo trước / sau (máy thật)

**Điều kiện đo**
- Máy: Windows, card đồ họa Intel UHD Graphics 630.
- Trình duyệt: trình duyệt tích hợp của ứng dụng Claude (nhân Chromium).
- Khung 3D 720 × 673 px, tỉ lệ điểm ảnh 1.
- Dữ liệu: **bản sao tạm** của dự án bãi biển `bv73hff0e`. Dự án có 29 đạo cụ đặt tự do cùng cổng, khu tập kết và trạm. Trong lúc đo, việc ghi kho được tắt; sau khi đo, bản sao đã được xoá.
- "Trước" là mã đang chạy trên studio.udika.com.vn.
- "Sau" là các hàm dựng cảnh và lưu của bản mới, nạp vào cùng trang đó, cùng máy, cùng dữ liệu.

**Cách tính thời gian:** từ lúc thao tác đến khi khung hình kế tiếp vẽ xong trên card đồ họa. Có chờ card đồ họa vẽ xong hẳn, không chỉ tính thời gian máy tính lệnh.

| Thao tác | Trước: lượt dựng · thời gian | Sau: lượt dựng · thời gian |
|---|---|---|
| Đổi góc nhìn (trên xuống rồi về 3D) | 3 lượt dựng toàn cảnh · 1.093 ms | **0** · 6 ms |
| Tích "đã chuẩn bị" | 1 toàn cảnh · 561 ms | **0** · 20 ms |
| Sửa ghi chú + ngày tổ chức | 1 toàn cảnh · 592 ms | **0** · 7 ms |
| Đổi tên chương trình | 1 toàn cảnh · 580 ms | 1 một phần (giữ nền) · 244 ms |
| Kéo 1 đạo cụ | 1 toàn cảnh · 575 ms | 1 một phần (chỉ đạo cụ đó) · 67 ms |
| Đổi màu 1 đạo cụ | 1 toàn cảnh · 581 ms | 1 một phần · 17 ms |
| Thêm đạo cụ từ kho | 1 toàn cảnh · 682 ms | 1 một phần · 33 ms |
| Nhân bản đạo cụ | 1 toàn cảnh · 574 ms | 1 một phần · 13 ms |
| Xoá đạo cụ | 1 toàn cảnh · 596 ms | 1 một phần · 17 ms |
| Đổi số đội | 1 toàn cảnh · 560 ms | 1 một phần (dựng lại trạm, khu tập kết) · 318 ms |
| Số geometry/texture trước và sau 20 lượt kéo liên tiếp | 359/25 → 360/28 | 360/27 → 361/28 (ổn định) |

Đổi tên chương trình và đổi số đội vẫn còn khoảng 0,25–0,3 giây:
- **Đổi tên:** một số mẫu in tên chương trình lên mô hình (cổng hơi, backdrop, băng rôn), nên các đạo cụ đặt tự do được dựng lại. Nền và cây được giữ.
- **Đổi số đội:** trạm game và khu tập kết phải dựng lại.

Cả hai thao tác ít khi dùng. Ô tên chỉ lưu khi rời ô, không lưu theo từng phím gõ.

**Chưa đo được trên máy thật:**
- **FPS và vòng vẽ theo nhu cầu:** ô trình duyệt dùng để đo bị ẩn, nên trình duyệt không chạy `requestAnimationFrame`. Thời gian vẽ một khung đo riêng được 7–8 ms khi không tính lại bóng, 14–20 ms khi có tính lại bóng.
- **Kho đạo cụ:** cũng vì ô bị ẩn, nên chưa đo được bản cũ và bản mới mất bao lâu để hiện ảnh nhỏ.
- **Thời gian mở trang sau khi tách `app.<hash>.js`:** cần triển khai thử mới đo được. Bản đang chạy hiện mất khoảng 3,45 giây tới DOMContentLoaded ở lần mở đầu (chờ CDN), khoảng 1,0 giây khi mở lại.

Sau khi triển khai, mở `?perf=1` để xem các số này ngay trên máy dùng thật (mục 5).

## 2. Kiểm thử chức năng (tự động, `tests/t27.py`)

Chạy trên Chrome không giao diện, dùng Three.js giả (không có card đồ họa). Kết quả: **19/19 đạt.**

- Đổi góc nhìn: 0 lượt dựng.
- Tích checklist, ghi chú, ngày: 0 lượt dựng.
- `commit(false)`: không yêu cầu dựng.
- Đổi tên chương trình: không dựng toàn cảnh, giữ nền.
- Kéo một đạo cụ: chỉ dựng lại đạo cụ đó; giữ nền và nhóm trạm.
- Đổi màu một đạo cụ: chỉ dựng lại đạo cụ đó.
- Thêm từ kho: chỉ dựng đạo cụ mới.
- Nhân bản: cảnh có thêm 1 vật.
- Xoá: vật biến khỏi cảnh.
- Đổi số đội: dựng lại nhóm trạm và khu tập kết, giữ nền.
- Đổi kích thước sân: dựng lại nền, không dựng toàn cảnh.
- Mỗi dự án lưu một khoá riêng trong bộ nhớ máy.
- Tải lại trang: vị trí, màu, số lượng và tên đã lưu còn nguyên.
- Khởi động: đúng 1 lượt dựng toàn cảnh.
- Mở kho 477 thẻ: chỉ dựng ảnh cho 15 thẻ đang nhìn thấy.
- Đổi tab: hàng đợi ảnh cũ bị huỷ.
- Mở lại kho: không dựng lại ảnh.
- Tải lại trang: ảnh nhỏ lấy từ cache bền (15 ảnh, 0 ảnh dựng mới).
- Không có lỗi JavaScript.

Các test cũ vẫn đạt:
- `t25`: xoá trạm, chế độ 2D, sao lưu.
- `t26`: tự nạp `udika-data.json`, kể cả bản `dist/` sau khi tách file.
- `t19`: dựng đủ 457 mẫu, không mẫu nào lỗi.

**Phải kiểm tay trên máy có card đồ họa trước khi triển khai:**
- Xuất ảnh phối cảnh: có bóng đổ, đúng màu, đúng số lượng.
- Xuất GLB.
- Chế độ gala ban đêm, đèn quay.
- Cảnh biển có sóng chuyển động.
- Mẫu GLB tự nhập.
- Cửa sổ xem trước một đạo cụ.
- Kéo bằng cảm ứng.

## 3. Danh sách thay đổi theo nhóm

### B. Tách lưu dữ liệu khỏi dựng cảnh
- `save()` không còn gọi `scheduleBuild()` vô điều kiện.
  - Hàm so **chữ ký cảnh** (`sceneSig`): dữ liệu dự án bỏ đi các trường không hiện trên cảnh, gồm checklist, ghi chú, người phụ trách, quy cách, đơn vị, ngày, địa điểm, giờ.
  - Chữ ký không đổi thì không dựng.
  - Mọi đường thêm, xoá, nhân bản, đổi cỡ vẫn cập nhật cảnh, vì chúng làm đổi chữ ký. Không đường nào bị bỏ sót do xoá lời gọi máy móc.
- `save(false)` và `commit(false)` chỉ lưu, không đụng tới cảnh.
- `camPreset()` chỉ lưu trạng thái giao diện và cập nhật camera, không lưu dự án.
- `scheduleBuild(true)` là dựng một phần, `scheduleBuild()` là dựng toàn cảnh. Đã rà lại từng nơi gọi:
  - **Dựng một phần:** chọn hoặc bỏ chọn, Esc, ngày/đêm, đổi dự án, hiện tên, lưới, đồng bộ từ máy khác, tạo hoặc xoá dự án, xuất GLB xong.
  - **Chỉ làm mới cảnh nền** (`invalidateEnv`): HDR, vân thật, giờ trong ngày làm đổi HDR.
  - **Chỉ dựng lại đạo cụ dùng mô hình vừa tải xong** (`bumpModel`, gom trong 120 ms): mô hình GLB, ảnh cổng trang trí.
  - **Vẫn dựng toàn cảnh** (ít khi xảy ra): bật/tắt cảnh thật, sửa thẻ kích thước, đổi danh sách mẫu tự nhập.
- Bộ nhớ đệm khi dựng:
  - **Cảnh nền** (`ENVC`): khoá theo kích thước sân, loại cảnh, mặt sân, ngày/đêm, mốc HDR theo giờ, bật/tắt cảnh thật.
  - **Nhóm lưới, cổng, khu tập kết, trạm, sân khấu, bàn tiệc** (`GRPC`): khoá theo dữ liệu liên quan; đạo cụ đặt tự do không nằm trong khoá.
  - **Từng đạo cụ** (`PCACHE`): khoá theo mẫu, màu, vị trí từng cái, số lượng, tên, trạng thái chọn, tên chương trình, phiên bản mô hình.
- Khởi động: bỏ chuỗi dựng lặp `build → camPreset → save → scheduleBuild`. Khi phông chữ tải xong, chỉ dựng lại nếu lượt dựng trước chạy lúc phông chưa có.
- Đếm lượt dựng ở `window.UDIKA_PERF`: số lượt dựng toàn cảnh, số lượt dựng một phần, 30 lượt gần nhất kèm thời gian và phần được giữ lại.
- Khi WebGL không khởi tạo được: hiện hướng dẫn dễ hiểu. Các tab dữ liệu vẫn dùng được.

### C. Kho đạo cụ
- Ảnh nhỏ được lấy theo thứ tự:
  1. Bộ nhớ trong phiên.
  2. **Ảnh dựng sẵn** `thumbs/manifest.json`.
  3. **Cache bền IndexedDB** `udika_thumbs`.
  4. Dựng tại máy, rồi lưu vào cache bền.
- Mỗi ảnh có khoá phiên bản, tính từ mã dựng của mô hình (mẫu có sẵn) hoặc từ nội dung mẫu tự nhập. Mô hình đổi thì ảnh cũ tự bị bỏ.
- Ảnh nhỏ được dựng với tên trung tính "TÊN SỰ KIỆN", để không lẫn tên chương trình của dự án khác.
- Những mẫu phụ thuộc ảnh thật tải sau chỉ giữ ảnh trong phiên, không lưu bền.
- Chỉ xử lý thẻ trong vùng nhìn cộng 300 px đệm (`IntersectionObserver`).
  - Mỗi nhịp rảnh chỉ dựng một ảnh.
  - Đang kéo hoặc xoay cảnh chính thì tạm dừng.
  - Vẽ lại bảng, đổi tab hoặc đổi bộ lọc thì huỷ hàng đợi cũ.
  - Một mẫu không bao giờ nằm trong hàng đợi hai lần.
- Mô hình tải xong chỉ làm mới đúng ảnh của mô hình đó.
- **Công cụ dựng sẵn ảnh:** mở trang với `?makethumbs=1`, đợi tải `udika-thumbs.zip`, rồi giải nén thư mục `thumbs/` vào cạnh `index.html` (mục 6).

### D. Tải và lưu
- Bộ nhớ máy lưu **mỗi dự án một khoá** (`teamstage_projects_v2:p:<id>`) cộng một khoá danh sách.
  - Chỉ ghi dự án có `updatedAt` thay đổi.
  - Gom ghi 300 ms, và ghi ngay khi đóng hoặc ẩn trang.
  - Bản cũ (một khoá chứa mọi dự án) vẫn đọc được và tự chuyển sang cách mới.
- Báo trạng thái lưu: thêm "⚠ Bộ nhớ máy đầy, chưa lưu được trên máy". Kho chung vẫn báo đang lưu, đã lưu hoặc lỗi như cũ.
- `loadGLB()`:
  - Giữ buffer đã có trước khi chuyển sang trạng thái đang tải.
  - Mỗi mô hình chỉ một promise.
  - Nhiều mô hình tải xong gần nhau thì gộp thành một lượt cập nhật.
- Kho cục bộ IndexedDB (khi chạy ngoài claude.ai):
  - Không đọc toàn bộ kho lúc mở trang. Mỗi collection chỉ đọc khi có nơi theo dõi.
  - File mô hình đọc từng bản ghi khi cần.
  - Nhập `udika-data.json` và file sao lưu theo lô (một giao dịch mỗi 200 bản ghi), có báo tiến độ.
- `tools/build.py` tách JavaScript ứng dụng thành `dist/app.<hash>.js` cho trình duyệt cache dài hạn.
  - `index.html` còn khoảng 16 KB.
  - Thứ tự tải giữ nguyên: Three.js chạy trước ứng dụng.
  - Có tải trước (`preload`) song song.
- Gzip đã bật sẵn trên máy chủ từ trước, không tính là thay đổi mới.

### E. Chất lượng hiển thị và tài nguyên
- **Vẽ theo nhu cầu:**
  - Đang thao tác: vẽ mỗi khung.
  - Cảnh có sóng biển hoặc đèn quay: 30 hình/giây.
  - Đứng yên: 1 hình/giây.
  - Khung 3D bị cửa sổ khác che, hoặc đang xem chỉ 2D: không vẽ.
- **Bóng đổ:** chỉ tính lại khi vật hoặc ánh sáng đổi; khi đang kéo, tối đa 5 lần/giây; dừng tay thì tính ngay.
- **Đang thao tác mà máy vẽ chậm** (trên 40 ms một khung): tạm giảm độ phân giải dựng còn 70%, dừng tay thì khôi phục. Hình dáng, vị trí, màu và số lượng không đổi.
- **Xuất ảnh:**
  - Chờ mô hình, HDR, vân thật và phông chữ tải xong (tối đa 8 giây).
  - Khôi phục độ phân giải đầy đủ, dùng bóng đổ 4096 và tính lại bóng ngay trước khi chụp.
  - Chụp xong thì trả về cấu hình làm việc.
- **Cửa sổ xem trước:** tự xoay thì vẽ 30 hình/giây; không tự xoay thì chỉ vẽ khi có thao tác; đóng cửa sổ thì dừng vòng vẽ (đã có từ trước).
- **Giải phóng tài nguyên:** cảnh cũ được giữ tới sau lần vẽ kế tiếp. Sau đó chỉ giải phóng geometry, vật liệu và texture không còn được dùng trong cảnh.
  - Áp dụng cho đủ các loại map: map, normal, roughness, metalness, ao, emissive, alpha, bump, displacement, light.
  - Tôn trọng cờ `keep`.
  - Không giải phóng `envMap` dùng chung.

## 4. Giới hạn còn lại

- Chưa đo FPS và độ mượt của kho đạo cụ trên máy thật (mục 1).
- Chưa có thư mục `thumbs/` dựng sẵn. Phải chạy `?makethumbs=1` trên một máy có card đồ họa, vì môi trường của tôi không có card đồ họa. Khi chưa có `thumbs/`, ảnh được dựng dần tại máy người dùng và lưu bền cho các lần sau.
- Three.js vẫn tải từ CDN. Nên tự lưu `three.min.js` trên cùng máy chủ và đổi đường dẫn trong `index.html`.
- Chưa tách mã thành nhiều module nạp theo nhu cầu. Mã dựng 457 mẫu vẫn nằm trong một file, nay đã cache được.
- Kéo một đạo cụ vẫn đi qua một lượt dựng một phần (khoảng 13–70 ms), chưa sửa trực tiếp vật trong cảnh. Đổi tên và đổi số đội còn khoảng 0,25–0,3 giây.
- Chạy trong claude.ai (artifact): IndexedDB có thể không dùng được. Khi đó ảnh nhỏ chỉ giữ trong phiên. Link UDIKA Event Studio đang ở chế độ công khai nên chưa cập nhật được bản này.

## 5. Tự đo sau khi triển khai

Mở `https://studio.udika.com.vn/?perf=1`. Góc trái dưới sẽ hiện:
- số khung vẽ mỗi giây, và có đang giảm độ phân giải hay không;
- số lượt dựng toàn cảnh và dựng một phần;
- lượt dựng gần nhất mất bao nhiêu ms, giữ lại nền, trạm và đạo cụ nào;
- số geometry, texture và lệnh vẽ;
- số ảnh nhỏ đã dựng và số ảnh lấy từ cache.

Lặp lại các thao tác ở mục 1 trên cùng máy và cùng dự án để so.

## 6. Các bước triển khai (lập trình viên)

1. Xem thay đổi: `changes/index-perf.diff`.
2. Chạy test (cần Playwright và Chrome):
   ```
   python3 tests/t27.py
   python3 tests/t25.py
   python3 tests/t26.py
   python3 tests/t19.py udika ud_
   python3 tests/t28.py
   python3 tests/t29.py
   python3 tests/t30.py
   python3 tests/t31.py
   python3 tests/t32.py
   ```
   Đặt `CHROME=/đường/dẫn/chrome` nếu cần.
3. Kiểm tay các mục còn lại ở cuối mục 2 trên một máy Windows có card đồ họa.
4. Đóng gói: `python3 tools/build.py`. Lệnh tạo `dist/` gồm `index.html`, `app.<hash>.js`, `udika-data.json`, `_headers`.
5. Header cache. Với nginx:
   ```nginx
   location = /index.html { add_header Cache-Control "no-cache"; }
   location ~* ^/app\.[0-9a-f]{10}\.js$ { add_header Cache-Control "public, max-age=31536000, immutable"; }
   location /thumbs/ { add_header Cache-Control "public, max-age=604800"; }
   ```
6. Đưa `dist/` lên máy chủ **thử** trước, mở `?perf=1` và kiểm lại.
7. Dựng sẵn ảnh nhỏ:
   1. Mở trang thử với `?makethumbs=1` và đợi tải về `udika-thumbs.zip`.
   2. Giải nén thư mục `thumbs/` vào cạnh `index.html` của bản nguồn.
   3. Chạy lại `tools/build.py`.
   4. Làm lại sau mỗi lần sửa mẫu. Không làm lại thì mẫu đã sửa sẽ tự dựng ảnh tại máy người dùng.
8. Lên production sau khi chủ sản phẩm duyệt.

## 7. Đợt sửa 2 (25/11, sau báo cáo kiểm tra bản tối ưu)

### 7.1 Lỗi trong báo cáo kiểm tra

| Lỗi | Đã sửa | Kiểm tra (`tests/t28.py`) |
|---|---|---|
| A. Sao lưu ngay sau khi sửa lấy dữ liệu cũ | Sao lưu ghi ngay mọi thay đổi đang chờ, đợi ghi xong (tối đa 10 giây). Dự án lấy từ dữ liệu đang mở. Nếu ghi lỗi thì hỏi người dùng trước khi vẫn tải file | Đổi tên rồi bấm sao lưu ngay: file có tên mới ✓ |
| B. Không có WebGL: mặt bằng 2D trống, PNG trong suốt | 2D vẽ từ dữ liệu khi không có 3D (đạo cụ đặt tự do theo kích thước mẫu × tỉ lệ, và trạm game). Xuất PNG kiểm tra ảnh có nét vẽ, nếu trống thì báo lỗi, không tạo file | Giả lập WebGL lỗi: 2D có 29 vật, PNG có nội dung ✓ |
| C. Ghi kho lỗi vẫn coi là thành công | Kho cục bộ chỉ báo thành công khi giao dịch IndexedDB hoàn tất; lỗi hoặc huỷ thì báo lỗi lại cho nơi gọi. Bộ nhớ tạm chỉ cập nhật sau khi ghi xong. Trạng thái hiện "⚠ Lỗi lưu, đang thử lại", hết lỗi thì tự ghi lại | Giả lập huỷ giao dịch: báo lỗi, không có bản ghi ảo, sau đó ghi lại thành công ✓ |
| Xuất ảnh chưa chờ đủ tài nguyên | Theo dõi mô hình GLB, HDR, vân thật, phông chữ, texture qua bộ tải Three.js, ảnh cổng/billboard và cảnh đang cập nhật. Chờ quá 8 giây hoặc có tài nguyên lỗi thì báo rõ tên thứ còn thiếu | Đọc mã, chưa kiểm trên máy có card đồ họa |
| Cây GLB tải xong nhưng cache nền chưa cập nhật | Cây/bụi thật tải xong thì làm mới cảnh nền và mẫu "cây" | Đọc mã |
| Vật liệu riêng (đổi màu) trên mô hình GLB không được giải phóng | Vật liệu đổi màu được đánh dấu là vật liệu riêng và được dọn khi không còn dùng. Tài nguyên dùng chung của GLB vẫn giữ | Đọc mã |
| Danh sách dự án ghi lỗi rồi không ghi lại | Danh sách chỉ đánh dấu đã ghi sau khi ghi thành công | Giả lập ghi lỗi một lần: lần sau ghi lại đúng ✓ |
| Ảnh nhỏ cũ trả về chậm ghi đè ảnh mới | Sau mỗi bước chờ, kiểm tra lại phiên bản mô hình; không ghi đè ảnh đã có | Đọc mã |
| Test báo "đạt" dù có mục lỗi | Mọi test trả mã thoát 1 khi có mục không đạt | Cố ý làm 1 mục lỗi: mã thoát 1 ✓ |
| alert/confirm bị claude.ai chặn (sao lưu, khôi phục) | Thay bằng hộp thoại trong ứng dụng | `t28` dùng hộp thoại mới ✓ |

### 7.2 Phối cảnh nhẹ hơn (đo trên máy thật, Intel UHD 630)

Phần nặng nhất là **cây cảnh**. Cụ thể:
- Bãi biển resort: 3.556 cây, khoảng 4,1 triệu tam giác.
- Công viên: cây EZ-Tree 20–28 nghìn tam giác mỗi cây, cộng khoảng 150 bụi cây 5–18 nghìn tam giác mỗi bụi.
- Thành phố: 2.500–4.500 khối vẽ riêng lẻ.

Đã sửa:
- **Cây gần sân** (trong bán kính nửa đường chéo sân + 22 m): bản đầy đủ, có đổ bóng.
- **Cây xa:** bản nhẹ, cùng loài, cùng dáng, cùng chiều cao. Ít cụm lá hơn nhưng cụm to hơn để tán vẫn kín, thân ít đốt hơn, không đổ bóng (vì nằm ngoài vùng bóng của sân).
- **Cây EZ-Tree:** 3 mức. Đầy đủ cho đạo cụ "cây" xem cận; vừa cho cây gần sân (khoảng 55–60% số tam giác); nhẹ cho cây xa (khoảng 35%).
- **Bụi thấp:** dùng bản nhẹ, không đổ bóng, thưa đi khoảng 30%.
- **Gộp khối tĩnh cùng vật liệu của cảnh xung quanh** (nhà, cột, hàng rào…): công viên từ 4.125 xuống 86 lệnh vẽ, thành phố từ 2.519 xuống 429.
- **Tài nguyên cây dùng chung** không còn bị giải phóng và nạp lại mỗi lần dựng.

Số đo cảnh xung quanh, sân 95 × 42 m, có tính lại bóng mỗi khung:

| Cảnh | Trước | Sau |
|---|---|---|
| Bãi biển resort | 125 ms · 4,1 triệu tam giác | 42–72 ms · 2,1 triệu |
| Biển thành phố | 52 ms · 1,8 triệu | 32 ms · 1,1 triệu |
| Biển hoang sơ | 54 ms · 1,1 triệu | 34 ms · 0,6 triệu |
| Cỏ ven hồ | 39 ms · 1,1 triệu | 15–28 ms · 0,4 triệu |
| Công viên (cây EZ thật) | 115 ms · 4,9 triệu (đo khi cây đã tải xong) | 66 ms; chỉ 30–33 ms khi không tính lại bóng (khi đứng yên hoặc xoay camera) · 2,6 triệu |
| Bãi biển thường | 14 ms | 4 ms |

Bản mới chỉ tính lại bóng khi có thay đổi, nên khi xoay hay xem cảnh, thời gian mỗi khung gần với số "không tính lại bóng". Công viên vẫn là cảnh nặng nhất, do lá cây trong suốt vẽ chồng nhiều lớp.

### 7.3 Lỗi thường gặp ở phần mềm thiết kế, đã bổ sung

- **Hoàn tác / làm lại:** Ctrl+Z, Ctrl+Y và nút ↶ ↷ trên thanh 3D. Giữ 60 bước; thao tác kéo liên tục gộp thành 1 bước. Kiểm tra trong `t27` ✓
- **Card đồ họa khởi động lại** (máy ngủ dậy, đổi card): báo đang khôi phục rồi tự dựng lại cảnh, không để màn đen.
- **Đóng trang khi còn thay đổi chưa ghi lên kho chung:** trình duyệt hỏi lại.
- **Nhập mô hình quá nặng** (trên 150 nghìn tam giác): cảnh báo và hướng dẫn giảm. Giới hạn 8 MB đã có sẵn.
- **Kéo một trạm game:** chỉ dựng lại trạm đó, các trạm khác giữ nguyên. Kiểm tra trong `t27` ✓
- **Đổi tên chương trình:** chỉ dựng lại những mẫu in tên lên mô hình (cổng hơi in chữ, backdrop, băng rôn…).
- **Dự án nhẹ hơn:** số thập phân được làm gọn (vị trí 0,01 m; tỉ lệ và góc 4 chữ số). Tab Dự án hiện dung lượng dự án đang mở và tổng dữ liệu trên trình duyệt.
- **Bảng số đo:** mở bằng Ctrl+Shift+P, dùng được cả trong link claude.ai.

### 7.4 Còn lại

- Chưa đo FPS trên máy thật với toàn bộ bản mới. Phần dựng cảnh và lưu đã nạp vào trang thật để đo; vòng vẽ theo nhu cầu chưa đo được vì ô trình duyệt dùng để đo bị ẩn và link claude.ai cần đăng nhập. Anh/chị mở link, bấm Ctrl+Shift+P để xem số đo.
- Cảnh công viên với cây EZ thật vẫn nặng trên card đồ họa tích hợp (khoảng 30 ms mỗi khung). Muốn nhẹ hơn nữa thì dùng ảnh phẳng (impostor) cho cây xa; việc này chưa làm.
- Chưa xử lý xung đột khi mở cùng một dự án ở hai tab trên cùng máy: tab ghi sau sẽ thắng.
- Kiểm tra tự động dùng Three.js giả (không có card đồ họa). Phần hình ảnh vẫn cần kiểm tay theo mục 2.

## 8. Đợt sửa 3 (25/11): chạy thử trên máy thật và cảnh Gala riêng

### 8.1 Mở dự án: còn 1 lần dựng cảnh thay vì 2

Chạy toàn bộ bản mới trên trang thật (Intel UHD 630, dữ liệu thử tách riêng, đã xoá sau khi đo) thấy sau lần dựng đầu, ứng dụng còn dựng lại cảnh lần nữa. Có hai nguyên nhân:

| Nguyên nhân | Trước | Sau |
|---|---|---|
| Phông chữ Be Vietnam Pro tải xong thì dựng lại **toàn bộ** cảnh để vẽ lại chữ | dựng toàn bộ lần 2 ≈ 280 ms, lúc ≈ 0,9–1,2 s | chỉ vẽ lại các texture chữ đã đăng ký (`fontReg`, `fontsRedraw`): nhãn, cổng hơi in chữ, màn LED, `textTex` |
| Ánh sáng HDRI nhẹ tải xong thì dựng lại cảnh xung quanh | dựng lại ≈ 205 ms | gắn ánh sáng mới vào cảnh, giữ nguyên hình khối (`hdrSwap`) |

Kết quả đo trên trang thật: mở dự án mẫu còn **1 lần dựng** (≈ 300 ms, xong lúc ≈ 0,4 s sau khi nạp mã; Three.js đã có trong cache). Ảnh HDRI có nền thật (Nạp cảnh thật) và vân mặt sân vẫn dựng lại cảnh xung quanh vì hình khối thay đổi.

### 8.2 Cảnh Team building và cảnh Gala tối tách riêng

Lỗi do khách báo: team building ngoài trời, gala trong hội trường, nhưng đổi cảnh sang hội trường thì cảnh team building cũng đổi theo, vì cả hai dùng chung `S.project.ground` và `S.site.surround`.

- Thêm `S.site.night = {ground, surround}`: cảnh riêng của Gala tối. Không có thì Gala dùng chung cảnh ban ngày, nên **dự án cũ không đổi gì**.
- Hàm đọc cảnh theo chế độ đang xem: `gndOf()`, `surrRaw()`, `surrOf()`. Mặt sân 3D, cảnh xung quanh, khoá bộ nhớ đệm cảnh, mặt bằng 2D và dòng diện tích đều dùng các hàm này.
- Trên thanh Cảnh, khi đang ở Gala tối: dòng "Đang chỉnh cảnh Gala tối", nút **🏛 Gala trong hội trường** (sàn gỗ + hội trường) và **↺ Dùng chung cảnh ban ngày**. Ở chế độ ban ngày có dòng nhắc nếu Gala đang có cảnh riêng.
- Danh sách game hợp mặt sân vẫn theo mặt sân ban ngày (game chơi ban ngày).
- Kích thước khu vực (rộng × sâu) vẫn dùng chung cho cả hai chế độ.
- Kiểm tra tự động: `tests/t29.py` (10 mục, gồm mở lại dự án vẫn giữ 2 cảnh, và phông chữ tải xong không dựng lại toàn bộ). Đã chạy thử trên trang thật: đổi sang hội trường mất 4 ms, quay lại ban ngày vẫn là bãi biển.

## 9. Đợt sửa 4 (25/11): rà soát trước khi thương mại hóa

### 9.1 Lỗi tìm thấy và đã sửa

| Lỗi | Hậu quả trước khi sửa | Đã sửa | Kiểm tra |
|---|---|---|---|
| Mạng chặn CDN cdnjs (mạng công ty, khách sạn, Wi-Fi sự kiện) | Trang trắng, không bấm được tab nào (lỗi `THREE is not defined` lúc nạp) | Tự thử thêm jsdelivr rồi unpkg. Nếu cả ba đều hỏng: các tab dữ liệu, mặt bằng 2D, sao lưu vẫn chạy và có thông báo rõ | `t30` mục 1 ✓ |
| Chụp ảnh khi khung 3D đang ẩn (chỉ xem 2D, màn hình hẹp, tab nền) | Tải về file PNG 0 byte, không báo gì | Chụp ở 2560 × 1440 dù khung 3D ẩn; nếu card đồ họa vẫn không trả ảnh thì báo, không tạo file rỗng | Máy thật: ảnh ngày 2560 × 1440 (4,3 MB), ảnh gala 2,3 MB ✓ |
| Hai tab cùng mở một dự án | Tab ghi sau đè mất thay đổi của tab kia, không báo | Mỗi tab nhận ngay thay đổi của tab kia; bản mới hơn thắng; có dòng báo trên khung 3D | `t30` mục 4 ✓ |
| File sao lưu hỏng hoặc dữ liệu sai kiểu (từ bản cũ, sửa tay, máy khác) | Mở dự án bị lỗi màn hình | Tự sửa các trường sai về giá trị an toàn (kích thước sân, sân khấu, số đội, danh sách game, đạo cụ, vị trí); bản ghi không hợp lệ trong file sao lưu bị bỏ qua | `t30` mục 3 ✓ |
| Nhập file 3D rỗng (không có khối nào) | Mô hình kích thước 0, co giãn ra NaN | Báo "File không hợp lệ" | Đọc mã |
| `tools/build.py` sau khi thêm CDN dự phòng | Dừng vì thấy nhiều thẻ `<script>` | Chọn đúng thẻ mã ứng dụng; hỗ trợ `vendor/three.min.js` tự lưu trên máy chủ, CDN làm dự phòng | Chạy thử có và không có `vendor/` ✓ |
| Ô tìm kiếm trong Kho game | Nền trắng lệch giao diện | Cùng kiểu với các ô nhập khác | Ảnh chụp điện thoại 390 px ✓ |

### 9.2 Đã kiểm tra, không thấy lỗi

- **Chèn mã HTML** qua tên dự án, khách hàng, địa điểm, tên/ghi chú/quy cách đạo cụ, tên đội: không chạy được ở cả 5 tab và chế độ gala (`t30` mục 2).
- **Dựng đủ 457 mẫu bằng Three.js thật** trên card Intel UHD 630: 457/457, không lỗi, không kích thước NaN, 1,5 giây cho cả kho.
- **Xuất file trên máy thật:** ảnh ngày 0,6 s; ảnh gala có hiệu ứng phát sáng 1,5 s; mặt bằng 2D 3000 px 0,24 s; GLB (zip 12,9 MB, đúng định dạng glTF) 1,2 s; sao lưu JSON 0,1 s.
- **Rò bộ nhớ:** chuyển qua lại 4 dự án × ngày/đêm 40 lần: số geometry (258) và texture (40) đứng yên, bộ nhớ JS dao động 67–79 MB.
- **Điện thoại 390 px:** 5 tab không tràn ngang, nút đủ lớn để bấm.
- **Bộ test:** t19, t25–t30 đều đạt.

### 9.3 Trước khi bán cho đơn vị khác

Bản này ổn định để đội UDIKA dùng thật và dùng làm công cụ bán hàng với khách. Để **bán phần mềm** cho công ty khác, còn thiếu những phần không sửa được trong một file HTML:

1. **Tài khoản và lưu trữ trên máy chủ.** Ngoài claude.ai, dữ liệu chỉ nằm trong trình duyệt của từng máy. Xoá dữ liệu trình duyệt là mất (trừ khi đã sao lưu file .json). Bán cho khách cần đăng nhập, lưu dự án trên máy chủ, phân quyền theo công ty.
2. **Tự lưu thư viện trên máy chủ:** đặt `three.min.js` r128 vào `vendor/` rồi chạy `tools/build.py`.
3. **Kiểm tra trên máy thật của khách:** iPhone/Android tầm trung, MacBook, máy văn phòng không có card rời. Bản này mới chạy trên một máy Windows Intel UHD 630 và trình duyệt giả lập điện thoại.
4. **Tên nhà cung cấp trong kho mẫu** (KingTool, Diamond Event, Kho VIC): cần đồng ý của họ hoặc đổi tên chung. Xem `THIRD_PARTY_NOTICES.md`.
5. **Điều khoản sử dụng, chính sách dữ liệu, ghi nhận lỗi từ xa:** chưa có.

## 10. Đợt sửa 5 (25/11): kéo thả ở Gala tối

### 10.1 Khách báo và nguyên nhân

Khách báo: kéo thả ở Team building mượt, ở Gala tối chậm hẳn.

Đo trên máy thật (Intel UHD 630) với bản sao dự án thật của khách (`bv73hff0e`, 9 mẫu gala gồm sân khấu, giàn giáo, rồng, cổng chữ):
- Thời gian dựng lại khi chọn hoặc thả một mẫu gala: 2–28 ms. Phần dựng cảnh không chậm.
- Chi phí vẽ một khung ở gala không cao hơn ban ngày (khoảng 19–30 ms ở khung 1200 × 560, tỉ lệ 1,25).
- **Khác biệt duy nhất giữa hai chế độ:** gala luôn có 7 đèn quay chuyển động. Vì vậy ứng dụng vẽ liên tục 30 hình/giây ngay cả khi không ai thao tác. Ban ngày, cảnh đứng yên chỉ vẽ 1 hình/giây.
  - Với card đồ họa tích hợp, mỗi khung 20–55 ms nghĩa là card bận gần như 100% suốt thời gian mở gala.
  - Máy nóng lên, hạ xung nhịp. Khi bắt đầu kéo, máy đã quá tải nên kéo bị giật.
- **Mặt sân ngoài lớn (900 × 900 m) là vật tốn nhất mỗi khung**, khoảng 9 ms ở 720p, do dùng vật liệu PBR có phản chiếu môi trường. Chưa đổi, xem 10.3.

### 10.2 Đã sửa

| Thay đổi | Tác dụng | Kiểm tra (`tests/t31.py`) |
|---|---|---|
| Cảnh có đèn quay/sóng biển khi đứng yên: 15 hình/giây (trước 30) | Card đồ họa bớt một nửa việc khi mở gala mà không thao tác | ✓ đếm 30 lần vẽ / 2 giây |
| Độ phân giải dựng tối đa 1,5 lần điểm ảnh màn hình (trước 2 lần) | Màn hình 2x: ít hơn 44% điểm ảnh phải vẽ; ảnh xuất vẫn dùng độ phân giải cao riêng | ✓ |
| Giảm độ phân giải 2 bậc khi đang thao tác mà khung chậm: > 28 ms còn 75%, > 40 ms còn 55%; dừng tay khôi phục | Trước chỉ 1 bậc ở > 40 ms, nên khung 30–40 ms vẫn giật mà không được giảm | ✓ giả lập khung 45 ms |
| **⚡ Chế độ nhẹ** (nút trong bảng Nền/Mặt bằng, nhớ theo máy): dựng 1x, bóng đổ 1024, đèn quay và sóng đứng yên | Cho laptop văn phòng, máy yếu | ✓ |

Đã chạy lại trên máy thật bằng toàn bộ bản mới: các thao tác chính (đổi tab, ngày/đêm, chế độ nhẹ, góc nhìn, gala hội trường, thêm 5 mẫu, hoàn tác/làm lại, nhân bản/xoá, đổi tên, số đội, chụp ảnh, xuất 2D) không có lỗi JavaScript.

### 10.3 Còn lại

- Chưa đo được số hình/giây thật khi kéo vì ô trình duyệt dùng để đo bị ẩn. Anh/chị kéo thử ở gala rồi bấm Ctrl+Shift+P để xem số hình/giây.
- Mặt sân ngoài vẫn dùng vật liệu PBR. Đổi sang vật liệu rẻ hơn tiết kiệm khoảng 6 ms mỗi khung, nhưng làm màu nền tối đi rõ, nên cần chỉnh màu và duyệt bằng mắt trước khi đổi.

## 11. Đợt sửa 6 (25/11): kéo thả, phóng to/thu nhỏ, bối cảnh, Kho của tôi

### 11.1 Bối cảnh có phải phần nặng không

Đo trên máy thật (Intel UHD 630, khung 1200 × 560, dự án mẫu bãi biển 85 × 55 m):

| Thành phần | Chi phí mỗi khung |
|---|---|
| Bối cảnh xung quanh (dừa, nhà, biển…) ở bản đang chạy | khoảng 15 ms trên tổng 35 ms (≈ 40%) |
| Mặt đất ngoài 900 × 900 m (vật liệu PBR có phản chiếu môi trường) | ≈ 9 ms |
| Lá dừa gần sân (cắt nền trong suốt, vẽ chồng nhiều lớp) | ≈ 11 ms |
| Vành mặt đất quanh sân nếu vẽ chồng dưới mặt sân | ≈ 10 ms |

Kết luận: bối cảnh là phần nặng nhất, đúng như khách nhận xét.

### 11.2 Đã sửa

- **Mặt đất ngoài vẽ bằng vật liệu không chiếu sáng, màu đã nhân sẵn lượng sáng.**
  - Mặt đất phẳng nằm ngang nhận ánh sáng như nhau ở mọi điểm. Vì vậy ứng dụng đo lượng sáng một lần (dựng 1 điểm ảnh vào khung phụ) rồi nhân vào màu.
  - Đo lại khi đổi giờ, ngày/đêm, ánh sáng HDRI, độ phản chiếu môi trường.
  - Thử trên bản đang chạy: màu lệch dưới 3%; khung hình ban ngày 40,5 → 23 ms, gala 31 → 18,6 ms.
- **Vành 22 m quanh sân giữ vật liệu đầy đủ** để vẫn nhận bóng cây, cổng. Vành có lỗ ở giữa, nên không vẽ chồng dưới mặt sân.
- **Chế độ nhẹ = bối cảnh gọn:**
  - Ẩn cây, nhà ở xa (sương mù gần như đã che).
  - Cây và dừa gần sân dùng bản ít lá.
  - Dựng 1x, bóng đổ 1024, đèn quay và sóng biển đứng yên.
  - **Tự bật cho card đồ họa tích hợp** (Intel, Mali, Adreno…) và điện thoại. Người dùng có thể tắt; lựa chọn được nhớ theo máy.
- **Đang giữ chuột kéo vật:** không tính lại bóng đổ, thả tay mới tính. Trước đây tính lại 5 lần/giây trong lúc kéo.
- **Lăn chuột phóng to/thu nhỏ khung nhìn:** không tính lại bóng (camera đổi không làm bóng đổi). Chỉ khi lăn để phóng to/thu nhỏ một đạo cụ mới tính lại.

Đo trên máy thật với toàn bộ bản mới, cùng dự án:

| | Đầy đủ | Chế độ nhẹ (tự bật trên máy này) |
|---|---|---|
| Ban ngày | 41–43 ms | 31–33 ms |
| Gala tối | 33–36 ms | 22–23 ms |

Khi đang thao tác, ứng dụng còn tự giảm độ phân giải thêm (75%, rồi 55%) nếu khung vẫn chậm.

### 11.3 Kho của tôi (đạo cụ tự tạo / nhập file)

Hướng dẫn đầy đủ: `docs/09-them-dao-cu-kho-3d.md`.

| Lỗi / thiếu sót | Đã sửa | Kiểm tra (`tests/t32.py`) |
|---|---|---|
| Mẫu nhập từ file 3D không sửa được gì, kể cả tên hay kích thước | Nút ✎: đổi tên, đặt lại chiều rộng thật; đạo cụ đã đặt tự cập nhật | ✓ |
| File 3D làm trình đọc không trả lời → treo "Đang đọc file…" | Báo lỗi sau 30 giây | ✓ (file hỏng báo lỗi) |
| Hai tab cùng mở (bản web riêng): mẫu tạo ở tab này, tab kia không thấy cho tới khi tải lại | Kho trên máy báo thay đổi cho các tab khác | ✓ |
| Mẫu thêm bằng mã mà quên xếp nhóm thì không hiện trong nhóm nào | Tự vào nhóm "Khác" | ✓ |

Đã kiểm tra thêm, không thấy lỗi:
- ghép khối → đặt → sửa → tải lại trang;
- sao lưu và khôi phục ở máy khác, có cả dữ liệu file 3D;
- xoá mẫu đang dùng: đạo cụ chuyển sang mô hình theo tên, không mất.


## 12. Đợt sửa 7 (25/11): "Bối cảnh gọn" mặc định

Mục đích dùng chính là trình bày bố trí game cho khách và cho hậu cần, nên mặc định chỉ dựng:
- mặt sân, đạo cụ, trạm game;
- nền trơn (không cây, nhà, biển, hội trường; không tải ảnh bầu trời HDRI).

Nút **🖼 Bối cảnh gọn** trong bảng Cảnh dùng để bật lại cảnh đầy đủ khi cần ảnh đẹp cho khách. Lựa chọn được nhớ theo máy. Kiểm tra: `tests/t33.py`.

## 13. Đợt sửa 8 (25/11): đo phân rã trên máy thật rồi mới sửa

### 13.1 Cách đo

- **Máy và điều kiện:** Intel UHD Graphics 630 (Direct3D11), cùng dự án "Team building Biển xanh & Gala dinner" (85 × 55 m, bãi biển, ban ngày), khung 3D 1040 × 813, tỉ lệ điểm ảnh 1, chế độ nhẹ tự bật. Khung trình duyệt chạy ẩn.
- **Thời gian khung (GPU):** vẽ 24 khung liền rồi chờ GPU xong (`readPixels`), lấy trung vị 5 lần.
- **CPU:** thời gian lệnh `render()` trả về, có chờ GPU trước mỗi lần.
- **Từng nhóm, đo hai cách:**
  - "riêng": chỉ bật nhóm đó;
  - "trừ": tắt riêng nhóm đó.
- **Mã đo:** `tools/perf-profiler.js`.

### 13.2 Bản đang chạy trên studio.udika.com.vn (413aaf…) so với số liệu cũ

| Nhóm | Riêng (ms) | Trừ (ms) |
|---|---|---|
| Nền ngoài 900 × 900 m | 4,85 | 0,47 |
| Mặt sân | 2,26 | 0,66 |
| Lá cây/dừa (360 khối) | 2,19 | 2,76 |
| Cảnh khác (nhà, thân cây…) | 4,02 | 3,12 |
| Biển | 1,75 | 0,41 |
| Đạo cụ trạm game (859 khối) | 5,69 | 2,14 |
| **Cả khung** | **17,6** | |
| CPU gửi lệnh vẽ / khung | 11,7 | |
| Số lệnh vẽ | 1.326 | |

- Tổng các số "riêng" là 22,6 ms, lớn hơn cả khung (17,2 ms). Vậy các phép đo **chồng lặp nhau** (vẽ đè, che khuất), không cộng được.
- Tổng các số "trừ" chỉ là 10,8 ms.
- **Số cũ không lặp lại được ở điều kiện này:**
  - Nền đất 9 ms: nay nền ngoài + mặt sân là 7,1 ms nếu đo riêng nhưng chỉ 1,1 ms nếu đo trừ.
  - Lá dừa 11 ms: nay 2,2–2,8 ms.
  - Nhận định cũ đo ở khung 1200 × 560, góc nhìn khác.
- **Bối cảnh ≈ 40%: vẫn đúng.** Theo cách trừ, bối cảnh chiếm 6,8 / 17,6 ms ≈ 38%.
- **Ngoài ra bản này còn:**
  - vẽ liên tục 60 lần/giây kể cả khi đứng yên;
  - tính lại bóng mỗi khung;
  - mỗi lần sửa dựng lại toàn cảnh 53 ms.

### 13.3 Nguyên nhân tìm thấy ở bản đã sửa trước đó (p15) và cách sửa

| Nguyên nhân | Bằng chứng đo | Sửa |
|---|---|---|
| Mỗi lần chọn/thả đạo cụ, "đo ánh sáng nền" (render target + `readPixels`) chạy **2 lần**, mỗi lần chặn GPU ~12 ms | `syncOuter` 24 ms trong tổng 25,9 ms dựng một phần | Chỉ đo 1 lần ở cuối, và chỉ khi ánh sáng thật sự đổi |
| Mỗi đạo cụ dựng mô hình riêng → 200 đạo cụ có 1.527 vật liệu, 1.569 hình học | CPU gửi lệnh 15 ms; thử dùng chung bản mẫu: còn 9 ms | Đạo cụ cùng mẫu dùng chung bản mẫu (vị trí, màu riêng vẫn giữ) |
| Rò bộ nhớ đồ họa: mỗi lần dựng lại toàn cảnh mất 1–2 hình học (nền 900 m, vành) và bộ đệm cây trồng hàng loạt | 20 lần dựng: +41 hình học | Bỏ cờ "giữ" sai chỗ; giải phóng bộ đệm cây hàng loạt |

### 13.4 Đã thử nhưng KHÔNG đưa vào (không có lợi đủ trên máy này)

| Kỹ thuật | Kết quả đo |
|---|---|
| Gộp khối trạm game theo vật liệu | Lệnh vẽ 943 → 217, CPU 4,7 → 1,9 ms; nhưng khung GPU không đổi (11,4 → 12,1 ms) vì máy này nghẽn ở GPU |
| Gộp khối trong từng đạo cụ | 2.113 → 2.071 khối, không đổi |
| InstancedMesh cho đạo cụ (sau khi đã dùng chung bản mẫu) | Khung 9,35 → 8,64 ms (−0,7 ms). Phải viết lại kéo/chọn/va chạm nên chưa đáng |
| Bỏ `alphaTest` / lá 1 mặt | ±0,3 ms, trong sai số |
| Vật liệu không chiếu sáng cho mặt sân | −1,7 ms nhưng đổi màu sân → không làm |

**Chi phí điểm ảnh còn lại (cả khung 11,5 ms):**
- ánh sáng môi trường (IBL): 3,8 ms;
- bóng mềm: 2,1 ms.

Đây là chất lượng màu và bóng của mô hình nên giữ nguyên. Lúc kéo vật, ứng dụng vẫn tự giảm độ phân giải như trước.

### 13.5 Trước / sau trên cùng máy, cùng dự án (bản p15 → bản này)

| Cảnh | Khung GPU (ms) | CPU (ms) | Chọn/thả đạo cụ (ms, trung vị) | Dựng toàn cảnh (ms) |
|---|---|---|---|---|
| Gọn, 20 đạo cụ | 6,64 → 5,85 | 5,5 → 7,0 | 15,8 → 11,2 | 38 → 22 |
| Gọn, 50 đạo cụ | 8,60 → 6,47 | 7,0 → 5,7 | 17,0 → 10,6 | 44 → 22 |
| Gọn, 100 đạo cụ | 11,13 → 6,85 | 9,7 → 6,4 | 19,9 → 11,3 | 64 → 24 |
| Gọn, 200 đạo cụ | 17,15 → 8,93 | 15,0 → 9,6 | 26,9 → 15,7 | 112 → 33 |
| Đầy đủ, 20 đạo cụ | 11,92 → 11,72 | 6,4 → 6,6 | 44,2 → 15,6 | 225 → 101 |
| Đầy đủ, 50 đạo cụ | 13,14 → 12,12 | 8,7 → 9,3 | 47,9 → 19,2 | 259 → 89 |
| Đầy đủ, 100 đạo cụ | 13,79 → 12,96 | 11,2 → 7,7 | 51,3 → 17,7 | 300 → 102 |
| Đầy đủ, 200 đạo cụ | 20,97 → 13,60 | 19,9 → 9,3 | 53,3 → 20,7 | 218 → 99 |

- **Kéo 1 đạo cụ trong cảnh đầy đủ 200 đạo cụ** (vẽ + chờ GPU mỗi bước):
  - trung vị: 32,4 → 19,1 ms;
  - p95: 36,4 → 25,7 ms.
- **Bộ nhớ đồ họa sau 30 lần dựng một phần + 20 lần dựng toàn cảnh** (cảnh đầy đủ, 50 đạo cụ):
  - trước: +41 hình học;
  - sau: +1 hình học (vòng chọn).
  - Số ảnh và số chương trình đổ bóng không đổi.
- **Độ chính xác** (cảnh đầy đủ, 50 đạo cụ, 1 đạo cụ đổi màu, so với bản trước):
  - 201/201 khối đạo cụ cùng kích thước, vị trí, màu;
  - màu đỏ chỉ ở đúng đạo cụ đã đổi;
  - ảnh 640 × 400: lệch tối đa 5/255 ở 0,03% giá trị điểm ảnh.
- **Số CPU ở cảnh 20 đạo cụ dao động ±1,5 ms giữa các lần đo.** Đây là nhiễu của phép đo ở khung ẩn, không phải chậm đi.

Không có số FPS "60" nào ở đây vì không đo khi khung hiển thị. Các số trên là thời gian khung đo bằng thông lượng.

### 13.6 Kiến trúc lưu dự án (đo bằng `tests/t34_scale.py`)

Đo trên máy chạy thử, không phải máy anh. Mỗi dự án mẫu khoảng 14,6 nghìn ký tự (dự án bãi biển + 50 đạo cụ).

| Số dự án | Mở ứng dụng | Bộ nhớ JS | localStorage | Đổi dự án | Vẽ danh sách |
|---|---|---|---|---|---|
| 100 | 0,36 s | 8 MB | 2,8 MB, đủ 101 dự án | 8 ms | 9 ms |
| 1.000 | 1,0 s | 43 MB | **đầy ở ~10 MB, chỉ lưu được 359 dự án**, vẫn báo "Đã lưu" | 14 ms | 16 ms |
| 10.000 | 5,6 s | 409 MB | như trên | 188 ms | 135 ms, 10.143 phần tử giao diện |
| 100.000 | **trang bị sập (hết bộ nhớ)** | – | – | – | – |

Lý do: ứng dụng đọc **toàn bộ** dự án vào bộ nhớ lúc mở, chép tất cả vào localStorage, và vẽ cả danh sách. Đây là giới hạn của kiến trúc, không sửa được bằng tối ưu cục bộ. Phương án thay thế xem tài liệu kiến trúc mới.
