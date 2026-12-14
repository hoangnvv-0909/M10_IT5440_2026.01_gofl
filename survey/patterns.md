# Tám mẫu lỗi hiệu năng chung của Python và Go (Team E)

Nguồn: khảo sát của Team E (slide Week1, mục 3.1), đối chiếu issue Python trong RepoEffi-Bench (bài EffiHolmes) với PR Go đã merge. Bảng này ghi lại khảo sát đó thành tệp để kiểm tra được, và nối mỗi mẫu với ca có đáp án trong benchmark của gofl.

| # | Mẫu | Thời gian tăng theo dữ liệu? | Profiling vi sai bắt được? | Chỗ sửa so với hotspot | Ca trong benchmark gofl |
|---|---|---|---|---|---|
| 1 | Nối chuỗi lặp (`s += x` trong vòng lặp) | có, bậc hai | có, nhưng thời gian nằm ở runtime (`concatstrings`, GC): cần `-attribute-runtime` | hàm gọi phía trên hotspot | WP7 `StripTags` |
| 2 | Tra cứu tuyến tính trong vòng lặp | có, bậc hai | có; hotspot ở thư viện (`slices.Index`) | hàm dự án gọi tra cứu | WP1 `NormalizeTags`; `testdata/benchmarks/linearlookup`, `testdata/benchmarks/duplicates` |
| 3 | Thuộc tính / đối tượng tính lại mỗi lần gọi | có, tuyến tính | có; hotspot ở thư viện (`regexp/syntax`) | hàm gọi, phía trên hotspot (cần đường gọi) | WP2 `GenerateSlug` (biên dịch regexp mỗi lần) |
| 4 | Tính lại trong vòng lặp (gồm truy vấn lặp N+1) | có | có; với SQLite thuần Go, thời gian DB nằm trong CPU profile | vòng lặp ở tầng service/repository | WP3 `GetArticles`, WP5 `GetPopularTags` (chưa đo) |
| 5 | Thuật toán kém (độ phức tạp cao hơn cần thiết) | có | có | chính hàm đó | `testdata/benchmarks/sortedinsert` (sắp xếp chèn); WP6 lọc trong Go thay vì SQL (chưa đo) |
| 6 | Chép lại dữ liệu đã tích lũy | có, bậc hai | có | hàm chép | chưa có ca |
| 7 | Đệ quy không nhớ kết quả | có, mũ | có | hàm đệ quy | chưa có ca |
| 8 | Chi phí cố định lớn, thiếu đường tắt | **không** | **không** khi so hai kích thước; chỉ thấy khi so với cấu hình đối chứng | hằng số / cấu hình | WP8 `HashPassword` (bcrypt cost 14) |

Kết luận của Team E (giữ nguyên từ slide): mẫu 1–7 nằm trong tầm của profiling vi sai; với mẫu 3 và 4, chỗ sửa nằm phía trên hotspot nên cần bước trích đường gọi từ điểm vào, đúng lý do EffiHolmes có bước này; mẫu 8 nằm ngoài tầm phương pháp. Kết quả đo trên goflrealworld (`plan_crash/crash_repro/results/tables.md`, mục 3) khớp với nhận định này: hotspot thường ở thư viện hoặc runtime, hàm cần sửa nằm trên đường gọi.

## Ví dụ thật cho mỗi mẫu (Team E điền)

| # | Issue Python (RepoEffi-Bench) | PR Go đã merge (URL) |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
| 6 | | |
| 7 | | |
| 8 | | |

Danh sách PR Go: xem `go_perf_prs.md`.
