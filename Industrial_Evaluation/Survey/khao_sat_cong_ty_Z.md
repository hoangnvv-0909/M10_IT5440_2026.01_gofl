# Bộ công cụ khảo sát hiện trạng và pilot tại công ty Z

Dùng cho RQ4 và Kịch bản 2, 5 trong đánh giá của thầy. Mọi biên bản lưu ẩn danh (P1, P2…), không ghi tên dự án thật khi công bố.

## A. Phỏng vấn bán cấu trúc (30–40 phút/người, 3–5 người)

Đối tượng: trưởng nhóm kỹ thuật, 2–3 dev backend Go, 1 QA hoặc người vận hành. Xin đồng ý ghi âm hoặc ghi chú trước khi hỏi. Ghi lại người được hỏi **đã tự dùng gofl** hay **chỉ xem trình diễn**; khi báo cáo phải tách hai nhóm này.

**Phần 1. Quy trình hiện nay, trước khi xem gofl** (8 phút)
1. Anh/chị làm vai trò gì trong đội LMS, và thường xử lý panic hay lỗi chậm ở mức nào?
2. Kể lại lần gần nhất anh/chị xử lý một panic hoặc lỗi chậm: đi qua những bước nào, mỗi bước mất khoảng bao lâu, bước nào tốn công nhất?
3. (Đưa phần AS-IS của sơ đồ `Report/Tai_lieu_bo_sung/tobe.png`) Sơ đồ này có đúng với cách đội đang làm không? Thiếu hoặc sai bước nào?

**Trình diễn** (5–7 phút, bỏ qua nếu người được hỏi đã dùng gofl): chạy `gofl crash` trên một log panic, `gofl perf` trên một benchmark chậm, rồi mở extension VS Code. Cho xem cả một ca gofl chỉ sai chỗ.

**Phần 2. Đầu ra của gofl** (8 phút)
4. Với danh sách tệp và hàm nghi ngờ của `gofl crash`, anh/chị sẽ làm gì tiếp theo? So với tự đọc stack trace, nó thêm được gì hoặc không thêm được gì?
5. Với báo cáo `gofl perf` (hotspot và đường gọi), anh/chị có xác định được chỗ cần sửa không? Phần nào hữu ích, phần nào khó hiểu hoặc gây nhiễu?
6. Khi gofl chỉ vào hàm thư viện hoặc chỉ sai chỗ, anh/chị xử lý thế nào? Sai tới mức nào thì anh/chị ngừng dùng?

**Phần 3. Ảnh hưởng tới quá trình lập trình vốn có** (12 phút)
7. Nếu đưa gofl vào quy trình ở câu 3, bước nào sẽ thay đổi, mất đi hoặc phát sinh thêm? Nó làm công việc nhanh hơn, chậm hơn hay không đổi, vì sao?
8. gofl cần log panic đầy đủ, benchmark ở hai cỡ dữ liệu và lệnh tái hiện. Đội đã có sẵn những thứ này chưa? Công chuẩn bị có đáng so với lợi ích không?
9. Khi agent nhận gợi ý của gofl rồi sửa lỗi, vai trò của anh/chị thay đổi thế nào? Cách anh/chị review bản vá đó có khác với bản vá do đồng nghiệp viết không?
10. Dùng gofl và agent thường xuyên có thể ảnh hưởng thế nào tới việc anh/chị hiểu mã nguồn và kỹ năng tự tìm lỗi?

**Phần 4. Khả năng áp dụng** (5 phút)
11. Anh/chị sẽ dùng gofl cho loại lỗi nào và không dùng cho loại nào? Có điều kiện hoặc giới hạn nào (bảo mật mã nguồn và log, CI, công cụ đang có) cản trở việc dùng không?
12. Nếu chỉ được đổi một điểm ở gofl để đội dùng hằng ngày, anh/chị đổi gì? Nếu đội không dùng, lý do chính là gì?

**Cách hỏi:** hỏi hết phần 1 rồi mới trình diễn, để câu trả lời về hiện trạng không bị công cụ ảnh hưởng. Không nói trước kết quả thử nghiệm của nhóm. Khi người được hỏi trả lời chung chung, xin một ví dụ cụ thể. Con số về thời gian do người được hỏi ước lượng thì ghi là "tự ước lượng", không dùng như số đo.

