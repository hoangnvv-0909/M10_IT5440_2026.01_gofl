# Code: mã nguồn công cụ `gofl` (phiên bản V1.0)

Mã nguồn **giữ nguyên vị trí cũ** để không làm hỏng CI, đường dẫn trong script và các lệnh tái lập đã công bố (thông báo IT5440, mục 6: "Không di chuyển hoặc đổi tên tệp làm mất liên kết"). Thư mục này chỉ là bản đồ từ cấu trúc đề xuất tới vị trí thật.

| Cấu trúc đề xuất | Vị trí thật trong repo | Nội dung |
|---|---|---|
| `Code/src/` | [`plan_crash/crash_repro/cmd/`](../plan_crash/crash_repro/cmd), [`plan_crash/crash_repro/internal/`](../plan_crash/crash_repro/internal) | Module Go duy nhất của `gofl` (Go 1.26+): một binary có cả `gofl crash` (bài C) và `gofl perf` (bài E); thêm `goflbench`, `goflagent` |
| `Code/src/` (extension) | [`extension/src/`](../extension/src) | Extension VS Code (TypeScript): sinh prompt cho agent, tô màu vùng nghi ngờ/agent sửa |
| `Code/tests/` | `*_test.go` cạnh từng gói trong `internal/`, `cmd/`; [`extension/test/`](../extension/test) | 25 gói Go có test; 50 test extension (`node --test`) |
| `Code/configs/` | [`plan_crash/crash_repro/gofl.example.yaml`](../plan_crash/crash_repro/gofl.example.yaml), [`extension/package.json`](../extension/package.json) (mục `contributes.configuration`) | Cấu hình `gofl perf` (setup DB, env), cài đặt của extension |
| `Code/examples/` | [`plan_crash/crash_repro/testdata/`](../plan_crash/crash_repro/testdata), [`extension/samples/`](../extension/samples) | Dự án mẫu có lỗi cài sẵn, profile pprof, log crash |
| `Code/scripts/` | [`plan_crash/crash_repro/scripts/`](../plan_crash/crash_repro/scripts) | `build.go` (build 6 OS/arch), `tables.py`, `perf_realworld.py`, `perf_paths.py`, `companyz.py`, `kappa.py` |
| Tài liệu thiết kế | [`plan_crash/crash_repro/docs/`](../plan_crash/crash_repro/docs) | `CONTRACT.md` (giao diện, cờ, mã thoát), `THRESHOLDS.md` (ngưỡng go/no-go viết trước), `DECISIONS.md` |
| Runbook cho doanh nghiệp | [`plan_efficency/gofl-run/RUNBOOK.md`](../plan_efficency/gofl-run/RUNBOOK.md) | Hướng dẫn người ở công ty chạy `gofl perf`, gửi lại gì |

Cài đặt: [`../INSTALL.md`](../INSTALL.md). Sử dụng: [`../USAGE.md`](../USAGE.md). Tái lập: [`../REPRODUCE.md`](../REPRODUCE.md).

## Kiến trúc

```
                      +---------------------- gofl (một binary Go) -----------------------+
 crash log / go test  |  gofl crash: crashsig -> crashrank (gom nhóm 4 mức,              |
 -json / stdin  ----> |              IAD x IBF x FF) -> [llm, tuỳ chọn] -> report          | --> Markdown / JSON / SARIF
                      |              (crashflow = toàn bộ pipeline dạng thư viện)          |     prompt E0/E1 cho agent
 benchmark ở 2 cỡ /   |  gofl perf:  benchrun -> pprofread -> diffprof (Δself, NDC, paths) | --> hotspots.json, critical_paths.json,
 2 tệp pprof   ---->  |              -> perfreport, diag                                   |     report.md/json, diagnostics.json
                      +--------------------------------------------------------------------+
                                   |                                   ^
                                   v                                   |
                      extension VS Code (đọc JSON, tô màu, so diff, đọc gofl-localize.json của agent)
```

Bảng gói và người phụ trách: [`plan_crash/crash_repro/README.md`](../plan_crash/crash_repro/README.md) mục *Layout* và [`../CONTRIBUTIONS.md`](../CONTRIBUTIONS.md).

## Mức hoàn thiện của từng chức năng

