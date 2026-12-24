# Research Blueprint: đề xuất nghiên cứu tiếp theo

Nhóm M10, IT5440 lớp 2026.01. Đề tài: *gofl: định vị lỗi crash và lỗi hiệu năng cho chương trình Go*. Bản nháp ngày 21/12/2026; các chỗ `[NHÓM ĐIỀN]` do nhóm quyết định.

## 1. Kết quả nghiên cứu và sản phẩm có thể kế thừa

| Sản phẩm | Vị trí | Dùng lại cho |
|---|---|---|
| `gofl` V1.0: một binary Go có `gofl crash` (gom nhóm 4 mức, xếp hạng IAD×IBF×FF, SARIF, prompt E0/E1) và `gofl perf` (Δself, NDC, đường gọi trên pprof) | `plan_crash/crash_repro/` | Nền cho mọi thí nghiệm sau; CI chạy trên Linux/Windows/macOS |
| Extension VS Code: tô màu ba lớp (chỗ gofl nghi ngờ, chỗ agent nêu qua `gofl-localize.json`, chỗ agent sửa) | `extension/` | Thí nghiệm có người dùng (đo dev mất bao lâu để chấp nhận một bản vá) |
| Benchmark có đáp án: lớp 1 (20 lỗi), lớp 2 RealWorld (W1–W9, WP1–WP8, log 143 sự kiện), kiểm tra `bugs.json` khớp thẻ `BUG:` | `testdata/` | Mở rộng thành lớp 3; dùng chung cho nhóm khác |
| Khung thí nghiệm agent: workspace chống lộ đáp án, `goflagent`, 54 lần chạy E0/E1 có chi phí, số lượt, thời gian | `cmd/goflagent`, `results/agent_realworld/` | Chạy lại với model khác, ngân sách khác |
| Khung phân tích thống kê cho mẫu nhỏ: Wilson, McNemar chính xác, bootstrap theo ca, Wilcoxon chính xác, mốc nhiễu SD trong ca, Bonferroni | `scripts/tables.py` | Mọi so sánh cặp sau này |
| Kết quả âm tính có lặp: khi agent đọc được toàn repo, top 3 tệp không đổi tỷ lệ sửa đúng (27/27 cả hai) và chi phí (E1 − E0 = −0,0009 USD, KTC 95% [−0,0057; +0,0032]) | `results/tables.md` mục 2 | Câu hỏi nghiên cứu mới (mục 3) |
| Pilot thăm dò ở công ty Z: 56 PR trên 28 lỗi cài sẵn vào mã Go thật | `results/companyz/` | Thiết kế pilot có người duyệt |

## 2. Hạn chế khoa học và kỹ thuật còn tồn tại

1. **Hiệu ứng trần ở RQ2.** E0 và E1 đều 27/27: benchmark quá dễ với `claude-sonnet-5-5`, nên chưa thể thấy khi nào thông tin định vị có ích.
2. **"Sửa đúng" chưa được người kiểm.** Chỉ có 3 điều kiện tự động + "sửa đúng hàm"; 54 bản vá chưa được hai người đọc độc lập (κ).
3. **B1 chưa chạy**: tầng LLM của bài C chưa từng gọi model thật trên lớp 2, nên chưa so được với 71%/52% của bài gốc.
4. **Gom nhóm 4 mức chưa được đo**: 9 ca lớp 2 đều chỉ có 1 nhóm; log 143 sự kiện (8 nhóm) chưa có nhãn.
5. **RQ3 âm tính và không ổn định**: hotspot Acc@5 = 0/8; hotspot thường rơi vào thư viện (khoá `database/sql`, SQLite, regexp, bcrypt); WP7 chạy được 4/12 lần, lỗi `NO_POSITIVE_DELTA` 8/12 lần. Chỉ số "trên đường gọi" trùng tỷ lệ pipeline vì benchmark gọi thẳng hàm lỗi.
6. **Tính hợp lệ ngoại tại**: một model, một ứng dụng web, lỗi do chính nhóm cài; RealWorld công khai có thể nằm trong dữ liệu huấn luyện; giấy phép RealWorld chưa rõ.
7. **Triển khai**: chưa có người dùng thật duyệt, chưa có số liệu hiện trạng, chưa có xác nhận của doanh nghiệp.

