# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | bench | go1.26.3 | linux/amd64 | 3043 | Không |

## Hotspot

Xếp hạng theo thời gian mỗi thao tác của benchmark (giây mỗi lần chạy), không theo giây thô của profile.

| Hạng | Hàm | Tệp | Mỗi thao tác, tải nhỏ (s) | Mỗi thao tác, tải lớn (s) | Δ mỗi thao tác (s) | NDC mỗi thao tác |
|---:|---|---|---:|---:|---:|---:|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | /tmp/go126/src/slices/slices.go | 3.529e-06 | 0.0167296 | 0.0167261 | 58.67% |
| 2 | memeqbody | /tmp/go126/src/internal/bytealg/equal&#95;amd64.s | 7.205e-06 | 0.0112445 | 0.0112373 | 39.41% |
| 3 | strings.(&#42;Builder).grow | /tmp/go126/src/strings/builder.go | 2.94e-07 | 0.000274256 | 0.000273962 | 0.96% |
| 4 | goflrealworld/internal/utils.NormalizeTags | internal/utils/tags.go | 5.88e-07 | 0.000274256 | 0.000273668 | 0.96% |

## Đường gọi tới hotspot

Phương pháp `paper` dùng tổng Δself của các khung trên đường gọi, so với trung bình ở tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; /tmp/go126/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; /tmp/go126/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) | 0.0167255 | Không |
| 2 | memeqbody | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; /tmp/go126/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; /tmp/go126/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; /tmp/go126/src/internal/bytealg/equal&#95;amd64.s(memeqbody) | 0.0274143 | Không |
| 3 | strings.(&#42;Builder).grow | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; /tmp/go126/src/strings/strings.go(strings.ToLower) -&gt; /tmp/go126/src/strings/builder.go(strings.(&#42;Builder).Grow) -&gt; /tmp/go126/src/strings/builder.go(strings.(&#42;Builder).grow) | 0.0005466 | Không |
| 4 | goflrealworld/internal/utils.NormalizeTags | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) | 0.000273668 | Không |
