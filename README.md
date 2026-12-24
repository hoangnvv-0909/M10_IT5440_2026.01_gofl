# gofl: định vị lỗi crash và lỗi hiệu năng cho chương trình Go

**Học phần** IT5440 — Nguyên lý và kỹ thuật phân tích chương trình, lớp 2026.01, hướng triển khai thực tế (TT).
**Nhóm** M10 — Mã đề tài: M10 • gofl.

**Nhóm trưởng:** Nguyễn Vũ Việt Hoàng.

| TT | Họ và tên | MSSV | Lớp gốc | Khóa | Team |
|---|---|---|---|---|---|
| 1 | Nguyễn Vũ Việt Hoàng (nhóm trưởng) | 20252091M | Khoa học máy tính (KH) | CH2025B | C |
| 2 | Lê Đình Hiếu | 20261089M | Khoa học máy tính (KH) | CH2026A | E |
| 3 | Nguyễn Thế Hoàng | 20251228M | Khoa học máy tính (KH) | CH2025A | C |
| 4 | Trần Nhật Giang | 20251046M | Khoa học máy tính (KH) | CH2025A | C |
| 5 | Vũ Minh Long | 20261264M | Khoa học máy tính (KH) | CH2026A | E |
| 6 | Lê Phúc Hưng | 20261095M | Khoa học máy tính (KH) | CH2026A | E |
| 7 | Quách Đức Anh | 20261092M | Khoa học máy tính (KH) | CH2026A | E |

- **Team C** — crash report mining + LLM: `gofl crash`.
- **Team E** — EffiHolmes, profiling vi sai: `gofl perf`.

Phân công chi tiết: [`CONTRIBUTIONS.md`](CONTRIBUTIONS.md). Khai báo AI: [`AI_USAGE.md`](AI_USAGE.md).

## Bài toán thực tế và đơn vị phối hợp

Công ty Z (tên ẩn) viết lại nền tảng đọc và học tập (LMS) từ Laravel/PHP sang Go. Hai loại sự cố cần xử lý nhanh: **panic trong log server** và **endpoint chậm khi dữ liệu lớn lên**; công ty đã dùng coding agent để sửa lỗi và bot AI để duyệt PR. Câu hỏi: công cụ định vị lỗi kiểu nghiên cứu có còn giúp được gì khi agent đã đọc được toàn bộ kho mã? Hồ sơ: [`Industrial_Evaluation/`](Industrial_Evaluation).

## Mục tiêu, câu hỏi nghiên cứu, đóng góp

Tái hiện hai bài báo trên Go, đóng gói thành một công cụ, và đo giá trị của nó cho coding agent.

| RQ | Câu hỏi |
|---|---|
| RQ1 | Gom nhóm 4 mức và xếp hạng IAD×IBF×FF định vị lỗi crash Go chính xác đến đâu so với đọc frame người dùng đầu tiên? |
| RQ2 | Khi coding agent đọc được toàn repo, thêm top 3 tệp của `gofl` (E1) so với chỉ stack (E0) thay đổi tỷ lệ sửa đúng, độ chính xác định vị và chi phí ra sao? |
| RQ3 | Profiling vi sai trên pprof định vị hàm cần sửa của lỗi hiệu năng Go chính xác đến đâu, mẫu lỗi nào nằm ngoài tầm? |
| RQ4 | Khi `gofl` đi vào quy trình xử lý sự cố của công ty Z, thời gian tới bản sửa, chi phí agent và mức chấp nhận của dev thay đổi thế nào? |

Đóng góp: **C1** công cụ `gofl` (một binary Go cho cả crash và perf) và extension VS Code; **C2** tái hiện bài C và EffiHolmes trên Go với benchmark có đáp án và ngưỡng đặt trước khi đo; **C3** bằng chứng có lặp rằng top 3 tệp không giúp agent đọc được toàn repo; **C4** bài học triển khai tại công ty Z (mới ở mức thăm dò).

## Kiến trúc, phương pháp, chức năng

`gofl crash`: parse stack Go → gom nhóm crash 4 mức → xếp hạng tệp/hàm IAD×IBF×FF (theo CrashLocator, bài C) → tầng LLM tuỳ chọn → Markdown/JSON/SARIF hoặc prompt cho agent (E0/E1). `gofl perf`: chạy benchmark ở hai cỡ (hoặc nhận hai pprof) → Δself, NDC theo thao tác → đường gọi tới hotspot (EffiHolmes) → báo cáo. Extension VS Code tô màu chỗ `gofl` nghi ngờ, chỗ agent nêu và chỗ agent sửa. Chi tiết và mức hoàn thiện từng chức năng: [`Code/README.md`](Code/README.md).

