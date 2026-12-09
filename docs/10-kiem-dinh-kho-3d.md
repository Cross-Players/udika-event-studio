# Kiểm định kho đạo cụ 3D – đợt 1 (25/11/2026)

Làm theo tài liệu "Kiểm định và chuẩn hóa toàn bộ kho đạo cụ 3D UDIKA Studio". Đây là **đợt 1**, chưa phải nghiệm thu. **Chưa mẫu nào được đánh dấu "Đã duyệt"**: việc duyệt là của người phụ trách UDIKA (ô vàng trong file Excel).

## 1. Kết quả đợt 1

| Chỉ tiêu | Số mẫu |
|---|---:|
| Tổng số mẫu dựng bằng mã (đếm lại từ mã) | 481 |
| Đã soát hình học tự động (khung bao, đáy, NaN, tam giác, mesh) | 481 |
| Đã soát bằng mắt ít nhất 1 góc (3/4) | 481 |
| Đã sửa – chờ duyệt | 21 |
| Mới thêm – chờ duyệt | 24 |
| Cần sửa (sai rõ / chìm đất) | 8 |
| Cần chỉnh (lơ lửng, chưa rõ cấu tạo, lệch kích thước) | 31 |
| Có ảnh – chưa đối chiếu chi tiết | 61 |
| Thiếu ảnh tham chiếu | 336 |
| Có kích thước thật | 4 |

- Mẫu GLB người dùng tự tải lên ("Kho của tôi") lưu trong trình duyệt từng máy, chưa kiểm kê được.
- **Đo trên máy nào:** số đo khung bao, tam giác, mesh lấy bằng three.js r128 trên card Intel UHD 630 (trình duyệt tích hợp của ứng dụng Claude), dựng từng mẫu riêng.
- **Ảnh tham chiếu:** ứng dụng chưa có chỗ gắn ảnh thật vào từng mẫu.
  - 453 ảnh anh gửi được đánh số (sheet "Ảnh tham chiếu" trong file Excel).
  - Ảnh được ghép với mẫu **bằng cách nhìn ảnh**, không theo tên.
  - "Ghép bằng mắt" chỉ có nghĩa là đúng loại đạo cụ, chưa đối chiếu từng bộ phận.

## 2. Lỗi hệ thống tìm thấy và đã sửa

1. **`slabAB`** là hàm dựng đệm hơi bo tròn từ điểm A tới B.
   - **Lỗi:** khi đoạn A→B nghiêng trong mặt đứng (dốc trượt, dốc leo), cạnh rộng của tấm bị lật nghiêng. Dốc thành tấm vặn xoắn, một phần chìm đất. Đây là lỗi anh thấy ở nhà hơi liên hoàn `kt_obstacle14`.
   - **Cách sửa:** cạnh rộng luôn được giữ nằm ngang.
   - **Đã kiểm tra:** với đoạn ngang, dọc, hoặc nghiêng trong mặt YZ, kết quả trùng tuyệt đối bản cũ (đã so quaternion).
   - **Mẫu đổi hình:** 10 mẫu cũ có dốc nghiêng, gồm `vic_obstacle`, `dm_plane`, `dm_obstacle16`, `dm_kidcastle`, `dm_mgate`, `kt_obstacle14`, `kt_ballpit`, `gg_dartblue`, `ud_champgate`, `ud_fishgate`.
   - Riêng `kt_obstacle14`: sửa hàm xong vẫn không giống ảnh thật, nên đã dựng lại toàn bộ (mục 3).
2. **`ud_strapnet`:** các dải dây gán vị trí nhầm vào cả nhóm, nên mô hình bị đẩy lên cao 2,25 m.

## 3. Mẫu đã dựng lại / sửa trực tiếp

