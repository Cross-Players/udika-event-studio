# UDIKA Event Studio – Hướng dẫn triển khai bản 2026.11.26-2300

## 1. Cần đưa lên web
| Thành phần | Ghi chú |
|---|---|
| `web/index.html` | 2258449 byte · SHA-256 bắt đầu `688c66e6b7eebc90` · toàn bộ ứng dụng trong 1 tệp |
| `web/assets/relief/` (26 ảnh .jpg) | **bắt buộc đi kèm, giữ nguyên đường dẫn `assets/relief/` cạnh index.html** – vân ảnh thật của cổng hơi, ki bowling |

- **three.js:** nên đặt bản r128 chính thức vào `web/vendor/three-r128.min.js` (xem `web/vendor/DAT-THREE-JS-VAO-DAY.txt`) để không phụ thuộc CDN khi bán cho khách; thiếu tệp thì tự dùng CDN (cdnjs → jsdelivr → unpkg). Không cần Node/PHP/cơ sở dữ liệu.
- Thư mục `nguon-va-kiem-dinh/` chỉ để phát triển và kiểm định, **không đưa lên web**.

### Đóng gói bản web và cache

Chạy `python3 tools/build.py` từ thư mục mã nguồn. `dist/` chứa HTML, JavaScript có tên theo SHA-256, tài nguyên 3D, Three.js và dữ liệu mẫu. Dùng `--out /đường/dẫn` để đóng gói vào thư mục thử riêng. Đưa tệp `app.<hash>.js` và các tài nguyên lên máy chủ trước khi thay `index.html`. Giữ tệp JavaScript của bản trước trong giai đoạn chuyển phiên bản.

Netlify và Cloudflare Pages dùng `dist/_headers`. Với Nginx, giữ chính sách kiểm tra lại cho HTML và thêm cấu hình cho JavaScript theo nội dung vào khối `server` của Studio.

```nginx
location ~ "^/app\.[0-9a-f]{10}\.js$" {
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
```

Kiểm tra phản hồi HTTPS qua domain chính để xác nhận các header cache sau khi qua proxy hoặc CDN.

## 2. Các bước triển khai an toàn
1. **Sao lưu** `index.html` (và `assets/` nếu có) đang chạy trên studio.udika.com.vn.
2. **Đưa lên địa chỉ thử trước** (staging.udika.com.vn hoặc /test/), gồm `index.html` + `assets/relief/`.
3. **Kiểm tra phiên bản:** chọn một đạo cụ bất kỳ → dòng cuối bảng bên phải ghi `Ứng dụng 2026.11.26-2300 · three r128`.
4. **Chạy cổng kiểm định** trên máy phát triển, phải ra "CỔNG PHÁT HÀNH: MỞ":
   ```
   cd nguon-va-kiem-dinh
   pip install playwright && python -m playwright install chromium
   python3 quality/gate.py
   ```
   (Đặt `index.html` vào cùng thư mục `nguon-va-kiem-dinh/` trước khi chạy: `cp ../web/index.html . && cp -r ../web/assets .`)
5. **Thử bằng chuột thật** trên staging (mục 4).
6. **Thay lên studio.udika.com.vn**, giữ header `Cache-Control: no-cache` cho index.html.
7. **Quay lại bản cũ khi cần:** chép lại bản sao lưu ở bước 1.

## 5. Thử thêm cho bản 2300 (backdrop, kho, chọn nhiều)
1. **Backdrop thông minh:** Kho 3D → nhóm "🖼 Backdrop thông minh" → thêm "Khung sắt" → chọn nó → 🖼 THAY THIẾT KẾ BACKDROP → tải tệp JPG/PNG/WebP/SVG → thử Fit / Fill / Crop (kéo ảnh, lăn chuột phóng to) → Áp dụng. Kiểm chữ/logo không méo, màu giống tệp. ⚙ Bảng backdrop: FLAT 2D ↔ 3D, kích thước 3×2 / 4×3 / 6×3 / 8×4, chân, cánh, lớp nổi, "🔍 Tách lớp tự động". Xuất ảnh Full HD / 4K.
2. **Kho:** gõ "cong hoi" (không dấu) → ra cổng hơi; bấm tên đạo cụ → đổi tên → Enter; ⓘ xem lịch sử, khôi phục tên cũ; tìm bằng tên cũ vẫn ra.
3. **Chọn nhiều:** Shift + nhấp 3 vật (cả trên 2D) → Ctrl+D nhân đôi, Ctrl+G nhóm, Ctrl+Shift+G bỏ nhóm; ⬚ Kéo chọn vùng → bảng có 🗑 Xoá và ⧉ Nhân đôi; Ctrl+C → mở dự án khác → Ctrl+V.
4. **Địa điểm nhiều ảnh:** thẻ địa điểm → 📷 Nhiều ảnh cùng địa điểm → thêm ảnh mặt đứng → bấm 4 điểm (vật chuẩn, mép tường) → nhập kích thước vật chuẩn → chiều cao công trình.

