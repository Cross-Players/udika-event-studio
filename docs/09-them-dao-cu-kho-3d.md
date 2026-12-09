# Thêm và cập nhật đạo cụ trong Kho 3D

Có hai cách đưa đạo cụ mới vào Kho 3D:

| Cách | Ai làm | Khi nào dùng | Lưu ở đâu |
|---|---|---|---|
| **A. "Kho của tôi"** (ngay trong ứng dụng) | Nhân viên, không cần lập trình | Đạo cụ riêng của một sự kiện, đạo cụ nhà cung cấp mới, mô hình tải từ nơi khác | Kho dữ liệu của ứng dụng (claude.ai hoặc trình duyệt), đi kèm file sao lưu `.json` |
| **B. Mẫu dựng sẵn bằng mã** (`defM` trong `index.html`) | Lập trình viên | Đạo cụ dùng lâu dài, cần chi tiết, muốn có cho mọi người và mọi dự án | Trong mã nguồn, triển khai cùng ứng dụng |

---

## A. Kho của tôi (không cần lập trình)

Mở tab **03 Kho 3D**. Hai nút ở đầu trang: **＋ Tạo mẫu mới (ghép khối)** và **⇪ Nhập file 3D (.glb, .gltf)**. Mẫu đã lưu nằm trong nhóm **Kho của tôi**.

### A1. Ghép khối

Dùng cho đạo cụ có hình đơn giản: bục, quầy, backdrop, khung, thùng, cột…

1. Bấm **＋ Tạo mẫu mới (ghép khối)**.
2. Nhập **Tên đạo cụ**. Tên này dùng để tìm kiếm và hiện trên thẻ.
3. Mỗi dòng là một khối: Hộp, Trụ tròn, Cầu/bầu dục, Nón, Tấm phẳng.
   - **Rộng / Cao / Sâu** tính bằng mét.
   - **X, Z** là vị trí so với tâm mẫu.
   - **Cách đất** là độ cao đáy khối so với mặt đất.
   - **Xoay°** là góc xoay quanh trục đứng.
   - Ô màu để chọn màu khối.
4. **+ Thêm khối**, **Nhân đôi**, **Xóa** để thêm, nhân hoặc bỏ khối. Khung xem trước tự xoay và hiện kích thước tổng.
5. Bấm **Lưu vào Kho của tôi**.

**Sửa:** bấm nút ✎ trên thẻ mẫu, sửa, rồi Lưu. Mẫu được lưu đè, không tạo bản mới. Đạo cụ đã đặt trên mặt bằng tự cập nhật theo hình mới, ảnh nhỏ cũng tự làm lại.

### A2. Nhập file 3D

Dùng cho mô hình có sẵn: từ SketchUp, Blender, 3ds Max, hoặc tải từ kho mô hình.

**Chuẩn bị file:**
- Định dạng **.glb** (khuyên dùng), hoặc .gltf có nhúng sẵn texture.
- **Tối đa 8 MB.** Nên dưới 100 nghìn tam giác. Trên 150 nghìn ứng dụng sẽ cảnh báo, vì đặt nhiều cái sẽ làm cảnh chậm. Giảm bằng Blender: Decimate.
- **Không dùng nén Draco.**
- Texture nên 1024–2048 px; ảnh 4K làm file nặng mà gần như không thấy khác.
- Gốc mô hình đặt ở chân đế. Ứng dụng tự đặt đáy mô hình chạm đất và tâm vào giữa.

**Các bước:**
1. Bấm **⇪ Nhập file 3D** rồi chọn file. Ứng dụng đọc file và cho xem trước.
2. Nhập **Chiều rộng thật (m)**. Đơn vị trong file thường không đúng mét, nên ứng dụng co giãn mô hình theo số này.
3. Nhập tên, bấm **Lưu vào Kho của tôi**.

Nếu file hỏng, file .gltf thiếu file .bin, hoặc file dùng Draco, ứng dụng báo lỗi và không lưu. Nếu sau 30 giây vẫn chưa đọc xong, ứng dụng cũng báo lỗi thay vì treo.

**Sửa:** nút ✎ cho phép **đổi tên** và **đặt lại chiều rộng thật** mà không cần nhập lại file. Muốn đổi hình dạng thì xoá mẫu rồi nhập file đã sửa.

### A3. Xoá

Bấm nút 🗑 trên thẻ rồi xác nhận. Đạo cụ đang dùng mẫu này trên mặt bằng **không mất đi**: nó chuyển sang mô hình có sẵn khớp nhất với tên đạo cụ.

### A4. Dùng chung, sao lưu, chuyển máy

- **Qua link claude.ai:** mẫu lưu trong kho chung của link. Ai mở link (quyền chỉnh sửa) đều thấy.
- **Bản web cài trên máy chủ riêng:** mẫu lưu trong trình duyệt của từng máy.
  - Nhiều tab cùng mở trên một máy: tab này thấy ngay mẫu vừa tạo ở tab kia.
  - Muốn chuyển sang máy khác: vào tab **01 Dự án**, bấm **⇩ Sao lưu toàn bộ dữ liệu (.json)**, rồi ở máy kia bấm **⇪ Khôi phục từ file sao lưu**. File sao lưu chứa cả mẫu ghép khối lẫn dữ liệu file 3D.
- Xoá dữ liệu trình duyệt mà chưa sao lưu thì **mất mẫu**. Nên sao lưu định kỳ.

### A5. Thẻ đạo cụ (ⓘ)

