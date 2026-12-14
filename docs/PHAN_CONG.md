# Phân công và đóng góp (CRediT), nhóm M10

Chốt ngày 14/12/2026 (đóng DECISIONS #7). Vai trò TVn trong `plan_crash/crash_repro/START_HERE.md` ứng với người như bảng dưới. Mỗi thành viên đọc lại dòng của mình và sửa nếu chưa đúng với việc đã làm trước khi nộp.

## Team C — `gofl crash` (bài C: crash report mining + LLM)

| Thành viên | Vai trò TV | Phần việc | Mã, dữ liệu chính | CRediT |
|---|---|---|---|---|
| **Giang** | TV2 (crashsig), TV7 (khung extension) | Bước 2 của bài C: parse stack trace Go (`panic:`, `fatal error:`, `created by`, `[recovered]`, `debug.Stack()`), bỏ frame cơ chế panic, chuẩn hoá, `Hash`, `Subsumes`; thu 13 stack C1–C13 và golden test. Khung extension VS Code: đọc kết quả, cây kết quả, chạy `gofl` | `internal/crashsig` (kèm `testdata/` và golden test); `extension/src/parse.ts`, `runner.ts`, `tree.ts`, `model.ts` | Software, Validation, Data curation |
| **Thế Hoàng** | TV1 (tích hợp) | Hợp đồng giao diện và ngưỡng go/no-go; CLI `gofl crash`; định dạng kết quả (Markdown, JSON, SARIF); benchmark lớp 1 và lớp 2 có đáp án (`bugs.json`, `benchcheck`), `goflbench` đo Acc@k; hợp nhất hai module `gofl`, CI; script tái lập bảng số | `cmd/gofl`, `cmd/goflbench`, `internal/finding`, `internal/report`, `internal/bench`, `internal/benchcheck`, `testdata/goflsample`, `testdata/goflrealworld`, `docs/`, `scripts/tables.py`, `.github/` | Conceptualization, Methodology, Software, Formal analysis, Writing – original draft |
| **Việt Hoàng** | TV3 (llm, logprofile), phần còn lại của TV2 (crashrank), TV7 (hoàn thiện extension) | Bước 1, 3–5 của bài C: thu crash (`go test -json`, log), gom nhóm 4 mức, xếp hạng IAD×IBF×FF, tầng LLM (prompt, redact, bỏ phiếu 5 lần); giai đoạn 2: prompt E0/E1, workspace chống lộ đáp án, chạy agent và chấm 54 lần E0/E1; hoàn thiện extension (prompt agent, tô màu, prompt cho perf) | `internal/runner`, `internal/logprofile`, `internal/crashrank`, `internal/crashflow`, `internal/llm`, `internal/agentprompt`, `internal/agentrun`, `cmd/goflagent`, `results/agent_*`; `extension/src/decorations.ts`, `localize.ts`, `notes.ts`, `linediff.ts`, `perf.ts`, `perfprompt.ts` | Software, Investigation, Formal analysis, Visualization |

## Team E — `gofl perf` (bài E: EffiHolmes)

Theo `plan_efficency/gofl-run/BAO_CAO_VA_HUONG_DAN_GOFL.md`, mục 1.

| Thành viên | Phần việc | Mã chính | CRediT |
|---|---|---|---|
| **Hưng** | Bước profile (chạy benchmark ở hai kích thước hoặc nhận hai pprof), `preflight`, `diagnostics`, gói chạy và RUNBOOK | `internal/benchrun`, `internal/preflight`, `internal/goenv`, `internal/diag`, `internal/proc`, `internal/perfcli` | Software, Resources |
| **Long** | Bước compute: Δself, NDC, xếp hạng theo thao tác (perop) | `internal/diffprof/compute.go`, `hotspot.go`, `internal/pprofread` | Software, Methodology |
| **Đức Anh** | Bước paths: đường gọi từ điểm vào tới hotspot (`paper`, `stack`) | `internal/diffprof/paths.go`, `pathtypes.go` | Software |
| **Hiếu** | Bước report: `report.md`, `report.json`, băm tên | `internal/perfreport` | Software, Writing – review & editing |

Tái hiện EffiHolmes bản Python trên 5 ca của RepoEffi-Bench và khảo sát 8 mẫu lỗi (`survey/`): Team E. [Team E ghi rõ ai làm phần nào.]

## Việc chung

- Viết báo cáo, bản thảo arXiv, slide: cả nhóm; Thế Hoàng ghép.
- Đọc tay 54 bản vá (`results/patch_review.csv`): hai người đọc độc lập, đề xuất Giang (R1) và một thành viên Team E (R2), vì không ai trong hai người này chạy E0/E1.
- Pilot tại công ty Z: thành viên đang làm ở công ty Z.

Sử dụng AI: xem `docs/KHAI_BAO_AI.md`.