## 3. Dữ liệu khách – không mất khi nâng cấp
- Dự án/thư viện lưu trong trình duyệt: localStorage (`teamstage_v…`, `udika_libmeta`), IndexedDB (`udika_local_db`, `udika_thumbs`). **Không xoá.**
- Ảnh địa điểm (tính năng mới) lưu trong IndexedDB `udika_local_db`, collection `modelfiles`, khoá `venue_<mã địa điểm>_<thời điểm>_<số khối>`; dự án chỉ giữ tham chiếu + dữ liệu vùng (S.venue).
- Dự án cũ mở bình thường, không tự đổi hình; mẫu bị ẩn khỏi kho vẫn dựng được trong dự án cũ.
- Đồng bộ nhóm chỉ chạy khi mở trong claude.ai; trên web riêng dữ liệu nằm trên từng trình duyệt (như bản hiện tại).

## 4. Thử bằng chuột thật trên staging
1. **Chuyển 3D / 2D:** bấm 🗺 2D rồi **Chỉ 3D** ở góc dưới trái → phải quay lại 3D (lỗi kẹt 2D đã sửa).
2. **Tạo địa điểm từ ảnh:** tab Mặt bằng → 🛰 Tạo địa điểm từ ảnh → chọn ảnh → 📏 đo 2 cạnh khác hướng (trạng thái thành "Đã xác minh") → ⬛ vẽ ranh giới → 🔍 nhận diện → 🧱 Dựng 3D. Kiểm: nhà là khối có mái đúng ảnh, cây 3D; bấm 1 cây → 🗑 Xoá → thấy mặt đất; 🙈 Ẩn trong phối cảnh; ⚠ Đề xuất tháo dỡ (thanh trên khung hình: Ảnh gốc / 2D / 2D + đạo cụ / 3D hiện trạng / 3D + đạo cụ / So sánh).
3. **Bản vẽ mặt bằng → 3D:** nhập ảnh bản vẽ → đo 2 kích thước ghi trên bản vẽ → nhận diện → đặt tên khối, gán mẫu kho → "→ Chuyển … khối thành đạo cụ" → đạo cụ kéo/xoay/xoá được.
4. **Xoá cảnh nền:** tắt "Bối cảnh gọn", chọn cảnh "Sân trường / trụ sở" → bấm dãy nhà dài → 🗑 Xoá khỏi cảnh; ☰ Cảnh → ↺ Khôi phục.
5. **Kéo chọn vùng:** bấm ⬚ Kéo chọn vùng (góc dưới phải) hoặc Shift + kéo → khoanh dãy nhà + cây → Delete → ↶ Hoàn tác lấy lại.
6. **Lưu và tải lại trang:** địa điểm, ảnh, vùng, vật đã xoá, vị trí đạo cụ giữ nguyên.
7. **Xuất:** ảnh 3D (☰ Cảnh → Full HD / 2K / 4K), mặt bằng 2D, mặt bằng địa điểm 4K, so sánh hiện trạng / thiết kế.
8. **Kho:** tab Kho mặc định chỉ hiện 13 mẫu chính thức (đã so ảnh gốc cùng góc); bỏ chọn ô lọc mới thấy toàn bộ.

## 5. Trạng thái kho trong bản này
- Kho chính thức: 13 mẫu (8 cổng hơi + 4 ki bowling + bộ 4 ki) – có tờ so sánh ảnh gốc cùng góc, IoU/ΔE đạt.
- 37 mẫu duyệt theo luật cũ: gắn cờ làm lại, ẩn khỏi kho chính thức. 468 mẫu chưa đối chiếu: ẩn. Dự án cũ dựng y nguyên.
- Lỗi mẫu đã biết: `stall` (gian hàng 3×3) đo 6,2 m – cần dựng lại (KD-020).

## 6. Mã nguồn & kiểm định (trong nguon-va-kiem-dinh/)
- `changes/fix27-dia-diem-tu-anh.js` – địa điểm từ ảnh, bản vẽ → 3D, kho chính thức; `changes/fix28-keo-chon-vung.js` – kéo chọn vùng. Hai khối này đã nằm sẵn trong index.html (đánh dấu "ĐỢT 28" và "KÉO CHUỘT CHỌN CẢ VÙNG").
- `tests/` t21–t51 (t47 địa điểm, t48 bản vẽ, t49 kho, t50 xoá cảnh quan, t51 kéo chọn vùng); `quality/gate.py` – cổng phát hành.
- `quality/reports/dot28-dia-diem-2130.md` – báo cáo đợt này; `docs/00-QUY-TAC-DUNG-MO-HINH.md` mục 11–12; `quality/known-defects/defects.json` KD-020…022.
- `audit/dia-diem/` – ảnh bằng chứng chạy thật (3D địa điểm, bản vẽ, xoá cảnh nền, kéo chọn vùng).
- Bài thử t34 (100 000 dự án) vẫn lỗi như bản cũ – không thuộc đợt này.

## 7. Trước khi bán cho khách
Đọc `THUONG-MAI-HOA-DANH-GIA.md`: bản này đạt để dùng nội bộ lên phương án cho khách; muốn bán như phần mềm cho khách tự dùng còn thiếu tài khoản/lưu máy chủ, thanh toán, điều khoản, kho mẫu đầy đủ.
