# Thành phần bên thứ ba trong UDIKA Event Studio

Ứng dụng tải các thành phần dưới đây từ CDN công khai lúc chạy. Khi bán hoặc cung cấp ứng dụng cho khách hàng, giữ nguyên tệp này (giấy phép MIT và OFL yêu cầu kèm thông báo bản quyền).

| Thành phần | Phiên bản | Dùng để | Giấy phép | Nguồn tải |
|---|---|---|---|---|
| Three.js (lõi + GLTFLoader, GLTFExporter, RGBELoader, EXRLoader) | r128 / 0.128.0 | Dựng cảnh 3D, nhập/xuất GLB | MIT, © 2010–2021 three.js authors | cdnjs.cloudflare.com, dự phòng cdn.jsdelivr.net và unpkg.com |
| fflate (đi kèm ví dụ Three.js) | theo three 0.128.0 | Giải nén ảnh EXR | MIT, © 2020 Arjun Barrett | cdn.jsdelivr.net |
| EZ-Tree (@dgreenheck/ez-tree) | 1.1.0 | Cây công viên dựng theo thủ tục | MIT, © Dan Greenheck | cdn.jsdelivr.net |
| @pmndrs/assets – HDRI | 1.7.0 | Ánh sáng bầu trời (park, sunset, night) | Gói MIT; ảnh HDRI gốc của Poly Haven, CC0 | cdn.jsdelivr.net |
| Be Vietnam Pro | Google Fonts | Phông chữ giao diện và chữ trên mô hình | SIL Open Font License 1.1 | fonts.googleapis.com |
| Ảnh/vân "Cảnh thật" do người dùng nạp | — | HDRI, vân mặt sân, cây thật | Theo nguồn người dùng chọn (gợi ý Poly Haven, CC0) | Người dùng tự tải lên |

## Ghi chú khi thương mại hóa

- Văn bản giấy phép MIT đầy đủ: https://opensource.org/license/mit — kèm vào tài liệu bàn giao hoặc trang "Giới thiệu" của sản phẩm.
- Tên nhãn hàng xuất hiện trong kho mẫu (ví dụ nhóm "KingTool", "Diamond Event", "Kho VIC") là tên nhà cung cấp đạo cụ. Nếu bán phần mềm cho đơn vị khác, nên có xác nhận của các nhà cung cấp này hoặc đổi sang tên mô tả chung.
- Nên tự lưu các thư viện trên trên máy chủ của mình để không phụ thuộc CDN (xem docs/08, mục 9).
