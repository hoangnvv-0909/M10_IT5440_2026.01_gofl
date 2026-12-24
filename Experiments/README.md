# Experiments: gói tái lập thực nghiệm

Dữ liệu, kết quả thô và script phân tích **giữ nguyên ở module Go** `plan_crash/crash_repro/`, vì `scripts/tables.py` và `goflbench` đọc chúng theo đường dẫn tương đối. Thư mục này là bản đồ theo cấu trúc đề xuất. Cách chạy lại từng bước: [`../REPRODUCE.md`](../REPRODUCE.md).

Gốc của mọi đường dẫn dưới đây: [`plan_crash/crash_repro/`](../plan_crash/crash_repro).

| Cấu trúc đề xuất | Vị trí thật | Nội dung |
|---|---|---|
| `datasets/` | `testdata/goflsample/` | **Lớp 1** (chỉ để phát triển): 20 lỗi cài sẵn (C1–C13 crash, P1–P3 perf, S1–S4), đáp án `bugs.json` |
| | `testdata/goflrealworld/` | **Lớp 2** (đánh giá): fork backend RealWorld nhiều tầng; 9 lỗi crash cài sẵn W1–W9, 8 lỗi hiệu năng WP1–WP8 (2 lỗi có sẵn từ upstream), đáp án `bugs.json`, log server 143 sự kiện `stacks/server_crash.log`. Nguồn và giấy phép: `NOTICE.md` |
| | `testdata/profiles/`, `testdata/sample/` | Profile pprof và module mẫu cho `gofl perf` |
| | `results/companyz/ai_review_prs.csv` | Pilot tại công ty Z, đã ẩn danh (28 lỗi cài sẵn × 2 chế độ) |
| `protocols/` | `docs/THRESHOLDS.md` | Ngưỡng go/no-go viết **trước** khi đo |
| | `results/perf_realworld_round0/PROTOCOL.md`, `results/perf_realworld/NOTE.md` | Giao thức và điều kiện máy của phép đo `gofl perf` |
| | `../KE_HOACH_BAI_C.md` (tức `plan_crash/KE_HOACH_BAI_C.md`) | Thiết kế E0/E1, B1 |
| | `results/prompts/` | Prompt thật đã gửi cho agent |
| | `../../Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md` | Giao thức pilot tại doanh nghiệp |
| `raw_results/` | `results/goflsample_nollm.{txt,json}`, `results/realworld_nollm.{txt,json}` | Đầu ra `goflbench` (RQ1) |
| | `results/agent_realworld/` | 54 lần chạy agent E0/E1 (JSON có model, chi phí, số lượt, thời gian + `.diff` bản vá) (RQ2) |
| | `results/agent_pilot/` | 4 lần chạy thử trên lớp 1 (không gộp) |
| | `results/perf_realworld/`, `results/perf_realworld.json`, `..._round0/`, `..._round1/` | Đầu ra `gofl perf` từng lần chạy (RQ3) |
| | `results/patch_review.csv` | Mẫu đọc tay 54 bản vá × 2 người (**chưa điền**) |
| `analysis/` | `scripts/tables.py` | Dựng mọi bảng: Acc@k + KTC Wilson, McNemar chính xác, so cặp theo ca, bootstrap 10.000 lần, Wilcoxon, Bonferroni |
| | `scripts/perf_paths.py`, `scripts/companyz.py`, `scripts/kappa.py` | Phân tích đường gọi RQ3; pilot RQ4; Cohen κ |
| `tables/` | `results/tables.md` | Mọi bảng số của báo cáo và bài báo (dựng lại được từng ký tự) |
| | `results/companyz/summary.md` | Bảng pilot công ty Z |
| `figures/` | `../../Report/Tai_lieu_bo_sung/e0e1_paired.png`, `tobe.png`, `tobe.dot` | Hình so cặp E0/E1; hình AS-IS/TO-BE (nguồn Graphviz) |

## Phân loại kết quả

| Nhãn | Kết quả |
|---|---|
| **Đã kiểm chứng** (tái tạo được, giảng viên đã chạy lại ở đánh giá lần 2) | RQ1 Acc@k lớp 2; RQ2 E0/E1 (54 lần chạy); bảng `tables.md`; `go test`, test extension |
| **Đã kiểm chứng, không ổn định** | RQ3 `gofl perf` WP1–WP8: hotspot Acc@5 = 0/8; WP7 chạy được 4/12 lần, lỗi `NO_POSITIVE_DELTA` 8/12 lần qua 4 vòng đo |
| **Thăm dò** (sau khi xem số, không có giả thuyết viết trước) | Baseline "3 tệp đầu theo frame"; heuristic "khung dự án gần lá" 4/8; pilot công ty Z (bot AI duyệt, 1 lần mỗi chế độ) |
| **Chưa tái lập / chưa chạy** | B1 (LLM thật, bài C); đọc tay bản vá và κ; độ đúng gom nhóm trên log nhiều nhóm |
| **Dự kiến** | Lớp 3 ca khó; benchmark perf đi qua handler; pilot có người duyệt |

Kết quả âm tính (RQ2: top 3 tệp không đổi tỷ lệ sửa đúng hay chi phí; RQ3: 0/8) được báo cáo nguyên trạng.
