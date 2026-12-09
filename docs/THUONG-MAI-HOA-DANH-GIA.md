# UDIKA Studio – Đánh giá mức sẵn sàng bán cho khách (26/11/2026 21:40, bản 2130e)

Kết luận thẳng: **bản 2130e dùng tốt làm công cụ nội bộ để lên phương án / phối cảnh cho khách, nhưng CHƯA đủ chuẩn để bán như một phần mềm thương mại (SaaS) cho khách tự dùng.** Dưới đây là từng hạng mục, trạng thái có bằng chứng, và việc còn phải làm.

## A. Đã đạt (có bằng chứng kiểm thử)
| Hạng mục | Bằng chứng |
|---|---|
| Ứng dụng chạy 1 tệp tĩnh, không cần máy chủ ứng dụng | `web/index.html` |
| Cổng kiểm định tự động t35–t51 MỞ, chạy lại được từ gói giao | `quality/gate.py` (chạy từ bản giải nén 21:31) |
| Lưu dự án, hoàn tác/làm lại, mở lại sau khi tải trang | t27–t33, t47 |
| Tạo địa điểm từ ảnh, bản vẽ → 3D, xoá/ẩn/đề xuất tháo dỡ, kéo chọn vùng | t47–t51 + ảnh chạy thật `audit/dia-diem/` |
| Không dùng nhân vật thương hiệu có bản quyền | KD-019 |
| Kho chính thức chỉ còn mẫu đã so ảnh gốc cùng góc | t49 (13 mẫu) |
| three.js tự lưu được trên máy chủ (không phụ thuộc CDN) | `vendor/three-r128.min.js` – lập trình viên đặt tệp chính thức (MIT) |

## B. CHƯA đạt – chặn việc bán
| # | Hạng mục | Hiện trạng | Việc cần làm | Ai làm |
|---|---|---|---|---|
| 1 | **Kho mẫu** | Chỉ **13 mẫu** đạt chuẩn ảnh gốc; 37 mẫu luật cũ + 468 mẫu chưa đối chiếu đang ẩn | Làm lại theo đợt: mỗi mẫu cần ảnh sản phẩm thật (≥ 2 góc) + kích thước | Claude làm; anh cung cấp ảnh/kích thước |
| 2 | **Tài khoản & dữ liệu** | Dữ liệu nằm trên từng trình duyệt; xoá dữ liệu trình duyệt là mất; không có đăng nhập, không chia sẻ giữa nhân viên | Backend: đăng nhập, lưu dự án trên máy chủ, sao lưu, phân quyền | Lập trình viên |
| 3 | **Bán & thu tiền** | Không có gói cước, giới hạn, thanh toán | Chọn mô hình (bán bản quyền / thuê bao), cổng thanh toán, hoá đơn | Anh + lập trình viên |
| 4 | **Pháp lý** | Chưa có Điều khoản sử dụng, Chính sách bảo mật; ảnh Google Maps không được dùng thương mại | Soạn điều khoản, chính sách dữ liệu; chặn/ghi chú nguồn ảnh vệ tinh | Anh / luật sư |
| 5 | **Kiểm thử trên máy thật của khách** | Mới thử: Chrome máy chủ thử + trang chính (có chặn lưu); **chưa mở được toàn bộ bản mới qua link claude.ai bằng 3D thật** (trình duyệt thử chưa đăng nhập) | Thử trên staging: Chrome/Edge/Safari, máy yếu, điện thoại, máy tính bảng; 8 bước trong HUONG-DAN | Lập trình viên + Claude (khi có quyền mở link) |
| 6 | **Hiệu năng lớn** | t34 (100 000 dự án) lỗi như bản cũ | Phân trang / lưu máy chủ (đi cùng mục 2) | Lập trình viên |
| 7 | **Nhận diện tự động** | Mức "đề xuất", cần người duyệt | Ghi rõ trong hướng dẫn khách; cải tiến dần | Claude |
| 8 | **Giao diện bán hàng** | Giao diện công cụ nội bộ, còn thuật ngữ kỹ thuật, chưa có hướng dẫn sử dụng cho khách | Rà chữ, trang hướng dẫn, video ngắn | Claude + anh duyệt |

## C. Lộ trình đề xuất
1. **Tuần 1:** lên staging, thử 8 bước, sửa lỗi phát sinh (mục 5); làm lại kho đợt 1–2 với ảnh anh gửi (mục 1).
2. **Tuần 2–4:** backend tài khoản + lưu máy chủ (mục 2, 6); điều khoản & chính sách (mục 4).
3. **Sau đó:** thanh toán (mục 3), giao diện & tài liệu cho khách (mục 8), bán thử cho 2–3 khách thân thiết trước khi mở rộng.
