# Đợt 25 – 44 đạo cụ mới theo ảnh và bản vẽ (26/11, 16:20 → 17:21)

Phiên bản: `2026.11.26-1730`

## Kết quả cổng phát hành
- `python3 quality/gate.py`:
  - **MỞ**. 46 mẫu tự duyệt được chấp nhận.
  - Bộ REQUIRED t35–t43 đều đạt.
- `--demo`:
  - Mẫu lỗi cố ý bị **chặn**, cổng **ĐÓNG**.
- Test cũ t21–t33:
  - Đều đạt.
- t34_scale:
  - Đạt ở 100, 1 000 và 10 000 dự án.
  - Ở 100 000 dự án, trình duyệt thử bị sập. Lỗi này có sẵn: chạy lại cùng lệnh trên bản 15:30 cũng sập.

## Cách kiểm
- Mỗi mẫu được dựng trên three.js r128 thật (trang thử) và đo bằng `udxInflAudit`:
  - số cụm, khối rời hoặc lơ lửng;
  - hộp, trụ cạnh sắc;
  - minY.
- Hệ khí được kiểm bằng `udxAirCheck`.
- Mỗi mẫu có ảnh 6 góc: trước, sau, trái, phải, chéo 3/4, trên xuống.
- Số đo của từng mẫu nằm trong `lien-khoi-do-hoi-1730.json`.

## Kích thước
- **Theo bản vẽ (VERIFIED):**
  - hầm cầu vồng 12 × 6 × 4,1 m;
  - vượt chướng ngại 18 m (đoạn 8 m và đoạn 10 m);
  - khung thả bóng 7 cột;
  - cầu trượt nước 2 làn (cả 2 màu);
  - nhà hơi cây dừa 7 × 4 × 4 m;
  - cổng kẹo ngọt 8,07 × 4,53 m;
  - cổng lâu đài 8,05 × 5,06 × 2,66 m;
  - cổng chữ V 8,04 × 4,28 m.
- **Ước lượng theo ảnh:** tất cả các mẫu còn lại.

## Chưa đạt, ghi rõ
- **Cổng rừng, cổng vũ trụ:** NEEDS_REWORK, chưa có nhân vật đúng như ảnh. Cần file thiết kế nhân vật.
- **Cổng lâu đài:** thỏ và gấu là linh vật đơn giản tự dựng, chi tiết mặt kém ảnh mẫu.
- **Trang phục ballerina:** tay hơi trông giống cánh.
- **Tường ném bóng 12 lỗ:** cây góc mới dựng ở mức đơn giản.
- **Ảnh 6 góc của 4 ki bowling hơi riêng lẻ:** dùng ảnh 6 góc của cả bộ 4 ki.
- **`ud_obst13_rainbow`:** ảnh 6 góc chụp trước khi dời cụm cột 0,25 m (sửa sau khi cổng chặn bắt lỗi).

## Bản quyền
- **Pikachu:** không dựng.
- **Tường ném bóng (ảnh mẫu có nhân vật Angry Birds):** chỉ dựng kết cấu, không in nhân vật.
- **Ảnh mẫu:** không chép logo, chữ hay số điện thoại.
