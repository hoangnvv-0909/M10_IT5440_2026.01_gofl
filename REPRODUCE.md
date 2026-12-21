# Tái lập thực nghiệm (Reproducibility Package)

Gói tái lập cho phép người ngoài nhóm kiểm tra độc lập các kết quả chính của báo cáo và bài báo. Bản đồ thư mục: [`Experiments/README.md`](Experiments/README.md). Cài đặt: [`INSTALL.md`](INSTALL.md).

Mọi lệnh chạy trong `plan_crash/crash_repro/`. Bản đã kiểm tra: nhánh `restructure-it5440`, 21/12/2026, Windows 11, Go 1.26, Python 3.12.

## Mức 1 — Chạy một ví dụ nhỏ để kiểm tra môi trường (≈ 2 phút, không cần mạng sau lần build đầu)

```sh
go build -o gofl ./cmd/gofl
go vet ./... && go test ./...
./gofl perf -base testdata/profiles/dedup_base.pprof -scaled testdata/profiles/dedup_scaled.pprof -out out-check
./gofl crash -dir testdata/goflrealworld -log testdata/goflrealworld/stacks/W3_RefreshWithTTL.txt
```

Đạt khi: 25 gói `ok`; `gofl perf` in `status: ok`, hotspot `sample/slow.contains`; `gofl crash` xếp `internal/handler/auth.go` `RefreshToken` hạng 1 (đúng đáp án W3 trong `bugs.json`).

## Mức 2 — Tính lại chỉ số và dựng lại bảng kết quả chính từ dữ liệu đã lưu (≈ 10 giây, không gọi model, không cần mạng)

```sh
python scripts/tables.py -o /tmp/tables.md
diff results/tables.md /tmp/tables.md              # phải không khác dòng nào

python scripts/companyz.py -o /tmp/companyz.md
diff results/companyz/summary.md /tmp/companyz.md  # phải không khác dòng nào

python scripts/perf_paths.py                       # phân tích đường gọi RQ3, in 4/8 cho heuristic thăm dò
go run ./cmd/goflagent -summary results/agent_realworld   # bảng từng ca E0/E1 (replay)
```

Đây là chế độ **replay**: các số của RQ2 (agent LLM) được tính lại từ 54 tệp JSON đầu ra đã lưu, nên hết hạn mức API vẫn kiểm tra được toàn bộ kết quả đã công bố. `tables.py` tự đối chiếu Acc@k theo ca với tổng mà `goflbench` đã lưu và dừng nếu lệch. Kiểm tra ngày 21/12/2026: cả hai `diff` đều rỗng.

## Mức 3 — Chạy lại toàn bộ thực nghiệm (cần thời gian, mạng, và với RQ2 là tài khoản Claude Code)

| Thực nghiệm | Lệnh | Thời gian / chi phí | Ghi chú |
|---|---|---|---|
| RQ1: Acc@k lớp 1 và lớp 2 (không LLM) | `go run ./cmd/goflbench -dir testdata/goflsample > /tmp/l1.txt`<br>`go run ./cmd/goflbench -dir testdata/goflrealworld -layer realworld > /tmp/l2.txt`<br>so với `results/goflsample_nollm.txt`, `results/realworld_nollm.txt` | ≈ 2 phút; cần `modernc.org/sqlite` | Tất định: chỉ dòng `Time:` khác (kiểm tra 21/12: khớp) |
| RQ2: E0/E1, 9 ca × 2 chế độ × 3 lần | `go run ./cmd/goflagent -dir testdata/goflrealworld -mode both -runs 3 -out results/agent_rerun`<br>rồi `python scripts/tables.py -root .` sau khi đổi thư mục | ≈ 54 × 35 s; ≈ 5,2 USD (0,097 USD/lần) | Cần `claude` CLI đăng nhập; model cố định `claude-sonnet-5-5`; `-max-budget` mặc định 2 USD/lần; thử trước bằng `-dry` và `-case W3 -runs 1` |
| RQ3: `gofl perf` WP1–WP8, 3 lần mỗi ca | `python scripts/perf_realworld.py -runs 3` rồi `python scripts/tables.py -o /tmp/t.md` | ≈ 30–60 phút (WP8 bcrypt cost 14 chậm) | Không tất định: thời gian CPU phụ thuộc máy; WP7 không ổn định |
| RQ4: pilot công ty Z | Không chạy lại được ngoài công ty (mã nội bộ) | — | Dữ liệu ẩn danh `results/companyz/ai_review_prs.csv` |
| B1: tầng LLM bài C | `GOFL_LLM_PROVIDER=anthropic go run ./cmd/goflbench -dir testdata/goflrealworld -llm api -configs all -json results/b1/out.json` | 180 lần gọi; [NHÓM ĐIỀN hạn mức] | **Chưa chạy** |

## Tính ngẫu nhiên và mức biến thiên

- **Tất định:** RQ1 (xếp hạng không dùng LLM), mọi bảng của mức 2. Kết quả tái tạo phải khớp từng ký tự.
- **Agent LLM (RQ2):** 3 lần chạy mỗi ca × chế độ; tổng hợp bằng trung bình theo ca rồi so cặp E1 − E0 theo ca; KTC 95% bằng bootstrap 10.000 lần theo ca (hạt giống 1); Wilcoxon chính xác; mốc nhiễu là SD gộp trong ca (0,0067 USD). Một ca tính "sửa được" theo luật 2/3 lần. Chạy lại sẽ cho số khác trong biên độ nhiễu; kết luận (không phân biệt được) mới là thứ cần tái lập.
- **Profiling (RQ3):** 3 lần mỗi ca, một ca tính đúng khi ≥ 2/3 lần đúng; độ ổn định của hotspot hạng 1 được báo trong bảng. Đã đo 4 vòng trên 3 loại máy (`results/perf_realworld*/`).

