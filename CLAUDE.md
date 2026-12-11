# UDIKA Event Studio – quy tắc bắt buộc mỗi phiên (đọc trước khi sửa bất kỳ asset nào)

Nguồn quy chuẩn duy nhất: `docs/3d-quality/MASTER-3D-QUALITY-STANDARD.md`. Quy tắc chi tiết: `.claude/rules/`. Quy trình: `.claude/skills/udika-asset-qa/SKILL.md`.
Lỗi đã biết: `quality/known-defects/defects.json` – mọi asset mới/sửa phải được kiểm tra lại với TẤT CẢ lỗi đã biết.

1. Mọi thay đổi asset → bản mới `key__v2` (defPending) hoặc `defNew`; KHÔNG sửa đè builder đang dùng. Dự án cũ giữ bản trước (`key__v1`), chỉ nâng cấp khi người dùng bấm.
2. Đạo cụ hơi: phải khai báo hệ khí (`udxAirRec` → `g.userData.air`) và qua `udxAirCheck` (không DISCONNECTED_AIR_CHAMBER / VISUAL_ONLY_CONNECTION / INVALID_INFLATION_LOGIC / AIR_LINK_NO_CONTACT).
3. Nhà hơi liên hoàn: dựng bằng `udxCourse` (đệm + vách liền, cụm gắn vào vách) và qua `udxCourseCheck`.
4. Không gắn backdrop/băng rôn/chữ/logo vào đạo cụ (KD-006). Chữ là lớp người dùng tự thêm.
5. Sản phẩm rời (ống, ngựa, bóng, khối xếp hình, rào lẻ): khai báo `A.own(id, lý do, vị trí van)`; trong kho chọn lẻ được (`UDX_COLL`).
6. Kích thước: ghi rõ VERIFIED / ESTIMATED / UNKNOWN. Không ghi ước tính thành số đo thật.
7. Trạng thái duyệt trong `UDX_QA`. AUTO_APPROVED_* chỉ khi `python3 quality/gate.py` cho ĐẠT. Không tự sửa kết quả kiểm thử.
8. Sau sửa: xuất 6 góc (Trước, Sau, Trái, Phải, Chéo 3/4, Trên xuống) bằng three.js thật, lưu `audit/…/<key>_6goc*.jpg`.
9. Không triển khai lên studio.udika.com.vn; không xoá dữ liệu khách / cache người dùng.
10. Mỗi lỗi người dùng phản ánh → thêm vào `quality/known-defects/defects.json` + test trong `tests/` + rà các asset cùng nhóm (`udxVisualAudit`).

## Ảnh thật là chuẩn cao nhất (26/11 18:25)
Khi đã có ảnh sản phẩm thật thì tuyệt đối không tự thiết kế lại. Quy tắc đầy đủ ở `docs/00-QUY-TAC-DUNG-MO-HINH.md` mục 7.

Các bước bắt buộc:
1. Gom đủ ảnh của đúng mẫu đó.
2. Dựng lại theo ảnh, ưu tiên `udxRelief` (`tools/relief`) cho đồ hơi dạng tấm.
3. Làm tờ so sánh ảnh gốc với render cùng góc.
4. Chỉ duyệt khi đạt ngưỡng và soi bằng mắt không còn lệch rõ.
5. Cập nhật dấu vân tay ở `quality/golden-assets/`.
6. Chạy `python3 quality/gate.py`.

## MASTER PROMPT 26/11 19:17 – bắt buộc mọi phiên
- Đọc `docs/00-QUY-TAC-DUNG-MO-HINH.md`:
  - mục 7: ảnh thật là chuẩn;
  - mục 8: vật liệu;
  - mục 9: chỉnh sửa;
  - mục 10: quy trình nhập asset.
