# Pilot tại công ty Z (RQ4): 56 PR của agent trên lỗi cài sẵn

Trạng thái: dữ liệu chốt ngày 19/12/2026, khoảng 10:40 (+07). Kết quả là **thăm dò**.

## Thiết kế đã chạy

- **Mã:** kho mã Go thật của công ty Z (bản viết lại nền tảng LMS từ Laravel/PHP sang Go). Báo cáo review gốc (có tên kho) không công bố; CSV này bỏ tên kho.
- **Lỗi:** 28 lỗi cài sẵn (seed `VDCE<n>`, 15 crash + 13 perf), cài trong một commit `seeded bugs` trên nhánh tách từ `main`; danh sách và tầng độ khó gốc nằm trong `docs/SEEDED_BUGS.md` của kho công ty (không công bố). Đây là **lỗi cài sẵn vào mã thật**, không phải sự cố thật từ log.
- **Chế độ:** mỗi lỗi chạy agent 1 lần ở mỗi chế độ, mỗi lần một nhánh `run/VDCE<n>-<e0|e1>` và một PR.
  - `e0`: agent nhận crash (hoặc benchmark chậm) và lệnh tái hiện.
  - `e1`: như `e0` cộng đầu ra của `gofl` (top 3 tệp của `gofl crash`, hoặc báo cáo `gofl perf`).
- **Người duyệt:** bot AI review nội bộ của công ty (comment "AI review · lần 1"; kết luận LGTM / Chưa LGTM; finding Must fix / Nice to fix). **Không có người duyệt** trong số liệu này.
- **Chi phí:** lấy từ dòng `Agent:` trong mô tả PR do công cụ chạy agent ghi. **Số lượt:** cộng từ log phiên chạy (xem giới hạn 3).

## Tệp

| Tệp | Nội dung |
|---|---|
| `ai_review_prs.csv` | 1 dòng mỗi PR: seed, chế độ, loại, độ khó (nhóm tự phân), tệp sửa, +/−, lượt, USD, LGTM, số finding, nguyên nhân bị từ chối, cờ lần chạy bất thường (nay đều bằng 0), nội dung finding đã bỏ tên kho |
| `summary.md` | Bảng dựng bằng `python scripts/companyz.py -o results/companyz/summary.md` |

## Giới hạn phải ghi khi dùng số liệu

1. **Lệch so với giao thức pilot** (`Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md`): 1 lần mỗi chế độ thay vì 3; bot AI duyệt thay vì dev duyệt mù; chưa có thời gian tới merge, số vòng review của người, Likert.
2. **Agent sửa cả seed khác cùng package.** Commit `seeded bugs` có nhiều test crash trong một package; agent chạy test cả package và sửa luôn các lỗi khác (ví dụ VDCE93 và VDCE133 cùng chứa bản sửa `phpjson.go` cho cả hai seed và bản sửa `paginator.go`; VDCE29 và VDCE82 cùng sửa hai lỗi trong `array.go`). 6/16 PR bị từ chối vì phần sửa thêm này, không vì bản sửa chính.
3. **Số lượt đã được sửa ngày 24/12/2026.** Khi agent chờ lệnh chạy nền, phiên bị ghi thành nhiều đoạn, và bản CSV trước chỉ lấy số lượt của đoạn cuối. 8/56 lần chạy bị thiếu, nay cộng đủ các đoạn: VDCE1-e1 = 20, VDCE29-e0 = 28, VDCE29-e1 = 22, VDCE82-e0 = 27, VDCE82-e1 = 39, VDCE86-e1 = 17, VDCE93-e1 = 20, VDCE133-e1 = 26. Năm lần từng bị ghi là "bất thường" (2 lượt, khoảng 6 giây) là do lỗi này, nên cột `abnormal_run` nay bằng 0. Kết quả cũ (10,32 so với 7,86 lượt, p = 0,005) không còn đúng.
4. PR #7 (VDCE1-e0) được bot duyệt trên merge commit do "Update branch", nhưng cả hai finding đều nằm ở bản sửa của agent. PR #8 đã đóng và được tạo lại thành #62.
5. Phân loại độ khó dễ/trung bình/khó là đánh giá riêng của người chạy pilot, không trùng hẳn với tầng trong `SEEDED_BUGS.md`.
