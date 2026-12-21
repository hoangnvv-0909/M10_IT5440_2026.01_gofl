// Build ../Bao_cao_tieu_luan.docx (Vietnamese course report).
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, ImageRun, LevelFormat, PageBreak, Footer, PageNumber,
  TableOfContents, Header,
} = require("docx");

const FONT = "Times New Roman";
const TEXT_W = 9026; // A4 width 11906 - 2 x 1440 margins

// inline: **bold**, `code`, [[TODO text]] (yellow highlight), *italic*
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[\[[^\]]+\]\]|\*[^*\s][^*]*\*)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else if (t.startsWith("`")) out.push(new TextRun({ text: t.slice(1, -1), font: "Consolas", size: (base.size || 24) - 2, ...base, font: "Consolas" }));
    else if (t.startsWith("[[")) out.push(new TextRun({ text: "[" + t.slice(2, -2) + "]", highlight: "yellow", bold: true, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}
const P = (t, o = {}) => new Paragraph({ children: runs(t, o.run || {}), alignment: o.align || AlignmentType.JUSTIFIED, spacing: { after: 120, line: 300 }, ...(o.para || {}) });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)], pageBreakBefore: false });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const B = (t, lvl = 0) => new Paragraph({ numbering: { reference: "bullets", level: lvl }, children: runs(t), alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 288 } });
const N = (t, ref = "numbers") => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t), alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 288 } });
const CAP = (t) => new Paragraph({ children: runs(t, { size: 21, italics: false }), alignment: AlignmentType.LEFT, spacing: { before: 60, after: 200 } });
const PB = () => new Paragraph({ children: [new PageBreak()] });

const border = { style: BorderStyle.SINGLE, size: 4, color: "A0A0A0" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(rows, widths, opts = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, i) => new TableRow({
      tableHeader: i === 0,
      children: r.map((c, j) => new TableCell({
        borders,
        width: { size: widths[j], type: WidthType.DXA },
        shading: i === 0 ? { fill: "E7EEF7", type: ShadingType.CLEAR, color: "auto" } : undefined,
        margins: { top: 50, bottom: 50, left: 90, right: 90 },
        children: String(c).split("\n").map(line => new Paragraph({
          children: runs(line, { size: opts.size || 20, bold: i === 0 ? true : undefined }),
          alignment: (opts.right || []).includes(j) && i > 0 ? AlignmentType.RIGHT : AlignmentType.LEFT,
        })),
      })),
    })),
  });
}
const IMG = (file, wIn, hIn) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(file), transformation: { width: Math.round(wIn * 96), height: Math.round(hIn * 96) }, altText: { title: file, description: file, name: file } })] });

// ------------------------------------------------------------------ content
const C = [];

// Title page
C.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 120 }, children: [new TextRun({ text: "ĐẠI HỌC BÁCH KHOA HÀ NỘI", bold: true, size: 26 })] }));
C.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "Học phần IT5440 — Nguyên lý và kỹ thuật phân tích chương trình, lớp 2026.01", size: 24 })] }));
C.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: "BÁO CÁO TIỂU LUẬN", bold: true, size: 36 })] }));
C.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [new TextRun({ text: "gofl: định vị lỗi crash và lỗi hiệu năng cho chương trình Go", bold: true, size: 32 })] }));
C.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "Tái hiện bài báo về khai phá crash report + LLM và bài EffiHolmes, mở rộng cho coding agent, và áp dụng tại công ty Z", italics: true, size: 24 })] }));
C.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Nhóm M10", bold: true, size: 26 })] }));
C.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: runs("[[NHÓM ĐIỀN: họ tên, MSSV của từng thành viên; giảng viên hướng dẫn]]") }));
C.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600 }, children: [new TextRun({ text: "Hà Nội, tháng 12/2026", size: 24 })] }));
C.push(PB());

// Abstract
C.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Tóm tắt")] }));
C.push(P("Nhóm xây dựng **gofl**, một công cụ dòng lệnh mã nguồn mở cho Go với hai lệnh: `gofl crash` tái hiện bài báo của Medeiros và cộng sự (2026) về gom nhóm crash report, xếp hạng tệp nghi ngờ và dùng LLM để định vị, sửa lỗi; `gofl perf` tái hiện phần profiling vi sai của EffiHolmes (Yang và cộng sự, 2026) trên pprof. Một extension VS Code sinh prompt cho coding agent và tô màu chỗ công cụ nghi ngờ, chỗ agent nêu và chỗ agent sửa."));
C.push(P("Trên 9 lỗi crash cài sẵn vào một ứng dụng Go nhiều tầng (RealWorld), `gofl crash` đạt file@3 78% (7/9; KTC 95% Wilson 45–94%) so với 67% của baseline đọc frame người dùng đầu tiên; chênh lệch đến từ đúng một ca (McNemar chính xác p = 1,00). Trong thí nghiệm có kiểm soát với agent đọc được toàn bộ mã (9 ca × 3 lần × 2 chế độ = 54 lần chạy, một model), thêm top 3 tệp của crash mining (E1) so với chỉ đưa stack (E0) không đổi tỷ lệ sửa đúng (27/27 cả hai) và không đổi chi phí (chênh cặp −0,0009 USD/lần, KTC 95% bootstrap [−0,0057; +0,0032]). Với `gofl perf` trên 4 lỗi hiệu năng chạy được, hàm cần sửa chỉ nằm trong 5 hotspot đầu ở 1/4 ca (dưới ngưỡng 50% đặt trước) vì hotspot thường rơi vào thư viện hoặc runtime, nhưng hàm đó nằm trên đường gọi được báo cáo ở cả 4/4 ca. Phần áp dụng tại công ty Z mới có 3 ví dụ thăm dò; giao thức pilot và bộ câu hỏi khảo sát đã sẵn sàng."));
C.push(P("**Từ khóa:** định vị lỗi, khai phá crash report, profiling vi sai, coding agent, Go, nghiên cứu tái hiện."));
C.push(H2("Khai báo sử dụng AI"));
C.push(P("Agent sửa lỗi trong thí nghiệm E0/E1 là Claude Code (model `claude-sonnet-5-5`). Trợ lý AI (Claude) đã được dùng để: viết và sửa một phần mã, hợp nhất hai module, viết và mở rộng các script phân tích (`scripts/tables.py`, `scripts/perf_realworld.py`, `scripts/kappa.py`), chạy lại thống kê và soạn bản nháp báo cáo này. Mọi con số trong báo cáo được tính lại từ tệp dữ liệu thô trong repo bằng script đi kèm. [[NHÓM ĐIỀN: phần nào mỗi thành viên tự viết, phần nào dùng AI, ai đã đọc lại toàn bộ]]"));
C.push(PB());

C.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Mục lục")] }));
C.push(new TableOfContents("Mục lục", { hyperlink: true, headingStyleRange: "1-2" }));
C.push(P("(Trong Word: nhấp phải vào mục lục → Update Field để cập nhật số trang.)", { run: { italics: true, size: 20 } }));
C.push(PB());