## 3. Câu hỏi nghiên cứu và đóng góp mới dự kiến

- **RQ-A (giá trị theo năng lực agent).** Khi giới hạn năng lực agent (model nhỏ hơn, giới hạn số lượt, giới hạn ngân sách token), top 3 tệp của crash mining có tăng tỷ lệ sửa đúng hay giảm chi phí không? Ở mức năng lực nào thì lợi ích biến mất?
- **RQ-B (triage hàng loạt).** Trên log thật có nhiều panic, gom nhóm 4 mức đạt độ đúng bao nhiêu so với nhãn người (ARI, purity), và việc chọn nhóm nào giao cho agent tiết kiệm bao nhiêu chi phí so với giao từng panic?
- **RQ-C (perf qua nhiều tầng).** Khi điểm vào là handler HTTP và hàm lỗi nằm sâu vài tầng, heuristic "khung dự án gần lá nhất trên đường gọi" (đặt trước, không chọn sau khi xem số) định vị đúng bao nhiêu, so với hotspot thô?
- **RQ-D (người duyệt).** Với dev thật duyệt mù bản vá E0/E1, thời gian duyệt, số vòng review và tỷ lệ chấp nhận khác nhau thế nào?

Đóng góp dự kiến: (1) đường cong "giá trị của thông tin định vị theo năng lực agent", câu hỏi chưa có công trình nào đo với crash mining; (2) benchmark Go có nhiều tầng và nhãn nhóm crash, công bố được; (3) bằng chứng triển khai có người dùng ở một doanh nghiệp Việt Nam.

## 4. Phương án hoàn thiện công cụ và mở rộng triển khai tại doanh nghiệp

- **Công cụ:** thêm chỉ số "khung dự án gần lá" vào `gofl perf` sau khi giao thức mới được viết trước; xét `-attribute-runtime` làm mặc định để giảm `NO_POSITIVE_DELTA`; chốt module path (thay tên tạm `gofl`) và giấy phép; phát hành `.vsix` và binary 6 nền tảng trên GitHub Releases; Zenodo DOI cho bản dữ liệu.
- **Doanh nghiệp:** pilot 2 tuần theo giao thức đã soạn: chạy `gofl crash -log` hằng ngày trên log staging, đếm panic và số nhóm (đồng thời là dữ liệu cho RQ-B), giao 3–5 nhóm cho agent ở cả E0 và E1, lưu prompt/log/diff đã ẩn danh, dev ghi thời gian duyệt và điền phiếu Likert; phỏng vấn 5–8 người, xác nhận AS-IS; lấy số liệu hiện trạng 3 tháng.

## 5. Thực nghiệm, phương pháp đối chứng và dữ liệu cần bổ sung

| Thực nghiệm | Đối chứng | Dữ liệu | Ước lượng |
|---|---|---|---|
| B1: 4 cấu hình prompt × 5 lần × 9 ca | Bài C (71% định vị, 52% sửa đúng) | Lớp 2 | 180 lần gọi model; [NHÓM ĐIỀN: hạn mức USD, người quyết định chi] |
| E0/E1 ở 3 mức năng lực agent × 3 lần | E0 (chỉ stack) | Lớp 2 + lớp 3 | ~160 lần chạy agent |
| Lớp 3: 10–15 lỗi crash khó (lỗi không nằm trên stack, nhiều goroutine) | Baseline frame đầu, baseline 3 tệp đầu theo frame | Ứng dụng Go thứ hai (giấy phép rõ ràng) | — |
| Đo gom nhóm | Gom theo chữ ký đơn giản (hash frame đầu) | Log 143 sự kiện + log staging công ty Z, có nhãn 2 người | κ giữa hai người gán nhãn |
| Perf qua handler | Hotspot thô, chỉ số đường gọi | WP mới đi qua router → handler → service → repository | 3 lần mỗi ca |
| Đọc tay bản vá | — | 54 bản vá cũ + bản vá mới | Cohen κ, `scripts/kappa.py` |

