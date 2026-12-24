# AI_USAGE: khai báo sử dụng AI

Theo yêu cầu liêm chính trong đánh giá ngày 07/12/2026.

| Việc | Công cụ AI | Cách dùng | Người kiểm tra lại |
|---|---|---|---|
| Agent sửa lỗi trong thí nghiệm E0/E1 (đối tượng nghiên cứu) | Claude Code, model `claude-sonnet-5-5` (lần thử đầu: `claude-opus-5-5`) | Chạy tự động qua `cmd/goflagent`; kết quả thô ở `results/agent_*` | Việt Hoàng |
| Viết và sửa mã của `gofl`, extension, benchmark | Trợ lý AI (Claude) | Gợi ý, viết một phần mã, viết test; mọi thay đổi chạy qua `go vet`, `go test`, test của extension | Người phụ trách gói (`CONTRIBUTIONS.md`) |
| Hợp nhất hai module, sửa test hỏng (C9, `agentrun`), chuyển CI | Trợ lý AI (Claude) | Viết thay đổi; nhóm đọc diff trước khi merge | Thế Hoàng |
| Thống kê và script tái lập (`scripts/tables.py`, `perf_realworld.py`, `kappa.py`) | Trợ lý AI (Claude) | Viết script; mọi số trong báo cáo được tính lại từ `results/` bằng script | Thế Hoàng |
| Đo `gofl perf` trên lớp 2 ngày 14/12/2026 (WP1, WP2, WP7, WP8) và soạn `results/perf_realworld_round0/PROTOCOL.md`, `NOTE.md` | Trợ lý AI (Claude), chạy trong phiên làm việc của trợ lý trên container Linux amd64, 2 vCPU, Go 1.26.3 | Trợ lý AI chạy `scripts/perf_realworld.py` và ghi giao thức, điều kiện máy; số liệu thô lưu nguyên trong `results/perf_realworld/` | [NHÓM ĐIỀN: người đã đọc PROTOCOL.md trước khi đo và đọc lại kết quả] |
| Đo `gofl perf` đủ WP1–WP8 ngày 19/12/2026 | Trợ lý AI (Claude Code) trên máy Windows của nhóm | Trợ lý AI chạy `scripts/perf_realworld.py -runs 3` theo cùng giao thức; số liệu thô trong `results/perf_realworld/` | [NHÓM ĐIỀN] |
| Pilot tại công ty Z (56 PR trên lỗi cài sẵn) | Agent (Claude Code) sửa lỗi; bot AI review của công ty duyệt PR; trợ lý AI (Claude) chuyển báo cáo review sang `results/companyz/ai_review_prs.csv` và viết `scripts/companyz.py` | Agent và bot là đối tượng/công cụ của pilot; trợ lý AI chỉ chuyển dạng và tính thống kê | Chạy pilot: Việt Hoàng (nhóm trưởng). Đọc lại CSV: [NHÓM ĐIỀN] |
| Tái cấu trúc repo theo thông báo IT5440 (21/12/2026): chuyển thư mục bằng `git mv`, sửa đường dẫn, soạn `INSTALL.md`, `USAGE.md`, `REPRODUCE.md`, `REVIEW_RESPONSE.md`, `Research/Research_Blueprint.md`, README các thư mục; xuất `Bao_cao_tieu_luan.pdf` từ Word | Trợ lý AI (Claude Code, `claude-opus-5-5`) trên máy Windows của nhóm | Trợ lý chạy lại mọi lệnh ghi trong USAGE/REPRODUCE trước khi ghi kết quả mong đợi (`go test`, test extension, `tables.py`, `goflbench`, `gofl crash/perf`); không sửa số liệu, báo cáo hay bài báo | [NHÓM ĐIỀN] |
| Tài liệu (`docs/`, `Research/survey/patterns.md`, bản nháp báo cáo, bản thảo arXiv) | Trợ lý AI (Claude) | Soạn bản nháp; nhóm đọc lại, sửa và chịu trách nhiệm nội dung | Cả nhóm |
| Tìm và đối chiếu tài liệu tham khảo | Trợ lý AI (Claude) + Crossref | Đối chiếu tên, tác giả, năm, trang của 21 mục trong `refs.bib` | Người phụ trách related work |

AI không được dùng để tạo dữ liệu thực nghiệm. Kết quả agent là đầu ra thật của các lần chạy, lưu nguyên trong `results/`. Đọc tay bản vá (`results/patch_review.csv`) và phỏng vấn tại công ty Z phải do người làm. Kết luận LGTM trong pilot là của bot AI review, không phải của người duyệt.