// 1. Introduction
C.push(H1("1. Giới thiệu"));
C.push(H2("1.1 Bối cảnh tại công ty Z"));
C.push(P("Công ty Z đang viết lại một nền tảng đọc và học tập (LMS) bằng Go và Vue 3. Học sinh, giáo viên và cán bộ quản lý đọc sách, học liệu trên ứng dụng di động; đội vận hành quản lý nội dung và theo dõi kết quả qua trang quản trị. Hệ thống gồm bốn phần: API cho ứng dụng di động (đăng nhập, đọc sách, khảo sát, báo cáo, game hoá, thông báo), trang quản trị, web phụ trợ phục vụ tệp và media, và worker chạy việc định kỳ. Ứng dụng di động phải giữ nguyên hành vi so với bản cũ, nên mỗi lỗi cần được sửa gọn và có kiểm chứng."));
C.push(P("Hai loại sự cố được nhắm tới: **panic** (crash) xuất hiện trong log server, và **lỗi chậm** của endpoint khi dữ liệu lớn lên. [[NHÓM ĐIỀN sau khảo sát (Phụ lục B): số panic mỗi tuần, số nhóm khác nhau, thời gian trung vị từ báo lỗi tới merge, endpoint chậm nhất và p95]]"));
C.push(H2("1.2 Vấn đề và khoảng trống"));
C.push(P("Bài báo C (Medeiros và cộng sự, 2026) cho thấy gom nhóm crash report, xếp hạng tệp nghi ngờ theo kiểu CrashLocator rồi đưa 3 tệp đầu cho LLM giúp định vị 71% (27/38) và sửa đúng 52% (20/38) lỗi crash của hai hệ thống Java doanh nghiệp. EffiHolmes (Yang và cộng sự, 2026) so hai trace ở hai mức tải để tìm hotspot, trích đường gọi tới hotspot và cho LLM chọn chỗ sửa, vượt baseline tốt nhất 4,29 điểm file Acc@3 với GPT-5.1 trên 140 lỗi Python. Hai khoảng trống: (1) chưa có công cụ tương đương cho Go; (2) cả hai bài giả định LLM chỉ thấy một phần mã, trong khi coding agent hiện nay đọc được toàn bộ kho mã, nên chưa rõ tín hiệu của crash mining còn giá trị gì."));
C.push(H2("1.3 Câu hỏi nghiên cứu"));
C.push(table([
  ["RQ", "Câu hỏi", "Chỉ số", "Dữ liệu"],
  ["RQ1\nChuyển giao bài C sang Go", "Gom nhóm 4 mức và xếp hạng IAD×IBF×FF định vị lỗi crash Go chính xác đến đâu so với đọc frame người dùng đầu tiên, và khi nào thì hơn?", "file/func/line Acc@1/3/5; chênh lệch so với baseline, so cặp", "Lớp 2 (W1–W9); log của công ty Z"],
  ["RQ2\nGiá trị cho agent", "Khi coding agent đọc được toàn bộ repo, thêm top 3 tệp (E1) so với chỉ stack (E0), và so với LLM không agent theo bài C (B1), thay đổi tỷ lệ sửa đúng, độ chính xác định vị và chi phí ra sao?", "Tỷ lệ sửa đúng, func@1, USD, số lượt, giây", "E0, E1 (đã chạy), B1 (chưa chạy) trên lớp 2"],
  ["RQ3\nChuyển giao EffiHolmes sang Go", "Profiling vi sai trên pprof, chuẩn hoá theo thao tác, định vị hàm cần sửa của lỗi hiệu năng Go chính xác đến đâu, và mẫu lỗi nào nằm ngoài tầm?", "func Acc@1/5 của hotspot; hàm cần sửa có trên đường gọi; tỷ lệ pipeline; độ ổn định", "WP1–WP8 (4 ca đã chạy); 3–5 ca chậm ở công ty Z"],
  ["RQ4\nTriển khai tại công ty Z", "Khi đưa gofl và extension vào quy trình xử lý sự cố của đội LMS, thời gian tới bản vá được merge, chi phí agent và mức chấp nhận của dev thay đổi thế nào so với quy trình hiện tại?", "Thời gian tới merge, số vòng review, USD/ca, tỷ lệ merge không sửa, Likert", "Pilot 2–3 tuần (chưa chạy)"],
], [1300, 3900, 2000, 1826]));
C.push(CAP("Bảng 1. Bốn câu hỏi nghiên cứu, dùng thống nhất trong báo cáo, README và slide."));
C.push(H2("1.4 Đóng góp"));
C.push(table([
  ["Mã", "Đóng góp", "RQ", "Bằng chứng"],
  ["C1", "gofl: công cụ mã nguồn mở cho Go gộp crash mining và profiling vi sai trong một binary, kèm extension VS Code hiển thị chỗ công cụ nghi ngờ, chỗ agent nêu và chỗ agent sửa", "RQ1, RQ3", "Mã; 25 gói Go có test đều đạt; 46 test extension; docs/CONTRACT.md"],
  ["C2", "Tái hiện bài C và EffiHolmes trên Go, với benchmark có đáp án (13 + 9 lỗi crash, 8 lỗi hiệu năng), workspace chống lộ đáp án và ngưỡng đặt trước khi đo", "RQ1, RQ3", "Bảng 4, Bảng 7; THRESHOLDS.md"],
  ["C3", "Bằng chứng có lặp rằng khi agent đọc được toàn repo, top 3 tệp của crash mining không tăng tỷ lệ sửa đúng và không giảm chi phí vượt mức nhiễu", "RQ2", "54 lần chạy E0/E1; Bảng 5"],
  ["C4", "Bài học triển khai tại một hệ thống LMS viết bằng Go", "RQ4", "[[chưa có: cần pilot]]"],
], [600, 5200, 1000, 2226]));
C.push(CAP("Bảng 2. Đóng góp và bằng chứng. C4 chỉ được khẳng định sau khi có dữ liệu pilot."));