- Đọc thêm `quality/known-defects/defects.json` (KD-001…KD-019).
- Danh sách chính thức: `audit/DANH-SACH-CHINH-THUC-*.xlsx`. Cập nhật sau mỗi đợt.
- Không báo "xong" nếu chưa có bằng chứng: test, tờ so sánh, thử chuột thật trên bản chạy. Phần chưa làm phải ghi rõ.
- Nhân vật thương hiệu nổi tiếng không dựng (KD-019).

## 26/11 22:00–23:00 – yêu cầu đã thống nhất (KHÔNG được quên)
- Kho: nhóm "Dựng từ ảnh của tôi" luôn hiện (nhãn Chính thức / Chờ so sánh cùng góc); kho chính thức = chỉ mẫu IoU ≥ 0,95 cùng góc (`UDX_PHOTO_VERIFIED`).
- Smart Backdrop (đợt 30, `fix30`): mỗi backdrop là 1 món có `it.bd` + Asset ID riêng; ảnh thiết kế trong `S.bdLib` (phiên bản, ghim theo mặt); KHÔNG kéo méo (UV + kích thước mặt in), Stretch chỉ khi người dùng chọn; màu đúng tệp (MeshBasic, toneMapped=false, sRGB).
- Tên thư viện (`LM[key].name`, đồng bộ libmeta) ≠ tên món trong dự án (`it.name`). Đổi tên KHÔNG đổi Asset ID. Tên cũ giữ làm từ khoá + lịch sử khôi phục được.
- Tìm kiếm qua chỉ mục siêu dữ liệu (`udxSearch`), không dựng mô hình; có dấu/không dấu, tên cũ, mã asset, danh mục, chất liệu, gần đúng 1 ký tự.
- Chọn nhiều (`R.multi`) ≠ nhóm (`inst.g`, lồng nhau qua `inst.gs`). Ctrl+C/V/D/G, Ctrl+Shift+G; bảng kéo vùng có 🗑 Xoá + ⧉ Nhân đôi.
- Chiều cao địa điểm: tham khảo cho tới khi đo từ ảnh mặt đứng (`o.hm`, ≥ 2 ảnh lệch ≤ 10 % = đối chiếu).
- Kiểm thử bắt buộc thêm: t52–t56 (gate).

## Đợt 37 (10/12 21:10) – giao diện ✏ Vẽ / ⚙ Đầy đủ
- Mặc định chế độ Vẽ (S.ui ≠ 'full'): 3 tab; chức năng nâng cao chỉ ẩn (`.udx-full-only`, `UDX_VE_OFF`), KHÔNG xoá. Thêm nút mới thì đặt vào 📤 Xuất / ⋯ Thêm (`#udxMenuOut`, `#udxMenuMore`), không thêm hàng mới vào thanh công cụ 3D.
- Mở lần đầu / "+ Dự án mới" = sân trống (KD-032). Kiểm thử cần mẫu Bãi biển + Đầy đủ: init script đặt `localStorage udika_start_tpl='beach'` và `teamstage_ui_v2.ui='full'` (xem PRE37 trong t62–t64).
- Tên kho: tên ngắn ở `UDX_SHORT` (mã → [tên, kích thước, ước tính]); tên dài cũ ở `UDX_LONG` (tìm được, dùng lại được). Tên anh tự đổi (LM[key].name) luôn ưu tiên. Mẫu mới: đặt tên ngắn ngay từ đầu, kích thước ghi vào dữ liệu, không ghi vào tên.

## Đợt 38 (10/12 22:03) – nhìn thật, đúng chất liệu
- Khi dựng mẫu: dùng đúng hàm vật liệu `VINYL` (bạt PVC), `PLASTIC`, `RUBBER`, `METALP` theo `docs/00-QUY-TAC-DUNG-MO-HINH.md` mục 8b. Bạt PVC = bán bóng + vân dệt chéo (lớp `udxMatFor` trong `buildModel`), không bóng như nhựa, không mờ như giấy.
- Ánh sáng / mặt sân / bóng tiếp đất / ảnh chụp cộng dồn nằm ở khối ĐỢT 38 cuối `index.html` (`UDX38_OK`, chỉ chạy với three r128 thật; kiểm thử dùng three giả thì bỏ qua).


