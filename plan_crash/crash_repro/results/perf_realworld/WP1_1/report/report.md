# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | bench | go1.26.3 | linux/amd64 | 4453 | Không |

## Hotspot

Xếp hạng theo thời gian mỗi thao tác của benchmark (giây mỗi lần chạy), không theo giây thô của profile.

| Hạng | Hàm | Tệp | Mỗi thao tác, tải nhỏ (s) | Mỗi thao tác, tải lớn (s) | Δ mỗi thao tác (s) | NDC mỗi thao tác |
|---:|---|---|---:|---:|---:|---:|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | /tmp/go126/src/slices/slices.go | 3.794e-06 | 0.00658013 | 0.00657634 | 49.53% |
| 2 | memeqbody | /tmp/go126/src/internal/bytealg/equal&#95;amd64.s | 5.248e-06 | 0.00658013 | 0.00657488 | 49.52% |
| 3 | internal/bytealg.MakeNoZero | /tmp/go126/src/runtime/slice.go | 6.3e-08 | 0.000126541 | 0.000126478 | 0.95% |

## Đường gọi tới hotspot

Phương pháp `paper` dùng tổng Δself của các khung trên đường gọi, so với trung bình ở tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; /tmp/go126/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; /tmp/go126/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) | 0.00644916 | Không |
| 2 | memeqbody | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; /tmp/go126/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; /tmp/go126/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; /tmp/go126/src/internal/bytealg/equal&#95;amd64.s(memeqbody) | 0.0128975 | Không |
| 3 | internal/bytealg.MakeNoZero | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; /tmp/go126/src/strings/strings.go(strings.ToLower) -&gt; /tmp/go126/src/strings/builder.go(strings.(&#42;Builder).Grow) -&gt; /tmp/go126/src/strings/builder.go(strings.(&#42;Builder).grow) -&gt; /tmp/go126/src/runtime/slice.go(bytealg.MakeNoZero) | 0.000124518 | Không |
