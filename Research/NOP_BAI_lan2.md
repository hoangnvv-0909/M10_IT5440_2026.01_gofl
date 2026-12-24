# Checklist nộp bài (theo đánh giá lần 2 ngày 15/12/2026)

Trạng thái ngày 19/12/2026. ✅ đã có trong repo; ⚠️ có một phần; ❌ chưa có, kèm lý do và việc cần làm. Cột "Ưu tiên" theo Phần III của đánh giá lần 2.

| Ưu tiên | Việc | Trạng thái | Ở đâu / còn thiếu gì |
|---|---|---|---|
| P0 | Pilot tại công ty Z, dữ liệu thô ẩn danh | ⚠️ | Pilot thăm dò: 28 lỗi cài sẵn × e0/e1 × 1 lần trên mã Go của công ty Z, bot AI duyệt 56 PR. Dữ liệu ẩn danh `results/companyz/`, bảng `python scripts/companyz.py`; báo cáo mục 5.4, bản thảo RQ4. Còn thiếu: dev duyệt (thời gian, merge), 3 lần mỗi chế độ. Đã đọc log 5 lần chạy "bất thường" (CSV cũ ghi thiếu số lượt, đã sửa) và đã có xác nhận của công ty (`Industrial_Evaluation/Confirmation/`) |
| P0 | Phỏng vấn 5–8 người, số liệu hiện trạng 3 tháng, xác nhận AS-IS | ❌ | Bộ câu hỏi và bảng số liệu ở `Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md`; thành viên làm ở công ty Z thực hiện |
| P0 | Chạy `gofl perf` đủ WP1–WP8; sửa tóm tắt, kết luận; xử lý chỉ số path@5 | ✅ | Đủ 8 ca ngày 19/12: hotspot Acc@5 = 0/8 (`results/tables.md` mục 3, `results/perf_realworld/NOTE.md`). path@5 trùng tỷ lệ pipeline (`scripts/perf_paths.py`), đã bỏ khỏi tóm tắt và kết luận của báo cáo, bản thảo |
| P0 | Hai người đọc 54 bản vá, tính κ | ❌ | Điền `results/patch_review.csv`, chạy `scripts/kappa.py` (đề xuất R1 Giang, R2 một thành viên Team E) |
| P0 | Điền chỗ trống trong báo cáo và bản thảo; sửa slide | ⚠️ | Còn các chỗ `[NHÓM ĐIỀN]` (họ tên, MSSV, khảo sát, nhật ký tìm, B1) và `\todo` (tên, B1, URL, giấy phép, CRediT, người đọc lại phép đo perf). Slide: theo `Presentation/sua_slide.md` |
| P0 | Khai báo AI: ai chạy phép đo perf, ai đọc lại | ⚠️ | `AI_USAGE.md` đã ghi trợ lý AI chạy phép đo 14/12 (container Linux) và 19/12 (máy nhóm), và vai trò của bot AI trong pilot. Còn điền tên người đã đọc lại |
| — | Threats: gom nhóm 4 mức chưa được thử; benchmark perf gọi thẳng hàm lỗi | ✅ | Báo cáo mục 6.2, bản thảo mục Threats |
| P1 | Chạy B1 trên lớp 2 | ❌ | Cần API key và hạn mức (DECISIONS #5): `goflbench -dir testdata/goflrealworld -llm api -configs all` |
| P1 | Kịch bản log nhiều nhóm để đo gom nhóm | ❌ | Log 143 sự kiện đã có, cần nhãn nhóm |
| P1 | Nhật ký tìm tài liệu; đọc toàn văn; danh sách PR Go | ⚠️ | `Reference/Literature_Review/related_work.md`, `Reference/references.bib`; thiếu ngày, số kết quả; danh sách PR: `Research/survey/collect_go_perf_prs.py` |
| P2 | Lớp 3 ca khó; benchmark perf đi qua handler | ❌ | |
| P2 | Tag, Zenodo DOI, giấy phép RealWorld; bản thảo 10–12 trang | ⚠️ | Tag `v1.0-report` đã có trên origin; DOI, giấy phép chưa có |
| — | Hai module gofl hợp nhất; test | ✅ | `go vet` sạch, 25 gói test đạt (Go 1.27.5, Windows, 19/12) |

## Kiểm tra nhanh trước khi nộp

```sh
cd plan_crash/crash_repro
go vet ./... && go test ./...                          # Go 1.26+; 25 gói phải đạt
python scripts/tables.py -o results/tables.md          # bảng số không đổi so với bản đã commit
python scripts/companyz.py -o results/companyz/summary.md
git status                                             # không còn thay đổi chưa commit
```