## Đợt 39 (10/12 22:12–23:40) – thư viện đạo cụ THAM SỐ, dựng theo sản phẩm thật
- Mẫu mới = **họ tham số** `udxFam(id,{ps,b})` + **bộ thông số theo sản phẩm thật** `defParam(key,fam,tên,kw,preset,{ref,dims})`. Thông số: num (min/max chặn), col (màu từng phần), sel, logo. Không dựng lại khối cố định cho từng biến thể.
- Món đã đặt chỉnh 📐 Thông số → `it.pp` (đã chặn giới hạn, bỏ giá trị trùng mặc định) → mã phái sinh `key~băm` (alias, ẩn khỏi kho); `udxPPEnsure` đăng ký lại khi mở dự án. Logo người dùng lưu trên món `it.lg` (ảnh ≤ 384 px), dán lên ô logo của họ. Bảng đổi màu cũ ẩn với mẫu tham số.
- Hình khối 3D thật (udxVarTube/udxPuffBar/udxCourse), KHÔNG chiếu ảnh 2D thành vật thể. Chữ/hoạ tiết in của NSX không dựng (KD-006); mẫu nhân vật bản quyền bỏ qua (KD-019).
- Mẫu mới trạng thái `PENDING_REVIEW` (Chờ duyệt, chỉ hiện ở ⚙ Đầy đủ) tới khi anh duyệt; kích thước `verified` = số trên trang NSX, còn lại `estimated`. Ảnh NSX chỉ để tham chiếu – không chép vào repo, chỉ lưu link (`audit/dot39-thu-vien-1012/khao-sat-dao-cu-NSX-1012.xlsx`).
- Quạt thổi trong mẫu mới: `udxBlowerAt` (quạt vàng theo ảnh anh); quạt cam cũ `blower()` giữ nguyên cho mẫu cũ.
- Đồ kín khí: `A.own(id, lý do, [vị trí van])` bắt buộc có vị trí van. Kiểm thử: t68.

## Đợt 40 (11/12 01:40) – sửa đồ hơi sai theo bảng duyệt, copy nhiều, chống copy mã
- Mẫu cũ SAI so với hàng thật → dựng mẫu MỚI theo ảnh/trang NSX (defNew/defParam, Chờ duyệt, có `replaces` + link nguồn trong UDX_QA), KHÔNG sửa đè builder cũ; rồi GỠ mẫu cũ khỏi kho qua `UDX40_HIDE` (alias + hiddenReason, cả `__v2`; `udx40Hide()` chạy lại sau `udxApplyApprovals`). Dự án cũ vẫn dựng mã cũ – không xoá dữ liệu khách. Mẫu đã gỡ Đợt 40: obstaclecastle, ud_obstacle_ry, vic_obstacle, dm_obstacle16, gg_bouncepad, walkingtrack, vic_climbtower, vic_foosball, ud_obstacle_ryb.
- Ống hơi dựng bằng `udxVarTube` ở Đợt 40 phải bọc `udxVT()` (flip winding) để mặt ngoài hướng ra – nếu không sẽ nhìn thủng thấy sàn.
- KHÔNG gỡ mẫu `UDX_PHOTO_VERIFIED` chỉ vì thiếu chi tiết (vd cổng chào thiếu nhân vật) – sẽ phá t49/t52; giữ mẫu, ghi chú cần file thiết kế.
- Copy nhiều: `udxArrayAdd({cols,rows,gapX,gapZ,leftX,upZ})` + nút `data-act="udxArray"` trong khung chọn; phím mũi tên nhích vật, [ ] xoay. Giới hạn MAXI=24/loại.
- Chống copy: dòng bản quyền đầu `index.html` (giữ qua mọi lần build vì nằm trước mốc ĐỢT) + `__udxGuard`. Không khoá tuyệt đối được (app chạy trình duyệt) – nói rõ với anh, cần obfuscate khi triển khai.
- Kiểm thử thêm t69 (sửa theo bảng), t70 (chống copy), t71 (copy nhiều) vào gate.

