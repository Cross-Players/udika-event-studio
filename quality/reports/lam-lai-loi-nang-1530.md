# Rà soát mẫu phi lý – câu hỏi xưởng may (26/11/2026 15:30)

**Yêu cầu (15:10, 15:11):** mẫu nào nhìn vào thấy không thể may/bơm/vận hành (ví dụ "đầu ngựa rời gắn vào ống hơi") thì không được giữ; làm lại hoặc loại; không duyệt nếu xưởng may bạt PVC không làm được.

## Cách rà trong đợt này
- Dựng trên three.js thật, xem lưới ảnh các đồ hơi dạng nhân vật / thú / đồ cưỡi / đồ trưng bày (32 mẫu – ảnh `audit/lam-lai-1530/ra_soat_hinh_khoi_nhom1.jpg`, `…nhom2.jpg`) và đối chiếu với kết quả đo liền khối 155 mẫu (`quality/reports/do-hoi-lien-khoi-0730.md`).
- Hỏi từng mẫu: "xưởng may bạt PVC có làm được không?".

## Đã làm lại (đối tượng mới dùng bản làm lại, dự án cũ giữ bản cũ)
| Mẫu | Lỗi cũ | Bản làm lại | Kiểm lại |
|---|---|---|---|
| `ud_horsestick_1`, `ud_horsestick` (bộ 4) | đầu = 2 quả cầu + nón tai + 4 tấm bờm răng cưa cứng cắm vào đầu ống | 1 túi khí: ống thân 2 chỏm, đầu gối 2 tấm hàn mép (tai liền dáng cắt), miệng ống luồn vào cổ + đai hàn, bờm dải PVC kẹp đường hàn, mắt/mũi in, van ở chỏm đuôi | 1 cụm, hệ khí ĐẠT, không cạnh sắc – 6 góc `audit/lam-lai-1530/ud_horsestick_1_6goc_1530.jpg` |
| `vic_airtube` | 4 khối hộp dẹt nối nhau + 1 chỏm cầu | 1 ống liền Ø0,6 × 4,3 m, 2 chỏm tròn, sọc màu là bạt in | 1 cụm, hệ khí ĐẠT |

Trạng thái: `INSUFFICIENT_REFERENCE` – chưa có ảnh sản phẩm thật của NSX để duyệt kỹ thuật (không tự đánh dấu đạt).

## Loại khỏi kho – chờ làm lại (14 mẫu, AUTO_REWORK, không bao giờ được duyệt cho tới khi làm lại)
| Mẫu | Vì sao xưởng không làm được / phi lý |
|---|---|
| `caterpillarland` | thân sâu là chuỗi quả cầu rời chạm nhau, không phải 1 ống thân có đốt – xưởng không may được kiểu chuỗi cầu |
| `dragonland` | thân rồng là chuỗi quả cầu rời chạm nhau, đầu là cầu ghép – cần 1 ống thân liền có đốt + đầu gối PVC |
| `kt_animaltoss` | thân thú = 2 quả cầu chồng nhau + que cứng – cần thú dạng gối/ống hơi liền, cọc ném vòng là ống hơi hàn vào thân |
| `dm_turtle` | "mai rùa" là khối gối chữ nhật, không có dáng mai vòm – sai sản phẩm |
| `kt_giantbasket` | "bóng rổ khổng lồ" lại là mái chóp đỏ trên 4 cột – không giống sản phẩm thật (cột + bảng + vòng rổ) |
| `bananaboat` | phao chuối là thanh dẹt nâu chấm vàng – sai hình dáng, sai màu, không có ống thân, tay nắm, chỗ ngồi |
| `ud_trampball` | quả bóng lơ lửng giữa không trung trên bạt nhún – trưng bày phi lý |
| `dm_bouncering` | quả bóng lơ lửng giữa không trung trên vòng hơi – trưng bày phi lý |
| `gg_animalride` | tay nắm và râu là que cứng cắm vào thân – đồ hơi cưỡi phải có tay nắm quai PVC hàn vào thân |
| `dm_slidebig` | máng trượt tách rời khỏi tháp ~0,6 m – không vận hành được |
| `dm_slidesmall` | máng trượt tách rời khỏi tháp ~0,65 m – không vận hành được |
| `ud_airladder` | 2 ống ngang không đỡ được thang (hở 18 cm) – kết cấu không đứng được |
| `ud_ringboat` | vây tên lửa rời, 1 vây chìm dưới đất – ghép hình thức |
| `ud_ballswing` | bóng treo không chạm dây treo (lơ lửng) – phi lý |

Các mẫu này bị ẩn khỏi kho (kể cả bản sửa chờ duyệt và bảng chọn món), dự án cũ vẫn hiển thị để không mất dữ liệu.

## Giữ lại
- 4 mẫu đã duyệt: `kt_obstacle14`, `dm_tetris`, `ud_horsehop_1`, `vic_horse` (đạt cổng kiểm định).
- Các mẫu còn lại trong báo cáo 07:30: giữ ở trạng thái chờ duyệt / AUTO_REWORK như đã ghi (không mẫu nào được duyệt thêm vì thiếu ảnh thật + hệ khí).

## CHƯA làm trong đợt này (không báo hoàn thành)
- Làm lại 14 mẫu bị loại (cần ảnh thật NSX cho từng mẫu để dựng đúng).
- Rà vật liệu vải/bạt/lưới/dây trông như nhựa cứng trên toàn kho (mục 6–7 yêu cầu 15:10).
- 19 mẫu mới hơn bản đang chạy trên web chưa đo được trên three.js thật.
- Thử bằng chuột thật trên bản mới.
