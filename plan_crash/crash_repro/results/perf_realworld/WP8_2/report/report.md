# Báo cáo hiệu năng Go

| Phiên bản công cụ | Trạng thái | Chế độ | Go | Hệ điều hành | Thời gian (ms) | Băm tên |
|---|---|---|---|---|---:|---|
| 0.1.0 | ok | pprof | go1.27.5 | windows/amd64 | 42 | Không |

## Hotspot

| Hạng | Hàm | Tệp | Self-time tải nhỏ (s) | Self-time tải lớn (s) | Δself (s) | NDC |
|---:|---|---|---:|---:|---:|---:|
| 1 | golang.org/x/crypto/blowfish.encryptBlock | C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/blowfish/block.go | 0.23 | 3.99 | 3.76 | 99.21% |
| 2 | golang.org/x/crypto/blowfish.ExpandKey | C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/blowfish/block.go | 0.01 | 0.04 | 0.03 | 0.79% |

## Đường gọi tới hotspot

Phương pháp `paper` dùng tổng Δself của các khung trên đường gọi, so với trung bình ở tải nhỏ (đơn vị của cột Điểm theo cách xếp hạng hotspot ở trên).

| Hạng hotspot | Hàm đích | Đường gọi | Điểm (s) | Giới hạn số đường |
|---:|---|---|---:|---|
| 1 | golang.org/x/crypto/blowfish.encryptBlock | internal/utils/perf&#95;test.go(utils.BenchmarkHashPassword) -&gt; internal/utils/password.go(utils.HashPassword) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.GenerateFromPassword) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.newFromPassword) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.bcrypt) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.expensiveBlowfishSetup) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/blowfish/block.go(blowfish.ExpandKey) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/blowfish/block.go(blowfish.encryptBlock) | 2.9 | Không |
| 2 | golang.org/x/crypto/blowfish.ExpandKey | internal/utils/perf&#95;test.go(utils.BenchmarkHashPassword) -&gt; internal/utils/password.go(utils.HashPassword) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.GenerateFromPassword) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.newFromPassword) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.bcrypt) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/bcrypt/bcrypt.go(bcrypt.expensiveBlowfishSetup) -&gt; C:/Users/nthoa/go/pkg/mod/golang.org/x/crypto@v0.17.0/blowfish/block.go(blowfish.ExpandKey) | 0.035 | Không |
