# UDIKA Event Studio – Tổng quan tính năng

## Các tab
1. **Dự án**: tạo, nhân bản, xóa dự án; chọn mẫu (Bãi biển + Gala, Sân cỏ nửa ngày, Hội nghị trong nhà, dự án trống); số người, số đội, loại mặt bằng, bật/tắt gala.
2. **Mặt bằng 3D**:
   - Chế độ ☀ Team building: trạm game, cổng chào, khu tập kết, lều.
   - Chế độ ☾ Gala tối: sân khấu, màn LED, truss, đèn, bàn tiệc.
   - Cảnh báo trạm chồng nhau / sân thiếu chỗ; nút "Nới sân cho vừa", "Tự xếp lại trạm".
   - Chỉnh độ sáng, độ phản chiếu; khôi phục vật cố định đã xóa.
3. **Kho 3D**: 457 mô hình dựng sẵn + "Kho của tôi"; tìm kiếm, lọc theo nhóm, nhập số lượng; bấm để chèn vào giữa khung 3D; kéo thả (máy tính).
4. **Kho game**: 141 trò (mục đích, không gian, số lượng, đạo cụ, cách chơi, luật); chọn trò → thành trạm trên 3D và tự thêm đạo cụ.
5. **Đạo cụ – hậu cần**: thêm/sửa/xóa, dán từ Excel, "Gợi ý từ mặt bằng", số lượng cố định / × số đội / × số người, đánh dấu đã chuẩn bị, lọc khu vực, sao chép gửi Zalo, tải CSV.

## Thao tác trên 3D
- Bấm chọn, kéo di chuyển mọi vật (đạo cụ, trạm, cổng, lều, sân khấu, khối bàn tiệc, FOH).
- **Lăn chuột trên đạo cụ = phóng to/thu nhỏ đạo cụ** (5%/nấc, 0,1×–10×); lăn ở chỗ trống hoặc giữ Ctrl = zoom khung nhìn.
- Thanh công cụ: xoay 45°/tự do, nghiêng, nâng độ cao, rộng/cao/sâu (m), −/+, Gốc, Xóa (Delete), "Áp dụng cả loại".
- Ô 🎨 đổi màu từng đạo cụ.
- Nút 🌄 Nền: mặt sân (cỏ, cỏ sân bóng, bê tông, gạch đỏ, gạch lát, đường nhựa, cát, sàn gỗ) và 17 cảnh xung quanh (xem 04-phoi-canh-xung-quanh.md); giờ trong ngày (hướng nắng); lưới 5 m; tên đạo cụ; nạp cảnh thật HDRI Poly Haven.

## Thẻ đạo cụ & Trình xem studio
- Thẻ: mã, nhóm, kích thước thật (app tự co giãn mô hình), trọng lượng, tồn kho, đơn giá thuê, hướng dẫn, ảnh 6 góc (tách nền cơ bản), trạng thái Verified 3D / AI Generated 3D / Image Billboard / Placeholder.
- **Kiểm tra chất lượng 8 tiêu chí** (hình dáng, kích thước, màu, hoa văn, chất liệu, ánh sáng, nhất quán góc nhìn, khả năng sử dụng) + ghi chú sai lệch. Chỉ chọn được Verified khi đủ 6 ảnh và 8 tiêu chí "Đạt".
- Trình xem studio: xoay 360°, 6 góc chuẩn, so sánh chồng ảnh gốc, nền trắng/tối/trong suốt, xuất PNG 1024–4096 px (có AO), **xuất bộ 6 góc ZIP** (6 PNG + tờ tổng hợp), xuất GLB (.zip kèm thong-tin.json).
- Tạo Image Billboard từ ảnh; nhập GLB/GLTF ≤ 8 MB (không Draco).

## Xuất kết quả
- 📷 Ảnh phối cảnh PNG theo góc đang xem.
- Xuất cả mặt bằng thành .glb → mở bằng Blender, chuyển sang SketchUp/Lumion/D5/Enscape/3ds Max.

## Lưu ý
- Số liệu điện, tải trọng, truss chỉ để lập phương án sơ bộ; kỹ thuật viên có chứng chỉ phải kiểm tra trước khi thi công.
- Mô hình dựng sẵn mang tính tượng trưng (Placeholder); món cần giống thật thì nhập .glb.