Mọi ngưỡng và chỉ số chính viết trước vào `docs/THRESHOLDS.md` và commit trước khi chạy, để lịch sử git chứng minh thứ tự.

## 6. Hội nghị hoặc tạp chí dự kiến và lý do

| Đích | Loại | Lý do |
|---|---|---|
| MSR / ICSME (track industry hoặc RENE: replications and negative results) | Hội nghị quốc tế | Bài tái hiện có kết quả âm tính được đo cẩn thận phù hợp track RENE; phần triển khai hợp track industry |
| SANER (RENE track) | Hội nghị quốc tế | Như trên, hạn nộp thường sớm trong năm |
| Empirical Software Engineering (Springer) | Tạp chí Q1 | Nếu có thêm RQ-A, RQ-D với người dùng thật và lớp 3 |
| [NHÓM ĐIỀN: hội nghị trong nước, ví dụ KSE/SoICT] | Hội nghị | Phương án an toàn nếu chưa đủ dữ liệu doanh nghiệp |

Danh sách cuối cùng chờ giảng viên rà soát; nhóm không tự gửi bài trước khi thống nhất (thông báo IT5440, mục 2).

## 7. Thành viên đăng ký tiếp tục, nhiệm vụ và tiến độ

| Thành viên | Đăng ký tiếp tục? | Nhiệm vụ đề xuất | Thời gian có thể bố trí |
|---|---|---|---|
| Giang | [NHÓM ĐIỀN] | Đọc tay bản vá (R1), nhãn nhóm crash cho RQ-B | [NHÓM ĐIỀN] |
| Thế Hoàng | [NHÓM ĐIỀN] | Lớp 3, giao thức viết trước, B1, viết bài | [NHÓM ĐIỀN] |
| Việt Hoàng | [NHÓM ĐIỀN] | RQ-A (agent nhiều mức năng lực), extension cho thí nghiệm người dùng | [NHÓM ĐIỀN] |
| Hưng | [NHÓM ĐIỀN] | Pilot `gofl perf` tại công ty Z, benchmark đi qua handler | [NHÓM ĐIỀN] |
| Long | [NHÓM ĐIỀN] | Heuristic "khung dự án gần lá", `-attribute-runtime` | [NHÓM ĐIỀN] |
| Đức Anh | [NHÓM ĐIỀN] | Chỉ số đường gọi cho RQ-C | [NHÓM ĐIỀN] |
| Hiếu | [NHÓM ĐIỀN] | Đọc tay bản vá (R2), báo cáo perf | [NHÓM ĐIỀN] |
| Thành viên làm ở công ty Z | [NHÓM ĐIỀN] | Phỏng vấn, số liệu hiện trạng, pilot có dev duyệt, xin xác nhận | [NHÓM ĐIỀN] |

Tiến độ dự kiến (sau khi giảng viên đồng ý hướng):

| Mốc | Việc |
|---|---|
| Tháng 1/2027 | Pilot 2 tuần tại công ty Z; nhãn nhóm crash; giao thức RQ-A, RQ-C viết trước |
| Tháng 2/2027 | B1; E0/E1 nhiều mức năng lực; đọc tay bản vá |
| Tháng 3/2027 | Lớp 3; perf qua handler; phân tích |
| Tháng 4/2027 | Viết bài, gửi giảng viên rà soát; chọn hội nghị theo hạn nộp |
