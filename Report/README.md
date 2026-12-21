# Report: báo cáo tiểu luận và bài báo khoa học

Báo cáo tiểu luận (tiếng Việt) và bản thảo bài báo (tiếng Anh, arXiv) để chung trong thư mục này.

```
Report/
├── Bao_cao_tieu_luan.docx      báo cáo tiểu luận, bản chỉnh sửa được
├── Bao_cao_tieu_luan.pdf       xuất từ .docx bằng Word (15 trang, 21/12/2026), bản nội dung chính thức
├── Paper/                      bài báo khoa học
│   ├── Manuscript.pdf          bản PDF biên dịch từ LaTeX/
│   ├── LaTeX/                  main.tex, references.bib, e0e1_paired.png: biên dịch độc lập (Overleaf)
│   └── Supplementary/          (xem README bên trong)
└── Tai_lieu_bo_sung/           script dựng báo cáo, hình
    ├── build_report.js         dựng Bao_cao_tieu_luan.docx (Node + thư viện docx)
    ├── e0e1_paired.png         hình so cặp E0/E1
    └── tobe.dot, tobe.png      hình AS-IS/TO-BE (Graphviz)
```

| Tài liệu | Tên | Trạng thái |
|---|---|---|
| Báo cáo tiểu luận | *gofl: định vị lỗi crash và lỗi hiệu năng cho chương trình Go* | 15 trang, đã điền thành viên/MSSV và kết quả pilot (không còn `[NHÓM ĐIỀN]`). **Mục 5.3 RQ3 còn số cũ 1/4 (4 ca), chưa cập nhật kết quả 0/8 đủ 8 ca** |
| Bài báo | *Does Crash Mining Still Help When the Agent Sees Everything?* | `main.tex` là bản port (tiếng Anh) từng mục của báo cáo chính thức (21/12/2026), giữ styling paper; `LaTeX.zip` đóng gói thư mục `LaTeX/` để tải lên Overleaf. `Manuscript.pdf` (12 trang) biên dịch từ `main.tex` ngày 21/12/2026. Còn 3 chỗ `\todo` (URL/DOI repo, giấy phép RealWorld, CRediT); RQ3 dùng số 1/4 như báo cáo. Chưa gửi arXiv (chờ giảng viên rà soát, thông báo mục 2) |

## Biên dịch

Bài báo (cần TeX Live hoặc Overleaf; `natbib`, `plainnat`):

```sh
cd Report/Paper/LaTeX
latexmk -pdf main.tex          # hoặc: pdflatex main && bibtex main && pdflatex main && pdflatex main
cp main.pdf ../Manuscript.pdf
```

Trên Overleaf: tải lên cả thư mục `LaTeX/`. `references.bib` ở đây là bản sao của `Reference/references.bib`, CI kiểm tra hai tệp giống nhau.

Báo cáo tiểu luận: sửa trực tiếp `Bao_cao_tieu_luan.docx` trong Word rồi xuất PDF (File → Save As → PDF). `Tai_lieu_bo_sung/build_report.js` chỉ dựng lại bản nháp gốc (`cd Report/Tai_lieu_bo_sung && npm install docx && node build_report.js` ghi đè `../Bao_cao_tieu_luan.docx`): **đừng chạy nếu đã sửa tay trong Word**.
