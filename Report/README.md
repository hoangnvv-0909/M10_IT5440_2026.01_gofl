# Report: báo cáo tiểu luận và bài báo khoa học

Báo cáo tiểu luận (tiếng Việt) và bản thảo bài báo (tiếng Anh, arXiv) để chung trong thư mục này.

```
Report/
├── Bao_cao_tieu_luan.tex       bản gốc của báo cáo (24/12/2026; pdflatex, gói vntex; hình lấy từ Tai_lieu_bo_sung/)
├── Bao_cao_tieu_luan.pdf       biên dịch từ .tex (22 trang, 24/12/2026), bản nội dung chính thức
├── Paper/                      bài báo khoa học
│   ├── Manuscript.pdf          bản PDF biên dịch từ LaTeX/
│   ├── LaTeX/                  main.tex, references.bib, e0e1_paired.png: biên dịch độc lập (Overleaf)
│   └── Supplementary/          (xem README bên trong)
└── Tai_lieu_bo_sung/           script dựng báo cáo, hình
    ├── build_report.js         script dựng bản nháp Word cũ (Node + thư viện docx), không còn dùng
    ├── e0e1_paired.png         hình so cặp E0/E1
    └── tobe.dot, tobe.png      hình AS-IS/TO-BE (Graphviz)
```

| Tài liệu | Tên | Trạng thái |
|---|---|---|
| Báo cáo tiểu luận | *gofl: định vị lỗi crash và lỗi hiệu năng cho chương trình Go* | 22 trang, RQ3 theo kết quả 0/8 đủ 8 ca, RQ4 theo số lượt đã sửa, có mục đe dọa tính hợp lệ, xác nhận của công ty và khảo sát dev |
| Bài báo | *Does Crash Mining Still Help When the Agent Sees Everything?* | `main.tex` là bản port (tiếng Anh) từng mục của báo cáo chính thức (24/12/2026), giữ styling paper; `LaTeX.zip` đóng gói thư mục `LaTeX/` để tải lên Overleaf. `Manuscript.pdf` (16 trang) biên dịch từ `main.tex` ngày 24/12/2026. RealWorld gốc không có giấy phép. Chưa gửi arXiv (chờ giảng viên rà soát, thông báo mục 2) |

## Biên dịch

Bài báo (cần TeX Live hoặc Overleaf; `natbib`, `plainnat`):

```sh
cd Report/Paper/LaTeX
latexmk -pdf main.tex          # hoặc: pdflatex main && bibtex main && pdflatex main && pdflatex main
cp main.pdf ../Manuscript.pdf
```

Trên Overleaf: tải lên cả thư mục `LaTeX/`. `references.bib` ở đây là bản sao của `Reference/references.bib`, CI kiểm tra hai tệp giống nhau.

`Tai_lieu_bo_sung/build_report.js` chỉ dựng lại bản nháp gốc (`cd Report/Tai_lieu_bo_sung && npm install docx && node build_report.js` tạo `../Bao_cao_tieu_luan.docx`); nội dung đó đã cũ, không dùng để nộp.

Bản LaTeX của báo cáo (TeX Live có `vntex`, hoặc Overleaf: tải lên `Bao_cao_tieu_luan.tex` cùng thư mục `Tai_lieu_bo_sung/`):

```sh
cd Report
pdflatex Bao_cao_tieu_luan && pdflatex Bao_cao_tieu_luan   # chạy 2 lần cho mục lục và số bảng
```

`.tex` là bản gốc: sửa `.tex`, biên dịch lại rồi thay `Bao_cao_tieu_luan.pdf`.
