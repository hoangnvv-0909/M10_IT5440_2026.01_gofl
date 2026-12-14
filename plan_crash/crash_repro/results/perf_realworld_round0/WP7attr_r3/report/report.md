# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | bench | go1.26.3 | linux/amd64 | 3097 | Không |

## Hotspot

Xếp hạng theo thời gian mỗi thao tác của benchmark (giây mỗi lần chạy), không theo giây thô của profile.

| Hạng | Hàm | Tệp | Mỗi thao tác, tải nhỏ (s) | Mỗi thao tác, tải lớn (s) | Δ mỗi thao tác (s) | NDC mỗi thao tác |
|---:|---|---|---:|---:|---:|---:|
| 1 | goflrealworld/internal/utils.StripTags | internal/utils/html.go | 0.000131017 | 0.177556 | 0.177425 | 99.01% |
| 2 | gcWriteBarrier | /tmp/go126/src/runtime/asm&#95;amd64.s | 0 | 0.00177556 | 0.00177556 | 0.99% |

## Đường gọi tới hotspot

Phương pháp `paper` dùng tổng Δself của các khung trên đường gọi, so với trung bình ở tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 1 | goflrealworld/internal/utils.StripTags | internal/utils/perf&#95;test.go(utils.BenchmarkStripTags.func1) -&gt; internal/utils/html.go(utils.StripTags) | 0.00177409 | Không |
| 2 | gcWriteBarrier | internal/utils/perf&#95;test.go(utils.BenchmarkStripTags.func1) -&gt; internal/utils/html.go(utils.StripTags) -&gt; /tmp/go126/src/runtime/string.go(runtime.intstring) -&gt; /tmp/go126/src/runtime/string.go(runtime.rawstring) -&gt; /tmp/go126/src/runtime/malloc.go(runtime.mallocgc) -&gt; /tmp/go126/src/runtime/malloc.go(runtime.deductAssistCredit) -&gt; /tmp/go126/src/runtime/mgcmark.go(runtime.gcAssistAlloc) -&gt; /tmp/go126/src/runtime/asm&#95;amd64.s(runtime.systemstack) -&gt; /tmp/go126/src/runtime/mgcmark.go(runtime.gcAssistAlloc.func2) -&gt; /tmp/go126/src/runtime/mgcmark.go(runtime.gcAssistAlloc1) -&gt; /tmp/go126/src/runtime/asm&#95;amd64.s(gcWriteBarrier) | 0.00354438 | Không |
