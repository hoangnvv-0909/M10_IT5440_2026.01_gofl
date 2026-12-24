# Kết quả khảo sát ý kiến dev tại công ty Z (tham khảo)

- **Hình thức:** form trực tuyến, 8 câu nội dung, rút gọn từ bộ câu hỏi ở [`khao_sat_cong_ty_Z.md`](khao_sat_cong_ty_Z.md); không phải phỏng vấn sâu.
- **Người trả lời:** 4 người, đều là dev của đội LMS, ngày 24/12/2026.
- **Dữ liệu:** [`ket_qua_khao_sat.csv`](ket_qua_khao_sat.csv). Đã thay dấu thời gian bằng ngày, gán mã P1–P4, bỏ cột ghi chú trống và gộp xuống dòng; nội dung câu trả lời giữ nguyên.

## Kết quả

| Nội dung | Phản hồi |
|---|---|
| Sơ đồ quy trình | 4/4 thấy đúng hoặc khá sát; 3 người góp ý thêm (P2, P3, P4) |
| `gofl crash` | 3/4 nói rõ là nhanh hơn tự đọc stack trace (P1, P2, P4); P3 kiểm tra nhanh rồi chạy sửa tự động |
| `gofl perf` | 3/4 xác định được chỗ cần sửa (P1, P2, P4); P3 thấy "rất hữu ích để phát hiện điểm nghẽn" |
| Giảm thời gian, công sức debug | 4/4 chọn "Có", đều tự ước lượng 10–30% |
| Review bản vá của agent | 4/4 review chặt như với đồng nghiệp hoặc chặt hơn |

## Hạn chế và góp ý được nêu

- `gofl crash`: chưa cho biết commit nào vừa sửa đoạn code (P2); với lỗi concurrency, hàm nghi ngờ có thể chỉ là nơi panic (P4).
- `gofl perf`: chưa làm nổi bật điểm nghẽn do I/O hoặc database (P2); đường gọi lẫn hàm thư viện chuẩn (P4).
- Quy trình: log dev/staging có thể lẫn nhau (P2); cần chú thích trên editor cho người mới (P3); thiếu nhánh xử lý khi kiểm chứng "Không đạt" nhiều lần (P4).

## Giới hạn

Kết quả **chỉ để tham khảo**, không dùng để kết luận về hiệu quả của gofl:

- Chỉ có 4 người, cùng một vai trò; câu trả lời là tự đánh giá, không phải số đo.
- Khảo sát không ghi lại người trả lời đã tự dùng gofl hay chưa.
- Câu về log, benchmark và công chuẩn bị hỏi hai ý cùng lúc, nên 4 câu trả lời "Có" không rõ là cho ý nào.
- Một số câu trả lời về sơ đồ nhận xét cả luồng TO-BE, nên chưa phải xác nhận chính thức cho phần AS-IS.
