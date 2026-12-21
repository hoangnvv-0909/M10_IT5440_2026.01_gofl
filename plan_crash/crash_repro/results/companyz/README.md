# Pilot tại công ty Z (RQ4): 56 PR của agent trên lỗi cài sẵn

Trạng thái: dữ liệu chốt ngày 19/12/2026, khoảng 10:40 (+07). Kết quả là **thăm dò**.

## Thiết kế đã chạy

- **Mã:** kho mã Go thật của công ty Z (bản viết lại nền tảng LMS từ Laravel/PHP sang Go). Báo cáo review gốc (có tên kho) nằm ở `Industrial_Evaluation/Pilot/bao-cao-ai-review-56-pr.md`; CSV này bỏ tên kho.
- **Lỗi:** 28 lỗi cài sẵn (seed `VDCE<n>`, 15 crash + 13 perf), cài trong một commit `seeded bugs` trên nhánh tách từ `main`; danh sách và tầng độ khó gốc nằm trong `docs/SEEDED_BUGS.md` của kho công ty (không công bố). Đây là **lỗi cài sẵn vào mã thật**, không phải sự cố thật từ log.
- **Chế độ:** mỗi lỗi chạy agent 1 lần ở mỗi chế độ, mỗi lần một nhánh `run/VDCE<n>-<e0|e1>` và một PR.
  - `e0`: agent nhận crash (hoặc benchmark chậm) và lệnh tái hiện.
  - `e1`: như `e0` cộng đầu ra của `gofl` (top 3 tệp của `gofl crash`, hoặc báo cáo `gofl perf`).
- **Người duyệt:** bot AI review nội bộ của công ty (comment "AI review · lần 1"; kết luận LGTM / Chưa LGTM; finding Must fix / Nice to fix). **Không có người duyệt** trong số liệu này.
- **Chi phí, số lượt:** lấy từ dòng `Agent:` trong mô tả PR do công cụ chạy agent ghi.

## Tệp

| Tệp | Nội dung |
|---|---|
| `ai_review_prs.csv` | 1 dòng mỗi PR: seed, chế độ, loại, độ khó (nhóm tự phân), tệp sửa, +/−, lượt, USD, LGTM, số finding, nguyên nhân bị từ chối, cờ lần chạy bất thường, nội dung finding đã bỏ tên kho |
| `summary.md` | Bảng dựng bằng `python scripts/companyz.py -o results/companyz/summary.md` |

## Giới hạn phải ghi khi dùng số liệu

1. **Lệch so với giao thức pilot** (`Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md`): 1 lần mỗi chế độ thay vì 3; bot AI duyệt thay vì dev duyệt mù; chưa có thời gian tới merge, số vòng review của người, Likert.
2. **Agent sửa cả seed khác cùng package.** Commit `seeded bugs` có nhiều test crash trong một package; agent chạy test cả package và sửa luôn các lỗi khác (ví dụ VDCE93 và VDCE133 cùng chứa bản sửa `phpjson.go` cho cả hai seed và bản sửa `paginator.go`; VDCE29 và VDCE82 cùng sửa hai lỗi trong `array.go`). 6/16 PR bị từ chối vì phần sửa thêm này, không vì bản sửa chính.
3. **Năm lần chạy bất thường** (2 lượt, khoảng 6 giây, 0,22–0,26 USD nhưng diff nhiều tệp): VDCE1-e1, VDCE29-e1, VDCE82-e0, VDCE93-e1, VDCE133-e1. Nguyên nhân chưa rõ; cần đọc log của các lần này trước khi đưa vào kết luận. `summary.md` báo cả kết quả khi bỏ các lần này.
4. PR #7 (VDCE1-e0) được bot duyệt trên merge commit do "Update branch", nhưng cả hai finding đều nằm ở bản sửa của agent. PR #8 đã đóng và được tạo lại thành #62.
5. Phân loại độ khó dễ/trung bình/khó là đánh giá riêng của người chạy pilot, không trùng hẳn với tầng trong `SEEDED_BUGS.md`.
