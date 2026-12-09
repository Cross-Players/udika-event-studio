# UDIKA STUDIO – MASTER 3D QUALITY STANDARD (phiên bản 1 – 26/11/2026 00:50)

**Nguồn:** tổng hợp từ các yêu cầu anh gửi trong phiên 25/11 (19:54 → 23:41): các tệp đính kèm 301d768a, 910981a4, 487250a4, cc1eca2b, bb623b6a, 7de8116e, 357840ca, fb8d4d43, 940cb159, 17db7d38, 49265945, f50b2ba0, 14600932, 753df20a, 1e90da3a cùng các tin nhắn trong phiên.
**Phạm vi đã đọc:** chỉ những yêu cầu còn trong ngữ cảnh của phiên này và tài liệu trong repo. Lịch sử các phiên trước đó **chưa khôi phục được**, nên chưa được tổng hợp vào đây.

## A. Quy định bắt buộc (mọi asset)
1. **Theo sản phẩm thật.**
   - Đúng hình dáng, cấu tạo, tỷ lệ, vật liệu, cách liên kết, nguyên lý vận hành và công năng theo ảnh thật, catalogue hoặc bản vẽ.
   - Không đoán phần không nhìn thấy mà khai là đã xác minh.
2. **Trả lời 5 câu trước khi duyệt:**
   - dùng để làm gì;
   - làm bằng gì;
   - giữ vững bằng cách nào;
   - các bộ phận nối với nhau ra sao;
   - nếu dùng thật thì có gì vô lý không.
3. **Kích thước** ghi một trong ba mức: VERIFIED, ESTIMATED hoặc UNKNOWN.
   - Được phép ước lượng.
   - Không được ghi số ước lượng thành số đo thật.
4. **Không thêm backdrop, băng rôn, chữ hay logo** vào đạo cụ (KD-006). Chữ và nhận diện thương hiệu là lớp do người dùng tự thêm.
5. **Không đặt khối sát nhau, đổi màu hay chỉnh ánh sáng** để che lỗi liên kết (KD-002).
6. **Phiên bản:**
   - Mỗi lần sửa tạo bản mới; có rollback.
   - Dự án cũ không tự nâng cấp.
   - Không xoá dữ liệu khách, không xoá cache người dùng.
7. **Xuất 6 góc** (Trước, Sau, Trái, Phải, Chéo 3/4, Trên xuống) bằng three.js thật, xem kỹ cả góc sau và góc trên.
8. **Không tuyên bố hoàn thành** khi chưa có bằng chứng kiểm thử trên bản chạy thật. Không deploy production khi chưa được duyệt.

9. **Đồ hơi phải liền khối hoặc liên thông khí hợp lý** (yêu cầu 26/11 06:11). Đo bằng `tools/infl-audit.js` trên three.js thật; chi tiết `.claude/rules/do-hoi-bom-hoi.md` mục NGUYÊN TẮC GỐC; KD-010…KD-013.
10. **Trạng thái duyệt** (lệnh 06:11 – dbe94c19): `AUTO_APPROVED_VERIFIED`, `AUTO_APPROVED_ESTIMATED`, `AUTO_REWORK` (= `NEEDS_REWORK`), `BLOCKED` (= `LICENSE_BLOCKED` hoặc lỗi nghiêm trọng chưa sửa), `INSUFFICIENT_REFERENCE`. Đây là duyệt mô hình phục vụ thiết kế 3D, không phải chứng nhận an toàn sản xuất/thi công.

11. **Câu hỏi xưởng may** (15:11): "Đưa model này cho xưởng may bạt PVC sản xuất thật thì họ có làm được không?" – KHÔNG → không duyệt. Mẫu lỗi nặng chưa có bản làm lại bị loại khỏi kho (`UDX_DEFECT`, gate điều 5); mẫu đã có bản làm lại dùng bản làm lại cho đối tượng mới (`UDX_REPLACED`), dự án cũ vẫn ghim bản cũ. Chi tiết: `.claude/rules/do-hoi-bom-hoi.md` mục CÂU HỎI XƯỞNG MAY; KD-014.

## B. Quy định theo vật liệu
Chi tiết trong `.claude/rules/`:
- `do-hoi-bom-hoi.md`: đạo cụ hơi, bạt PVC bơm hơi;
- `vai-luoi-day.md`: vải, bạt, lưới, dây;
- `khung-cung.md`: kim loại, gỗ, tre, nhựa.

Riêng **cao su và mút** chưa có quy tắc riêng, xem hạng mục còn thiếu ở mục G.

## C. Quy định theo nhóm sản phẩm
- **Nhà hơi liên hoàn:**
  - Dựng bằng `udxCourse`, theo tuyến di chuyển thật.
  - Qua 2 bước kiểm tra: liên kết (`udxCourseCheck`) và hệ khí (`udxAirCheck`).
- **Sản phẩm rời** (ống, ngựa, bóng, khối xếp hình, rào lẻ):
  - Chọn lẻ được (`UDX_COLL`), tách được cụm cũ, Nhóm/Bỏ nhóm giữ nguyên toạ độ.
  - Mỗi chiếc là một đơn vị bơm riêng có van.
- **Cổng, sân khấu, standee:** bảng in là bộ phận thật nên được giữ. Nội dung chữ trên bảng phải thay được (hạng mục còn thiếu, xem mục G).

