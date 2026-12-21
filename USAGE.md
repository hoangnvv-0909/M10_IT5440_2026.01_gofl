# Hướng dẫn sử dụng và chạy thử `gofl`

Cài đặt trước: [`INSTALL.md`](INSTALL.md). Mọi lệnh dưới đây chạy trong `plan_crash/crash_repro/` (dữ liệu mẫu nằm trong `testdata/`); thay `gofl` bằng `./gofl` hoặc `gofl.exe` tuỳ máy. Các lệnh và kết quả mong đợi đã được chạy lại ngày 21/12/2026.

## 1. Đầu vào và đầu ra

| Lệnh | Đầu vào | Đầu ra |
|---|---|---|
| `gofl crash` | Stack trace Go (`panic:`, `fatal error:`, `created by`, `[recovered]`) qua stdin, tệp log (`-log`), đầu ra `go test -json`, hoặc để gofl tự chạy test (`-test ./pkg -run Regexp`) | Bảng xếp hạng vị trí nghi ngờ (`-format md` mặc định, `json`, `sarif`); `-agent-prompt` in prompt cho coding agent (`-agent-mode e1` kèm top 3 tệp, `e0` chỉ sự kiện) |
| `gofl perf` | Benchmark Go có một sub-benchmark cho mỗi cỡ (`b.Run("n=100", ...)`) chạy ở hai cỡ (`-bench`, `-sizes`), **hoặc** hai CPU profile pprof (`-base`, `-scaled`) | Thư mục `-out` (mặc định `out/`): `hotspots.json`, `critical_paths.json`, `run.json`, `diagnostics.json`, `report/report.md`, `report/report.json` |
| `gofl preflight` | Như `gofl perf` | Kiểm tra máy, không chứa mã |

Mã thoát: `0` xong; `1` lỗi khi chạy (mã lỗi trong `diagnostics.json`); `2` sai cờ hoặc cấu hình.

## 2. Đọc kết quả

**`gofl crash`**: mỗi dòng là một hàm nghi ngờ. `Score` = điểm tệp (IAD × IBF × FF) × trọng số hàm. Cột *Evidence* giải thích: hàm xuất hiện trong bao nhiêu trace, cách điểm crash bao nhiêu frame, thuộc nhóm crash nào và gom ở mức nào (1–4). IAD cao: gần điểm crash; IBF cao: hiếm ở nhóm khác (đặc trưng cho nhóm này); FF: tần suất trong nhóm.

**`gofl perf`**: hotspot xếp theo Δ thời gian **mỗi thao tác** giữa cỡ lớn và cỡ nhỏ; NDC là tỷ lệ đóng góp vào tổng Δ. *Đường gọi tới hotspot* cho biết hàm của dự án nào dẫn tới hotspot: khi hotspot là hàm thư viện (`regexp`, `sync.Mutex`, SQLite), chỗ cần sửa thường là khung **của dự án** gần nhất trên đường gọi.

**Công cụ hoạt động đúng khi:** `gofl crash` trả mã 0 và có ít nhất một dòng khi đầu vào chứa panic; `gofl perf` in `status: ok` và `diagnostics.json` có `"status": "ok"`. Hotspot hạng 1 **không** bảo đảm là chỗ cần sửa: trên benchmark lớp 2, hotspot Acc@5 = 0/8 (xem mục 5).

## 3. Các kịch bản chạy thử hoàn chỉnh

### Kịch bản 1 — Crash trong log server nhiều nhóm (trường hợp thông thường, triage hàng loạt)

Đầu vào: `testdata/goflrealworld/stacks/server_crash.log`, log thật của server RealWorld chứa 143 panic do 9 lỗi cài sẵn.

```sh
gofl crash -dir testdata/goflrealworld -log testdata/goflrealworld/stacks/server_crash.log
```

Kết quả mong đợi: bảng 21 hàng, 8 nhóm crash khác nhau trong cột *Evidence* (`crash-group: group …`). Hạng 1: `internal/service/tag.go:47` `GetPopularTags` (21 sự kiện, gom ở mức 1). Các hàm `ArticleService.DeleteArticle`, `FavoriteArticle`, `UpdateArticle` cùng nhóm `05ec32e0…` *gom ở mức 4*: một nguyên nhân (W8, `repository.GetBySlug` trả `nil, nil`) sinh 4 stack khác nhau.

Đối chiếu: đáp án trong `testdata/goflrealworld/bugs.json`. Ví dụ W4 lỗi thật ở `service/tag.go` `invalidatePopular`, còn crash ở `GetPopularTags`: công cụ chỉ đúng **tệp**, không đúng hàm. Đây là giới hạn đã biết khi hàm lỗi không có trên stack.

### Kịch bản 2 — Sinh prompt cho coding agent từ một crash (E1 và E0)

```sh
cd testdata/goflsample
go test ./crash -run '^TestNth$' 2>&1 | ../../gofl crash -dir . -agent-prompt -agent-mode e1 -repro "go test ./crash -run TestNth"
go test ./crash -run '^TestNth$' 2>&1 | ../../gofl crash -dir . -agent-prompt -agent-mode e0 -repro "go test ./crash -run TestNth"
```

Kết quả mong đợi: một prompt Markdown gồm thông tin crash, stack, lệnh tái hiện; bản `e1` có thêm mục top 3 tệp nghi ngờ, bản `e0` không có. Dán prompt vào Claude Code (hoặc agent khác) mở tại `testdata/goflsample`; agent ghi `gofl-localize.json` rồi sửa. Trong VS Code, extension tô màu cam (gofl), xanh dương (agent nêu), xanh lá/đỏ (agent sửa): [`extension/README.md`](extension/README.md) mục 2.

