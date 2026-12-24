# CONTRIBUTIONS: phân công và đóng góp (CRediT), nhóm M10

Mỗi thành viên phải nắm vững, giải thích được và chịu trách nhiệm về phần việc của mình, kể cả phần làm với sự hỗ trợ của AI ([`AI_USAGE.md`](AI_USAGE.md)). Đường dẫn mã trong bảng tính từ `plan_crash/crash_repro/` nếu không ghi khác.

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
| **Hưng** | Bước profile (chạy benchmark ở hai kích thước hoặc nhận hai pprof), `preflight`, `diagnostics`, gói chạy | `internal/benchrun`, `internal/preflight`, `internal/goenv`, `internal/diag`, `internal/proc`, `internal/perfcli` | Software, Resources |
| **Long** | Bước compute: Δself, NDC, xếp hạng theo thao tác (perop); khung CLI `gofl perf`; ghép bốn mô-đun, tổng hợp tài liệu và đóng gói | `internal/diffprof/compute.go`, `hotspot.go`, `internal/pprofread` | Software, Methodology |
| **Đức Anh** | Bước paths: đường gọi từ điểm vào tới hotspot (`paper`, `stack`); phần đọc pprof (đã gộp vào `internal/pprofread` khi ghép) | `internal/diffprof/paths.go`, `pathtypes.go` | Software |
| **Hiếu** | Bước report: `report.md`, `report.json`, băm tên; chương trình mẫu có lỗi hiệu năng, mẫu benchmark, RUNBOOK và script đóng gói | `internal/perfreport` | Software, Writing – review & editing |

Tái hiện EffiHolmes bản Python trên 5 ca của RepoEffi-Bench và khảo sát 8 mẫu lỗi (`Research/survey/`): Team E. [Team E ghi rõ ai làm phần nào.]

## Việc chung

- Viết báo cáo, bản thảo arXiv, slide: cả nhóm; Thế Hoàng ghép.
- Đọc tay 54 bản vá (`results/patch_review.csv`): hai người đọc độc lập, đề xuất Giang (R1) và một thành viên Team E (R2), vì không ai trong hai người này chạy E0/E1.
- Pilot tại công ty Z: thành viên đang làm ở công ty Z.

Sử dụng AI: xem `AI_USAGE.md`.

## Minh chứng commit

Lịch sử đầy đủ: `git log --format='%h %ad %an %s' --date=short`. Tài khoản GitHub ứng với thành viên:

| Thành viên | Tài khoản git | Commit/PR tiêu biểu |
|---|---|---|
| Giang | [NHÓM ĐIỀN] | [NHÓM ĐIỀN] |
| Thế Hoàng | [NHÓM ĐIỀN] | PR #4 `fix-danh-gia`, PR #5 `sua-theo-danh-gia-lan-2` (hợp nhất module, CI, script bảng số) [NHÓM xác nhận] |
| Việt Hoàng | [NHÓM ĐIỀN] | [NHÓM ĐIỀN] |
| Hưng, Long, Đức Anh, Hiếu | [NHÓM ĐIỀN] | [NHÓM ĐIỀN] |

Commit có tác giả `M10 (with Claude)` hoặc `Augment Agent` là commit do trợ lý AI soạn theo yêu cầu của nhóm; người yêu cầu và đọc lại ghi trong `AI_USAGE.md`.

## Sản phẩm bàn giao và người chịu trách nhiệm

| Sản phẩm | Vị trí | Người chịu trách nhiệm |
|---|---|---|
| Báo cáo tiểu luận | `Report/Bao_cao_tieu_luan.tex`, `.pdf` | Cả nhóm; Thế Hoàng ghép |
| Bài báo | `Report/Paper/` | Cả nhóm; Thế Hoàng ghép |
| Công cụ `gofl` V1.0 | `plan_crash/crash_repro/`, `extension/` (bản đồ: `Code/README.md`) | Theo bảng gói ở trên |
| Gói tái lập | `REPRODUCE.md`, `Experiments/` | Thế Hoàng (Team C), [NHÓM ĐIỀN] (Team E) |
| Thực nghiệm tại công ty Z (28 lỗi, 56 lần chạy agent) | `plan_crash/crash_repro/results/companyz/` | Việt Hoàng (nhóm trưởng) |
| Hồ sơ doanh nghiệp | `Industrial_Evaluation/` | Thành viên làm ở công ty Z [NHÓM ĐIỀN tên] |
| Slide | `Presentation/` | [NHÓM ĐIỀN] |
| Tái cấu trúc repo theo thông báo IT5440 (21/12/2026) | `INSTALL.md`, `USAGE.md`, `REPRODUCE.md`, `REVIEW_RESPONSE.md`, `Research/Research_Blueprint.md`, README các thư mục | Trợ lý AI soạn theo yêu cầu của [NHÓM ĐIỀN: người yêu cầu]; [NHÓM ĐIỀN: người đọc lại] |