## D. Phương pháp triển khai
`.claude/skills/udika-asset-qa/SKILL.md`: bộ công cụ dựng hình, cách khai báo hệ khí, `defPending` và `UDX_QA`.

## E. Tiêu chí kiểm thử
`tests/t35` → `t40` (chạy trên THREE giả lập), `quality/gate.py`, và `udxVisualAudit()` (chạy trong trình duyệt có WebGL).

## F. Điều kiện tự động duyệt kỹ thuật
Một mẫu chỉ được gán `AUTO_APPROVED_VERIFIED` hoặc `AUTO_APPROVED_ESTIMATED` khi `quality/gate.py` đạt cả 5 điều:
- hệ khí hợp lệ;
- liên kết hợp lệ (với nhà hơi liên hoàn);
- có ảnh thật làm nguồn;
- có ảnh 6 góc;
- **liền khối đo trên three.js thật** (không khối hơi rời/lơ lửng ngoài bộ món rời đã tách, không hộp/trụ cạnh sắc ngoài ngoại lệ có lý do);
- **không nằm trong UDX_DEFECT** và trả lời ĐƯỢC câu hỏi xưởng may.

Mẫu có trạng thái `NEEDS_REWORK`/`AUTO_REWORK`, `INSUFFICIENT_REFERENCE`, `LICENSE_BLOCKED`/`BLOCKED` không bao giờ được tự duyệt.

**Ngoại lệ:** chủ sản phẩm có thể bấm "Bỏ duyệt" bất cứ lúc nào; thao tác này ưu tiên hơn duyệt tự động.

## G. Bảng đồng bộ yêu cầu ↔ mã nguồn (cập nhật 26/11 07:30)

| Yêu cầu | Trạng thái | File / hàm | Còn thiếu | Kiểm thử |
|---|---|---|---|---|
| Lấy lẻ từ cụm, tách cụm đã đặt, Nhóm/Bỏ nhóm | Đã có | `UDX_COLL`, `udxSplitPlaced`, `isSel`/pointer, `inst.g` | Chưa thử bằng chuột thật | t35, t36 (giả lập) |
| Duyệt và đổi phiên bản, không quay về bản cũ | Đã có | `udxApplyApprovals`, `udxPinLegacy`, `udxUpgrade`/`udxRollback`, `APP_VERSION` | Chưa đưa lên studio.udika.com.vn | t36, t38 |
| **Câu hỏi xưởng may / loại mẫu phi lý** | 3 mẫu làm lại, 14 mẫu loại khỏi kho (15:30) | `UDX_DEFECT`, `UDX_REPLACED`, `udxPanelPillow`, `udxHorseStick2` | Rà vật liệu vải/bạt trông như nhựa cứng; làm lại 14 mẫu bị loại | t42 + gate điều 5 |
| **Liền khối đồ hơi (đo three.js thật)** | 155 mẫu đã đo; 78 bản sửa chờ duyệt; 17 bộ tách món | `tools/infl-audit.js`, `udxInflV2`, `UDX_INFL_FIX`, `UDX_INFL_SETDEF` | 11 mẫu phải dựng lại, ~19 mẫu chưa đo (xem báo cáo) | t41 + gate điều 4 |
| Hệ khí liên thông | Đã có, áp cho 15 mẫu (thêm ngựa nhún) | `udxAirRec`, `udxAirCheck`, `udxAirSpec` | ~200 mẫu hơi còn lại chưa khai báo | t39, t40 |
| Liên kết nhà hơi liên hoàn | 2 mẫu | `udxCourse`, `udxCourseCheck` | `vic_obstacle`, `ud_obstaclecamo`, `ud_obstacleorange`, `ud_obstacle_slide`, `slide`… | t37 |
| Rà lỗi nhìn thấy ngay toàn kho | Đã chạy 1 lần trên bản đang chạy | `udxVisualAudit` | Chưa chạy trên bản mới (cần trình duyệt mở được bản mới) | báo cáo JSON |
| Bỏ backdrop/chữ | 3 mẫu đã bỏ | `dm_obstacle16`, `dm_minesweep`, `dm_racegate` (bản sửa) | Phân loại 53 mẫu có mặt phẳng in hình/chữ | t37, t40 |
| Đổi màu theo vùng bộ phận, màu riêng từng chiếc | **Chưa** | `it.colors` đổi theo màu gốc, áp cho cả dòng | Vùng màu theo bộ phận | – |
| Tìm Internet, nhập mô hình, kiểm giấy phép | **Chưa bắt đầu** | – | Toàn bộ | – |
| Hợp nhất mẫu trùng | 13 mẫu ẩn khỏi kho (không xoá) | `UDX_DUP` | Rà trùng toàn kho có xác minh | t36 |
| Hiệu năng 20/50/100/200 đạo cụ | **Chưa** | – | Đo trên WebGL thật | – |
| Thử bằng chuột thật | **Chưa** | – | Cần anh tự đăng nhập claude.ai trong trình duyệt tích hợp | – |
| Cổng chặn phát hành | Đã có | `quality/gate.py`, CI `.github/workflows/quality-gate.yml`, Stop hook | – | demo mẫu lỗi bị TỪ CHỐI |
