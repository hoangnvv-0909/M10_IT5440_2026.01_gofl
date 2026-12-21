# Danh sách PR Go về hiệu năng

Slide Week1 nêu "289 PR Go đã merge trên GitHub làm nguồn lỗi thật cho Go", nhưng repo chưa có danh sách hay truy vấn nào để kiểm tra con số này.

**Việc của Team E:**

1. Nếu còn danh sách 289 PR gốc: đưa vào `go_perf_prs.csv` (cột `url, repo, title, created, query, collected, pattern, kept`), ghi truy vấn và ngày thu thật đã dùng.
2. Nếu không còn: chạy `python Research/survey/collect_go_perf_prs.py` (cần `GITHUB_TOKEN`), ghi lại số PR thu được vào bảng dưới, và sửa slide/báo cáo theo con số mới thay cho "289".
3. Đọc tay, gán mỗi PR giữ lại vào một trong 8 mẫu của `patterns.md` (cột `pattern`), đánh `kept = no` cho PR không phải lỗi hiệu năng.

| Ngày thu | Truy vấn | Số PR thu | Số PR giữ lại sau đọc tay |
|---|---|---:|---:|
| | xem `QUERIES` trong `collect_go_perf_prs.py` | | |
