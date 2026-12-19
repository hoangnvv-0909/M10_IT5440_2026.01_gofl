# Điều kiện của lần đo này (14/12/2026)

- Lệnh: `python scripts/perf_realworld.py -runs 3 -only WP1,WP2,WP7,WP8`, gofl build từ module này, Go 1.26.3, Linux amd64, 2 vCPU.
- Chỉ 4/8 ca: WP3–WP6 cần `modernc.org/sqlite`, mạng của máy đo chặn `modernc.org` và `proxy.golang.org`.
  Để build được gói `internal/utils`, bản sao của `testdata/goflrealworld` dùng khi đo đã bỏ các dòng
  `require modernc.org/...` trong go.mod và thay `golang.org/x/crypto`, `x/sys` bằng bản sao chính thức
  trên GitHub cùng tag (v0.17.0, v0.19.0). Mã nguồn của `internal/utils` không đổi.
- Việc còn lại: chạy đủ WP1–WP8 trên máy tải được module Go bình thường:
  `python scripts/perf_realworld.py` rồi `python scripts/tables.py -o results/tables.md`.
- Lần đo trước (vòng 0, cùng công cụ, giao thức viết trước khi chạy) nằm ở `../perf_realworld_round0/`.
  Hai vòng chỉ khác ở WP7: vòng 0 ra kết quả 1/3 lần, vòng này 2/3 lần (lần lỗi đều là NO_POSITIVE_DELTA),
  nên hotspot Acc@5 là 0/4 ở vòng 0 và 1/4 ở vòng này. WP7 không ổn định với bộ lọc runtime mặc định.