## Bảng đối chiếu kết luận chính

| Kết luận | Bảng/hình | Dữ liệu nguồn | Lệnh hoặc tệp kiểm chứng | Trạng thái |
|---|---|---|---|---|
| RQ1: `gofl crash` file@3 = 78% (7/9) so với baseline 67% (6/9) trên lớp 2; chênh 1 ca (W7), McNemar p = 1,00 | `results/tables.md` mục 1 (lớp 2); báo cáo Bảng 4; bài báo Table `tab:rq1` | `results/realworld_nollm.json`, `testdata/goflrealworld/bugs.json` | `python scripts/tables.py`; `goflbench -dir testdata/goflrealworld -layer realworld` | **Đã kiểm chứng** (giảng viên chạy lại 15/12, nhóm chạy lại 21/12) |
| RQ1 thăm dò: baseline "3 tệp đầu theo frame" cũng đạt file@3 7/9 | `results/tables.md` mục 1, *Exploratory* | như trên | `python scripts/tables.py` | **Thăm dò** (đặt ra sau khi xem số) |
| RQ2: E0 và E1 đều sửa đúng 27/27; E1 − E0 = −0,0009 USD, KTC 95% [−0,0057; +0,0032], p = 1,00 | `results/tables.md` mục 2; báo cáo Bảng 5; hình `e0e1_paired.png`; bài báo Table `tab:rq2` | `results/agent_realworld/*.json` (54 tệp), `*.diff` | `python scripts/tables.py`; `goflagent -summary results/agent_realworld` | **Đã kiểm chứng** (tính lại khớp từng số) |
| RQ2: E1 nhanh hơn 3,1 s (7/9 ca, p = 0,02), không qua ngưỡng Bonferroni 0,01 | `results/tables.md` mục 2 | như trên | như trên | **Đã kiểm chứng**, không có ý nghĩa thống kê sau hiệu chỉnh |
| RQ2: 5/54 lần chạy agent bị từ chối quyền shell (W1_E0_2, W1_E0_3, W1_E1_1, W6_E0_1, W7_E0_2) | `results/tables.md` mục 2 | trường `permission_denials` trong JSON | `python scripts/tables.py` | **Đã kiểm chứng** (mối đe doạ tính hợp lệ nội tại) |
| RQ2: "sửa đúng" về ngữ nghĩa | — | `results/patch_review.csv` (trống) | `python scripts/kappa.py` | **Chưa tái lập**: chưa có hai người đọc tay |
| RQ3: hotspot func Acc@5 = 0/8, dưới ngưỡng 50% viết trước | `results/tables.md` mục 3 | `results/perf_realworld/`, `results/perf_realworld.json`, `docs/THRESHOLDS.md` | `python scripts/perf_realworld.py -runs 3` | **Đã kiểm chứng**, không ổn định ở WP7 (4/12 lần chạy được qua 4 vòng). ⚠️ Báo cáo `.docx` và bài báo còn số cũ 1/4 |
| RQ3: "hàm cần sửa trên đường gọi" 7/8 trùng tỷ lệ pipeline | `results/perf_realworld/NOTE.md` | `critical_paths.json` từng lần chạy | `python scripts/perf_paths.py` | **Đã kiểm chứng**; chỉ số không mang thông tin trên benchmark này |
| RQ3 thăm dò: "khung dự án gần lá nhất" đúng 4/8 | `results/perf_realworld/NOTE.md` | như trên | `python scripts/perf_paths.py` | **Thăm dò** |
| RQ4: pilot công ty Z, LGTM 19/28 (e0) và 21/28 (e1), McNemar p = 0,62 | `results/companyz/summary.md` | `results/companyz/ai_review_prs.csv` (ẩn danh) | `python scripts/companyz.py` | **Thăm dò**: 1 lần mỗi chế độ, bot AI duyệt, không có người duyệt |
| RQ4: hiệu quả tại doanh nghiệp (thời gian tới merge, ý kiến dev) | — | — | — | **Chưa có dữ liệu** |
| B1: tầng LLM bài C so với 71%/52% của bài gốc | — | — | xem mức 3 | **Chưa chạy** |
| Công cụ: 25 gói Go có test đạt; extension 50 test đạt | — | mã nguồn | `go test ./...`; `cd extension && npm test` | **Đã kiểm chứng** (CI Linux/Windows/macOS) |

Không có minh chứng hạn chế truy cập nào khác ngoài: mã nguồn và danh sách lỗi cài sẵn `SEEDED_BUGS.md` của công ty Z (không công bố, gửi riêng giảng viên nếu được công ty cho phép).

## Dữ liệu dung lượng lớn

Không có: toàn bộ dữ liệu thực nghiệm (≈ 19 MB gồm cả mã) nằm trong repo. Tệp nhị phân build (`*.exe`, `bin/`, `*.vsix`) không được theo dõi và dựng lại bằng `go run scripts/build.go`, `npm run package`.
