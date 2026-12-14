# Bộ công cụ khảo sát hiện trạng và pilot tại công ty Z

Dùng cho RQ4 và Kịch bản 2, 5 trong đánh giá của thầy. Mọi biên bản lưu ẩn danh (P1, P2…), không ghi tên dự án thật khi công bố.

## A. Phỏng vấn bán cấu trúc (20–30 phút/người, 5–8 người)

Đối tượng: trưởng nhóm kỹ thuật, 2–3 dev backend Go, 1 QA, 1 người vận hành. Xin đồng ý ghi âm hoặc ghi chú trước khi hỏi.

**Phần 1. Vai trò** (2 phút)
1. Anh/chị làm vai trò gì trong đội LMS, bao lâu, phần nào của hệ thống (API di động, quản trị, web phụ trợ, worker)?

**Phần 2. Crash/panic hiện nay (AS-IS)**
2. Panic được phát hiện ở đâu: log, alert, người dùng báo, QA? Ai thấy đầu tiên?
3. Mỗi tuần khoảng bao nhiêu panic, bao nhiêu loại khác nhau? Có số liệu ở đâu không?
4. Từ lúc thấy panic tới lúc bản vá được merge thường mất bao lâu? Bước nào tốn nhiều thời gian nhất (đọc stack, tìm file, tái hiện, sửa, review)?
5. Kể lại một sự cố gần nhất: đi từ đâu tới đâu, mất bao lâu?

**Phần 3. Lỗi chậm**
6. Lỗi chậm được phát hiện thế nào? Có APM, p95 theo endpoint, benchmark hay pprof không?
7. Endpoint nào hay bị phàn nàn là chậm?

**Phần 4. Agent và niềm tin**
8. Đội đã dùng coding agent chưa (Claude Code, Copilot, Cursor…)? Dùng cho việc gì?
9. Điều gì khiến anh/chị tin hoặc không tin một bản vá do agent viết? Cần thấy gì trước khi merge?
10. Một công cụ định vị lỗi phải đúng ở top mấy thì anh/chị mới dùng?

**Phần 5. Dữ liệu và bảo mật**
11. Có được gửi mã nguồn hay log ra API bên ngoài không? Giới hạn cụ thể là gì?
12. Có gì trong log không được đưa ra khỏi công ty (thông tin học sinh, token)?

Mã hoá: hai người đọc biên bản độc lập, gán chủ đề (phát hiện, định vị, tái hiện, niềm tin, bảo mật, chi phí), thống nhất bảng mã; báo số người nêu mỗi chủ đề.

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
