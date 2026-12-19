# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | bench | go1.27.5 | windows/amd64 | 5871 | Không |

## Hotspot

Xếp hạng theo thời gian mỗi thao tác của benchmark (giây mỗi lần chạy), không theo giây thô của profile.

| Hạng | Hàm | Tệp | Mỗi thao tác, tải nhỏ (s) | Mỗi thao tác, tải lớn (s) | Δ mỗi thao tác (s) | NDC mỗi thao tác |
|---:|---|---|---:|---:|---:|---:|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go | 1.2511e-05 | 0.025735 | 0.0257225 | 60.18% |
| 2 | memeqbody | C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/internal/bytealg/equal&#95;amd64.s | 7.21e-06 | 0.0158952 | 0.015888 | 37.17% |
| 3 | strings.ToLower | C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/strings/strings.go | 1.908e-06 | 0.000756912 | 0.000755004 | 1.77% |
| 4 | internal/bytealg.MakeNoZero | C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/runtime/slice.go | 4.24e-07 | 0.000378456 | 0.000378032 | 0.88% |

## Đường gọi tới hotspot

Phương pháp `paper` dùng tổng Δself của các khung trên đường gọi, so với trung bình ở tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) | 0.0249648 | Không |
| 2 | memeqbody | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/internal/bytealg/equal&#95;amd64.s(memeqbody) | 0.0400958 | Không |
| 3 | strings.ToLower | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/strings/strings.go(strings.ToLower) | 0.000754792 | Không |
| 4 | internal/bytealg.MakeNoZero | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/strings/strings.go(strings.ToLower) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/strings/builder.go(strings.(&#42;Builder).Grow) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/strings/builder.go(strings.(&#42;Builder).grow) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/runtime/slice.go(bytealg.MakeNoZero) | 0.00113176 | Không |