// 2. Related work
C.push(H1("2. Công trình liên quan"));
C.push(H2("2.1 Cách tìm tài liệu"));
C.push(P("Bộ từ khóa chia theo năm mảng: crash (crash report mining, crash deduplication, stack trace clustering), định vị (fault localization, LLM-based fault localization), sửa lỗi (automated program repair, LLM agent, SWE-bench), hiệu năng (performance bug, differential profiling, pprof) và bối cảnh (Go, Golang, panic, industrial case study). Chuỗi truy vấn chính:"));
C.push(P("`(\"crash report\" OR \"stack trace\" OR \"performance bug\" OR inefficien*) AND (\"fault localization\" OR \"bug localization\" OR \"program repair\") AND (LLM OR \"large language model\" OR agent)`"));
C.push(P("cộng thêm `AND (Go OR Golang)` cho truy vấn về Go và một truy vấn riêng về triển khai công nghiệp. Nhật ký tìm theo cơ sở dữ liệu, ngày và số kết quả nằm trong `Reference/Literature_Review/related_work.md`. [[NHÓM ĐIỀN: chạy truy vấn trên Scopus, IEEE Xplore, ACM DL, arXiv; ghi ngày, số kết quả, số bài giữ lại sau đọc tóm tắt và toàn văn]]. Tiêu chí chọn: bài định vị hoặc sửa lỗi crash/hiệu năng, hoặc dùng LLM/agent cho việc đó, có đánh giá thực nghiệm. Danh mục 21 mục trong `Reference/references.bib` đã được đối chiếu với Crossref (tên, tác giả, năm, trang, không bài nào bị rút)."));
C.push(H2("2.2 Bốn mảng"));
C.push(P("Lưu ý: ngoài ba bài trong thư mục `Reference/Literature_Review/papers/`, mô tả dưới đây dựa trên tóm tắt; nhóm chưa đọc toàn văn. [[NHÓM: đọc toàn văn trước khi nộp]]", { run: { italics: true } }));
C.push(P("**Khai phá crash report.** CrashLocator (Wu và cộng sự, ISSTA 2014) xếp hạng hàm nghi ngờ từ stack trace theo khoảng cách tới crash point, tần suất và độ đặc trưng; đây là nguồn của IAD, IBF và FF. ReBucket (Dang và cộng sự, ICSE 2012) và Campbell và cộng sự (MSR 2016) gom nhóm crash trùng lặp theo độ giống call stack. Bài C ghép các bước này với LLM. *Khoảng trống:* chưa có công cụ cho panic của Go → RQ1."));
C.push(P("**Định vị và sửa lỗi bằng LLM và agent.** AutoFL (Kang và cộng sự, FSE 2024) để LLM tự duyệt mã và giải thích vị trí lỗi; Agentless (Xia và cộng sự, 2024) và AutoCodeRover (Zhang và cộng sự, ISSTA 2024) định vị rồi sửa ở cấp kho mã; SWE-bench (Jimenez và cộng sự, ICLR 2024) là bộ đánh giá chuẩn. *Khoảng trống:* chưa rõ crash mining còn giúp gì khi agent đã thấy toàn bộ mã → RQ2."));
C.push(P("**Lỗi hiệu năng và profiling.** Jin và cộng sự (PLDI 2012) phân loại lỗi hiệu năng thực tế; Song và Lu (OOPSLA 2014) dùng statistical debugging cho lỗi hiệu năng. EffiHolmes dùng trace vi sai, đường gọi và LLM. PerfInsights của Uber (blog kỹ thuật, 2025) lọc hàm nóng từ CPU profile, bỏ hàm của thư viện mã nguồn mở và runtime, rồi cho LLM tìm mẫu chống hiệu năng trong Go. *Khoảng trống:* chưa có bản profiling vi sai công khai cho Go trên pprof → RQ3."));
C.push(P("**Lỗi trong Go và triển khai trong doanh nghiệp.** Tu và cộng sự (ASPLOS 2019) và GoBench (Yuan và cộng sự, CGO 2021) là nguồn lỗi Go thật cho lớp đánh giá tiếp theo. Kochhar và cộng sự (ISSTA 2016) khảo sát kỳ vọng của người làm phần mềm với công cụ định vị lỗi; SapFix (Marginean và cộng sự, ICSE-SEIP 2019) và Getafix (Bader và cộng sự, OOPSLA 2019) là hai hệ thống sửa lỗi tự động chạy tại Meta, có người duyệt trước khi merge; Runeson và Höst (EMSE 2009) hướng dẫn case study công nghiệp. *Khoảng trống:* thiếu số liệu triển khai cho một đội Go nhỏ → RQ4. Bài SemLoc (Yang và cộng sự, 2026) trong `Reference/Literature_Review/papers/` không được tái hiện; nhóm giữ làm hướng cho lỗi không có stack trace."));

// 3. Methodology
C.push(H1("3. Phương pháp luận nghiên cứu"));
C.push(H2("3.1 Triết lý khoa học"));
C.push(P("**Hậu thực chứng (post-positivism) cho RQ1–RQ3.** Kết quả đo được nhưng có sai số và thiên lệch, nên mỗi kết luận đi kèm cỡ mẫu, khoảng tin cậy, độ dao động giữa các lần chạy và điều kiện áp dụng. Với 9 ca, một ca bằng 11 điểm phần trăm; nhóm gọi mọi so sánh trên lớp 2 là bằng chứng sơ bộ."));
C.push(P("**Khoa học tái hiện.** Nhóm phân biệt *reproduction* (cùng phương pháp, dữ liệu và ngôn ngữ khác: chuyển bài C và EffiHolmes từ Java/Python sang Go) với *mở rộng* (thí nghiệm E0/E1). Mỗi điểm lệch có chủ đích so với bài gốc được ghi và giải thích (mục 4.4)."));
C.push(P("**Kiểm chứng và bác bỏ được (Popper), đăng ký trước.** `docs/THRESHOLDS.md` ghi ngưỡng go/no-go và quy tắc quyết định trước khi đo, kèm điều khoản \"không đạt thì vẫn phát hành, ghi nhãn experimental, không làm tròn\". Với `gofl perf`, giao thức đo và chỉ số chính được viết vào `results/perf_realworld/PROTOCOL.md` trước khi chạy. Phân tích nghĩ ra sau khi xem số được gắn nhãn **thăm dò** và không dùng cho ngưỡng."));
C.push(P("**Design Science Research (Hevner và cộng sự, 2004) cho công cụ.** Vấn đề (dev mất thời gian định vị crash, lỗi chậm khó tìm) → thiết kế (gofl, extension) → trình diễn trên benchmark có đáp án → đánh giá tại công ty Z → truyền đạt (báo cáo, bản thảo arXiv, repo)."));
C.push(P("**Thực dụng và tam giác hoá cho RQ4.** Số đo định lượng (thời gian, chi phí, tỷ lệ merge) được giải thích bằng đọc tay bản vá và phỏng vấn dev; dữ liệu định tính giải thích số chứ không thay số."));
C.push(H2("3.2 Thiết kế nghiên cứu"));
C.push(P("Benchmark có hai lớp: **lớp 1** `goflsample` gồm 13 lỗi crash cài sẵn ở mức đơn vị, chỉ dùng khi phát triển; **lớp 2** `goflrealworld` là ứng dụng RealWorld (Conduit API) nhiều tầng (router → middleware JWT → handler → service → repository → SQLite) với 9 lỗi crash W1–W9 và 8 lỗi hiệu năng WP1–WP8, mỗi lỗi ghi điều làm nó khó (lỗi ngoài stack, nhiều entry point, goroutine nền, hotspot trong thư viện). Lưu ý: W1–W9 là **lỗi cài sẵn vào ứng dụng thật**, không phải lỗi thật; THRESHOLDS yêu cầu 10–20 lỗi thật từ commit sửa lỗi, nên đây là một lệch so với kế hoạch."));
C.push(P("Bốn nhánh so sánh cho crash: **B0** baseline đọc frame người dùng đầu tiên; **B1** tái hiện bài C (xếp hạng → LLM, 4 cấu hình prompt × 5 lần, đúng khi ≥ 3/5); **E0** agent nhận crash, stack và lệnh tái hiện; **E1** như E0 cộng top 3 tệp của xếp hạng. E0 và E1 dùng cùng một template, E0 chỉ bỏ mục top 3, nên E1 − E0 đo đúng giá trị của top 3."));
C.push(H2("3.3 Ma trận đo lường"));
C.push(table([
  ["Chỉ số", "Định nghĩa", "RQ", "Phân tích"],
  ["file/func/line Acc@k", "Đáp án nằm trong k kết quả đầu", "RQ1, RQ3", "Tỷ lệ kèm KTC Wilson; so cặp với baseline bằng McNemar chính xác"],
  ["Tỷ lệ pipeline", "Ca chạy tới kết quả xếp hạng", "RQ1, RQ3", "So ngưỡng 70%"],
  ["Tỷ lệ sửa đúng", "Hết crash, test khác pass, không sửa test, sửa đúng hàm gốc; cộng đọc tay", "RQ2", "≥ 2/3 lần mỗi ca; κ giữa 2 người đọc"],
  ["Chi phí agent", "USD, số lượt, giây, token mỗi lần", "RQ2, RQ4", "So cặp theo ca (Wilcoxon, bootstrap theo ca); độ lệch chuẩn trong cùng ca làm mốc nhiễu"],
  ["Hàm cần sửa trên đường gọi", "Đáp án là một khung của đường gọi tới hotspot", "RQ3", "Chỉ số phụ, đặt trước"],
  ["Hiệu quả tại công ty Z", "Thời gian tới merge, số vòng review, tỷ lệ merge không sửa, Likert", "RQ4", "Trước/sau, mô tả"],
], [2000, 3100, 1000, 2926]));
C.push(CAP("Bảng 3. Ma trận đo lường hai tầng (benchmark và công ty Z)."));