Mã hoá: hai người đọc biên bản độc lập, gán chủ đề (định vị, tái hiện, thay đổi quy trình, chi phí chuẩn bị, review, niềm tin, kỹ năng, bảo mật, rào cản áp dụng), thống nhất bảng mã; báo số người nêu mỗi chủ đề, gồm cả ý kiến không ủng hộ.

## B. Số liệu hiện trạng (3 tháng gần nhất)

| Chỉ số | Nguồn | Giá trị | Ghi chú |
|---|---|---|---|
| Số panic mỗi tuần | log server, chạy `gofl crash -log` | | cũng là dữ liệu RQ1 |
| Số nhóm crash khác nhau | `gofl crash -log` | | |
| Thời gian từ báo lỗi tới merge (trung vị) | issue tracker, lịch sử PR | | mốc cho RQ4 |
| Số vòng review mỗi bản vá | lịch sử PR | | |
| 5 endpoint chậm nhất, p95 | APM hoặc log truy cập | | chọn ca cho RQ3 |

## C. Phiếu sau pilot (mỗi dev, mỗi bản vá)

Thang 1–5 (1 = hoàn toàn không đồng ý, 5 = hoàn toàn đồng ý):

1. Danh sách tệp/hàm gofl đưa ra giúp tôi nhanh chóng tìm đúng chỗ.
2. Bản vá của agent sửa đúng nguyên nhân gốc, không chỉ che triệu chứng.
3. Tôi merge bản vá mà không phải sửa lại nhiều.
4. Ghi chú màu trong VS Code giúp tôi review nhanh hơn.
5. Tôi muốn dùng quy trình này cho sự cố tiếp theo.

Câu hỏi mở: (a) Bản vá sai ở đâu, nếu có? (b) Bước nào trong quy trình nên bỏ hoặc đổi? (c) Có dữ liệu nào bạn ngại gửi cho agent?

Ghi thêm: thời gian dev duyệt (phút, tự bấm giờ), bản vá merge nguyên / sửa nhẹ / viết lại / bỏ.

## D. Giao thức pilot (2–3 tuần)

1. **Phạm vi:** chỉ các panic thu được trong log của môi trường staging hoặc production của đội LMS, đã có sự đồng ý của trưởng nhóm kỹ thuật.
2. **Thu:** chạy `gofl crash -log <file>` mỗi ngày; lưu báo cáo nhóm crash.
3. **Chọn ca:** mọi nhóm có ≥ 1 sự kiện mới; ghi lại nhóm bị bỏ và lý do.
4. **Giao ngẫu nhiên:** với mỗi nhóm, tung đồng xu cho thứ tự E0/E1; chạy cả hai trên hai bản sao repo, mỗi chế độ 3 lần, cùng một model (ghi model ID và ngày). Không cho dev biết bản vá nào từ chế độ nào khi review (mù chế độ).
5. **Lưu dữ liệu thô:** prompt, JSON của agent, diff, log kiểm chứng vào `results/companyZ/<nhóm>/`, sau khi chạy `-hash-names` hoặc ẩn danh đường dẫn và nội dung panic.
6. **Lỗi chậm:** chọn 3–5 endpoint p95 cao; viết benchmark theo `plan_crash/crash_repro/docs/bench_template_test.go.txt`; chạy `gofl perf` 3 lần; giao agent; đo lại ns/op trước và sau ở hai kích thước.
7. **Đo:** tỷ lệ sửa đúng (3 điều kiện tự động + dev đồng ý), USD, số lượt, thời gian API, thời gian dev duyệt (tách riêng), trạng thái merge, phiếu C.
8. **Xác nhận:** biên bản 1 trang của trưởng nhóm kỹ thuật: phạm vi đã chạy, đồng ý công bố số liệu tổng hợp, ý kiến về khả năng áp dụng.
9. **Nếu không được chạy trên mã thật:** ghi rõ trong báo cáo "đánh giá trên benchmark, mô phỏng quy trình của công ty Z", không gọi là triển khai.

## E. Mẫu biên bản xác nhận

> Tôi, [họ tên], [chức vụ] tại [công ty Z, ẩn danh khi công bố], xác nhận nhóm M10 đã chạy công cụ gofl trên [phạm vi] từ [ngày] đến [ngày]. Nhóm được phép công bố số liệu tổng hợp đã ẩn danh trong báo cáo học phần IT5440 và bản thảo arXiv. Ý kiến về khả năng áp dụng: [...]. Ký tên, ngày.
