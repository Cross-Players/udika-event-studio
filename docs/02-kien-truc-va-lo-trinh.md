# UDIKA Event Studio – Kiến trúc hiện tại và lộ trình

## Kiến trúc hiện tại
- Một file `index.html`, Three.js r128 (global `THREE`) + examples/js tải từ cdn.jsdelivr.net; không cần build.
- Mô hình đăng ký bằng `defM(key, tên, từKhóa[], builder(group, helper))` vào bảng `M3`. Chèn mô hình mới ngay trước dòng chú thích `/* ---- NHÀ CỬA: nhà phố, biệt thự mái ngói, chòi lá ---- */`.
- Nhóm thư viện (tab Kho 3D) lọc theo tiền tố mã: `kt_` KingTool, `vic_` VIC, `dm_` Diamond, `ud_` UDIKA, `gg_` đạo cụ game, `sk_` sân khấu trọn bộ, `tr_`/`palm` cây.
- Vật liệu: `VINYL` (bạt PVC mờ, vân vải + nếp nhăn), `PLASTIC`, `RUBBER`, `METALP`, `WOOD`, `FAB` (vải), `LIN()` đổi màu sRGB → tuyến tính.
- Lưu dữ liệu qua `window.claude.use('db'|'assets'|'downloads')` khi chạy trong claude.ai; ngoài claude.ai tự dùng localStorage (mỗi máy riêng).

## Việc IT cần làm để dùng chung toàn công ty
1. Host file tĩnh (GitHub Pages / Netlify / Nginx nội bộ).
2. Viết lớp thay thế `window.claude` nối backend (Firebase/Supabase/API riêng):
   - `db`: collection `projects`, `libmeta`, `modelfiles`, `realassets`… với `collection().doc().get/set`, `onSnapshot`.
   - `assets`: upload/đọc file (ảnh, HDRI, GLB).
   - `downloads`: `save({filename, data})`.
   Tìm `claude.use(` trong `index.html` (quanh dòng 337) để xem chỗ gọi.
3. Đăng nhập/phân quyền người dùng.

## Đề xuất giai đoạn 2
- Chuyển sang React + React Three Fiber, tách module mô hình ra file riêng (file hiện ~800 KB).
- Pipeline AI 3D:
```
Web app → API (Node/FastAPI) → Object storage (S3/R2)
   → Hàng đợi job → tách nền (rembg/SAM2) → Multi-view → 3D (Meshy, Tripo, Rodin, Hunyuan3D, TRELLIS)
   → Blender headless: đưa về mét, scale đúng D×R×C, decimate, bake PBR, nén Draco/KTX2
   → tự so khớp với ảnh gốc (IoU, ΔE) → nhãn "AI Generated 3D" → người duyệt chuyển "Verified 3D"
```
- Mô hình AI luôn gắn nhãn AI Generated 3D; mặt không có ảnh luôn "chưa xác thực".

## Giới hạn hiện tại
- Không có AI 3D, Blender tự động, backend.
- Tách nền chỉ hợp nền trắng/đồng màu; không tự nhận góc chụp.
- Hiển thị tối đa 24 vật mỗi loại trên mặt bằng; va chạm theo khung bao chữ nhật.
- Đồ phức tạp (rồng, người) dựng code chỉ ở mức tượng trưng.