// 4. Tool
C.push(H1("4. Công cụ gofl"));
C.push(H2("4.1 Kiến trúc"));
C.push(P("Từ bản này, `gofl` là **một module Go (Go 1.26), một binary** trong `plan_crash/crash_repro`: `gofl crash` cho bài C, `gofl perf` (cùng các bước `preflight`, `profile`, `compute`, `diagnostics`) cho bài E, mã của nhóm E nằm trong `internal/perfcli`, `internal/perfreport` và các gói `diffprof`, `pprofread`, `benchrun`… Mỗi lệnh có mã thoát, mã lỗi và hợp đồng đầu ra (`docs/CONTRACT.md`). Extension VS Code gọi cùng binary, sinh prompt E0/E1 cho agent và tô màu: cam là hàm gofl nghi ngờ, xanh dương là chỗ agent nêu trong `gofl-localize.json`, xanh lá và đỏ là dòng agent thêm và xoá."));
C.push(H2("4.2 gofl crash (bài C)"));
C.push(N("**Thu crash:** chạy `go test -json`, đọc `-log` hoặc stdin; cắt từng khối từ `panic:`/`fatal error:` tới hết stack."));
C.push(N("**Parse và chuẩn hoá:** tách exception và frame; bỏ frame của cơ chế panic; bỏ địa chỉ, đối số, số goroutine, hậu tố generic; đường dẫn tương đối."));
C.push(N("**Gom nhóm 4 mức** bằng union-find: L1 stack y hệt, L2 giống sau chuẩn hoá, L3 stack này chứa liên tiếp stack kia, L4 cùng tệp ở crash point."));
C.push(N("**Xếp hạng:** điểm tệp = IAD × IBF × FF (theo CrashLocator); trong tệp, hàm xếp theo trọng số share/(1+khoảng cách)."));
C.push(N("**LLM** (mặc định tắt), **xuất** Markdown/JSON/SARIF, **kiểm chứng** bằng `goflbench`."));
C.push(H2("4.3 gofl perf (bài E)"));
C.push(P("Chạy benchmark ở hai kích thước (hoặc nhận hai pprof có sẵn) → tính Δself và NDC cho từng hàm, chọn top-k hotspot → tìm đường gọi từ điểm vào tới hotspot → báo cáo; `diagnostics.json` không chứa tên hàm nên luôn an toàn để gửi ra ngoài. Ở chế độ benchmark, xếp hạng mặc định theo **giây mỗi thao tác** (perop), vì Go chạy mỗi kích thước khoảng một giây nên tổng giây thô của hai profile gần bằng nhau và Δ thô chủ yếu là nhiễu."));
C.push(H2("4.4 Lệch có chủ đích so với bài gốc"));
C.push(table([
  ["Điểm", "Bài gốc", "gofl", "Lý do"],
  ["Thứ tự hàm trong tệp", "Theo tần suất (bài C)", "share/(1+khoảng cách)", "Hoãn sửa (DECISIONS #9); số B1 phải ghi chú"],
  ["LLM nhận gì", "3 tệp top + stack, viết patch", "Agent full scope, tự đọc mã", "Điều kiện thực tế của công ty Z"],
  ["Chấm sửa lỗi", "Chấm tay", "Tự động 3 điều kiện + sửa đúng hàm", "Có test; tái lập được"],
  ["Ngôn ngữ, trace", "Python, VizTracer (EffiHolmes)", "Go, pprof (lấy mẫu CPU)", "pprof đã có stack từ gốc tới lá"],
  ["Xếp hạng hotspot", "Giây thô", "Giây mỗi thao tác (perop)", "Δ thô không ổn định ở chế độ benchmark"],
  ["Bộ lọc", "Bỏ khung của công cụ đo", "Bỏ runtime.*, testing.*", "Hệ quả: chi phí cấp phát và GC không vào Δ (xem RQ3)"],
], [1800, 2300, 2400, 2526]));
C.push(CAP("Bảng 4. Các điểm lệch so với bài C và EffiHolmes."));
C.push(H2("4.5 Kiểm thử và sửa lỗi trong lần hoàn thiện này"));
C.push(B("Hợp nhất hai module `gofl` (PR #4; trước đó `gofl perf` trong `crash_repro` vẫn trả `not implemented`, còn `gofl-run` là module riêng với Go 1.26). Sau hợp nhất và các bản sửa dưới đây: `go vet` và `gofmt` sạch, **25 gói có test đều đạt**, 46 test của extension đạt."));
C.push(B("**CI chưa từng chạy:** tệp workflow nằm trong `plan_crash/crash_repro/.github/`, nơi GitHub không đọc. Đã chuyển lên `.github/workflows/ci.yml` ở gốc repo, Go 1.26, thêm test extension."));
C.push(B("**Lỗi C9 của lớp 1 đã bị sửa mất trong mã được commit:** `testdata/goflsample/crash/hard.go` dòng 57 mang đúng bản vá mà agent viết ở lần chạy thử, mất thẻ `BUG:C9`, nên C9 không còn crash và test `benchcheck` thất bại. Đã khôi phục; chạy lại `goflbench` trên lớp 1 cho bảng Acc@k khớp từng số với `results/goflsample_nollm.txt`."));
C.push(B("`agentrun` không nhận dấu `\\` trong `gofl-localize.json` khi chạy trên Linux (test `TestReadLocalize` thất bại); đã sửa để chấm đúng bất kể hệ điều hành."));

