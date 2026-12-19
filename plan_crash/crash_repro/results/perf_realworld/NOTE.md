# Điều kiện của lần đo này (vòng 2, 19/12/2026)

- Lệnh: `python scripts/perf_realworld.py -runs 3` (đủ 8 ca, không sửa giao thức của vòng 0, `../perf_realworld_round0/PROTOCOL.md`).
- Máy: Windows 11 amd64, 12 luồng CPU (con số của `os.cpu_count()` trên máy này), Go 1.27.5 (bản zip chính thức, `GOTOOLCHAIN=local`) cho cả gofl và benchmark; module Go tải bình thường, có `modernc.org/sqlite`. Người chạy: trợ lý AI (Claude Code) trên máy của nhóm, theo yêu cầu của nhóm (xem `docs/KHAI_BAO_AI.md`).
- Kết quả: hotspot func Acc@5 = **0/8**; pipeline 21/24 lần, 7/8 ca; WP7 lỗi `NO_POSITIVE_DELTA` cả 3/3 lần.
- "Hàm cần sửa trên đường gọi" (path@5) = 7/8, **trùng tỷ lệ pipeline**: ở mọi lần chạy được, hàm cần sửa là khung thứ 2 của đường gọi, ngay sau hàm benchmark (`python scripts/perf_paths.py`). Chỉ số này không cho thêm thông tin trên benchmark hiện tại.
- Thăm dò (sau khi xem số, `scripts/perf_paths.py`): "khung dự án gần lá nhất trên đường tới hotspot hạng 1" đúng 4/8 ca (WP1, WP2, WP4, WP8); sai ở WP3, WP6 (khung gần lá là hàm repository hoặc hàm con, chỗ sửa ở tầng service), WP5 (đường tới hotspot hạng 1 đi qua `seed.Fill`, phần dựng dữ liệu của benchmark) và WP7 (không chạy được).
- WP7 qua bốn lần đo: vòng 0 1/3, vòng 1 (14/12) 2/3, lần đo của người đánh giá (15/12) 1/3, vòng này 0/3, tổng 4/12. WP7 không ổn định với bộ lọc runtime mặc định.
- Vòng 1 (14/12, 4 ca, container Linux 2 vCPU) lưu ở `../perf_realworld_round1/`, vòng 0 ở `../perf_realworld_round0/`.
