# Pilot tại công ty Z: 56 PR của agent trên lỗi cài sẵn (dựng bằng `scripts/companyz.py`)

Người duyệt là **bot AI review**, không phải người; mỗi lỗi chạy 1 lần mỗi chế độ. Mọi kết quả ở đây là **thăm dò**. KTC 95% Wilson trong ngoặc.

## 1. Tỷ lệ LGTM

| Nhóm | e0 | e1 | Cả hai chế độ |
|---|---|---|---|
| Tất cả | 19/28 = 68% [49–82] | 21/28 = 75% [57–87] | 40/56 = 71% [59–82] |
| Crash | 8/15 = 53% [30–75] | 11/15 = 73% [48–89] | 19/30 = 63% [46–78] |
| Perf | 11/13 = 85% [58–96] | 10/13 = 77% [50–92] | 21/26 = 81% [62–91] |
| Độ khó: dễ | 12/12 = 100% [76–100] | 11/12 = 92% [65–99] | 23/24 = 96% [80–99] |
| Độ khó: trung bình | 6/13 = 46% [23–71] | 8/13 = 62% [36–82] | 14/26 = 54% [35–71] |
| Độ khó: khó | 1/3 = 33% [6–79] | 2/3 = 67% [21–94] | 3/6 = 50% [19–81] |
| Bỏ 5 lần chạy bất thường | 18/27 = 67% [48–81] | 20/24 = 83% [64–93] | 38/51 = 75% [61–84] |

## 2. So cặp e0 và e1 theo lỗi (28 lỗi)

| Cả hai LGTM | Chỉ e0 LGTM | Chỉ e1 LGTM | Cả hai không | McNemar chính xác p |
|---|---|---|---|---|
| 18 | 1 (VDCE64) | 3 (VDCE29, VDCE31, VDCE99) | 6 | 0.62 |

## 3. Chi phí và số lượt, so cặp theo lỗi

Hiệu = e1 − e0 của cùng lỗi; bootstrap 10.000 lần theo lỗi; Wilcoxon chính xác. Chi phí và số lượt lấy từ dòng `Agent:` trong mô tả PR.

| Chỉ số | e0 | e1 | e1 − e0 | KTC 95% bootstrap | Wilcoxon p | Số lỗi |
|---|---|---|---|---|---|---|
| cost_usd | 0.1513 | 0.1667 | 0.0154 | [0.0010; 0.0344] | 0.541 | 28 |
| turns | 10.32 | 7.86 | -2.46 | [-4.96; 0.21] | 0.005 | 28 |
| cost_usd, bỏ lỗi có lần chạy bất thường | 0.1344 | 0.1416 | 0.0072 | [-0.0039; 0.0221] | 0.899 | 23 |
| turns, bỏ lỗi có lần chạy bất thường | 9.61 | 8.17 | -1.43 | [-2.30; -0.57] | 0.006 | 23 |

Tổng chi phí 56 lần chạy: 8.91 USD; trung bình 0.1590 USD/PR.

## 4. Nguyên nhân của 16 PR không LGTM

| Nguyên nhân | e0 | e1 | Tổng |
|---|---|---|---|
| Sửa thêm ngoài phạm vi lỗi và bị bắt lỗi ở phần đó | 4 | 2 | 6 |
| Bản sửa đổi hành vi hoặc ngữ nghĩa | 2 | 2 | 4 |
| Sai thông báo so với hợp đồng Laravel | 2 | 1 | 3 |
| Thiếu test hồi quy hoặc vấn đề nhỏ | 1 | 2 | 3 |

PR sửa nhiều hơn 1 tệp: 9/56, trong đó LGTM 3. Lần chạy bất thường (2 lượt, khoảng 6 giây, diff nhiều tệp): 5 (VDCE1-e1, VDCE29-e1, VDCE82-e0, VDCE93-e1, VDCE133-e1).