Thêm `-format sarif` (không có `-agent-prompt`) để lấy SARIF cho GitHub code scanning.

### Kịch bản 3 — Hàm chậm khi tải tăng, từ benchmark (`gofl perf` chế độ benchmark)

```sh
gofl perf -dir testdata/sample -pkg ./slow -bench BenchmarkDedup -sizes 100,2000 -out out-dedup
```

Kết quả mong đợi (khoảng 15 giây): `status: ok (bench mode, …)`; `out-dedup/report/report.md` có hotspot hạng 1 `sample/slow.contains` (`slow/slow.go`), NDC mỗi thao tác khoảng 80%; đường gọi `BenchmarkDedup.func1 → Dedup → contains`. Chỗ cần sửa: `Dedup` dùng `contains` tuyến tính trong vòng lặp (độ phức tạp bậc hai).

### Kịch bản 4 — Hai tệp pprof có sẵn, không cần Go (chế độ pprof)

```sh
gofl perf -base testdata/profiles/dedup_base.pprof -scaled testdata/profiles/dedup_scaled.pprof -out out-pprof
```

Kết quả mong đợi: cảnh báo `the two profiles are about equally long (under 1.5x)` (bình thường với cặp mẫu này: Δ chủ yếu là dịch tỷ lệ), `status: ok (pprof mode, …)`, 1 hotspot `sample/slow.contains`. Thêm `-hash-names` để `report.md`/`report.json` không lộ tên hàm khi gửi cho người ngoài.

### Kịch bản 5 — Trường hợp biên và trường hợp công cụ không xử lý được

| Đầu vào | Lệnh | Kết quả mong đợi |
|---|---|---|
| Văn bản không có panic | `echo "hello" \| gofl crash -dir testdata/goflsample` | `No suspicious locations found`, ghi chú `no panic or fatal error found in the input`, mã thoát 0 |
| Benchmark không tồn tại | `gofl perf -dir testdata/broken -bench BenchmarkX -sizes 10,100 -out out-err` | `status: error NO_BENCH`, mã thoát 1, `out-err/diagnostics.json` có `"error_code": "NO_BENCH"` |
| Lỗi hiệu năng do runtime (nối chuỗi trong vòng lặp, WP7) | `python scripts/perf_realworld.py -runs 3 -only WP7` | Thường `NO_POSITIVE_DELTA` (4/12 lần chạy được qua 4 vòng đo): công cụ **không kết luận được** |
| Lỗi hiệu năng ở SQL (thiếu index, N+1: WP3–WP6) | `python scripts/perf_realworld.py -runs 3 -only WP4` | Hotspot rơi vào `modernc.org/sqlite` hoặc `sync.Mutex`; chỗ sửa (câu SQL, vòng lặp tầng service) không nằm trong top 5 |
| Crash mà hàm lỗi đã return (W1, W4, W8) | `gofl crash -dir testdata/goflrealworld -log testdata/goflrealworld/stacks/W1_CurrentUserDeleted.txt` | Hạng 1 là `handler/user.go` `GetCurrentUser` (điểm crash), trong khi lỗi ở `service/user.go` `GetUserByID` (`bugs.json`): hàm lỗi đã return, không có trên stack, nên công cụ **không thể** chỉ ra; agent phải tự lần ngược |

## 4. Chế độ LLM (tầng tuỳ chọn của bài C)

| Chế độ | Lệnh | Khi nào |
|---|---|---|
| Tắt (mặc định) | `gofl crash …` | Mọi kết quả đã công bố của RQ1 |
| Xem prompt, không gửi | `GOFL_LLM_MODEL=llama3 gofl crash -llm local -llm-dry-run …` | Kiểm tra dữ liệu nào sẽ ra ngoài |
| Live (model thật) | `GOFL_LLM_PROVIDER=anthropic ANTHROPIC_API_KEY=… gofl crash -llm api …` | B1, **chưa chạy** |
| Offline (model giả) | `go run ./cmd/goflbench -dir testdata/goflsample -llm fake -configs all` | Kiểm tra đường LLM chạy đầu cuối; model giả không trả vị trí nên các cấu hình LLM báo `no locations found` là đúng |
| Replay | `python scripts/tables.py` | Tính lại mọi chỉ số của 54 lần chạy agent E0/E1 từ đầu ra đã lưu (`results/agent_realworld/*.json`), không gọi model |

Mô hình đã dùng trong thí nghiệm: `claude-sonnet-5-5` qua Claude Code (54 lần chạy chính), `claude-opus-5-5` (lần thử đầu). Chi phí, số lượt, thời gian của từng lần nằm trong từng tệp JSON; tổng hợp ở `results/tables.md` mục 2.

## 5. Giới hạn đã biết

- RQ3: hotspot func Acc@5 = **0/8** trên WP1–WP8 (`results/perf_realworld/NOTE.md`); `gofl perf` mang nhãn *experimental*.
- Gom nhóm 4 mức chạy được (kịch bản 1) nhưng độ đúng so với nhãn người **chưa được đo**.
- Extension: phần vẽ trong VS Code chưa được người ngoài nhóm dùng thử.
- Vùng hàm được tìm bằng quy tắc văn bản (`func` tới `}` ở cột 0): đúng với mã đã `gofmt`.