| Chức năng | Mức | Bằng chứng |
|---|---|---|
| `gofl crash`: parse stack Go, gom nhóm 4 mức, xếp hạng IAD×IBF×FF, xuất Markdown/JSON/SARIF | **Hoàn thành** | Test trong `internal/crashsig`, `crashrank`, `report`; Acc@k ở `results/*_nollm.txt` |
| `gofl crash -agent-prompt` (E0/E1) | **Hoàn thành** | Dùng trong 54 lần chạy E0/E1, `results/agent_realworld/` |
| Tầng LLM của bài C (`-llm local|api|fake`, bỏ phiếu 3/5) | **Thử nghiệm**: có test với model giả (`-llm fake`), **chưa từng chạy với model thật** trên lớp 2 (B1) | `internal/llm`, `internal/bench` |
| Gom nhóm 4 mức trên log có nhiều nhóm | **Thử nghiệm**: chạy được trên `server_crash.log` (8 nhóm), **chưa đo độ đúng** so với nhãn | `USAGE.md` kịch bản 1 |
| `gofl perf` (Δself, NDC, đường gọi), chế độ benchmark và chế độ 2 pprof | **Thử nghiệm** (nhãn `experimental`): chạy đầu cuối, nhưng hotspot Acc@5 = 0/8 trên WP1–WP8, WP7 không ổn định (`NO_POSITIVE_DELTA`) | `results/perf_realworld/NOTE.md` |
| `preflight`, `diagnostics`, băm tên (`-hash-names`) | **Hoàn thành** | `internal/preflight`, `internal/diag`, `RUNBOOK.md` |
| Extension VS Code (crash + perf, tô màu 3 lớp, diff) | **Hoàn thành phần logic** (50 test); phần vẽ trong VS Code **chưa có người ngoài nhóm dùng thử** | `extension/README.md` mục 7 |
| Ca khó (lớp 3), benchmark perf đi qua handler HTTP | **Dự kiến phát triển** | `Research/Research_Blueprint.md` |

## Thư viện và mã nguồn bên thứ ba

| Thành phần | Dùng ở | Giấy phép |
|---|---|---|
| `github.com/google/pprof` | đọc tệp pprof (`internal/pprofread`); phụ thuộc Go **duy nhất** của `gofl` | Apache-2.0 |
| RealWorld backend, fork từ `Hands-On-Vibe-Coding/realworld-vibe-coding` @ `3c8fe1f` (benchmark lớp 2) | `testdata/goflrealworld` (module riêng) | README gốc ghi MIT nhưng **repo gốc không có tệp LICENSE**: xem [`NOTICE.md`](../plan_crash/crash_repro/testdata/goflrealworld/NOTICE.md) |
| `modernc.org/sqlite`, `gorilla/mux`, JWT… | phụ thuộc của benchmark lớp 2, không phải của `gofl` | xem `testdata/goflrealworld/go.mod` |
| `typescript`, `@vscode/vsce`, `@types/vscode`, `@types/node` | build và đóng gói extension (chỉ devDependencies) | Apache-2.0 / MIT |
| Claude Code (`claude-sonnet-5-5`) | agent sửa lỗi trong thí nghiệm E0/E1 (đối tượng nghiên cứu, không phải phụ thuộc của `gofl`) | dịch vụ thương mại |

Danh sách đầy đủ phụ thuộc Go: `plan_crash/crash_repro/go.mod`; của extension: `extension/package.json`.

## Xử lý lỗi và trường hợp không đủ dữ liệu

- `gofl crash` không thấy `panic:`/`fatal error:` trong đầu vào: in "No suspicious locations found" kèm ghi chú `no panic or fatal error found in the input`, không bịa kết quả.
- `gofl perf` trả mã thoát `1` và ghi mã lỗi vào `diagnostics.json`: `NO_BENCH`, `NO_MODULE`, `BUILD_FAIL`, `NO_PROFILE` (không đủ mẫu), `NO_POSITIVE_DELTA` (không hàm nào chậm hơn: không kết luận được). Mã thoát `2`: sai cờ hoặc `gofl.yaml`. Danh sách: `plan_crash/crash_repro/docs/CONTRACT.md`.
- Cảnh báo khi hai profile dài gần bằng nhau (< 1,5×): kết quả chỉ là dịch chuyển tỷ lệ, không phải tăng trưởng.
