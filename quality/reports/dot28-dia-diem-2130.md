# Đợt 28 – Tạo địa điểm từ ảnh · Bản vẽ mặt bằng → 3D · Kho chính thức theo ảnh gốc (26/11 21:30)

Phiên bản: `2026.11.26-2130`. Cổng phát hành: **MỞ** (t21–t49 đạt; t34 – thử 100 000 dự án – vẫn lỗi như bản cũ).

## 1. Tạo địa điểm từ ảnh (yêu cầu 20:01)
Đã làm trong UDIKA Studio (tab Mặt bằng → "🛰 Tạo địa điểm từ ảnh"):
- Nhập ảnh (chọn file / kéo thả), xoay, cắt, hiệu chỉnh phối cảnh 4 điểm (hình chữ nhật thật W×L).
- Căn tỷ lệ bằng nhiều cặp điểm + kiểm tra sai số: 0 cặp = "Chưa xác minh kích thước"; 1 cặp = "chưa kiểm chứng chéo"; ≥ 2 cặp lệch ≤ 3% = "Đã xác minh"; lệch > 3% = báo mâu thuẫn.
- Ranh giới (đa giác, diện tích, chu vi).
- Nhận diện tự động (đề xuất): mái nhà, cây (từng tán), đường; vẽ tay: nhà, sân/bãi, đường, cây, hàng rào, tường, bậc thang, bồn hoa/thảm cỏ, vật cản khác, khối chữ nhật.
- Dựng 3D: nhà = khối đùn, mái lấy vân đúng chỗ trên ảnh, tường có cửa sổ; cây 3D; nền "đã dọn" dưới nhà/cây; hàng rào, tường, bậc thang dựng theo kích thước.
- Mọi đối tượng: chọn, kéo, xoay, đổi cỡ, đổi chiều cao, đổi màu, ẩn, xoá, nhân bản, nhóm (kéo một vật cả nhóm đi theo), hoàn tác / làm lại.
- "Ẩn trong phối cảnh" tách riêng "Đề xuất tháo dỡ / di dời".
- Cảnh báo: đạo cụ đè lên nhà/cây, quá sát (nhà 1 m, cây 0,5 m), ra ngoài ranh giới, chắn đường đi/bồn hoa, diện tích chiếm dụng, tỷ lệ chưa xác minh.
- Chế độ xem: Ảnh gốc · 2D · 2D + đạo cụ · 3D hiện trạng · 3D + đạo cụ · So sánh hiện trạng/thiết kế.
- Xuất: mặt bằng 2D 3840×2160, ảnh gốc + vùng 4K, ảnh so sánh 3840×1160; ảnh 3D Full HD/2K/4K dùng nút chụp sẵn có.
- Lưu: mã địa điểm `DD-…`, ảnh lưu vào kho theo khối (không nhét vào dự án), toạ độ, tỷ lệ, ranh giới, đối tượng, chiều cao, trạng thái, phiên bản mẫu đạo cụ đang dùng.

### Kiểm thử 11 bước – ảnh người dùng gửi 20:07 (Cung thiếu nhi HN, ảnh Google) + số đo 20:09 "60 m"
| Bước | Kết quả | Bằng chứng |
|---|---|---|
| 1 Nhập ảnh | ĐẠT – mã `DD-…` | t47 |
| 2 Căn tỷ lệ | ĐẠT – 60 m = dãy mái tôn xám → 0,0888 m/px; **1 cặp: chưa kiểm chứng chéo** | t47 |
| 3 Ranh giới | ĐẠT – ~3 513 m² | t47 |
| 4 Nhận diện nhà, cây | ĐẠT một phần – 6 mái đề xuất, 72 tán cây; **dãy mái tôn xám không tự nhận được** (vẽ tay) | t47, `audit/dia-diem` |
| 5 Dựng 3D | ĐẠT – bản chạy thật three.js | `3d-that-cung-thieu-nhi-4-che-do.jpg` |
| 6 Xoá 1 cây | ĐẠT | t47 + ảnh 3D |
| 7 Ẩn 1 nhà | ĐẠT (nhà dưới ẩn; nhà trái "đề xuất tháo dỡ") | ảnh 3D |
| 8 Thêm nhà hơi liên hoàn | ĐẠT – kt_obstacle14 14×3,7 m | ảnh 3D |
| 9 Kéo + xoay bằng chuột | Kéo bằng **chuột thật** ĐẠT (0,4;−2,2 → 7,4;−23,0); xoay 30° kiểm bằng dữ liệu (vòng xoay chuột đã thử thật ở đợt 19:17) | `3d-that-sau-khi-keo-bang-chuot.jpg` |
| 10 Lưu, mở lại | ĐẠT – tải lại trang: đủ địa điểm, ảnh, tỷ lệ, ẩn/tháo dỡ, đạo cụ đã xoay; hoàn tác/làm lại | t47 |
| 11 Xuất 2D / 3D | 2D 3840×2160 ĐẠT (t47); 3D: chụp từ bản chạy thật | `t47-*.jpg`, ảnh 3D |

