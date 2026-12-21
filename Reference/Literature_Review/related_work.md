# Công trình liên quan và cách tìm tài liệu (nhóm M10, gofl)

Tệp nguồn của chương 2 báo cáo. Danh mục đầy đủ: `refs.bib` (đã đối chiếu với Crossref ngày 14/12/2026).

## 1. Cách tìm tài liệu

### 1.1 Từ khóa

| Mảng | Từ khóa tiếng Anh | Tiếng Việt |
|---|---|---|
| Crash | crash report mining; crash deduplication; stack trace clustering; crash bucketing; CrashLocator | khai phá báo cáo crash; gom nhóm stack trace |
| Định vị | fault localization; bug localization; LLM-based fault localization; root cause analysis | định vị lỗi; phân tích nguyên nhân gốc |
| Sửa lỗi | automated program repair; LLM agent; coding agent; SWE-bench | sửa lỗi tự động; tác tử lập trình |
| Hiệu năng | performance bug; inefficiency localization; differential profiling; pprof | lỗi hiệu năng; profiling vi sai |
| Ngôn ngữ, bối cảnh | Go; Golang; panic; goroutine; industrial case study | Go; nghiên cứu điển hình công nghiệp |

### 1.2 Chuỗi truy vấn

- Q1 (chung): `("crash report" OR "stack trace" OR "performance bug" OR inefficien*) AND ("fault localization" OR "bug localization" OR "program repair") AND (LLM OR "large language model" OR agent)`
- Q2 (Go): Q1 `AND (Go OR Golang)`
- Q3 (triển khai): `("fault localization" OR "program repair") AND (industrial OR "case study" OR deployment) AND (practitioner* OR developer*)`

### 1.3 Nhật ký tìm (NHÓM ĐIỀN: cần tài khoản thư viện của trường)

| CSDL | Truy vấn | Ngày | Phạm vi năm | Số kết quả | Sau đọc tên/tóm tắt | Sau đọc toàn văn |
|---|---|---|---|---:|---:|---:|
| Scopus | Q1 | | 2012–2026 | | | |
| IEEE Xplore | Q1 | | 2012–2026 | | | |
| ACM DL | Q1 | | 2012–2026 | | | |
| arXiv (cs.SE) | Q1 | | 2023–2026 | | | |
| Scopus | Q2 | | 2012–2026 | | | |
| Scopus | Q3 | | 2012–2026 | | | |

Tiêu chí chọn: (a) bài định vị hoặc sửa lỗi crash/hiệu năng, hoặc dùng LLM/agent cho việc đó; (b) có đánh giá thực nghiệm; (c) bình duyệt, hoặc preprint arXiv từ 2024. Tiêu chí loại: chỉ phát hiện lỗi (không định vị); lỗi biên dịch; lỗ hổng bảo mật; không có văn bản đầy đủ. Thêm bằng snowballing một vòng từ hai bài gốc.

## 2. Bốn mảng và khoảng trống

> Lưu ý: ngoài ba bài trong `Reference/Literature_Review/papers/`, các mô tả dưới đây dựa trên tóm tắt và hiểu biết chung, **chưa đọc toàn văn**. Trước khi nộp, người phụ trách mỗi mảng đọc bài và sửa câu nếu cần, nhất là câu về Kochhar và cộng sự.

**Khai phá crash report.** CrashLocator (Wu và cộng sự, ISSTA 2014) xếp hạng hàm nghi ngờ từ stack trace bằng các nhân tố khoảng cách tới crash point, tần suất và độ đặc trưng của tệp; đây là nguồn của IAD, IBF và FF trong `gofl crash`. ReBucket (Dang và cộng sự, ICSE 2012) và Campbell và cộng sự (MSR 2016) gom nhóm crash trùng lặp theo độ giống của call stack. Bài C (Medeiros và cộng sự, 2026) ghép gom nhóm, xếp hạng và LLM trên 38 lỗi của hai hệ thống Java doanh nghiệp. *Khoảng trống:* chưa có công cụ tương đương cho panic của Go, nơi stack trace có cấu trúc riêng (goroutine, `created by`, `[recovered]`) → **RQ1**.