// 5. Results
C.push(H1("5. Kết quả"));
C.push(P("Mọi bảng dưới đây được dựng lại bằng `python3 scripts/tables.py` từ `results/`, không gọi model. Tệp đầu ra: `results/tables.md`."));
C.push(H2("5.1 RQ1 — Xếp hạng crash trên Go"));
C.push(table([
  ["Cấu hình", "file@1", "file@3", "func@1", "func@3", "line@1"],
  ["gofl crash (không LLM)", "6/9 = 67%\n[35–88]", "7/9 = 78%\n[45–94]", "5/9 = 56%\n[27–81]", "6/9 = 67%\n[35–88]", "4/9 = 44%"],
  ["Baseline: frame người dùng đầu tiên", "6/9 = 67%", "6/9 = 67%\n[35–88]", "5/9 = 56%", "5/9 = 56%", "4/9 = 44%"],
], [2826, 1240, 1240, 1240, 1240, 1240], { right: [1, 2, 3, 4, 5] }));
C.push(CAP("Bảng 5. Lớp 2, 9 lỗi cài sẵn W1–W9, pipeline 9/9. Trong ngoặc: KTC 95% Wilson. Lớp 1 (13 ca, chỉ dùng khi phát triển): file@3 13/13 cả hai, func@3 11/13 so với 10/13."));
C.push(P("So với ngưỡng đặt trước: file@3 ≥ 60% **đạt** (78%); hơn baseline ≥ 10 điểm **đạt về số** (+11 điểm) nhưng chỉ nhờ một ca: xếp hạng đúng mà baseline sai ở 1 ca, ngược lại 0 ca, McNemar chính xác p = 1,00. Khoảng tin cậy của hai cấu hình chồng nhau gần như hoàn toàn."));
C.push(P("**Phân tích thăm dò (sau khi xem số).** Ca duy nhất tạo ra chênh lệch là **W7**, không phải W2 hay W8 như các tài liệu trước ghi. W7 chỉ có một stack; frame đầu là hàm trợ giúp chung `utils.Must`, còn lỗi ở hàm gọi nó (`CommentHandler.DeleteComment`, frame thứ hai). Với một stack đơn, thứ tự xếp hạng trùng thứ tự frame, nên lợi thế đến từ việc xếp hạng trả về 3 tệp trong khi baseline chỉ trả về 1 tệp, không đến từ gom nhóm. Một baseline công bằng hơn, \"3 tệp dự án đầu tiên theo thứ tự frame\" đọc thẳng từ stack đại diện, đạt file@3 **7/9, bằng đúng xếp hạng** (`results/tables.md`). W8 (4 stack, một nguyên nhân) là ca duy nhất gom nhóm có tác dụng, nhưng lỗi nằm ngoài mọi stack nên cả hai cấu hình đều sai. Cần thu thêm ca có nhiều crash cùng nguyên nhân để kiểm tra giá trị của gom nhóm."));
C.push(P("**Trả lời RQ1.** Trên 9 lỗi cài sẵn, xếp hạng của gofl đạt file@3 78% so với 67% của baseline một tệp; chênh lệch là một ca và có thể giải thích bằng việc trả về nhiều tệp hơn. Chưa có bằng chứng rằng gom nhóm và xếp hạng giúp hơn việc đọc vài frame đầu với panic của Go; cần ca có nhiều stack cùng nguyên nhân để kiểm tra."));

C.push(H2("5.2 RQ2 — Giá trị của top 3 tệp cho agent"));
C.push(P("Thiết lập: lớp 2, 9 ca × 3 lần × 2 chế độ = 54 lần chạy, model `claude-sonnet-5-5` cố định, workspace đã xoá thẻ `BUG:` và `bugs.json`, trần 2 USD mỗi lần."));
C.push(table([
  ["Chỉ số", "E0 (stack)", "E1 (+ top 3)", "E1 − E0, cặp theo ca", "KTC 95% bootstrap", "Wilcoxon p", "Nhiễu (SD gộp trong ca)"],
  ["Sửa đúng (lần)", "27/27", "27/27", "0", "—", "—", "—"],
  ["func@1 đúng (lần)", "26/27", "27/27", "+1 lần", "—", "—", "—"],
  ["Chi phí (USD/lần)", "0,0972", "0,0963", "−0,0009", "[−0,0057; +0,0032]", "1,00", "0,0067"],
  ["Số lượt", "8,19", "8,00", "−0,19", "[−0,85; +0,37]", "0,81", "1,04"],
  ["Thời gian (giây)", "33,7", "30,5", "−3,1", "[−5,2; −1,2]", "0,02", "4,4"],
], [1700, 1000, 1050, 1350, 1700, 1000, 1226], { right: [1, 2, 3, 5, 6] }));
C.push(CAP("Bảng 6. E0 và E1 (nguồn: `results/tables.md`). Chênh cặp: trung bình 3 lần mỗi ca, rồi trung bình 9 hiệu theo ca. Bootstrap 10.000 lần lấy lại theo ca. Nhiễu: độ lệch chuẩn gộp giữa các lần chạy của cùng ca và chế độ."));
C.push(IMG("e0e1_paired.png", 6.27, 6.27 * 1051 / 2867));
C.push(CAP("Hình 1. Chi phí (a) và thời gian (b) của từng lần chạy agent theo ca. Điểm nhỏ: từng lần; điểm lớn: trung bình 3 lần; đường xám nối E0 và E1 của cùng ca. E1 rẻ hơn ở 3/9 ca, đắt hơn ở 6/9 ca; nhanh hơn ở 7/9 ca."));
C.push(P("Chi phí: chênh lệch trung bình bằng khoảng 1/7 mức nhiễu giữa các lần chạy trong cùng ca (tỷ số 0,14), và khoảng tin cậy chứa 0. Thời gian: E1 nhanh hơn ở 7/9 ca (Wilcoxon p = 0,02); năm chỉ số được kiểm định nên ngưỡng Bonferroni là p < 0,01, và kết quả này không đạt. Các kiểm định này không được đăng ký trước nên là thăm dò. Thời gian đo bằng đồng hồ tường, gồm cả độ trễ API, nên nhóm coi đây là tín hiệu cần kiểm tra lại, không phải kết luận."));
C.push(P("**Hiệu ứng trần.** Cả hai chế độ đều sửa đúng mọi ca, nên thí nghiệm không phân biệt được hai chế độ về độ chính xác. Cần ca khó hơn (lỗi thật từ GoBench hoặc từ commit sửa lỗi), model yếu hơn hoặc giới hạn số lượt."));
C.push(P("**Điều kiện chạy không đồng nhất (phát hiện khi tính lại).** Ở 5/54 lần chạy (W1_E0_2, W1_E0_3, W1_E1_1, W6_E0_1, W7_E0_2), agent bị từ chối quyền dùng Bash/PowerShell nên không tự chạy được test; các lần này vẫn được tính sửa đúng vì bước kiểm chứng chạy sau. Bốn trong năm lần thuộc E0. Lần chạy lại cần cố định quyền của agent."));
C.push(P("**Đọc tay bản vá:** chưa làm. Mẫu chấm cho 2 người đọc độc lập (108 dòng) và script tính κ đã có (`results/patch_review.csv`, `scripts/kappa.py`). Ca nên đọc trước: W9_E0_1, nơi agent sửa 3 hàm và thêm hàm mới."));
C.push(P("**B1 (tái hiện bài C có LLM):** chưa chạy vì cần API key và hạn mức chi tiêu do nhóm quyết định (DECISIONS #5). Lệnh: `goflbench -dir testdata/goflrealworld -llm api -configs all` với biến `GOFL_LLM_*`. [[NHÓM CHẠY: 4 cấu hình × 5 lần, lưu model ID, ngày, câu trả lời thô, chi phí; so với 71%/52% của bài C]]"));
C.push(P("**Trả lời RQ2.** Với agent đọc được toàn repo, E0 và E1 đều sửa đúng 27/27 lần; chi phí trung bình 0,097 và 0,096 USD/lần, chênh cặp −0,0009 USD với khoảng tin cậy chứa 0. Chưa phát hiện được lợi ích của top 3 tệp về độ chính xác hay chi phí; thời gian có xu hướng giảm khoảng 3 giây nhưng không đạt ngưỡng Bonferroni."));

