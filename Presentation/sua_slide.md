# Những chỗ cần sửa trên slide Week1 và Week2

Theo mục "Kiểm tra tính trung thực của số liệu" trong đánh giá ngày 07/12/2026. Slide chỉ có bản PDF trong repo nên chưa sửa trực tiếp được; người giữ tệp nguồn sửa theo bảng này.

| Slide | Hiện tại | Sửa thành | Lý do |
|---|---|---|---|
| Week1, tr. 8 (2.2) | Dòng "Bài gốc (Java, công nghiệp), 38 ca: file@1 95%, file@3 100%" | Bỏ dòng này | Bài C không báo Acc@k cho bước xếp hạng tệp; chỉ báo định vị 71% (27/38) và sửa đúng 52% (20/38) qua LLM (Bảng VI của bài) |
| Week1, tr. 8 (2.2) | "gofl crash (Go), 22 ca: file@1 86%, file@3 91%, func@1 68%…" | Chỉ dùng lớp 2: "9 lỗi cài sẵn vào ứng dụng RealWorld: file@1 67%, file@3 78% (baseline 67%), func@1 56%" | Lớp 1 chỉ dùng khi phát triển, không dùng cho go/no-go (THRESHOLDS.md); gộp hai lớp làm số đẹp hơn |
| Week1, tr. 14 (Kết luận) | "định vị tệp top-3 đạt 91% trên 22 ca" | "file@3 78% trên 9 lỗi cài sẵn (lớp 2), hơn baseline 1 ca" | như trên |
| Week1, tr. 12 (3.1) | "289 PR Go", "8 mẫu lỗi" | Giữ nếu nhóm đưa danh sách vào `Research/survey/go_perf_prs.csv` và `Research/survey/patterns.md` kèm truy vấn GitHub và ngày thu; nếu không, bỏ | Chưa có tệp nào để kiểm tra |
| Week2, tr. 11 (3.2) | Bảng 3 ví dụ, không ghi model | Thêm cột Model; ghi "mỗi chế độ 1 lần chạy"; tách "T. thực" (gồm thời gian người duyệt) khỏi thời gian máy | Ví dụ 3 có 2,5 triệu token cache nhưng chỉ 0,047 USD, nhiều khả năng là model khác |
| Week2, tr. 13–14 (3.4, 3.5) | "e1 rẻ hơn ở cả 3 ví dụ", "ranking giúp model nhỏ đi thẳng vào chỗ cần sửa" | "Quan sát thăm dò trên 3 ví dụ, mỗi chế độ 1 lần chạy: chưa đủ để kết luận. Thí nghiệm có kiểm soát (54 lần chạy) cho thấy E1 − E0 = −0,0009 USD/lần, KTC 95% [−0,0057; +0,0032]" | Kết luận trên slide ngược với thí nghiệm có kiểm soát của chính nhóm |
| Week2, tr. 14 | "Ví dụ 3: … bản vá gọn hơn (8 dòng so với 40)" | Bỏ đánh giá "gọn hơn" cho tới khi có người đọc hai bản vá và ghi bản nào đúng | Số dòng không cho biết bản vá đúng |
| Mọi nơi | "ca thật W1–W9" | "lỗi cài sẵn W1–W9 trong ứng dụng thật" | README của goflrealworld ghi đúng là "seeded bugs" |
