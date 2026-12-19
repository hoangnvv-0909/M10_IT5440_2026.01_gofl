# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | bench | go1.27.5 | windows/amd64 | 6697 | Không |

## Hotspot

Xếp hạng theo thời gian mỗi thao tác của benchmark (giây mỗi lần chạy), không theo giây thô của profile.

| Hạng | Hàm | Tệp | Mỗi thao tác, tải nhỏ (s) | Mỗi thao tác, tải lớn (s) | Δ mỗi thao tác (s) | NDC mỗi thao tác |
|---:|---|---|---:|---:|---:|---:|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go | 1.6029e-05 | 0.0237344 | 0.0237184 | 57.76% |
| 2 | memeqbody | C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/internal/bytealg/equal&#95;amd64.s | 1.1036e-05 | 0.017358 | 0.017347 | 42.24% |

## Đường gọi tới hotspot

Phương pháp `paper` dùng tổng Δself của các khung trên đường gọi, so với trung bình ở tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 1 | slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93; | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) | 0.0230091 | Không |
| 2 | memeqbody | internal/utils/perf&#95;test.go(utils.BenchmarkNormalizeTags.func1) -&gt; internal/utils/tags.go(utils.NormalizeTags) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Contains&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/slices/slices.go(slices.Index&#91;go.shape.&#91;&#93;string,go.shape.string&#93;) -&gt; C:/Users/nthoa/AppData/Local/Temp/claude/s/115983782073/scratchpad/tools/go/src/internal/bytealg/equal&#95;amd64.s(memeqbody) | 0.0396476 | Không |