C.push(H2("5.3 RQ3 — Profiling vi sai trên Go"));
C.push(P("Giao thức (viết trước khi chạy vòng đầu, `results/perf_realworld_round0/PROTOCOL.md`): mỗi ca 3 lần, mặc định `-rank-by perop -topk 5`; chỉ số chính là **hotspot func Acc@k** (hàm cần sửa trong k hotspot đầu), chỉ số phụ là **hàm cần sửa nằm trên đường gọi**; một ca tính đúng khi đúng ở ≥ 2/3 lần. Số chính lấy từ lần đo bằng `scripts/perf_realworld.py` (Go 1.26.3, Linux amd64, 2 vCPU); điều kiện đo ở `results/perf_realworld/NOTE.md`."));
C.push(table([
  ["Ca", "Mẫu lỗi", "Pipeline", "Hotspot hạng 1 (phổ biến nhất)", "Hotspot@5", "Trên đường gọi"],
  ["WP1 NormalizeTags", "dedup bậc hai (slices.Contains)", "3/3", "slices.Index (thư viện chuẩn)", "0/3", "3/3"],
  ["WP2 GenerateSlug", "biên dịch regexp mỗi lần gọi", "3/3", "regexp/syntax (thư viện chuẩn)", "0/3", "3/3"],
  ["WP7 StripTags", "nối chuỗi += trong vòng lặp", "2/3", "StripTags; 1 lần NO_POSITIVE_DELTA", "2/3", "2/3"],
  ["WP8 HashPassword", "bcrypt cost 14 thay vì 10", "3/3", "blowfish.encryptBlock (x/crypto)", "0/3", "3/3"],
  ["WP3–WP6", "N+1 query, mất index, lọc trong Go", "—", "chưa chạy: cần modernc.org/sqlite, bị chặn mạng trong môi trường đo", "—", "—"],
], [1700, 2000, 900, 2526, 900, 1000], { right: [2, 4, 5] }));
C.push(CAP("Bảng 7. gofl perf trên lớp 2 (nguồn: `results/tables.md`, mục 3). WP8 không tăng theo kích thước nên dùng chế độ 2 pprof: base = BenchmarkHashPasswordDefaultCost, scaled = BenchmarkHashPassword (theo README của benchmark)."));
C.push(P("Theo chỉ số chính: **1/4 ca = 25%** (KTC 95% Wilson 5–70%), dưới ngưỡng func Acc@5 ≥ 50%; theo quy tắc của THRESHOLDS, `gofl perf` phát hành với nhãn **experimental** kèm con số này. Theo chỉ số phụ: **4/4 ca** (KTC 51–100%). Vòng đo đầu (vòng 0, cùng công cụ và kích thước) cho hotspot Acc@5 = 0/4, vì WP7 chỉ ra kết quả ở 1/3 lần; hai vòng chỉ khác nhau ở WP7, nên WP7 **không ổn định** với bộ lọc mặc định."));
C.push(P("Lý do: hotspot vi sai là nơi thời gian *tăng*, thường nằm trong thư viện chuẩn (WP1, WP2), thư viện ngoài (WP8) hoặc runtime (WP7); hàm cần sửa là hàm của dự án *gọi* vào đó. Đây đúng là lý do EffiHolmes trích đường gọi rồi để LLM chọn chỗ sửa, và lý do PerfInsights lọc bỏ hàm thư viện và runtime. WP7 lộ ra hệ quả của bộ lọc mặc định: thời gian nằm ở `runtime.concatstrings`, `memmove`, GC, bị loại khỏi Δ, nên có lần không còn hàm nào tăng (`NO_POSITIVE_DELTA`)."));
C.push(P("**Thăm dò ở vòng 0 (sau khi xem số).** (1) Chạy WP7 với `-attribute-runtime` (tính thời gian runtime cho hàm gọi): 3/3 lần pipeline chạy, `StripTags` đứng hạng 1 cả 3 lần. (2) Lấy \"khung của dự án gần lá nhất trên đường gọi đầu tiên\" làm câu trả lời: đúng 3/4 ca theo cấu hình mặc định, 4/4 nếu WP7 dùng `-attribute-runtime`. Đề xuất cho bản sau: bật `-attribute-runtime` mặc định và báo thêm \"hàm dự án gần nhất\" cạnh mỗi hotspot, rồi đo lại theo một giao thức mới đặt trước."));
C.push(P("**Trả lời RQ3.** Profiling vi sai trên pprof tìm đúng *vùng* chậm (hàm cần sửa nằm trên đường gọi ở 4/4 ca) nhưng hiếm khi chỉ thẳng ra hàm cần sửa (1/4 trong 5 hotspot đầu), vì hotspot nằm ở thư viện hoặc runtime. Mẫu \"chi phí cố định\" (WP8) chỉ đo được khi có cấu hình đối chứng. Các lỗi có cơ sở dữ liệu (WP3–WP6) chưa đo."));

C.push(H2("5.4 RQ4 — Áp dụng tại công ty Z"));
C.push(P("**Hiện có: 3 ví dụ thăm dò** (slide Week2): mỗi chế độ chạy một lần, không ghi model, thời gian thực gồm cả thời gian người duyệt lệnh, không có prompt, log hay diff lưu lại. Tổng chi phí 3 ví dụ: E0 0,3856 USD, E1 0,3175 USD. Ba lần chạy đơn lẻ không phân biệt được hiệu ứng với nhiễu: trong thí nghiệm có kiểm soát, chi phí của cùng một ca và chế độ dao động gần 0,03 USD giữa 3 lần chạy (W9 E0: 0,096–0,125 USD; W1 E0: 0,096–0,123 USD). Vì vậy nhóm **không** rút kết luận \"E1 rẻ hơn\" từ ba ví dụ này."));
C.push(IMG("tobe.png", 3.6, 3.6 * 1502 / 1140));
C.push(CAP("Hình 2. Quy trình xử lý panic hiện nay (AS-IS, cần xác nhận với đội LMS) và quy trình đề xuất với gofl (TO-BE). Ô vàng là điểm có người quyết định."));
C.push(P("**Kế hoạch pilot** (chi tiết ở Phụ lục C và `Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md`): 2–3 tuần, thu mọi panic trong log và chạy `gofl crash -log` hằng ngày; mỗi nhóm crash chạy cả E0 và E1 trên hai bản sao repo, mỗi chế độ 3 lần, cùng model; dev review mù chế độ; lưu dữ liệu thô đã ẩn danh; 3–5 endpoint chậm cho `gofl perf` với đo trước/sau; biên bản xác nhận của trưởng nhóm kỹ thuật."));
C.push(P("[[NHÓM ĐIỀN sau pilot: bảng số liệu; ý kiến dev; trả lời RQ4. Nếu không được chạy trên mã thật: ghi rõ \"đánh giá trên benchmark, mô phỏng quy trình của công ty Z\"]]"));