Mỗi thẻ trong kho có nút ⓘ, mở thẻ thông tin: trạng thái kiểm tra (đã xác minh, do AI tạo, ảnh 2D…), ghi chú, ảnh, xuất file. Nút **▣ Tạo Image Billboard từ ảnh** làm mẫu dạng tấm ảnh đứng khi chưa có mô hình 3D.

---

## B. Thêm mẫu dựng sẵn bằng mã (lập trình viên)

Mỗi mẫu là một lời gọi `defM` trong `index.html`:

```js
defM('kt_bongro', 'Bóng rổ mini KingTool (cột 2 m + rổ)', ['bong ro','ro mini','kingtool bong ro'], (g, h) => {
  h.cyl(.05, .05, 2, 0x333333, 0, 1, 0);            // cột: bán kính trên, dưới, cao, màu, x, y, z
  h.box(.9, .6, .03, 0xffffff, 0, 2.1, .05);         // bảng rổ: rộng, cao, sâu, màu, x, y, z
  h.tor(.23, .015, 0xff5722, 0, 1.85, .3);           // vành rổ
});
```

- **Khoá** (`'kt_bongro'`): duy nhất, chữ thường, không dấu. **Tiền tố quyết định nhóm** trong kho:

  | Tiền tố | Nhóm |
  |---|---|
  | `ud_` | UDIKA – đạo cụ game thực tế |
  | `kt_` | KingTool – kho thuê |
  | `dm_` | Diamond Event – kho thuê |
  | `vic_` | Kho VIC |
  | `sk_` | Sân khấu trọn bộ – nhà bạt – tiệc |

  Mẫu không có các tiền tố này và không nằm trong danh sách nhóm của hàm `libCats()` sẽ **tự hiện trong nhóm "Khác"**, không bị mất.
- **Tên hiển thị:** ghi kích thước thật để người dùng chọn đúng.
- **Từ khoá tìm kiếm:** chữ thường, không dấu. Ứng dụng còn dùng các từ khoá này để tự nhận mô hình cho đạo cụ gõ tay trong danh sách hậu cần.
- **Hàm dựng `(g, h)`:**
  - `g` là `THREE.Group`, đơn vị mét, trục Y hướng lên, đáy đặt ở y = 0.
  - `h` là bộ hàm dựng sẵn: `box`, `cyl`, `sph`, `cone`, `tor`, `rod`, `sub`, `plane`… Xem các mẫu có sẵn để biết tham số.
  - Có thể tự tạo `THREE.Mesh` rồi `g.add(...)`. Vật liệu nên dùng các hàm sẵn có `STD`, `PLASTIC`, `RUBBER`, `METALP`, `WOOD`, `VINYL` để đồng bộ ánh sáng.
- **Giữ mẫu nhẹ:**
  - Dưới khoảng 20 nghìn tam giác.
  - Cần nhiều bản giống nhau (ghế, cọc) thì dùng `mergeByMat` hoặc `InstancedMesh`.
  - Texture vẽ bằng canvas tối đa 1024 px. Nếu có chữ thì đăng ký bằng `fontReg(texture, draw)` để chữ được vẽ lại khi phông tải xong.
- **Ảnh nhỏ** tự làm lại khi mã dựng đổi: phiên bản ảnh tính từ mã của hàm. Muốn có sẵn ảnh cho người dùng thì chạy `?makethumbs=1` rồi `tools/build.py` (docs/08 mục 6).
- **Kiểm tra sau khi thêm:**
  ```
  python3 tests/t19.py <nhóm> <tiền tố>   # dựng thử mọi mẫu trong nhóm, ví dụ: t19.py kingtool kt_
  python3 tests/t32.py                    # quy trình Kho của tôi
  ```
  Mở mẫu trong trình xem (bấm thẻ), đặt lên mặt bằng, chụp ảnh, xuất GLB để chắc mẫu hiển thị đúng trên card đồ họa thật.

## C. Kiểm tra tự động (`tests/t32.py`, 13 mục)

1. Ghép khối: lưu mẫu 2 khối vào Kho của tôi.
2. Đặt mẫu mới lên mặt bằng.
3. Sửa mẫu: lưu đè đúng mẫu, ảnh nhỏ đổi phiên bản, đạo cụ trên mặt bằng vẫn còn.
4. Nhập file hỏng: báo lỗi, không lưu.
5. Nhập file 3D: lưu vào kho, co giãn theo chiều rộng thật, chia khối dữ liệu.
6. Tải lại trang: 2 mẫu và 2 đạo cụ còn nguyên, file 3D đọc lại được.
7. Sửa mẫu file 3D: đổi tên và chiều rộng; đạo cụ đã đặt cập nhật, dữ liệu file giữ nguyên.
8. Mẫu thêm bằng mã chưa xếp nhóm vẫn hiện trong nhóm "Khác".
9. Sao lưu chứa mẫu ghép khối, mẫu file và dữ liệu file.
10. Tab thứ hai thấy mẫu vừa tạo ở tab kia, không cần tải lại.
11. Xoá mẫu: đạo cụ đang dùng vẫn hiện, không lỗi.
12. Khôi phục ở máy khác: có lại 2 mẫu, file 3D đọc được.
13. Không có lỗi JavaScript.

Trình đọc glTF trong test là bản giả, vì môi trường test không có card đồ họa. Phần đọc file thật cần thử tay một lần với file .glb thật sau mỗi lần nâng cấp Three.js.
