# Tranh vẽ sống dậy

Trang web tĩnh, độc lập với UDIKA Event Studio. Biến ảnh chụp tranh vẽ thành con vật 3D chuyển động.
Toàn bộ ứng dụng nằm trong `index.html`, không cần build, không cần backend.

## Triển khai
1. Đưa `tranh-ve/index.html` lên máy chủ web, trong thư mục riêng (ví dụ `/tranh-ve/`) hoặc tên miền con riêng.
2. **Không ghi đè `index.html` ở thư mục gốc**, đó là Event Studio.
3. `tools/build.py` hiện không chép thư mục này vào `dist/`, cần chép tay hoặc bổ sung.
4. Phục vụ qua **HTTPS**.
5. Nếu máy chủ có Content-Security-Policy: cho phép script và style nội tuyến, ảnh `data:` và `blob:`, `fonts.googleapis.com`, `fonts.gstatic.com`.

## Yêu cầu trình duyệt
WebGL 2 (iOS Safari 15 trở lên, Chrome, Edge). Nút quay video tự ẩn nếu trình duyệt không hỗ trợ MediaRecorder.

## Đã kiểm tra
- Chrome trên máy tính và khung giả lập iPhone 13: nhận nét, vẽ tay, chuyển động.
- Quay và tải video MP4 trên Chrome máy tính.

## Chưa kiểm tra
- iPhone thật và Safari: độ mượt, chọn ảnh từ máy, lưu video.
