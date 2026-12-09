# Báo cáo MASTER PROMPT 19:17 – đợt 1 (2026.11.26-2030)

## Số liệu
| Hạng mục | Số |
|---|---|
| Tệp ảnh trong thư mục tải lên của phiên này | 666 |
| Ảnh đã đánh số trong bảng tham chiếu cũ | 452 |
| Mẫu đang hiện trong kho | 536 |
| Mẫu dựng lại theo ảnh thật (so ảnh cùng góc) | 17 khoá (13 cổng/bản trùng + 4 ki bowling) + tường ném bóng sửa 10 lỗ |
| Mẫu được duyệt kỹ thuật đang hiện trong kho | 50 (39 ESTIMATED + 11 VERIFIED) |
| Mẫu lỗi đã ẩn khỏi kho trong đợt này | 4 (NEEDS_REWORK) – cộng 14 mẫu UDX_DEFECT đã ẩn từ 15:30 |
| Mẫu trùng đã hợp nhất (ẩn, dùng chung bản đúng) | 5: ud_candyarch, ud_junglearch, ud_welcomearch_geo, ud_sportarch, ud_treearch_* |
| Mẫu chưa kiểm định | 468 – có ảnh: 350; không có ảnh: 118 |
| Tài nguyên giải phóng thực sự | 0 tệp bị xoá. Chỉ ẩn khỏi kho; mã cũ giữ lại để dự án cũ mở được. |

## Tính năng chỉnh sửa đã kiểm
- **Logic (t46, three.js giả):** ẩn, hiện, khoá, khoá chặn xoá, khoá giữ vị trí khi lưu, xoá cảnh nền có lưu, độ phân giải ảnh xuất.
- **Chuột thật trên trang thật** (bản đang chạy + mã mới nạp vào; không ghi dữ liệu của anh):
  - chọn nhà cảnh nền và xoá;
  - kéo vòng xoay ống hơi 0° → 89°, vị trí không đổi.
- **Có từ trước:** kéo, nhập góc, đổi cỡ, đổi màu, nhân bản, xoá, nhóm/bỏ nhóm, Undo/Redo (Ctrl+Z / Ctrl+Y), góc nhìn trước/trên/3D, Studio xem 360°.

## Chưa làm / giới hạn
- **Tay nắm đổi kích thước bằng chuột:** chưa làm. Hiện đổi cỡ bằng nhập số.
- **"Đưa lên / xuống lớp":** không áp dụng cho cảnh 3D. Mặt bằng 2D chưa có lệnh này.
- **Chọn từng vùng màu của cổng hơi dựng theo ảnh:** chưa làm. Cổng dựng theo ảnh là một khối in, chỉ đổi được cả cổng.
- **Đối chiếu lại 468 mẫu chưa kiểm định và 38 mẫu đã duyệt theo luật cũ:** chưa làm. Làm theo đợt, mỗi mẫu có tờ so sánh.
- **Thumbnail và hiệu năng:** chưa đo lại trước/sau trong đợt này. Ảnh xuất đã có chọn 4K.
- **Kiểm trên bản ứng dụng thật (link thử):** trình duyệt của Claude chưa đăng nhập claude.ai nên không mở được link thử. Đã thử trên trang thật studio.udika.com.vn với mã mới nạp tạm (không lưu).
- **Ảnh trong các cuộc trò chuyện khác:** không mở được tệp ảnh, chỉ thấy chữ.
