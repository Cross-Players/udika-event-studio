# UDIKA – Đợt 29 (26/11 21:47 → 22:14) – bản 2026.11.26-2200

## Lệnh của anh
- 21:47: Không tìm thấy bộ xếp hình hơi đã làm 3D.
- 21:49: Hỏi có phải mẫu gửi tối nay đã bị xoá hết.
- 21:53: Thấy kho trống.
- 22:01: Muốn tự đổi tên đạo cụ và tự điền kích thước tham chiếu.
- 22:05: Thêm cờ đuôi nheo.
- 22:06: Thêm chóp nấm thấp vào kho chuẩn.

## Nguyên nhân "kho trống"
Không mẫu nào bị xoá. Có 3 lỗi giao diện:
1. Dòng chữ của ô lọc bóp ô tìm kiếm còn khoảng 30 px, nên không gõ được.
2. Mẫu dựng từ ảnh nằm rải ở các nhóm UDIKA, UDIKA GAME và Chờ duyệt. Còn "Kho của tôi" chỉ chứa mẫu tự ghép hoặc tự nhập, nên hiện 0.
3. Ô lọc kho chính thức ẩn mẫu mà không báo gì.

## Đã làm
**Kho 3D**
- Ô tìm kiếm có dòng riêng.
- Thêm nhóm "Dựng từ ảnh của tôi". Nhóm này luôn hiện, mỗi mẫu có nhãn "Chính thức" hoặc "Chờ so sánh cùng góc".
- Khi từ khoá khớp với mẫu đang ẩn, kho báo số mẫu đó và có nút để hiện.

**Thanh chọn vật**
- Ô Tên để đổi tên món.
- Ô Rộng, Cao, Sâu để điền số tham chiếu, kèm tuỳ chọn Giữ tỷ lệ và Cả bộ.
- Số đã điền được ghi vào cột quy cách trong danh sách hậu cần.

**Kết quả so cùng góc từng mẫu** (đo trên three.js thật)

| Mẫu | Độ khớp hình (IoU) | Trạng thái |
|---|---|---|
| Bộ xếp hình 3 khung `ud_tetris3_set` (3 khung + 30 khối) | 0,868 | Chờ duyệt |
| Chóp nấm thấp `ud_disccone` | 0,965 | **Kho chính thức** (nay 14 mẫu) |
| Cờ đuôi nheo 7 màu `ud_bunting7` | 0,926 | Chờ duyệt |

- Chuẩn vào kho chính thức là IoU ≥ 0,95.
- Bộ xếp hình 3 khung: mỗi khung và mỗi khối là một món riêng.
- Kích thước của cả 3 mẫu đều là ước tính.

Tờ so sánh nằm ở:
- `audit/tetris3-2200/`
- `audit/dot29-2205/`

## Kiểm tra
- Bài kiểm thử t52 (24 mục) đã thêm vào cổng phát hành.
- Cổng phát hành MỞ, kể cả khi chạy từ bản giải nén của gói.

## Còn lại
- Bộ xếp hình 3 khung và cờ đuôi nheo: chờ anh duyệt bằng mắt, hoặc chờ số đo của nhà sản xuất.
- Link lỗi 21:29: ảnh chụp lúc 21:53 cho thấy link đã chạy, có đủ 3D.
