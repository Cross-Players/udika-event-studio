# Bàn giao cho lập trình viên – UDIKA Event Studio

Cập nhật: 24/11/2026. Bản trong kho (`index.html`) giống từng byte với bản đang chạy trên link claude.ai (phiên bản 1795519535-1d9e). Phần khác nhau giữa hai nơi chỉ là **dữ liệu**, xem mục 2.

---

## 1. Chạy và kiểm tra nhanh

| Cách chạy | Dữ liệu | Ghi chú |
|---|---|---|
| Link claude.ai | Kho chung của artifact (`window.claude.use('db')`) | Nhiều người dùng chung, có "Nạp cảnh thật" (assets) |
| GitHub Pages / web tĩnh bất kỳ | IndexedDB `udika_local_db` trên từng trình duyệt | Lần mở đầu tiên tự nạp `udika-data.json` nằm cạnh `index.html` |
| Mở file `index.html` trực tiếp (file://) | IndexedDB, **không** tự nạp `udika-data.json` (trình duyệt chặn fetch file://) | Dùng nút **⇪ Khôi phục từ file sao lưu** |

Chạy thử tại máy:
```bash
cd udika-event-studio
python3 -m http.server 8000     # rồi mở http://localhost:8000
```
Muốn nạp lại dữ liệu mẫu: DevTools → Application → IndexedDB → xoá `udika_local_db` → tải lại trang.

## 2. Dữ liệu đi kèm (`udika-data.json`)

Định dạng chung cho cả nút Sao lưu, nút Khôi phục và việc tự nạp:
```json
{ "app": "UDIKA Event Studio", "version": 1, "exportedAt": "...",
  "collections": { "projects": [ { "id": "bv73hff0e", "data": { ... } } ],
                   "models": [], "modelfiles": [], "libmeta": [], "realassets": [] } }
```
Trong file kèm theo có 3 dự án:
- `bv73hff0e`: dự án bãi biển chính, 38 đạo cụ đã đặt.
- `l2fbmzyp0`: "Team building Gắn kết".
- `pv12npdfz`: "Team building Biển xanh & Gala dinner".

**Còn thiếu:** mẫu 3D tự nhập `tuonghoi.json` (id `u_0n1nkvo2p`, khoảng 1 MB). Hai đạo cụ "tuonghoi.json" trong dự án chính sẽ chưa hiện cho tới khi bổ sung mẫu này bằng một trong hai cách:
1. Mở link claude.ai → tab **Dự án** → **⇩ Sao lưu toàn bộ dữ liệu (.json)**, rồi lấy file đó thay cho `udika-data.json` (cách này lấy đủ mọi thứ), hoặc
2. Trên bản GitHub: **Kho của tôi** → nhập lại file gốc `tuonghoi.json`.

### Lược đồ một dự án (`projects/{id}`)
```
project   {name, client, date, place, pax, ground:'grass'|'beach'|..., gala, galaStart, start, food, photo, shirt}
site      {w, d, hour (giờ trong ngày, 16.25 = 16:15), surround (khoá SURR_UI: 'auto'|'park'|'beach'|'beachbay'|...|'none')}
stage     {w, d, h, ledW, ledH}           ← sân khấu mặc định
seat      số ghế/bàn tiệc
teams     {count, names[], members}
games     [id game]                         ← trạm game; vị trí trong positions[id] = {x, z}
positions {gameId: {x, z}}
fx        {coord|gate|medic|zone|stage|foh|tables: {x, z, sx, sy, sz, del}}  ← khu cố định: dời, phóng, xoá
items     [{id, name, area, calc:'fixed'|'team', qty, unit, spec, src (game id hoặc ''), done, note, owner,
            model (khoá M3 hoặc 'u_<id>' cho mẫu tự nhập),
            colors {màu gốc hex: màu mới hex},
            place {mode:'day'|'night', inst:[{x, z, y?, r, rx?, rz?, sx, sy, sz}]}}]
view2d    '3d' | 'split' | '2d'
updatedAt timestamp ms
```
Các collection khác: `models` (mô tả mẫu tự nhập), `modelfiles` (file mẫu chia thành nhiều chunk), `libmeta` (thẻ đạo cụ: kích thước thật, trạng thái Placeholder/Verified, bảng QA), `realassets` (HDRI/vân thật đã nạp).

## 3. Bản đồ mã nguồn (`index.html`, khoảng 4.534 dòng)

| Dòng | Phần |
|---|---|
| 1–221 | HTML + CSS (`#plan2d`, `.v-split`, `.v-2d`, thẻ, studio…) |
| 222 | **Shim chạy ngoài Claude**: IndexedDB thay `window.claude`, tự nạp `udika-data.json` |
| 247 | Dữ liệu: `CATS`, danh mục game, đạo cụ theo game |
| 297 / 309 | Tiện ích, tính toán số lượng |
| 317 | Trạng thái & dự án: `S`, `PJ`, `save()` (350), `initDB` (371–374: chỗ gọi `claude.use`), `onSnapshot` |
| 549 | Giao diện: render các tab; `libCats()` (737) là danh mục thư viện |
| 815 | Sự kiện chuột/bàn phím, kéo thả, **lăn chuột phóng to/thu nhỏ đạo cụ** (trong `bindPointer`) |
| 981 | Thư viện mô hình: vật liệu (VINYL, PLASTIC, RUBBER, METALP, WOOD, FAB…), `MH`, `M3`, `defM` (1001) |
| 1248–2385 | Các đợt đạo cụ game: KingTool `kt_`, VIC `vic_`, Diamond `dm_`, Google `gg_`, UDIKA `ud_` |
| 2386 | Cây theo loài (`spTree`, SPEC), dừa (`palmTree`, `palmKit`) |
| 2468 / 2568 | Phối cảnh bãi biển / bãi cỏ (`beachExtras`, `parkExtras`) |
| 2619 / 2811 / 2869 | Sân khấu trọn bộ, nhà bạt, tiệc `sk_` (3 đợt) |
| 2790 | Cảnh nhà xưởng, trường học (`urbanExtras`) |
| 2899 | **Mặt bằng 2D** (`plan2dCollect`, `plan2dDraw`, `setView2d`, `plan2dPNG`) |
| 2943 | **Sao lưu / khôi phục** (`BACKUP_COLS`, `dbExport`, `dbImport`) |
| 2960 | Nhà cửa |
| 3097 | Kho của tôi: nhập GLB/JSON, lưu chunk vào `modelfiles` |
| 3265 / 3324 | Dựng cảnh 3D, trời, biển, bóng đổ |
| 3458 | Chụp ảnh phối cảnh, xuất PNG/GLB |
| 3529 | Thẻ đạo cụ, ảnh 6 góc, bảng QA 8 tiêu chí (`QAC`) |
| 3699 | Trình xem studio |
| 3846 / 3856 | Va chạm cơ bản; mặt sân & cảnh xung quanh (`SURR_UI`) |
| 3969 | Cảnh thật HDRI + vân PBR (Poly Haven CC0, cần `assets`) |
| 4523 | Khởi động |

Số mô hình: 457, gồm `kt_` 96, `ud_` 78, `dm_` 57, `sk_` 53, `vic_` 19, `gg_` 16, cây/dừa và mẫu gốc.

## 4. Thêm một đạo cụ mới

```js
// đặt trước dòng: /* ---- NHÀ CỬA: nhà phố, biệt thự mái ngói, chòi lá ---- */
defM('ud_tenmoi', 'Tên hiển thị (kích thước)', ['từ khoá','tìm kiếm'], (g,h)=>{
  const m = MH(g);                       // m(geometry, màu hex hoặc vật liệu, {x,y,z,rx,ry,rz})
  m(new THREE.BoxGeometry(2,1,1), VINYL('#e53935'), {y:.5});
  // đơn vị mét, gốc ở mặt đất, mặt trước hướng +z
});
```
- Tiền tố quyết định nhóm trong thư viện: `ud_` → UDIKA, `sk_` → Sân khấu trọn bộ, `kt_`/`vic_`/`dm_`/`gg_` → các kho tương ứng. Cây và dừa thêm tay vào danh sách trong `libCats()`.
- Màu khai báo bằng hex sẽ tự có trong bảng đổi màu của thẻ đạo cụ.
- Kích thước chưa đo thật thì để trạng thái **Placeholder** (mặc định); chỉ chuyển Verified khi có số đo và ảnh đối chiếu.
- Nếu có file `.glb` chuẩn của đạo cụ thì nhập qua **Kho của tôi** thay vì dựng bằng code.

## 5. Việc cần làm tiếp (ưu tiên từ trên xuống)

1. **Backend dùng chung**: viết lớp thay `window.claude` (Firebase/Supabase/API nội bộ) với cùng giao diện `collection(c).doc(id).get/set/delete`, `collection(c).onSnapshot(cb)` (snapshot có `docs`, `docChanges()`), `assets`, `downloads`. Mẫu tham khảo: shim ở dòng 222.
2. **Đăng nhập & phân quyền** (sale / thiết kế / quản lý), lịch sử phiên bản dự án.
3. **Tách module**: mô hình theo nhóm ra các file `.js` riêng, dùng Vite; tự lưu Three.js thay CDN (hiện r128 từ cdn.jsdelivr).
4. **Lưu trữ file lớn**: mẫu tự nhập đang chia chunk trong `modelfiles`; nên chuyển sang storage (S3/Firebase Storage).
5. **Kho đạo cụ**: khoảng 130 ảnh game và 18 video khách gửi chưa dựng mô hình; nhiều mẫu mới chưa kiểm tra bằng ảnh render thật (QA). Bổ sung kích thước đo thật và chuyển Verified.
6. **Chưa có**: chùm sáng moving head, người, xe; xuất báo giá PDF từ danh sách đạo cụ.
7. **Giai đoạn 2 (AI 3D)**: xem `02-kien-truc-va-lo-trinh.md`. Không được ghi là "AI tạo 3D" khi hệ thống chỉ ra ảnh 2D.

## 6. Đã kiểm tra / chưa kiểm tra

Đã kiểm tra:
- Mặt bằng 2D: kiểm bằng Three.js thật trên cảnh mẫu.
- Shim IndexedDB: xoá trạm game và chuyển chế độ 2D vẫn giữ sau khi tải lại trang (`tests/t25.py`).
- Tự nạp `udika-data.json` khi chạy qua http: nạp đủ 3 dự án (`tests/t26.py`).

Chưa kiểm tra:
- Nút Sao lưu / Khôi phục chạy trên link claude.ai thật.
- Phần lớn mô hình đợt mới chưa được render bằng Three.js thật.

Lỗi đã biết:
- Lần mở đầu tiên app vẫn tạo thêm 1 dự án mẫu "Team building Biển xanh & Gala dinner" bên cạnh các dự án nạp từ `udika-data.json`. Có thể xoá trong tab Dự án; nên sửa để chỉ tạo dự án mẫu khi kho trống sau khi nạp xong.
- Thông báo `d.length is not a function` / `createRadialGradient non-finite` chỉ xuất hiện trong test với THREE giả (mock), không phải lỗi app.

## 7. Bộ test (`tests/`)

Viết bằng Playwright Python, dùng Three.js giả (`mock.js`) và `window.claude` giả (`fakeclaude2.js`).
```bash
pip install playwright && playwright install chromium
python3 tests/t19.py udika ud_     # dựng thử toàn bộ mẫu của 1 nhóm, báo mẫu lỗi
python3 tests/t25.py               # chạy ngoài Claude: lưu IndexedDB, xoá trạm, 2D
python3 tests/t26.py               # web tĩnh tự nạp udika-data.json
python3 tests/t27.py               # hiệu năng dựng cảnh, hoàn tác, kéo trạm
python3 tests/t28.py               # sao lưu, 2D không WebGL, ghi kho lỗi
python3 tests/t29.py               # cảnh Gala riêng, phông chữ không dựng lại cảnh
python3 tests/t30.py               # mất CDN, chèn mã HTML, sao lưu hỏng, hai tab
python3 tests/t31.py               # độ mượt: gala đứng yên 15 hình/giây, chế độ nhẹ, giảm phân giải khi chậm
python3 tests/t32.py               # Kho của tôi: ghép khối, nhập file 3D, sửa, xoá, sao lưu, hai tab
python3 tests/t33.py               # Bối cảnh gọn: mặc định, bật/tắt, nhớ theo máy
python3 tests/t34_scale.py 100 1000 10000   # Đo kiến trúc lưu dự án với nhiều dự án (chậm; không phải kiểm thử đạt/lỗi)
```
Test tự tìm `index.html` ở thư mục cha của `tests/`. Muốn dùng Chrome có sẵn thì đặt biến môi trường `CHROME=/đường/dẫn/chrome`.

## 8. Tối ưu hiệu năng

Xem `docs/08-toi-uu-hieu-nang.md`. Tài liệu đó có số đo trước/sau, danh sách thay đổi, giới hạn còn lại và các bước triển khai. Bản thay đổi để duyệt nằm ở `changes/index-perf.diff`.
Khi sửa mã, lưu ý: chỉ gọi `save()` sau khi đổi dữ liệu, cảnh tự cập nhật nếu dữ liệu hiển thị thay đổi. Nếu đổi thứ nằm ngoài dữ liệu dự án (tài nguyên, thẻ kích thước) thì gọi `scheduleBuild()` để dựng toàn cảnh.

## 9. Cơ chế "Chờ duyệt" của kho đạo cụ 3D (bắt buộc đọc trước khi sửa kho)

Mục đích: dựng mẫu mới / sửa mẫu cũ mà **không làm thay đổi mẫu đang dùng trong các dự án đã có**.

- `UDX_APPROVED` (khoảng dòng 1152 `index.html`): danh sách mã đã được chủ sản phẩm duyệt. **Hiện đang rỗng** – chưa mẫu chờ duyệt nào được duyệt.
- `defNew(key, …)`: mẫu mới. Nếu `key` chưa có trong `UDX_APPROVED` → gắn `pendingNew`, hiện trong nhóm thư viện **"Chờ duyệt"**.
- `defPending(key, …)`: bản sửa của mẫu cũ, đăng ký dưới mã `key__v2`; mẫu gốc `key` **giữ nguyên** (bản gốc lưu ở `UDX_BASE[key]`). `defPendingFrom` / `defPendingSlab` là biến thể bọc builder cũ.
- Duyệt 1 mẫu = thêm mã vào `UDX_APPROVED` (mẫu mới) hoặc thay builder gốc bằng `__v2` (bản sửa) – **chỉ làm khi chủ sản phẩm đã xem ảnh so sánh và đồng ý**. Không tự duyệt.
- Hiện có 59 mẫu mới (`defNew`) + 36 bản sửa (`defPending`) đang chờ duyệt.
- Mã các đợt ngày 25/11 (18:50–20:00) gom ở `changes/dao-cu-25-11-dot-anh-18h50-20h.js` (trích nguyên văn từ `index.html`, chèn trước dòng `/* ===== CÂY THEO LOÀI`).
- Ảnh so sánh từng mẫu (ảnh thật / thiết kế bên trái, render 6 góc bên phải): `audit/evidence/`. Bảng đối chiếu ảnh – mẫu – trùng lặp: `audit/UDIKA_doi_chieu_anh.xlsx`.
- Quy tắc dựng mẫu: `docs/00-QUY-TAC-DUNG-MO-HINH.md`. Hàng đợi ảnh chưa dựng: `changes/HANG-DOI-25-11.md`.
- Kiểm 25/11 20:15: `tests/t19.py` (ud_, kt_, dm_, vic_, gg_) và t21–t33 đều ĐẠT, không lỗi JavaScript; không mã mẫu nào bị định nghĩa 2 lần. `t34_scale.py` là bài đo tải (không phải đạt/lỗi), ở mức lớn bị sập trang trong máy thử.

## 10. Cụm đạo cụ → lấy lẻ (bản thử nghiệm 25/11)
- Dữ liệu: **Asset** = mẫu `M3[key]` (ví dụ `ud_airtube26_1`, 1 ống). **Collection** = `UDX_COLL[key cụm]` (mẫu 1 chiếc, màu từng vị trí, toạ độ trưng bày). **Instance** = phần tử `it.place.inst[]`, có `id` riêng, x/z/y/r/sx/sy/sz riêng. Mỗi màu = 1 dòng đạo cụ `it` (cùng Asset + bảng đổi màu `it.colors`), `it.coll` ghi cụm nguồn. **Group** hiện là "Chọn cả loại" (`S.selAll`). **Kit** (`type:'kit'`) ghi quy tắc cấp phát vào ghi chú.
- Bấm hoặc kéo một cụm trong kho → `udxCollModal` (chọn từng chiếc, số lượng, đã chọn, toàn bộ cụm). Thêm bằng `udxCollAdd`. `addFromLib` và `normPlace` được bọc (mã đối tượng không trùng khi nhân bản).
- 9 cụm đã cấu hình: ud_airtubes26, ud_airtubes15, ud_airstick_yellow, ud_airstick_band, ud_horsestick, ud_handleball, giantballs, ud_ringrafts, ud_landboat5. Danh sách cụm đề xuất Loại A/C và các mẫu Loại B: `audit/UDIKA_ra_soat_ty_le_25-11.xlsx` (sheet "Cụm – lấy lẻ").
- Kiểm thử: `python3 tests/t35_cum_lay_le.py` (16 mục đạt). Chưa làm: đổi màu riêng từng đối tượng (cần tách dòng), nhóm tự do nhiều loại (cần Group ID), InstancedMesh.

## 11. Sửa nguyên nhân gốc – bản 2026.11.25-2245

**Vì sao anh vẫn thấy đạo cụ cũ (đã chứng minh):**
1. `studio.udika.com.vn` đang chạy bản build lúc 14:57 ngày 25/11 (859 852 byte). Bản này không có mã nào của buổi tối. Không phải lỗi bộ nhớ đệm: máy chủ trả `no-cache`, không có service worker.
2. Mọi bản sửa chỉ được lưu dưới mã `key__v2` (mục "Chờ duyệt") và chưa từng có nút duyệt. Vì vậy dự án vẫn dựng mã gốc, tức là bản cũ.
3. Cụm đã đặt trong dự án cũ là **một đối tượng gộp một mesh** (`udxCompact`). Bảng tách cụm chỉ áp dụng khi thêm mới từ kho, nên cụm cũ không tách được.

**Đã sửa (fix12, trước dấu `/* ===== CÂY THEO LOÀI`):**
- **Duyệt trong kho.** Thẻ mẫu có các nút "✓ Duyệt bản sửa", "✓ Duyệt mẫu mới" và "↺ Bỏ duyệt".
  - Trạng thái lưu ở `libmeta.<key>.approved`, đồng bộ nhóm qua DBX.
  - `udxApplyApprovals()` đổi `M3[key].b` sang builder `__v2` rồi gọi `bumpModel`, nên mọi dự án đang dùng mã đó dựng bản mới.
  - Bỏ duyệt sẽ trả về `UDX_BASE[key]`.
- **Tách cụm đã đặt.** `udxSplitPlaced(it,k)`, nút "✂ Tách cụm thành N … riêng".
  - Giữ đúng vị trí thế giới (đã tính góc xoay và tỷ lệ), màu và mã đối tượng mới.
  - Các chiếc sau khi tách nằm chung một nhóm.
- **Nhóm.** Dữ liệu dùng `inst.g`.
  - Shift/Ctrl + nhấp để chọn nhiều, rồi "⛓ Nhóm".
  - Nhấp vào một thành viên thì chọn cả nhóm. Nhấp đúp thì chọn riêng một chiếc (`R.sel.child`).
  - Có "⇱ Tách khỏi nhóm", "⛓ Bỏ nhóm" và "Chọn cả nhóm".
  - Kéo một thành viên thì cả nhóm di chuyển, kể cả khi các thành viên thuộc nhiều dòng (item) khác nhau.
- **Thông tin phiên bản** hiện trên bảng chọn: mã đối tượng · Asset ID · mã bản mẫu (băm builder) · `APP_VERSION` · three r128.
- **Mẫu trùng.** 13 mẫu trong `UDX_DUP` được gỡ khỏi kho (`alias`) nhưng **không xoá builder**, để dự án cũ vẫn dựng được.

**Dựng lại theo ảnh thật 22:23 (fix13, chờ duyệt):**
- `dm_tetris__v2`: thanh hơi tiết diện vuông bo tròn thay cho cầu + trụ; khung vuông hơi liền khối và bạt nền nhăn.
- `kt_obstacle14__v2`: theo 2 ảnh bãi biển.
- `ud_crawlover__v2`: thanh hơi liền khối, đầu mũi tên phồng.
- Bộ công cụ mới: `udxPVC`, `udxPuffBar`, `udxPuffRing`, `udxTarp`, `udxTetromino`.

**Kiểm thử:** `tests/t36_nhom_tach_duyet.py` – 18 mục, dùng THREE giả lập (mock), không phải nhấp chuột thật.
