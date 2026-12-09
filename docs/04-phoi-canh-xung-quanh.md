# Phối cảnh "Cảnh xung quanh" (17 cảnh)

Chọn trong app: nút 🌄 Nền → Cảnh xung quanh. Dựng bằng code theo ảnh hiện trường; khoảng cách, chiều cao là ước lượng, không phải bản đồ thật.
Quy ước hướng: sân sự kiện ở giữa; phía sau sân khấu (trục -Z) là biển / hồ / núi; phía trước (+Z) là đất liền.

| Mã | Tên | Thành phần |
|---|---|---|
| auto | Tự theo mặt sân | chọn cảnh theo loại mặt sân |
| park | Công viên | cây xanh, biệt thự, chòi, ghế đá |
| beach | Bãi biển | biển có sóng, cát ướt, bọt sóng, dừa, ô dù |
| beachbay | Biển vịnh đá vôi (Hạ Long) | núi đá vôi ngoài vịnh, hải đăng, đường ven biển, hàng dừa, phố bên kia vịnh |
| beachresort | Biển resort | rừng dừa, phi lao, ô lá + ghế nằm, khách sạn thấp mái ngói, đồi xa |
| beachcity | Biển đô thị (Marina) | cao tầng sau rặng dừa, sàn gỗ + chòi bát giác ra biển |
| beachwild | Biển hoang sơ | cát rộng, nước xanh ngọc, rặng phi lao |
| parkresort | Cỏ resort nhiệt đới | dừa, bụi lá, đường nội bộ có đèn, hồ bơi + 2 tháp khách sạn |
| parkkarst | Cỏ chân núi đá vôi | núi đá sát sau sân, hoa giấy, hồ bơi |
| parkforest | Cỏ giữa rừng cổ thụ | 3 vòng cây tán lớn, nhà mái đỏ |
| parklake | Cỏ ven hồ | bờ cát, mặt hồ, cầu tàu, rừng và đồi bên kia hồ |
| parkcoast | Cỏ sát biển | rặng dừa, dải cát, biển, ô lá |
| factory | Sân nhà xưởng (KCN) | xưởng mái tôn xanh, đường nội bộ, cây |
| school | Sân trường / trụ sở | dãy nhà 2 tầng mái xanh chữ U, cột cờ, hàng rào |
| city | Thành phố | nhà phố, chung cư, đường, đèn |
| hall | Hội trường | tường, cột, đèn trần |
| none | Trống | – |

Kỹ thuật: cây trồng hàng loạt bằng InstancedMesh (gộp theo vật liệu) cho nhẹ máy. Muốn cảnh đúng địa điểm thật cần bản đồ/kích thước khu đất và vị trí công trình.
