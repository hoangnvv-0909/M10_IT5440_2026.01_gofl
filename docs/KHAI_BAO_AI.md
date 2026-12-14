# Khai báo sử dụng AI

Theo yêu cầu liêm chính trong đánh giá ngày 07/12/2026.

| Việc | Công cụ AI | Cách dùng | Người kiểm tra lại |
|---|---|---|---|
| Agent sửa lỗi trong thí nghiệm E0/E1 (đối tượng nghiên cứu) | Claude Code, model `claude-sonnet-5-5` (lần thử đầu: `claude-opus-5-5`) | Chạy tự động qua `cmd/goflagent`; kết quả thô ở `results/agent_*` | Việt Hoàng |
| Viết và sửa mã của `gofl`, extension, benchmark | Trợ lý AI (Claude) | Gợi ý, viết một phần mã, viết test; mọi thay đổi chạy qua `go vet`, `go test`, test của extension | Người phụ trách gói (`docs/PHAN_CONG.md`) |
| Hợp nhất hai module, sửa test hỏng (C9, `agentrun`), chuyển CI | Trợ lý AI (Claude) | Viết thay đổi; nhóm đọc diff trước khi merge | Thế Hoàng |
| Thống kê và script tái lập (`scripts/tables.py`, `perf_realworld.py`, `kappa.py`) | Trợ lý AI (Claude) | Viết script; mọi số trong báo cáo được tính lại từ `results/` bằng script | Thế Hoàng |
| Tài liệu (`docs/`, `survey/patterns.md`, bản nháp báo cáo, bản thảo arXiv) | Trợ lý AI (Claude) | Soạn bản nháp; nhóm đọc lại, sửa và chịu trách nhiệm nội dung | Cả nhóm |
| Tìm và đối chiếu tài liệu tham khảo | Trợ lý AI (Claude) + Crossref | Đối chiếu tên, tác giả, năm, trang của 21 mục trong `refs.bib` | Người phụ trách related work |

AI không được dùng để tạo dữ liệu thực nghiệm. Kết quả agent là đầu ra thật của các lần chạy, lưu nguyên trong `results/`. Đọc tay bản vá (`results/patch_review.csv`) và phỏng vấn tại công ty Z phải do người làm.
