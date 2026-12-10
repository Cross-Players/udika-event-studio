# UDIKA Event Studio

Phần mềm dựng mặt bằng sự kiện / team building 3D chạy trên trình duyệt. Toàn bộ app nằm trong **một file `index.html`** (HTML + CSS + JavaScript), không cần build.

## Chạy thử
- Mở trực tiếp `index.html` bằng Chrome/Edge, hoặc
- Đưa lên bất kỳ web tĩnh nào: GitHub Pages (Settings → Pages → Deploy from branch `main`, thư mục `/`), Netlify, Vercel, Nginx…

### Đóng gói để phát hành

Chạy `python3 tools/build.py` và đưa nội dung `dist/` lên máy chủ web. Bản đóng gói giữ tài nguyên 3D, Three.js và dữ liệu mẫu cạnh HTML. JavaScript ứng dụng có tên theo nội dung để trình duyệt lưu cache dài hạn. [Cấu hình cache khi triển khai](HUONG-DAN-TRIEN-KHAI.md#đóng-gói-bản-web-và-cache)

Một số tính năng cần Internet để tải tài nguyên từ CDN:
- `cdn.jsdelivr.net` – Three.js r128 + examples (GLTFLoader, GLTFExporter, SSAO…), cây EZ-Tree, HDRI/vân Poly Haven (CC0)
- `cdnjs.cloudflare.com`, `fonts.googleapis.com`

## Lưu dữ liệu – điều IT cần làm
App được viết cho môi trường Claude artifact và có dùng `window.claude.use('db' | 'assets' | 'downloads')` để:
- lưu dự án chung cho nhiều người (db), lưu ảnh/HDRI/mô hình nhập vào (assets), tải file xuất (downloads).

Khi chạy ngoài Claude (không có `window.claude`), app **tự tạo kho dữ liệu cục bộ bằng IndexedDB** (cùng giao diện `db`/`downloads`): lưu đủ dự án, mẫu 3D tự nhập, thẻ đạo cụ, ảnh; tải file xuất bình thường. Mỗi trình duyệt một dữ liệu riêng, chưa đồng bộ giữa các máy. Riêng "Nạp cảnh thật" (assets) chỉ chạy trên claude.ai.

### Mang dữ liệu từ link claude.ai sang bản GitHub
1. Mở link claude.ai của app → tab **Dự án** → **⇩ Sao lưu toàn bộ dữ liệu (.json)** → được file `udika-data.json`.
2. Đặt `udika-data.json` cạnh `index.html` trong kho. Khi mở bản web (GitHub Pages) lần đầu, app tự nạp file này.
3. Hoặc trên bản đang chạy: tab **Dự án** → **⇪ Khôi phục từ file sao lưu** → chọn file.

Muốn dùng chung cho cả công ty cần viết một lớp thay thế `window.claude` nối với backend riêng (ví dụ Firebase/Supabase/API nội bộ):
- `db`: các collection `projects`, `libmeta`, `modelfiles`, `realassets`… với `doc().get/set`, `onSnapshot`
- `assets`: upload/đọc file
- `downloads`: `save({filename, data})`
Tìm `claude.use(` trong `index.html` để xem đúng chỗ gọi (khoảng 4 chỗ, quanh dòng 337).

> **Lập trình viên đọc trước:** `docs/07-ban-giao-lap-trinh.md`.
>
> **Kiểm định kho 3D (25/11/2026):** `docs/10-kiem-dinh-kho-3d.md`, file Excel `audit/UDIKA_kiem_dinh_kho_3D.xlsx`, ảnh trước/sau `audit/evidence/`.

## Nội dung hiện có (24/11/2026)
- 457 mô hình 3D dựng bằng code (Three.js): đạo cụ game (UDIKA, KingTool, VIC, Diamond…), sân khấu trọn bộ, nhà bạt, bàn tiệc, cây, nhà cửa.
- 125+ trò chơi có hướng dẫn, 17 phối cảnh "Cảnh xung quanh" (công viên, bãi biển, vịnh, resort, nhà xưởng, trường học, hội trường…).
- Thẻ đạo cụ: kích thước thật, ảnh 6 góc, bảng kiểm tra chất lượng 8 tiêu chí, trạng thái Placeholder / Verified.
- Trình xem studio: xoay 360°, so ảnh gốc, xuất PNG (tới 4096 px), xuất bộ 6 góc, xuất GLB; nhập GLB.
- Lăn chuột trên đạo cụ để phóng to/thu nhỏ.
- **Mặt bằng 2D** song song 3D (nút Chỉ 3D / 3D + 2D / 🗺 2D), vẽ từ chính mô hình 3D, bấm chọn được, xuất PNG 2D 3000 px.

## Giới hạn đã biết
- Mô hình dựng bằng code, kích thước phần lớn là ước lượng (nhãn Placeholder), chưa đạt chuẩn ảnh render thương mại. Đạo cụ cần chuẩn cao nên đặt file `.glb` rồi nhập vào app.
- Chưa có chùm sáng moving head, người, xe.
- File lớn (~800 KB) vì chứa toàn bộ mã mô hình; nên tách module nếu phát triển tiếp.

## Cấu trúc kho
```
index.html                          ← toàn bộ app
README.md                           ← file này
docs/01-tong-quan-tinh-nang.md      ← các tab, thao tác, xuất file
docs/02-kien-truc-va-lo-trinh.md    ← kiến trúc code, việc IT cần làm, giai đoạn 2 (AI 3D)
docs/03-kho-dao-cu-va-game.md       ← nguồn kho đạo cụ, kho game
docs/04-phoi-canh-xung-quanh.md     ← 17 cảnh xung quanh
docs/05-kho-cay-canh-quan.md        ← 20 mô hình cây
docs/06-kho-san-khau.md             ← 53 mẫu sân khấu, nhà bạt, tiệc
docs/07-ban-giao-lap-trinh.md       ← BẮT ĐẦU TỪ ĐÂY: bản đồ mã, lược đồ dữ liệu, cách thêm mô hình, việc cần làm
docs/08-toi-uu-hieu-nang.md         ← tối ưu tốc độ, các đợt sửa lỗi, rà soát thương mại hóa (mục 9)
docs/09-them-dao-cu-kho-3d.md       ← cách thêm / sửa đạo cụ trong Kho 3D (người dùng và lập trình viên)
docs/10-kiem-dinh-kho-3d.md        ← kiểm định kho 3D đợt 1 (25/11): lỗi tìm thấy, mẫu đã sửa, việc còn lại
THIRD_PARTY_NOTICES.md              ← giấy phép thư viện bên thứ ba (giữ kèm khi bán)
changes/index-perf.diff             ← phần mã đã sửa so với bản đang chạy (để duyệt)
tools/build.py                      ← đóng gói dist/ (tách app.<hash>.js, kèm assets/ và vendor/)
udika-data.json                     ← dữ liệu dự án xuất từ link (tự nạp khi chạy qua http)
tests/                              ← test Playwright (THREE giả + claude giả)
```
