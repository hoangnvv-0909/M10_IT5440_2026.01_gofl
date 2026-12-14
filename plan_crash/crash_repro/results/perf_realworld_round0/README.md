# Vòng 0 của phép đo gofl perf trên goflrealworld (14/12/2026)

Chạy trước `scripts/perf_realworld.py`, với cùng binary gofl (Go 1.26.3) và cùng kích thước, 3 lần mỗi ca.
Giao thức và chỉ số chính được viết trước khi chạy: `PROTOCOL.md`. Kết quả:

| Ca | Pipeline | hotspot@5 | trên đường gọi |
|---|---|---|---|
| WP1 | 3/3 | 0/3 | 3/3 |
| WP2 | 3/3 | 0/3 | 3/3 |
| WP7 | 1/3 (2 lần NO_POSITIVE_DELTA) | 1/3 | 1/3 |
| WP8 | 3/3 | 0/3 | 3/3 |
| WP7attr (thăm dò, `-attribute-runtime`) | 3/3 | 3/3 | 2/3 |

hotspot func Acc@5 = 0/4. Thư mục `WP*_rN/` là đầu ra nguyên của từng lần chạy; `WP8_rN/in_*.pprof` là hai profile đầu vào.
