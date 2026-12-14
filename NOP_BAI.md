# Checklist nộp bài (theo đánh giá ngày 07/12/2026)

Trạng thái ngày 14/12/2026. ✅ đã có trong repo; ⚠️ có một phần; ❌ chưa có, kèm lý do và việc cần làm.

| Mục trong checklist của thầy | Trạng thái | Ở đâu / còn thiếu gì |
|---|---|---|
| Báo cáo tiểu luận và bản thảo arXiv 10–12 trang | ⚠️ | Bản nháp: `bao_cao/BaoCao_TieuLuan_M10_gofl.docx` (16 trang, chỗ tô vàng cần điền), `paper/main.tex` (6 trang, cần số liệu pilot) |
| 4 RQ thống nhất, có RQ triển khai tại công ty Z | ✅ | Bảng RQ trong báo cáo và bản thảo; trả lời RQ1–RQ3 có số; RQ4 chờ pilot |
| Triết lý khoa học, đóng góp C1–C4 | ✅ | Báo cáo mục 1.4 và 3.1; C4 chờ pilot |
| Đã chạy B1 và so với 71%/52% | ❌ | Cần API key và hạn mức chi tiêu (DECISIONS #5): `goflbench -dir testdata/goflrealworld -llm api -configs all` |
| Đo `gofl perf` trên WP1–WP8, so ngưỡng Acc@5 ≥ 50% | ⚠️ | 4/8 ca đã đo: Acc@5 = 1/4, không đạt, ghi experimental (`results/tables.md` mục 3). WP3–WP6: chạy `python scripts/perf_realworld.py` trên máy tải được `modernc.org/sqlite` |
| Sửa slide/báo cáo: bỏ 95%/100%, không gộp lớp 1–2, "lỗi cài sẵn", 3 ví dụ ghi "thăm dò" | ⚠️ | Tài liệu .md trong repo đã sửa; slide PDF trong `papers/` chưa sửa: làm theo `docs/sua_slide.md` |
| So sánh E0/E1 cặp theo ca, mốc nhiễu, đọc tay bản vá | ⚠️ | So cặp và mốc nhiễu ✅ (`results/tables.md` mục 2). Đọc tay ❌: 2 người điền `results/patch_review.csv`, chạy `scripts/kappa.py` |
| Bảng từ khóa, chuỗi truy vấn, ≥ 10 bài bổ sung | ⚠️ | `docs/related_work.md`, `docs/refs.bib` (21 mục, đã đối chiếu Crossref). Còn thiếu: ngày tìm và số kết quả trên Scopus/IEEE/ACM |
| Danh sách 289 PR và 8 mẫu lỗi trong repo | ⚠️ | 8 mẫu ✅ `survey/patterns.md`. Danh sách PR ❌: Team E đưa danh sách gốc vào, hoặc chạy `survey/collect_go_perf_prs.py` |
| Số liệu hiện trạng công ty Z, hình AS-IS/TO-BE | ⚠️ | Hình ✅ (`bao_cao/tobe.png`, cần đội LMS xác nhận AS-IS); bộ câu hỏi ✅ `docs/khao_sat_cong_ty_Z.md`; số liệu ❌ |
| Pilot tại công ty Z, dữ liệu thô ẩn danh, biên bản xác nhận | ❌ | Giao thức và mẫu biên bản ✅ `docs/khao_sat_cong_ty_Z.md`; nếu không được chạy trên mã thật thì ghi rõ "mô phỏng" |
| Hai module gofl hợp nhất; README đúng trạng thái mã | ✅ | Một module Go 1.26 trong `plan_crash/crash_repro`; 25 gói test đạt; CI ở `.github/workflows/ci.yml` |
| Giấy phép benchmark rõ; DOI dữ liệu và tag | ⚠️ | Tag `v1.0-report` (khi push); giấy phép RealWorld ❌ (xin phép tác giả hoặc thay ứng dụng); DOI Zenodo ❌ (bật Zenodo cho repo rồi tạo release từ tag) |
| CRediT đúng phần việc từng người, khai báo AI | ✅ | `docs/PHAN_CONG.md`, `docs/KHAI_BAO_AI.md`; mỗi người đọc lại dòng của mình |

## Kiểm tra nhanh trước khi nộp

```sh
cd plan_crash/crash_repro
go vet ./... && go test ./...                 # Go 1.26; 25 gói phải đạt
python scripts/tables.py -o results/tables.md # bảng số không đổi so với bản đã commit
git status                                    # không còn thay đổi chưa commit
```