| Mẫu | Theo ảnh | Thay đổi |
|---|---|---|
| `ud_teamsack` bao tải tập thể | 451, 309 | Bỏ 4 ống trụ cứng. Thay bằng 4 bao bạt mềm có nếp gấp, nối liền nhau, in họa tiết đen; viền miệng, quai vai; bóng Ø66 cm |
| `ud_strapnet` giàn chữ A lưới dây đai | 452, 317 | Khung truss nhôm 290 mm có giằng chéo, khối góc, thảm kê. Lưới dây đai 13 × 11 mỗi mặt, đầu dây rủ xuống sàn |
| `ud_obstacleorange` nhà hơi 2 vòm cam–đen | 450, 297 | Vách tam giác cam sọc đen, dốc leo–trượt, 2 cổng vòm lớn, cột luồn lách, khối lỗ chui, khối đầu ra có cửa sổ, ống neo |
| `ud_crawlover` chướng ngại trèo qua | 328 | 2 đế vàng vuông góc; 4 cọc đỏ kẹp chồng 3 ống xanh lá đầu mũi tên |
| `bananaboat` | – | Ống nâu thẳng → phao chuối vàng cong, 5 tay nắm, 2 ống phụ |
| `dm_cornhole` | – | Chân ván xuyên lên mặt ván → 2 ván đặt đối diện, chân dưới đầu cao |
| `gg_bouncepad` | – | Tấm cong treo 1,9 m và chìm đất → đệm lòng chảo đặt trên đất |
| `kt_slingshot` | 89, 97, 204 | Nhìn như chữ X → khung chữ Y, đế chữ thập |
| `ud_obstaclecamo` | – | Dốc leo khai báo sai chiều (rộng 1,6 m / dày 3,6 m) |
| `giantjenga` | – | Thêm khe giữa các thanh để thấy rõ tầng |
| `kt_obstacle14` nhà hơi liên hoàn sắc màu 2 vòm | 3 ảnh anh gửi 18:42–18:44 | Bản cũ: tường vàng, 2 tấm nghiêng xanh/đỏ, không có vòm. Bản mới: đế xanh dương, sàn cam, khối đầu vào có 2 cửa vòm, cụm cột, 2 cụm leo–trượt vách chữ A sọc xanh lá–vàng, mặt leo có tay bám, cổng vòm cam–xanh lá, khối lỗ chui tròn, ống neo |
| `dm_tetris` xếp hình Tetris hơi | ảnh anh gửi 18:44 | Bản cũ: khung vàng chứa quả bóng. Bản mới: 2 khung ống hơi vuông 2,4 m (đỏ, xanh dương) ngả ra sau, khối chữ L, T, S, I nhiều màu, khối rời dưới đất |

- Ảnh trước/sau ở 3 góc: thư mục `audit/evidence/`.
- Mã cũ của mọi mẫu đã sửa và của hàm `slabAB`: `changes/legacy-models.js`. Muốn quay về, thay khối `defM` tương ứng bằng khối trong file này.

## 3b. Mẫu có người minh họa

Đạo cụ phải có người mặc mới ra hình thì thêm bản "có người" (người dựng bằng khối đơn giản, hàm `udxPerson`); bản không người vẫn giữ:
- `ud_teamsack_nguoi`: 4 người trong 4 bao tải, tay nắm mép bao.
- `dm_teampants_nguoi`: 5 người khoác vai, chung quần vải 2 màu đỏ–vàng (theo ảnh anh gửi 18:44).

Có thể thêm cho các mẫu khác đang "lơ lửng" vì là tư thế người cầm (khăn, vòng, dây, khung đeo) khi anh chọn mẫu nào cần.

## 4. Điểm kiểm định

- **Mẫu được chấm:** chỉ 4 mẫu đã đối chiếu ảnh thật ở 6 góc là `ud_teamsack`, `ud_strapnet`, `ud_obstacleorange`, `ud_crawlover`.
- **Kết quả:** 61–68 trên 80.
- **Tiêu chí Kích thước:** ghi **CXM (chưa xác minh)** vì chưa có số đo thật, và không tính vào tổng.
- **Bản chất:** điểm là đánh giá bằng mắt của Claude để người duyệt tham khảo, không phải kết quả nghiệm thu.

## 5. Hiệu năng của 22 mẫu mới

- **Mẫu cổng nhiều thú/hoa:** lúc đầu có tới 175–223 mesh mỗi mẫu. Đã gộp các mesh cùng vật liệu (`udxCompact`), còn 32–35 mesh. Đã so ảnh trước/sau gộp: hình dạng không đổi.
- **Mẫu nặng nhất:** khoảng 41 nghìn tam giác (`ud_familyarch`).

## 6. Việc còn lại (đợt sau)

1. **337 mẫu chưa có ảnh tham chiếu:** cần anh bổ sung ảnh nhiều góc và số đo, trước hết cho các mẫu hay dùng.
2. **8 mẫu "Cần sửa" và 31 mẫu "Cần chỉnh":** lọc cột "Trạng thái thực hiện" trong file Excel.
   - Nhiều mẫu "lơ lửng" là đạo cụ dựng ở tư thế người cầm (khăn, vòng, dây). Cần quyết định từng mẫu: hạ xuống đất, hay giữ nguyên và thêm người.
3. **Mẫu KingTool / Diamond:** đối chiếu với trang tương ứng trong 2 file báo giá PDF. Chưa làm ở đợt này.
4. **Chức năng gắn ảnh tham chiếu và trạng thái duyệt cho từng mẫu trong ứng dụng:** cần backend (Supabase) để lưu chung, theo phương án C đã chọn.
5. **Chưa làm ở đợt này:** kiểm thử 20/50/100/200 đạo cụ với các mẫu mới, xuất Full HD/4K, chạy lâu để đo rò rỉ bộ nhớ.

## 7. Công cụ kiểm định

Công cụ là `tools/audit-harness.js`. Cách dùng:
1. Mở `index.html` trong trình duyệt có WebGL.
2. Dán file này vào Console.
3. Dùng các lệnh:
   - `AUD.sheet([...])`: chụp mẫu ở 6 góc.
   - `AUD.inventory()`: kiểm kê số đo của toàn kho.
   - `AUD.low(key)`: tìm bộ phận nằm dưới mặt đất.