## 2. Bản vẽ mặt bằng → 3D (yêu cầu 20:18, bản vẽ gửi 20:19)
- Tự nhận "Bản vẽ mặt bằng"; căn 3 số đo trên bản vẽ 38 / 45 / 73 m → **Đã xác minh, sai số 0,03%**.
- Nhận diện: sân khấu 7,94 × 3,72 m (bản vẽ 8 × 4), **đủ 12 gian hàng**, photobooth 6,84 × 1,77 m (7 × 2), 3/4 bàn đại biểu, giá phi tiêu, 3 khu vực nền (sân bóng, lối bê tông, hội làng).
- Gán mẫu kho (gợi ý theo tên khối, rồi theo kích thước) → chuyển thành đạo cụ thật: 12 gian hàng gộp 1 dòng 12 cái, 3 bàn dài, phi tiêu bóng bay. Sân khấu, photobooth, quầy đổi quà, cổng tre: **chưa có mẫu đúng → giữ khối đúng kích thước có tên**.
- Ảnh 3D bản chạy thật: `audit/dia-diem/3d-that-ban-ve-mat-bang-4-goc.jpg`. Kiểm thử: t48 (16/16).
- **Lỗi thật phát hiện:** mẫu "Gian hàng / lều booth 3×3" (`stall`) đo được 6,2 × 6,2 m → 12 gian hàng chồng nhau. Hệ thống đã cảnh báo; cần dựng lại mẫu gian hàng tre 3 × 2,5 m theo ảnh (KD-020).
- Không đọc được chữ trên bản vẽ (không có nhận dạng chữ chạy ngoại tuyến) → tên khối do người dùng đặt.

## 3. Kho chính thức theo ảnh gốc (yêu cầu 20:30)
- Kho chính thức (mặc định) chỉ còn **13 mẫu** đã có tờ so sánh ảnh gốc cùng góc và đạt IoU/ΔE: 8 cổng hơi + 4 ki bowling + bộ 4 ki.
- **37 mẫu** duyệt theo luật cũ → gắn cờ làm lại, ẩn khỏi kho; **468 mẫu** chưa đối chiếu → đã ẩn từ 19:36. Không xoá mã, dự án cũ dựng y nguyên.
- Sửa lỗi cũ: ô lọc "chỉ mẫu đã kiểm định" trong tab Kho không hiện (bảng VIEWS giữ hàm cũ) → đã gắn lại.

## 4. Còn thiếu / giới hạn (nói thẳng)
- Nhận diện tự động mức "đề xuất": mái màu gần nền, nhà sát nhau, bóng đổ dễ sai; chiều cao nhà luôn là tham khảo nếu chưa nhập.
- Ảnh Google chỉ dùng thử nội bộ; nhãn/ghim của Google in trên mái trong 3D.
- Kéo tay cầm đổi cỡ trực tiếp trong 3D chưa có (đổi cỡ bằng ô số / sửa đỉnh trong trình 2D).
- Thử bản chạy thật làm trên trang sản xuất với lưu bị chặn (không ghi dữ liệu thật), bằng ảnh thu nhỏ (556 px / 581 px) do giới hạn truyền tải; bản đầy đủ chạy trong kiểm thử tự động.
- Bàn đại biểu thứ 4 không nhận được (màu trùng viền); khu ngồi ăn, ném còn, ném lon, tủ điện chỉ có nét đứt → phải vẽ tay.

## 5. Sửa thêm sau phản hồi (20:59 → 21:28) – bản 2130e
| Phản hồi | Nguyên nhân | Đã sửa | Bằng chứng |
|---|---|---|---|
| 20:59 "sao nó bị mờ" | ảnh địa điểm vẽ mờ 55% trên mặt bằng 2D; chữ thanh chế độ xem xám trên nền trắng | ảnh 95%, chữ đậm | t47, ảnh thử mặt bằng |
| 21:09 / 21:11 "không thể xoá được cảnh quan" | cảnh nền bỏ qua vật dài > 40 m (dãy nhà trường 96 m); địa điểm chưa tách đối tượng | giới hạn 160 m, nút tách đối tượng, chọn trên 2D | chuột thật: `audit/dia-diem/xoa-day-nha-truong-chuot-that.jpg`, t50 |
| 21:16 "link chỉ có 2D" | ở chế độ 🗺 2D, mặt bằng che thanh nút Chỉ 3D (lỗi cũ) | thanh nút luôn nằm trên | thử Playwright: bản cũ không bấm được, bản mới bấm được |
| 21:20 kéo chuột chọn cả vùng để xoá | – | ⬚ Kéo chọn vùng / Shift + kéo, Xoá tất cả, Ẩn, Hoàn tác | chuột thật: chọn 11 vật cảnh nền → Delete → xoá hết (`keo-chon-vung-3d-*.jpg`), t51 |