## Kết quả chính

| RQ | Kết quả (lớp 2: lỗi *cài sẵn* vào ứng dụng RealWorld thật) | Trạng thái |
|---|---|---|
| RQ1 | file@3 = 78% (7/9) so với baseline 67% (6/9); chênh 1 ca, McNemar p = 1,00; baseline "3 tệp đầu theo frame" cũng 7/9 | Đã kiểm chứng |
| RQ2 | 54 lần chạy (`claude-sonnet-5-5`): E0 và E1 đều sửa đúng 27/27; E1 − E0 = −0,0009 USD/lần, KTC 95% [−0,0057; +0,0032]: không phân biệt được | Đã kiểm chứng; chưa đọc tay bản vá |
| RQ3 | Hotspot func Acc@5 = **0/8** (dưới ngưỡng 50% viết trước); WP7 không ổn định | Đã kiểm chứng; `gofl perf` mang nhãn experimental |
| RQ4 | Pilot 56 PR trên 28 lỗi cài sẵn vào mã của công ty Z, bot AI duyệt: LGTM 19/28 (e0) so với 21/28 (e1), p = 0,62 | Thăm dò; công ty đã xác nhận, chưa có dev duyệt bản vá |

Mọi bảng: [`plan_crash/crash_repro/results/tables.md`](plan_crash/crash_repro/results/tables.md). Bảng đối chiếu từng kết luận với dữ liệu và lệnh kiểm chứng: [`REPRODUCE.md`](REPRODUCE.md).

## Đường dẫn

| Nội dung | Ở đâu |
|---|---|
| Báo cáo tiểu luận (tiếng Việt) và bài báo (tiếng Anh, LaTeX + PDF) | [`Report/`](Report) |
| Mã nguồn công cụ | [`Code/`](Code) → `plan_crash/crash_repro/` (Go), `extension/` (VS Code) |
| Dữ liệu, kết quả thô, script phân tích | [`Experiments/`](Experiments) → `plan_crash/crash_repro/{testdata,results,scripts}` |
| Hồ sơ khảo sát và triển khai tại doanh nghiệp | [`Industrial_Evaluation/`](Industrial_Evaluation) |
| Tài liệu tham khảo, related work | [`Reference/`](Reference) |
| Slide | [`Presentation/`](Presentation) |
| Đề xuất nghiên cứu tiếp, khảo sát mẫu lỗi, đánh giá của giảng viên | [`Research/`](Research) |
| Giải trình nhận xét của giảng viên | [`REVIEW_RESPONSE.md`](REVIEW_RESPONSE.md) |

## Cài đặt, chạy thử, tái lập

- Cài đặt: [`INSTALL.md`](INSTALL.md)
- Sử dụng và 5 kịch bản chạy thử: [`USAGE.md`](USAGE.md)
- Tái lập 3 mức (ví dụ nhỏ / dựng lại bảng từ dữ liệu đã lưu / chạy lại toàn bộ): [`REPRODUCE.md`](REPRODUCE.md)

Nhanh nhất:

```sh
cd plan_crash/crash_repro
go build -o gofl ./cmd/gofl          # Go 1.26+
go test ./...                        # 25 gói
python scripts/tables.py             # dựng lại mọi bảng số, không gọi model
```

## Trạng thái, giới hạn, hướng phát triển

- **Đã xong:** công cụ V1.0 (CI Linux/Windows/macOS), RQ1–RQ3 đã đo và tái lập được, pilot thăm dò tại công ty Z, xác nhận của công ty Z (23/12/2026), khảo sát 4 dev (tham khảo), báo cáo và bài báo theo số liệu mới (RQ3 = 0/8, RQ4 theo số lượt đã sửa), hướng dẫn cài đặt/sử dụng/tái lập.
- **Chưa xong** (chi tiết [`REVIEW_RESPONSE.md`](REVIEW_RESPONSE.md)): phỏng vấn sâu và số liệu hiện trạng tại công ty Z; dev duyệt bản vá, thời gian tới merge; đọc tay 54 bản vá (κ); B1 (LLM thật theo bài C); slide bảo vệ.
- **Giới hạn:** lỗi do chính nhóm cài; một model, một ứng dụng web; benchmark perf gọi thẳng hàm lỗi; giấy phép của ứng dụng RealWorld gốc chưa rõ (`NOTICE.md`); module path `gofl` còn là tên tạm.
- **Hướng phát triển:** [`Research/Research_Blueprint.md`](Research/Research_Blueprint.md).

Tệp build (`*.exe`, `*.zip`, `*.vsix`, `bin/`) và `node_modules/` không được theo dõi bởi git.