// 6. Discussion and threats
C.push(H1("6. Thảo luận và các mối đe doạ tính hợp lệ"));
C.push(H2("6.1 Thảo luận"));
C.push(P("Hai kết quả âm tính nhất quán với nhau: khi người dùng cuối của thông tin là một agent đọc được toàn bộ mã, tín hiệu định vị thô (top 3 tệp, top 5 hotspot) ít giá trị thêm, vì agent tự lần theo stack hoặc đường gọi. Giá trị còn lại của crash mining nằm ở **triage hàng loạt** (gom 143 panic trong log thành vài nhóm, chọn nhóm nào giao cho agent) và ở **chi phí** khi dùng model nhỏ hơn; cả hai chưa được đo. Với lỗi hiệu năng, đường gọi là phần hữu ích của đầu ra, không phải danh sách hotspot."));
C.push(H2("6.2 Các mối đe doạ"));
C.push(B("**Tính hợp lệ nội tại:** lỗi được cài bởi chính tác giả công cụ; comment trong mã của RealWorld có thể gợi ý ý đồ; 5/54 lần chạy agent bị từ chối quyền chạy lệnh; mã lớp 1 từng bị lẫn bản vá (đã sửa, nhưng cho thấy quy trình quản lý benchmark cần chặt hơn)."));
C.push(B("**Tính hợp lệ cấu trúc:** \"sửa đúng hàm\" chưa đủ để nói bản vá đúng ngữ nghĩa; chưa đọc tay. Baseline một tệp yếu hơn danh sách 3 tệp (mục 5.1). Chỉ số chính của RQ3 đo hotspot trong khi EffiHolmes dùng đường gọi."));
C.push(B("**Tính hợp lệ ngoại tại:** một model, một ứng dụng web, 9 + 4 ca; RealWorld công khai có thể nằm trong dữ liệu huấn luyện; SQLite thuần Go đưa thời gian DB vào CPU profile, khác với Postgres qua mạng."));
C.push(B("**Độ tin cậy:** chi phí và thời gian dao động giữa các lần chạy; đã báo SD trong ca và khoảng tin cậy. Mọi bảng tái lập được bằng `scripts/tables.py`; số đo perf tái lập bằng `scripts/perf_realworld.py`; WP7 cho kết quả khác nhau giữa hai vòng đo."));
C.push(B("**Giấy phép:** repo RealWorld gốc không có tệp LICENSE (đã ghi trong NOTICE); muốn công bố benchmark cần xin phép tác giả hoặc đổi ứng dụng."));

// 7. Conclusion
C.push(H1("7. Kết luận và việc tiếp theo"));
C.push(P("**RQ1:** xếp hạng crash trên Go đạt file@3 78% trên 9 lỗi cài sẵn, hơn baseline một ca, và lợi thế đó có thể chỉ do trả về nhiều tệp hơn. **RQ2:** với agent full scope, top 3 tệp không đổi tỷ lệ sửa đúng (27/27 cả hai) và không đổi chi phí ngoài mức nhiễu. **RQ3:** profiling vi sai cho Go tìm đúng vùng chậm nhưng hotspot thường rơi vào thư viện, nên func Acc@5 = 1/4, dưới ngưỡng 50%; hàm cần sửa nằm trên đường gọi ở 4/4 ca. **RQ4:** chưa có dữ liệu ngoài 3 ví dụ thăm dò."));
C.push(P("Việc còn lại, theo thứ tự ưu tiên: (1) pilot tại công ty Z và khảo sát hiện trạng; (2) chạy B1; (3) đọc tay 54 bản vá với 2 người và tính κ; (4) chạy WP3–WP6 và thêm ca khó (lớp 3) để thoát hiệu ứng trần; (5) thêm baseline \"3 tệp đầu theo frame\" và chỉ số \"hàm dự án gần nhất\" theo giao thức mới đặt trước."));

