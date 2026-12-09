# UDIKA Studio – Đợt 30–33 (26/11 22:20 → 23:00) · bản 2026.11.26-2300

## Yêu cầu
- 22:20 Smart Backdrop (32d8efa2) · 22:23 Master Prompt nhóm A/B/C (6d5c3f31) · 22:24 Đổi tên + tìm kiếm (b366b918) · 22:31 Chọn nhiều / copy / group (870058d9, tệp bị cắt ở mục 7) · 22:48 bảng kéo vùng có Xoá + Nhân đôi.

## Đã làm (mã: changes/fix30–33.js)
| Đợt | Tính năng | Kiểm thử |
|---|---|---|
| 30 | Backdrop thông minh: 10 loại khung, thay thiết kế (JPG/PNG/WebP/SVG), Fit/Fill/Crop/Stretch, khung theo tỷ lệ ảnh, FLAT 2D ↔ 3D, lớp/khối nổi, tách lớp tự động, Asset ID riêng, thư viện thiết kế + phiên bản, cảnh báo dpi, Asset ID trên 2D, xuất Full HD/4K, kéo di chuyển trên 2D | t53 23/23 + đo trên three.js thật (audit/backdrop-2300) |
| 31 | Kho: đổi tên tại chỗ, tên thư viện ≠ tên món, tên cũ + lịch sử + khôi phục, tìm có dấu/không dấu/gần đúng/mã asset, 11 bộ lọc, 5 sắp xếp, yêu thích, gần đây, quyền trên máy | t54 22/22 (2,8 ms/lần tìm trên 5.655 mẫu) |
| 32 | Chọn nhiều: Shift + nhấp (3D + 2D), kéo vùng 3 chế độ, Ctrl+C/V/D/G, Ctrl+Shift+G, Shift + kéo copy, xoay/đổi tỷ lệ/dịch cụm, nhóm lồng nhau, dán sang dự án khác, bảng kéo vùng 🗑 Xoá + ⧉ Nhân đôi | t55 16/16 |
| 33 | Địa điểm nhiều ảnh, đo chiều cao mặt đứng bằng vật chuẩn, đối chiếu nhiều ảnh | t56 7/7 |

Cổng phát hành: MỞ (t35–t56), chạy lại từ bản giải nén của zip 2300.

## Số đo thật (three.js r128, WebGL thật)
- Logo vuông → mặt in tỷ lệ 1,000 (không méo); màu đỏ tệp 232,38,43 → render 232,38,43.
- Tương quan ảnh render / tệp gốc 0,9995 (khung thường); LED 0,9885 ở 4K do khe module (cố ý); khung sắt Fill 0,875 vì Fill cắt bớt logo (đúng chế độ).

## Chưa làm / giới hạn (Known Defects KD-023…027)
- Bộ xếp hình 3 khung (IoU 0,868) và cờ đuôi nheo (0,926) dưới 0,95 → chờ anh duyệt.
- Phân quyền chỉ trên máy, chưa có tài khoản máy chủ.
- Chưa có photogrammetry / khớp điểm mốc tự động; chiều cao = đo tay 4 điểm.
- Xoay / tỷ lệ cụm bằng thanh trượt + số, chưa có tay nắm 3D.
- Bản 2300 đầy đủ chưa thử bằng chuột thật trong link claude.ai (khung trình duyệt của Claude không đăng nhập claude.ai); đã thử trên Chromium với cổng kiểm định + dựng 3D thật các bộ phận trên tab three r128.
- Spec 22:31 bị cắt ở mục 7; phần "sao chép cụm từ dự án này sang dự án khác" làm qua bộ nhớ tạm của trình duyệt (cùng máy).

## Tệp
- Link thử: https://claude.ai/artifact/KkLx4pvCi14qLMdXC9sGHj (bản 1795709292-a8b2)
- Gói triển khai: UDIKA-Studio-trien-khai-2026.11.26-2300.zip
