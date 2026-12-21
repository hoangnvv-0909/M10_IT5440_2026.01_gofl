# Hướng dẫn cài đặt `gofl` V1.0

## 1. Yêu cầu

| Thành phần | Yêu cầu | Ghi chú |
|---|---|---|
| Hệ điều hành | Windows 10/11, Linux, macOS (amd64 hoặc arm64) | CI chạy trên cả ba (`.github/workflows/ci.yml`) |
| CPU, RAM | 2 nhân, 4 GB RAM là đủ | `gofl perf` chế độ benchmark nên chạy trên máy ít tải khác để profile ổn định |
| GPU | Không cần | Tầng LLM gọi model qua HTTP (Ollama cục bộ hoặc API), không chạy model trong `gofl` |
| Dung lượng | ~50 MB cho repo; ~300 MB cho cache module Go và `node_modules` | |
| Go | **1.26 trở lên** (đã thử 1.26.0, 1.26.3, 1.27.5) | Bắt buộc để build `gofl`. Benchmark `goflrealworld` khai báo Go 1.22, chạy được bằng Go mới hơn |
| Python | 3.9+ | Chỉ thư viện chuẩn; dùng cho `scripts/*.py` (tái lập bảng số) |
| Node.js | 20+ (CI dùng 22) | Chỉ cần nếu build extension VS Code |
| VS Code | 1.90+ | Chỉ cần nếu dùng extension |
| Mạng | Lần build đầu tải `github.com/google/pprof` (và `modernc.org/sqlite` cho benchmark lớp 2) | Sau đó chạy offline được |

Phụ thuộc Go của `gofl`: chỉ `github.com/google/pprof` (`plan_crash/crash_repro/go.mod`). Extension: chỉ devDependencies (`typescript`, `@vscode/vsce`, `@types/*`).

## 2. Tải mã nguồn

```sh
git clone https://github.com/hoangnvv-0909/goflrealworld.git gofl
cd gofl
git checkout IT5440-FINAL-20261223     # bản nộp cuối (khi đã có tag); hoặc nhánh chính
```

> **Windows:** tránh thư mục có ký tự `&` (ví dụ `NL&TKTT`): `npm run ...` và `npx ...` sẽ lỗi `'...\.bin\' is not recognized`. Xem mục 6.

## 3. Cài `gofl` (CLI)

```sh
cd plan_crash/crash_repro
go build -o gofl ./cmd/gofl          # Windows: go build -o gofl.exe ./cmd/gofl
```

Đặt thư mục chứa `gofl` vào `PATH`, hoặc gọi bằng đường dẫn đầy đủ. Build cho 6 nền tảng một lúc: `go run scripts/build.go` (ra `bin/`). Không cần Go trên máy đích nếu chỉ dùng chế độ hai tệp pprof (`plan_efficency/gofl-run/RUNBOOK.md`).

## 4. Cài extension VS Code (tuỳ chọn)

```sh
cd extension
npm ci
npm test                             # 50 test, không cần mở VS Code
npm run package                      # tạo gofl-vscode-<version>.vsix
code --install-extension gofl-vscode-*.vsix
```

Trong VS Code đặt `gofl.path` thành đường dẫn tới binary ở mục 3 nếu nó không nằm trong `PATH`. Chi tiết: [`extension/README.md`](extension/README.md).

## 5. Cấu hình mô hình AI (tuỳ chọn, chỉ cho tầng LLM của `gofl crash`)

Mặc định `gofl` **không gọi mô hình nào** (`-llm off`). Khoá API chỉ đọc từ biến môi trường, không bao giờ từ cờ hay tệp trong repo.

| Biến | Ý nghĩa |
|---|---|
| `GOFL_LLM_PROVIDER` | `openai` (mặc định, mọi máy chủ tương thích OpenAI, kể cả Ollama) hoặc `anthropic` |
| `GOFL_LLM_URL` | URL gốc; mặc định Ollama `http://localhost:11434/v1`, Anthropic `https://api.anthropic.com/v1` |
| `GOFL_LLM_MODEL` | Tên model, ví dụ `llama3` |
| `GOFL_LLM_KEY` | Khoá API; nếu trống thì đọc `ANTHROPIC_API_KEY` hoặc `OPENAI_API_KEY` |
| `GOFL_LLM_TEMPERATURE` | Mặc định 1.0 như bài C (không gửi cho Anthropic) |
| `GOFL_LLM_TIMEOUT` | Mỗi request, mặc định `5m` |

Luôn chạy `-llm-dry-run` trước để xem nguyên văn prompt sẽ gửi (in ra stderr, không gửi gì). `-llm fake` chạy toàn bộ đường LLM offline bằng model giả, dùng để kiểm tra cài đặt.

`gofl perf` không dùng AI. Thí nghiệm agent E0/E1 cần Claude Code (`cmd/goflagent`), xem `REPRODUCE.md` mức 3.

`gofl perf` cần dịch vụ phụ (DB…) thì chép `plan_crash/crash_repro/gofl.example.yaml` thành `gofl.yaml` ở gốc dự án cần đo, điền `setup:` và `env:`.

## 6. Kiểm tra cài đặt thành công

```sh
cd plan_crash/crash_repro
gofl crash -h                        # phải liệt kê -agent-prompt, -agent-mode, -repro
gofl perf -h
gofl perf -base testdata/profiles/dedup_base.pprof -scaled testdata/profiles/dedup_scaled.pprof -out /tmp/gofl-check
#   -> "status: ok (pprof mode, ...)", mã thoát 0, hotspot hạng 1 là sample/slow.contains
go vet ./... && go test ./...        # 25 gói "ok", khoảng 1–2 phút
```

Kết quả trên máy nhóm (Windows 11, Go 1.26, 21/12/2026): 25 gói Go đạt, extension 50/50 test đạt.

## 7. Lỗi thường gặp

| Triệu chứng | Nguyên nhân / cách xử lý |
|---|---|
| `go: go.mod requires go >= 1.26.0` | Go cũ. Cài Go 1.26+, hoặc để `GOTOOLCHAIN=auto` tự tải |
| `flag provided but not defined: -agent-prompt` | Dùng binary cũ. Build lại từ `plan_crash/crash_repro` (mục 3) |
| `'...\.bin\' is not recognized` khi `npm run`/`npx` trên Windows | Đường dẫn có `&`. Chạy trực tiếp: `node node_modules/typescript/bin/tsc -p .`, `node --test "out/test/*.test.js"`, `node node_modules/@vscode/vsce/vsce package --allow-missing-repository --skip-license` |
| Benchmark lớp 2 không build, lỗi tải `modernc.org/sqlite` | Mạng chặn `proxy.golang.org`. Đặt `GOPROXY=https://proxy.golang.org,direct` hoặc dùng máy có mạng; WP3–WP6 cần SQLite |
| `gofl perf` báo `NO_PROFILE` | Không đủ mẫu ở cỡ nhỏ: tăng `-benchtime 3s` hoặc tăng cỡ |
| `gofl perf` báo `NO_POSITIVE_DELTA` | Không hàm nào chậm hơn rõ rệt (ví dụ WP7): không kết luận được; thử lại hoặc đổi cỡ |
| `"gofl" not found` trong VS Code | Đặt `gofl.path` |
| `go test ./...` báo lỗi trong `testdata/` | Không xảy ra: `./...` bỏ qua `testdata/`. Các test lỗi cố ý trong `goflsample` chỉ chạy khi `cd` vào đó |

Docker: chưa có image dựng sẵn; toàn bộ phụ thuộc là Go + Python chuẩn + Node, cài như trên.