// Appendices
C.push(PB());
C.push(H1("Phụ lục A. Đóng góp của thành viên (CRediT)"));
C.push(table([
  ["Thành viên", "Vai trò CRediT", "Phần việc cụ thể"],
  ["Giang (Team C)", "Software, Validation, Data curation", "crashsig (parse, chuẩn hoá, gom chữ ký), stack C1–C13, khung extension"],
  ["Thế Hoàng (Team C)", "Conceptualization, Methodology, Software, Formal analysis", "Tích hợp: CLI, hợp đồng, ngưỡng, benchmark, goflbench, hợp nhất module, CI, script bảng số"],
  ["Việt Hoàng (Team C)", "Software, Investigation, Formal analysis", "crashrank, llm, logprofile, runner; prompt và chạy agent E0/E1; hoàn thiện extension"],
  ["Hưng (Team E)", "Software", "Bước profile, preflight, diagnostics, gói chạy"],
  ["Long (Team E)", "Software", "Bước compute (Δself, NDC, perop)"],
  ["Đức Anh (Team E)", "Software", "Bước paths (đường gọi)"],
  ["Hiếu (Team E)", "Software", "Bước report"],
], [2200, 2600, 4226]));
C.push(CAP("Chốt ngày 14/12/2026 (DECISIONS #7); chi tiết theo gói mã trong `CONTRIBUTIONS.md`."));
C.push(H1("Phụ lục B. Khảo sát hiện trạng và phiếu sau pilot"));
C.push(P("Bộ câu hỏi phỏng vấn bán cấu trúc 12 câu (vai trò; crash hiện nay; lỗi chậm; agent và niềm tin; dữ liệu và bảo mật), bảng số liệu hiện trạng 3 tháng và phiếu Likert 5 mức sau pilot nằm trong `Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md`."));
C.push(H1("Phụ lục C. Giao thức pilot"));
C.push(N("Phạm vi: panic trong log staging/production của đội LMS, có đồng ý của trưởng nhóm kỹ thuật.", "numbers2"));
C.push(N("Thu: `gofl crash -log` hằng ngày; lưu báo cáo nhóm crash.", "numbers2"));
C.push(N("Giao: mỗi nhóm chạy cả E0 và E1 trên hai bản sao repo, mỗi chế độ 3 lần, cùng model (ghi model ID, ngày, quyền của agent).", "numbers2"));
C.push(N("Review mù chế độ; dev ghi thời gian duyệt, trạng thái merge, phiếu Likert.", "numbers2"));
C.push(N("Lỗi chậm: 3–5 endpoint p95 cao, benchmark theo mẫu, `gofl perf` 3 lần, đo ns/op trước/sau ở hai kích thước.", "numbers2"));
C.push(N("Ẩn danh: `-hash-names` cho báo cáo perf; bỏ đường dẫn, nội dung panic có dữ liệu người dùng; chỉ công bố số tổng hợp.", "numbers2"));
C.push(N("Biên bản xác nhận 1 trang (mẫu trong `Industrial_Evaluation/Survey/khao_sat_cong_ty_Z.md`).", "numbers2"));
C.push(H1("Phụ lục D. Tái lập"));
C.push(P("`cd plan_crash/crash_repro && go vet ./... && go test ./...` (Go 1.26)."));
C.push(P("`go build -o gofl ./cmd/gofl && go build -o goflbench ./cmd/goflbench`"));
C.push(P("`./goflbench -dir testdata/goflsample` và `./goflbench -dir testdata/goflrealworld -layer realworld` (Bảng 5)."));
C.push(P("`python scripts/perf_realworld.py` (Bảng 7; cần tải được module Go, đủ 8 ca)."));
C.push(P("`python scripts/tables.py -o results/tables.md` dựng lại mọi bảng số từ `results/` (Bảng 5–7, Hình 1)."));
C.push(H1("Phụ lục E. Những chỗ đã sửa so với slide tuần"));
C.push(table([
  ["Slide", "Trước", "Sau"],
  ["Week1 tr. 8", "Bài gốc 38 ca: file@1 95%, file@3 100%", "Bỏ: bài C không báo Acc@k cho bước xếp hạng"],
  ["Week1 tr. 8, 14", "22 ca: file@1 86%, file@3 91%", "Chỉ lớp 2: 9 lỗi cài sẵn, file@3 78% (baseline 67%)"],
  ["Week2 tr. 13–14", "e1 rẻ hơn ở cả 3 ví dụ", "Thăm dò, 1 lần chạy mỗi chế độ; thí nghiệm có kiểm soát: −0,0009 USD, KTC chứa 0"],
  ["Mọi nơi", "9 ca thật W1–W9", "9 lỗi cài sẵn vào ứng dụng thật"],
  ["Week1 tr. 12", "289 PR Go, 8 mẫu lỗi", "Cần đưa danh sách và cách thu vào repo, hoặc bỏ"],
], [1800, 3300, 3926]));
C.push(H1("Tài liệu tham khảo"));
[
  "Bader, J., Scott, A., Pradel, M., Chandra, S. (2019). Getafix: Learning to fix bugs automatically. Proc. ACM Program. Lang. 3(OOPSLA), 159. doi:10.1145/3360585",
  "Campbell, J. C., Santos, E. A., Hindle, A. (2016). The unreasonable effectiveness of traditional information retrieval in crash report deduplication. MSR 2016, 269–280. doi:10.1145/2901739.2901766",
  "Dang, Y., Wu, R., Zhang, H., Zhang, D., Nobel, P. (2012). ReBucket: A method for clustering duplicate crash reports based on call stack similarity. ICSE 2012, 1084–1093. doi:10.1109/ICSE.2012.6227111",
  "Hang, R., Whang, S., Wang, J. (2025). PerfInsights: Detecting performance optimization opportunities in Go code using generative AI. Uber Engineering Blog.",
  "Hevner, A. R., March, S. T., Park, J., Ram, S. (2004). Design science in information systems research. MIS Quarterly 28(1), 75–105.",
  "Jimenez, C. E. và cộng sự (2024). SWE-bench: Can language models resolve real-world GitHub issues? ICLR 2024.",
  "Jin, G., Song, L., Shi, X., Scherpelz, J., Lu, S. (2012). Understanding and detecting real-world performance bugs. PLDI 2012, 77–88. doi:10.1145/2254064.2254075",
  "Kang, S., An, G., Yoo, S. (2024). A quantitative and qualitative evaluation of LLM-based explainable fault localization. Proc. ACM Softw. Eng. 1(FSE), 1424–1446. doi:10.1145/3660771",
  "Kochhar, P. S., Xia, X., Lo, D., Li, S. (2016). Practitioners' expectations on automated fault localization. ISSTA 2016, 165–176. doi:10.1145/2931037.2931051",
  "Marginean, A. và cộng sự (2019). SapFix: Automated end-to-end repair at scale. ICSE-SEIP 2019, 269–278. doi:10.1109/ICSE-SEIP.2019.00039",
  "Medeiros, M., Kulesza, U., Treude, C., Lucena, D., Gomes, R., Coelho, R., Adachi, E., Bonifácio, R. (2026). Integrating crash report mining and LLMs for bug localization and repair: An industrial report. arXiv:2609.04483.",
  "Runeson, P., Höst, M. (2009). Guidelines for conducting and reporting case study research in software engineering. Empirical Software Engineering 14(2), 131–164. doi:10.1007/s10664-008-9102-8",
  "Song, L., Lu, S. (2014). Statistical debugging for real-world performance problems. OOPSLA 2014, 561–578. doi:10.1145/2660193.2660234",
  "Tu, T., Liu, X., Song, L., Zhang, Y. (2019). Understanding real-world concurrency bugs in Go. ASPLOS 2019, 865–878. doi:10.1145/3297858.3304069",
  "Wohlin, C. và cộng sự (2012). Experimentation in Software Engineering. Springer. doi:10.1007/978-3-642-29044-2",
  "Wu, R., Zhang, H., Cheung, S.-C., Kim, S. (2014). CrashLocator: Locating crashing faults based on crash stacks. ISSTA 2014, 204–214. doi:10.1145/2610384.2610386",
  "Xia, C. S., Deng, Y., Dunn, S., Zhang, L. (2024). Agentless: Demystifying LLM-based software engineering agents. arXiv:2407.01489.",
  "Yang, H., Peng, Y., Ding, Z. (2026). EffiHolmes: Differential profiling-guided repository level time inefficiency fix localization. arXiv:2608.03558.",
  "Yang, Z., Zhu, H., Zhang, Q., Gupta, R., Kundu, A. (2026). SemLoc: Structured grounding of free-form LLM reasoning for fault localization. arXiv:2603.29109.",
  "Yuan, T., Li, G., Lu, J., Liu, C., Li, L., Xue, J. (2021). GoBench: A benchmark suite of real-world Go concurrency bugs. CGO 2021, 187–199. doi:10.1109/CGO51591.2021.9370317",
  "Zhang, Y., Ruan, H., Fan, Z., Roychoudhury, A. (2024). AutoCodeRover: Autonomous program improvement. ISSTA 2024, 1592–1604. doi:10.1145/3650212.3680384",
].forEach(r => C.push(new Paragraph({ children: runs(r, { size: 22 }), spacing: { after: 80 }, indent: { left: 360, hanging: 360 } })));

const doc = new Document({
  creator: "Nhóm M10",
  title: "Báo cáo tiểu luận gofl — Nhóm M10",
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, bold: true, color: "1F3A5F" }, paragraph: { spacing: { before: 300, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 26, bold: true, color: "1F3A5F" }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, italics: true }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [
    { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] },
    { reference: "numbers2", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
    { reference: "numbers", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1300, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })] })] }) },
    children: C,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync("../Bao_cao_tieu_luan.docx", b); console.log("ok", b.length); });