**Định vị và sửa lỗi bằng LLM và agent.** AutoFL (Kang và cộng sự, FSE 2024) cho LLM tự gọi hàm để duyệt mã và giải thích vị trí lỗi; Agentless (Xia và cộng sự, 2024) và AutoCodeRover (Zhang và cộng sự, ISSTA 2024) định vị rồi sửa lỗi ở cấp kho mã; SWE-bench (Jimenez và cộng sự, ICLR 2024) là bộ đánh giá chuẩn. Bài C giả định LLM chỉ thấy 3 tệp; các agent hiện nay đọc được cả kho mã. *Khoảng trống:* chưa rõ gom nhóm và xếp hạng crash còn giúp gì khi agent đã thấy toàn bộ mã → **RQ2**.

**Lỗi hiệu năng và profiling.** Jin và cộng sự (PLDI 2012) phân loại lỗi hiệu năng thực tế; Song và Lu (OOPSLA 2014) dùng statistical debugging cho lỗi hiệu năng. EffiHolmes (Yang, Peng và Ding, 2026) so hai trace ở hai mức tải để tìm hotspot, trích đường gọi tới hotspot rồi cho LLM chọn chỗ sửa. PerfInsights của Uber (blog kỹ thuật, 2025) dùng CPU profile để lọc hàm nóng rồi cho LLM tìm mẫu chống hiệu năng trong Go; hệ thống này lọc bỏ hàm của thư viện mã nguồn mở và runtime trước khi phân tích. *Khoảng trống:* chưa có bản profiling vi sai công khai cho Go dựa trên pprof, và chưa rõ hotspot vi sai rơi vào mã dự án hay vào thư viện → **RQ3**.

**Lỗi trong Go.** Tu và cộng sự (ASPLOS 2019) nghiên cứu lỗi đồng thời thực tế trong Go; GoBench (Yuan và cộng sự, CGO 2021) cung cấp bộ lỗi tái hiện được. Đây là nguồn ca khó cho lớp đánh giá 3 (ngoài phạm vi hiện tại).

**Triển khai trong doanh nghiệp.** Kochhar và cộng sự (ISSTA 2016) khảo sát kỳ vọng của người làm phần mềm với công cụ định vị lỗi (phần lớn chỉ chấp nhận khi đúng chỗ trong vài kết quả đầu). SapFix (Marginean và cộng sự, ICSE-SEIP 2019) và Getafix (Bader và cộng sự, OOPSLA 2019) là hai hệ thống sửa lỗi tự động chạy thật tại Meta, với người duyệt bản vá trước khi merge. Runeson và Höst (EMSE 2009) hướng dẫn thiết kế và báo cáo case study công nghiệp. *Khoảng trống:* thiếu số liệu về chi phí, thời gian và mức chấp nhận khi đưa định vị lỗi + agent vào quy trình xử lý sự cố của một đội Go nhỏ → **RQ4**.

**SemLoc (Yang và cộng sự, 2026)** có trong `Reference/Literature_Review/papers/`: định vị lỗi ngữ nghĩa bằng cách buộc suy luận của LLM vào ràng buộc kiểm tra được lúc chạy. Bài này không được tái hiện; nhóm giữ nó làm công trình liên quan cho hướng "lỗi không có stack trace" (thảo luận, hướng phát triển).

## 3. Đề tài khác gì so với công trình gần nhất

| Công trình | Ngôn ngữ | Đầu vào | LLM thấy gì | Đánh giá sửa lỗi | Khác biệt của gofl |
|---|---|---|---|---|---|
| CrashLocator | Java | stack trace | không dùng LLM | không | gofl chuyển sang panic Go, thêm gom nhóm 4 mức |
| Bài C | Java | nhóm crash | 3 tệp top + stack | chấm tay | gofl cho agent full scope; chấm tự động 3 điều kiện; đo E1 − E0 |
| EffiHolmes | Python | 2 trace | đường gọi tới hotspot | không | gofl dùng pprof; chuẩn hoá theo thao tác (perop) |
| PerfInsights | Go | profile production | hàm nóng sau lọc | bản vá được merge | gofl công khai, có benchmark có đáp án |
| Agentless / AutoCodeRover | Python | issue | cả kho mã | test của SWE-bench | gofl đo giá trị của tín hiệu crash mining thêm cho agent |