## Đợt 41 (11/12 06:58) – thương hiệu UDIKA cho mọi tên hiển thị
- brand41 (chạy lúc tải, trước e.js): tên hiển thị (UDX_SHORT[k][0] + M3[k].n) bỏ tên đơn vị khác + mã NSX, gắn hậu tố ' - UDIKA'. Dùng window.udxBrand41(name) cho tên thêm sau. Regex ký tự `[–;,\-]` phải để `-` cuối lớp (tránh "Range out of order"). KD-039, test t66 (đo độ dài bỏ ' - UDIKA').
- GIỮ link nguồn/đối chiếu trong UDX_QA.ref + audit/ (hồ sơ truy xuất nội bộ). Giữ kw để tìm theo tên cũ.
- CHƯA làm (chờ anh quyết): "duyệt toàn bộ cho khách xem" – đã thử thấy đụng quy tắc kho chính thức (mặc định chỉ hiện mẫu đã so ảnh thật, UDX_PHOTO_VERIFIED) và phát hiện mẫu còn lỗi thật (arch2_win/grow khối lơ lửng, hippo4 trụ đầu phẳng, tiger/clear thiếu ảnh). Đã đo liền khối bổ sung 23 mẫu sạch vào quality/reports/lien-khoi-do-hoi-20261211-0710.json để sẵn sàng duyệt khi anh đồng ý mở rộng kho chính thức.

## Đợt 41b (11/12 07:50) – mở rộng kho chính thức + loại mẫu không đúng quy cách
- Chuẩn "đúng quy cách" = đo liền khối three.js thật (udxInflAudit): 1 khối hơi liền HOẶC bộ nhiều món (report.sets), KHÔNG khối rời/lơ lửng, KHÔNG cạnh sắc, khí ĐẠT, CÓ trong quality/reports/lien-khoi-do-hoi-*.json (tên tệp phải SẮP CUỐI: dùng YYYYMMDD-HHMM, vì gate lấy [-1] lexical).
- approve41 (Đợt 41): mẫu Chờ duyệt đạt chuẩn → AUTO_APPROVED (udxOfficial=AUTO_APPROVED&!recheck → kho chính thức cho khách, cả ✏ Vẽ). UDX_REMOVE41 = mẫu đơn rời/lơ lửng/trùng → ẩn (alias+hiddenReason). UDX_KEEP41 = chưa đạt nhưng chưa loại → giữ pendingNew. Tôn trọng LM[key].approved===false.
- Sửa mẫu lỗi (mẫu Chờ duyệt được sửa trực tiếp vì chưa dùng trong dự án official): arch2 chân khung P3(_,bh*.45) cho chạm đế (hết lơ lửng); bể hà mã = LatheGeometry bo cạnh thay CylinderGeometry (hết TRỤ_ĐẦU_PHẲNG).
- Mở rộng kho chính thức đổi nghĩa t49/t52 (view mặc định = mọi mẫu udxOfficial, gồm trọn UDX_PHOTO_VERIFIED). Test t72 (KD-040).
- Bộ nhiều món: ghi vào report.sets + 'a'[1]='R<n>' để gate không coi là khối rời.
- CHƯA làm: ~400 mẫu gốc cũ chưa gắn AUTO_APPROVED nên mặc định (qaOnly ON) khách thấy ~132 thẻ; nếu anh muốn khách thấy TOÀN BỘ thì cân nhắc đổi mặc định qaOnly=OFF hoặc duyệt nốt mẫu gốc (cần rà quy cách).
