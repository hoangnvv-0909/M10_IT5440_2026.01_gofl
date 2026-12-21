# Industrial Evaluation: hồ sơ khảo sát và triển khai tại công ty Z

Công ty Z (tên ẩn theo phạm vi được phép công bố) đang viết lại nền tảng đọc và học tập (LMS) từ Laravel/PHP sang Go. Bài toán thực tế: định vị nhanh **panic trong log server** và **endpoint chậm khi dữ liệu lớn lên**, rồi giao cho coding agent sửa.

| Mục | Ở đâu | Trạng thái |
|---|---|---|
| Thông tin doanh nghiệp / bộ phận phối hợp | mục này; báo cáo tiểu luận mục 1.1 | Đội LMS của công ty Z. [NHÓM ĐIỀN: tên bộ phận, người liên hệ trong phạm vi được phép công bố] |
| `Survey/` | [`Survey/khao_sat_cong_ty_Z.md`](Survey/khao_sat_cong_ty_Z.md) | Đã có: bộ phỏng vấn bán cấu trúc 12 câu, bảng số liệu hiện trạng 3 tháng, phiếu Likert, giao thức pilot 7 bước, mẫu biên bản. **Chưa phỏng vấn ai, chưa có số liệu hiện trạng** |
| `AS-IS/`, `TO-BE/` | [`../Report/Tai_lieu_bo_sung/tobe.png`](../Report/Tai_lieu_bo_sung/tobe.png) (nguồn [`tobe.dot`](../Report/Tai_lieu_bo_sung/tobe.dot)); báo cáo tiểu luận mục 5.4 | Một hình có cả AS-IS và TO-BE (điểm người quyết định, dữ liệu gửi ra ngoài). **AS-IS là phỏng đoán của nhóm, chưa được đội LMS xác nhận** |
| `Pilot/` | [`Pilot/bao-cao-ai-review-56-pr.md`](Pilot/bao-cao-ai-review-56-pr.md); dữ liệu ẩn danh [`plan_crash/crash_repro/results/companyz/`](../plan_crash/crash_repro/results/companyz) | Đã chạy, **thăm dò**: 28 lỗi cài sẵn vào mã Go thật × e0/e1 × 1 lần = 56 PR, bot AI review duyệt |
| `Evaluation/` | [`results/companyz/summary.md`](../plan_crash/crash_repro/results/companyz/summary.md) (dựng bằng `python scripts/companyz.py`) | LGTM 19/28 (e0) so với 21/28 (e1), McNemar p = 0,62: không phân biệt được. Chưa có người duyệt, chưa có thời gian tới merge, chưa có Likert |
| `Confirmation/` | [`Confirmation/README.md`](Confirmation/README.md) | **Chưa có** xác nhận của doanh nghiệp |

## Mức độ triển khai đã đạt

| Mức (thông báo IT5440, mục 5.1) | Đạt? |
|---|---|
| Thử nghiệm trên dữ liệu hoặc mã nguồn của doanh nghiệp | **Có**: 28 lỗi cài sẵn vào kho mã Go của công ty, 56 lần chạy agent |
| Thực nghiệm có kịch bản trong môi trường doanh nghiệp | Một phần: PR thật trên hệ thống git nội bộ, duyệt bởi bot AI review của công ty |
| Thử nghiệm có sự tham gia của người sử dụng thực tế | **Chưa** (chưa có dev duyệt, chưa phỏng vấn) |
| Triển khai tích hợp vào quy trình đang vận hành | **Chưa** |

Kết luận về hiệu quả ứng dụng chỉ ở mức "thăm dò trên lỗi cài sẵn, bot duyệt"; không được viết thành hiệu quả triển khai thực tế.

## Bảo mật

- Không đưa lên repo công khai: mã nguồn nội bộ, log chứa dữ liệu người dùng, danh sách lỗi cài sẵn `SEEDED_BUGS.md` của công ty, biên bản có chữ ký. Tài liệu cần bảo mật gửi riêng cho giảng viên.
- ⚠️ [`Pilot/bao-cao-ai-review-56-pr.md`](Pilot/bao-cao-ai-review-56-pr.md) hiện **còn tên kho và máy chủ git nội bộ của công ty**. Nhóm cần xác nhận công ty cho phép công bố, nếu không thì bỏ tên kho/máy chủ (CSV trong `results/companyz/` đã bỏ) và xoá khỏi lịch sử git trước khi chia sẻ công khai.
