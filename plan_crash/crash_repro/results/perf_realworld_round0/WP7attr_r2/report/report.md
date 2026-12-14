# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | bench | go1.26.3 | linux/amd64 | 5663 | Không |

## Hotspot

Xếp hạng theo thời gian mỗi thao tác của benchmark (giây mỗi lần chạy), không theo giây thô của profile.

| Hạng | Hàm | Tệp | Mỗi thao tác, tải nhỏ (s) | Mỗi thao tác, tải lớn (s) | Δ mỗi thao tác (s) | NDC mỗi thao tác |
|---:|---|---|---:|---:|---:|---:|
| 1 | goflrealworld/internal/utils.StripTags | internal/utils/html.go | 0.00014059 | 0.200194 | 0.200053 | 99.57% |
| 2 | expandAVX512&#95;14 | /tmp/go126/src/internal/runtime/gc/scan/expand&#95;amd64.s | 0 | 0.000862905 | 0.000862905 | 0.43% |

## Đường gọi tới hotspot

Phương pháp `stack` dùng chênh lệch thời gian của chính stack đó giữa tải lớn và tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 2 | expandAVX512&#95;14 | /tmp/go126/src/internal/runtime/gc/scan/expand&#95;amd64.s(expandAVX512&#95;14) | 0.000862905 | Không |
