# NL&TKTT: gofl, định vị lỗi cho dự án Go

Đồ án tái hiện hai bài báo về định vị lỗi (fault localization) cho Go, gói trong công cụ dòng lệnh `gofl` và một extension VS Code.

| Nhóm | Lệnh | Bài báo | Ý chính |
|---|---|---|---|
| C | `gofl crash` | Crash report mining + LLM | Đọc stack trace, gom nhóm, xếp hạng file/hàm nghi ngờ, tuỳ chọn nhờ LLM |
| E | `gofl perf` | EffiHolmes | So sánh profile trước/sau để tìm chỗ gây chậm |

## Cấu trúc thư mục (phần được push)

- `plan_crash/crash_repro/` — **module Go duy nhất** của `gofl` (Go 1.26): một binary có cả `gofl crash` (bài C) và `gofl perf` (bài E, mã ở `internal/perfcli` và các package perf). Kế hoạch bài C: `plan_crash/KE_HOACH_BAI_C.md`.
- `plan_efficency/gofl-run/` — runbook và báo cáo cho bài E. Mã nguồn trước đây ở `src/` đã được hợp nhất vào `plan_crash/crash_repro` (12/2026).
- `extension/` — extension VS Code: sinh prompt cho Agent từ crash log/perf và tô màu trên file (cam: gofl chỉ ra, xanh dương: Agent nói lỗi, xanh lá/đỏ: Agent thêm/xoá). Xem `extension/README.md`.
- `references/` — các bài báo tham khảo.
- `papers/` — tài liệu báo cáo hằng tuần (`Week1.pdf`, `Week2.pdf`); chỗ cần sửa: `docs/sua_slide.md`.
- `bao_cao/` — báo cáo tiểu luận (.docx, bản nháp có chỗ tô vàng để nhóm điền) và script dựng nó.
- `paper/` — bản thảo arXiv (LaTeX, bản nháp).
- `docs/` — `refs.bib` (đã đối chiếu Crossref), `related_work.md`, `khao_sat_cong_ty_Z.md` (phỏng vấn, phiếu Likert, giao thức pilot, mẫu biên bản), `sua_slide.md`.

## Bắt đầu nhanh

```
cd plan_crash/crash_repro
go build -o gofl.exe ./cmd/gofl
gofl crash -h
gofl perf -h
python scripts/tables.py     # tái lập các bảng số từ results/, không gọi model
```

## Trạng thái (12/2026)

| Hạng mục | Trạng thái |
|---|---|
| `gofl crash` không LLM, Acc@k lớp 1 (13 ca) và lớp 2 (9 lỗi cài sẵn W1–W9) | Đã đo, `results/*_nollm.txt` |
| E0/E1 (agent, 9 ca × 2 chế độ × 3 lần) | Đã chạy, `results/agent_realworld/`; phân tích cặp theo ca: `scripts/tables.py` |
| B1 (bài C có LLM, 4 cấu hình × 5 lần) | **Chưa chạy** |
| `gofl perf` trên WP1–WP8 | Đã đo 4/8 ca (WP1, WP2, WP7, WP8), 3 lần mỗi ca: hotspot func Acc@5 = 1/4, **không đạt** ngưỡng 50% (experimental); hàm cần sửa nằm trên đường gọi 4/4. WP3–WP6 chưa đo (cần tải `modernc.org/sqlite`). `results/perf_realworld/NOTE.md` |
| Ví dụ tại công ty Z | Thăm dò: 3 ví dụ, mỗi chế độ 1 lần, chưa có dữ liệu thô trong repo. Bộ khảo sát và giao thức pilot: `docs/khao_sat_cong_ty_Z.md` |
| Đọc tay 54 bản vá (2 người, κ) | **Chưa làm**; mẫu `results/patch_review.csv`, script `scripts/kappa.py` |

Cài extension và cách cấu hình `gofl.path`: xem `extension/README.md`.

## Ghi chú

File build (`*.exe`, `*.zip`, `*.vsix`) và `node_modules/` không được theo dõi bởi git.
