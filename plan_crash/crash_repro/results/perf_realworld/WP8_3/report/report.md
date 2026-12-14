# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | pprof | go1.26.3 | linux/amd64 | 4 | Không |

## Hotspot

| Hạng | Hàm | Tệp | Self-time tải nhỏ (s) | Self-time tải lớn (s) | Δself (s) | NDC |
|---:|---|---|---:|---:|---:|---:|
| 1 | golang.org/x/crypto/blowfish.encryptBlock | /tmp/xcrypto/blowfish/block.go | 0.2 | 3.62 | 3.42 | 98.28% |
| 2 | golang.org/x/crypto/blowfish.ExpandKey | /tmp/xcrypto/blowfish/block.go | 0.02 | 0.08 | 0.06 | 1.72% |

## Đường gọi tới hotspot

Phương pháp `paper` dùng tổng Δself của các khung trên đường gọi, so với trung bình ở tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 1 | golang.org/x/crypto/blowfish.encryptBlock | internal/utils/perf&#95;test.go(utils.BenchmarkHashPassword) -&gt; internal/utils/password.go(utils.HashPassword) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.GenerateFromPassword) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.newFromPassword) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.bcrypt) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.expensiveBlowfishSetup) -&gt; /tmp/xcrypto/blowfish/block.go(blowfish.ExpandKey) -&gt; /tmp/xcrypto/blowfish/block.go(blowfish.encryptBlock) | 2.7 | Không |
| 2 | golang.org/x/crypto/blowfish.ExpandKey | internal/utils/perf&#95;test.go(utils.BenchmarkHashPassword) -&gt; internal/utils/password.go(utils.HashPassword) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.GenerateFromPassword) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.newFromPassword) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.bcrypt) -&gt; /tmp/xcrypto/bcrypt/bcrypt.go(bcrypt.expensiveBlowfishSetup) -&gt; /tmp/xcrypto/blowfish/block.go(blowfish.ExpandKey) | 0.06 | Không |
