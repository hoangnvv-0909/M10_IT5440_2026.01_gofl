# Giao thức đo gofl perf trên goflrealworld (viết trước khi chạy, 14/12/2026)

- Công cụ: gofl perf (plan_efficency/gofl-run, ToolVersion 0.1.0), build bằng Go 1.26.3, mặc định (`-rank-by perop`, `-topk 5`, paths-method tự chọn).
- Máy: container Linux amd64, 2 vCPU Intel Xeon 2.30GHz.
- Ca và kích thước (lấy từ sub-benchmark `n=` có sẵn, chọn nhỏ nhất và lớn nhất):
  WP1 BenchmarkNormalizeTags 100,5000; WP2 BenchmarkGenerateSlug 100,5000; WP7 BenchmarkStripTags 1000,50000.
  WP8 không tăng theo n: chế độ 2 pprof, base = BenchmarkHashPasswordDefaultCost, scaled = BenchmarkHashPassword (đúng gợi ý trong README của goflrealworld); ghi là biến thể.
- Mỗi ca chạy 3 lần độc lập, mỗi lần một thư mục -out riêng.
- Đáp án: trường `func` trong bugs.json.
- Chỉ số chính (đặt trước): **hotspot func Acc@k** = đáp án nằm trong k hotspot đầu của report.json (k = 1, 5), khớp theo tên hàm sau khi bỏ tiền tố gói và receiver con trỏ.
- Chỉ số phụ: **path func Acc** = đáp án xuất hiện như một khung trên một đường gọi trong critical_paths.json.
- Một ca tính đúng khi đúng ở ≥ 2/3 lần chạy. Ngưỡng THRESHOLDS: func Acc@5 ≥ 50% (lớp 2).
- WP3–WP6 cần modernc.org/sqlite; mạng của phiên này chặn modernc.org và proxy.golang.org nên không chạy được: ghi là "chưa chạy", không đoán.
- Bản sao benchmark: bỏ dòng require modernc.org khỏi go.mod và thay golang.org/x/crypto, x/sys bằng bản sao chính thức trên GitHub (cùng tag v0.17.0, v0.19.0). Mã của internal/utils không đổi.
- Bổ sung sau khi thấy WP7 lỗi NO_POSITIVE_DELTA ở 2/3 lần: chạy thêm WP7 với -attribute-runtime (3 lần). Đây là phân tích THĂM DÒ, không dùng cho ngưỡng.
