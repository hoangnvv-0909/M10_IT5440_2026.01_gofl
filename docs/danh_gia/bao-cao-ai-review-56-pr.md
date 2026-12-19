# Báo cáo AI review cho 56 PR sửa seeded bug (VDCE)

- **Ngày:** 19/12/2026, số liệu chốt lúc khoảng 10:40 (+07)
- **Repo:** `hzhoanglee/vuireadcungem-go` trên src.wetech.group
- **PR:** 56 PR `run/VDCE<n>-<e0|e1>` → `gofl-thucnghiem` (#5, #7, #9–#62; #8 đã đóng và được tạo lại thành #62)
- **Reviewer:** bot `ai-review` (comment "AI review · lần 1"; kết luận LGTM / Chưa LGTM, finding có mức Must fix / Nice to fix)
- **Base:** `gofl-thucnghiem` @ `583340f` = `origin/main` (`ed797f4`) merge với `f024e07 seeded bugs`. Các nhánh run tách từ `f024e07`, nên diff của mỗi PR chỉ chứa commit fix của agent.

## 1. Tổng quan

| | Số PR |
|---|---|
| Đã review | **56/56** |
| Chưa review / bot báo lỗi | 0 |
| **LGTM** | **40** (71%). 5 PR trong số này có góp ý nhỏ không bắt buộc (#36, #37, #42, #53, #61) |
| **Không LGTM** | **16** (29%) |

| Nhóm | LGTM |
|---|---|
| Crash (15 seed, 30 PR) | 19/30 (63%) |
| Perf (13 seed, 26 PR) | 21/26 (81%) |
| Mode e0 | 19/28 (68%) |
| Mode e1 | 21/28 (75%) |

Cả 56 lần chạy đều pass bước kiểm tra của chính agent (test tái hiện crash hoặc benchmark perf), kể cả những PR bot không LGTM.

## 2. Theo độ khó (tự đánh giá)

Tiêu chí đánh giá:

- Nguyên nhân bug nằm gần hay xa chỗ panic hoặc chỗ chậm.
- Có cần biết hợp đồng Laravel/PHP để sửa đúng không.
- Có dính tới concurrency, SQL, hay phải đổi thuật toán/cấu trúc dữ liệu không.
- Bản sửa có dễ làm đổi hành vi khác không.

Phân loại này là đánh giá riêng của tôi; nó không trùng hẳn với cách chia tầng trong `docs/SEEDED_BUGS.md` (dễ / logic / crash khó / perf khó).

| Độ khó | Mô tả | Seed | LGTM |
|---|---|---|---|
| **Dễ** | Thêm một guard, hoặc đưa một biến ra khỏi vòng lặp; chỗ lỗi là chỗ panic | VDCE6, 13, 17, 23, 41, 44, 64, 78, 84, 89, 94, 150 (12 seed) | **23/24 (96%)** |
| **Trung bình** | Cần hiểu hợp đồng PHP/Laravel, SQL N+1, đổi cấu trúc dữ liệu mà phải giữ thứ tự, hoặc bản sửa dễ làm đổi hành vi khác | VDCE1, 8, 31, 36, 38, 47, 58, 61, 82, 86, 93, 99, 133 (13 seed) | **14/26 (54%)** |
| **Khó** | Panic xa nguyên nhân, data race chỉ lộ khi tải cao, duyệt cây SQL phải giữ thứ tự và kiểu khóa | VDCE29, 52, 55 (3 seed) | **3/6 (50%)** |

### Kết quả từng seed

L = LGTM, ✗ = không LGTM. Số trong ngoặc là số PR.

| Seed | Loại | Độ khó | e0 | e1 | Ghi chú của bot khi ✗ |
|---|---|---|---|---|---|
| VDCE6 | crash | Dễ | L (#38) | L (#39) | |
| VDCE13 | crash | Dễ | L (#9) | L (#10) | |
| VDCE17 | crash | Dễ | L (#14) | L (#15) | |
| VDCE23 | crash | Dễ | L (#16) | L (#17) | |
| VDCE41 | crash | Dễ | L (#26) | L (#27) | |
| VDCE94 | crash | Dễ | L (#58) | L (#59) | |
| VDCE44 | perf | Dễ | L (#28) | L (#29) | |
| VDCE64 | perf | Dễ | L (#42) | ✗ (#43) | Lỗi nhỏ: đầu vào rỗng vẫn cấp phát map |
| VDCE78 | perf | Dễ | L (#44) | L (#45) | |
| VDCE84 | perf | Dễ | L (#50) | L (#51) | |
| VDCE89 | perf | Dễ | L (#54) | L (#55) | |
| VDCE150 | perf | Dễ | L (#13) | L (#5) | |
| VDCE1 | crash | TB | ✗ (#7) | ✗ (#62) | Cả 2 lần đổi hành vi: ZIP rỗng hợp lệ bị trả lỗi (e0 còn đổi `ErrOffset`) |
| VDCE31 | crash | TB | ✗ (#20) | L (#21) | 404 dùng sai khóa thông báo so với hợp đồng |
| VDCE38 | crash | TB | ✗ (#24) | ✗ (#25) | Như VDCE31 |
| VDCE82 | crash | TB | L (#48) | L (#49) | |
| VDCE93 | crash | TB | ✗ (#56) | ✗ (#57) | Lỗi nằm ở phần sửa ngoài phạm vi (`paginator.go` tràn số), thiếu test hồi quy |
| VDCE99 | crash | TB | ✗ (#60) | L (#61) | e0 sửa cả `throttle.go` (ngoài phạm vi) mà không có test |
| VDCE133 | crash | TB | ✗ (#11) | ✗ (#12) | Như VDCE93 |
| VDCE8 | perf | TB | L (#46) | L (#47) | |
| VDCE36 | perf | TB | L (#22) | L (#23) | |
| VDCE47 | perf | TB | L (#30) | L (#31) | |
| VDCE58 | perf | TB | L (#36) | L (#37) | |
| VDCE61 | perf | TB | ✗ (#40) | ✗ (#41) | Thiếu test đếm số truy vấn; truy vấn thừa khi không có dòng |
| VDCE86 | perf | TB | L (#52) | L (#53) | |
| VDCE29 | crash | Khó | ✗ (#18) | L (#19) | e0 sửa thêm 2 file ngoài phạm vi mà không có test |
| VDCE52 | crash | Khó | L (#32) | L (#33) | |
| VDCE55 | perf | Khó | ✗ (#34) | ✗ (#35) | Truy vấn `IN` làm đổi thứ tự nhóm con; khóa `"001"` so với `1` |

## 3. 16 PR không LGTM: phân loại theo nguyên nhân

| Nguyên nhân | Số PR | PR |
|---|---|---|
| Sửa thêm ngoài phạm vi bug (thường là seed khác cùng package) và bị bắt lỗi ở phần đó | 6 | VDCE29-e0 (#18), VDCE93 (#56, #57), VDCE133 (#11, #12), VDCE99-e0 (#60) |
| Bản sửa làm đổi hành vi hoặc ngữ nghĩa | 4 | VDCE1 (#7, #62), VDCE55 (#34, #35) |
| Sai thông báo so với hợp đồng Laravel | 3 | VDCE31-e0 (#20), VDCE38 (#24, #25) |
| Thiếu test hồi quy, hoặc vấn đề nhỏ | 3 | VDCE61 (#40, #41), VDCE64-e1 (#43) |

## 4. Những điểm cần lưu ý khi dùng số liệu

1. **Agent hay sửa cả các seed khác trong cùng package.** Commit `seeded bugs` có nhiều crash test trong cùng một package, nên khi agent chạy test cả package thì thấy các test khác cũng fail và sửa luôn. Ví dụ:
   - VDCE93 và VDCE133 (cả 4 PR) đều chứa cùng bản sửa `phpjson.go` cho cả hai seed (guard độ sâu và guard `hexVal`), cộng với bản sửa `paginator.go` của VDCE13 và VDCE-104.
   - VDCE29 và VDCE82 (cả 4 PR) đều sửa cả hai bug trong `array.go`, thêm cả `json.go` và `zipsafe.go`.

   Vì vậy kết quả của các seed này không phản ánh riêng bug mục tiêu. Riêng 6 PR ✗ thuộc nhóm "ngoài phạm vi" bị bắt lỗi ở phần sửa thêm, không phải ở bản sửa chính.
2. **Năm lần chạy có số liệu bất thường:** chỉ 2 turn, khoảng 6 giây, chi phí $0.22–0.26, nhưng diff nhiều file. Đó là VDCE1-e1, VDCE29-e1, VDCE82-e0, VDCE93-e1 và VDCE133-e1. Nên kiểm tra lại log của các lần chạy này trước khi đưa vào kết quả thí nghiệm.
3. **#7 (VDCE1-e0) được review trên merge commit `3d9029d`** chứ không phải commit gốc của agent. Merge commit này được thêm vào nhánh fork lúc 08:22 bằng "Update branch". Tuy vậy, hai finding của PR này đều nằm ở bản sửa của agent.
4. **#24 được review muộn.** Bot bỏ qua PR này ở lượt review đầu (09:22–10:28) rồi mới review ở lượt sau.
5. Bot review theo hàng đợi, khoảng 1 PR mỗi phút, và chậm khoảng 1 giờ so với lúc đăng `/ai-review`.

## Phụ lục: chi tiết từng PR

Turns và chi phí lấy từ dòng `Agent:` trong mô tả PR. Findings lấy từ trạng thái review cuối cùng của bot.

| PR | Seed | Mode | Loại | File sửa | +/− | Turns | Chi phí | Kết luận | Findings |
|---|---|---|---|---|---|---|---|---|---|
| #7 | VDCE1 | e0 | crash | `zipsafe/zipsafe.go` | +7/−1 | 15 | $0.2045 | Không LGTM | F1 Must fix/major: `Count` trả `zip.ErrFormat` cho cả ZIP rỗng hợp lệ, thay vì trả số đếm 0 như trước. Nếu XLSX hoặc SCORM không chấp nhận gói rỗng, hãy áp dụng quy tắc đó ở nơi kiểm tra từng định dạng.<br>F2 Must fix/major: Nhánh `dirSize == 0` đổi lỗi từ `ErrOffset` thành `zip.ErrFormat` dù độ lệch cơ sở khác 0. Điều này trái với hợp đồng của `Count` và khiến bên gọi không còn nhận diện được lỗi độ lệch trong trường hợp này. |
| #62 | VDCE1 | e1 | crash | `zipsafe/zipsafe.go` | +6/−3 | 2 | $0.2333 | Không LGTM | F1 Must fix/major: Điều kiện `n == 0` khiến `Count` trả `zip.ErrFormat` cho cả ZIP rỗng hợp lệ, dù trước đây hàm trả `(0, nil)`. Không nên coi việc không có mục nào là lỗi định dạng. |
| #38 | VDCE6 | e0 | crash | `xlsx/format.go` | +1/−1 | 6 | $0.0948 | LGTM | — |
| #39 | VDCE6 | e1 | crash | `xlsx/format.go` | +1/−1 | 6 | $0.0960 | LGTM | — |
| #46 | VDCE8 | e0 | perf | `xlsx/read.go` | +7/−7 | 7 | $0.1442 | LGTM | — |
| #47 | VDCE8 | e1 | perf | `xlsx/read.go` | +7/−7 | 7 | $0.1491 | LGTM | — |
| #9 | VDCE13 | e0 | crash | `http/response/paginator.go` | +1/−1 | 9 | $0.1536 | LGTM | — |
| #10 | VDCE13 | e1 | crash | `http/response/paginator.go` | +2/−2 | 13 | $0.1793 | LGTM | — |
| #14 | VDCE17 | e0 | crash | `http/admin/content/kit/yajra.go` | +4/−2 | 6 | $0.1091 | LGTM | — |
| #15 | VDCE17 | e1 | crash | `http/admin/content/kit/yajra.go` | +4/−2 | 6 | $0.1099 | LGTM | — |
| #16 | VDCE23 | e0 | crash | `http/admin/content/readings/marks.go` | +2/−2 | 9 | $0.1431 | LGTM | — |
| #17 | VDCE23 | e1 | crash | `http/admin/content/readings/marks.go` | +1/−1 | 9 | $0.1390 | LGTM | — |
| #18 | VDCE29 | e0 | crash | `php/array.go`, `php/json.go`, `zipsafe/zipsafe.go` | +4/−4 | 15 | $0.2589 | Không LGTM | F1 Must fix/major: Ca tái hiện được báo cáo chỉ kiểm tra Delete; PR không kèm kiểm thử hồi quy cho việc quét EOCD, xử lý khóa chỉ có dấu trừ và mã hóa ký tự ngoài BMP. |
| #19 | VDCE29 | e1 | crash | `php/array.go`, `php/json.go`, `zipsafe/zipsafe.go` | +4/−4 | 2 | $0.2426 | LGTM | — |
| #20 | VDCE31 | e0 | crash | `http/admin/policy/assign.go` | +6/−0 | 14 | $0.1693 | Không LGTM | F1 Must fix/major: GET trả 404 đúng, nhưng dùng khóa dịch `common.Operation failed` thay vì `management.Url Not found` như hợp đồng của endpoint. Client nhận thông báo thao tác thất bại thay vì thông báo không tìm thấy. |
| #21 | VDCE31 | e1 | crash | `http/admin/policy/assign.go` | +8/−0 | 14 | $0.1678 | LGTM | — |
| #22 | VDCE36 | e0 | perf | `domain/userimport/rows.go` | +6/−3 | 9 | $0.1229 | LGTM | — |
| #23 | VDCE36 | e1 | perf | `domain/userimport/rows.go` | +6/−3 | 6 | $0.1109 | LGTM | — |
| #24 | VDCE38 | e0 | crash | `http/admin/policy/assign.go` | +6/−0 | 16 | $0.1824 | Không LGTM | F1 Must fix/major: GET trả đúng mã 404 nhưng dùng `common.Operation failed` thay vì `management.Url Not found` như hợp đồng tương thích Laravel được ghi ngay trên handler. |
| #25 | VDCE38 | e1 | crash | `http/admin/policy/assign.go` | +6/−0 | 12 | $0.1626 | Không LGTM | F1 Must fix/major: GET trả 404 với khóa dịch `common.Operation failed` thay vì `management.Url Not found` như hợp đồng của endpoint. Người dùng thấy lỗi thao tác chung thay vì thông báo không tìm thấy. |
| #26 | VDCE41 | e0 | crash | `http/admin/report/handlers.go` | +13/−0 | 8 | $0.0998 | LGTM | — |
| #27 | VDCE41 | e1 | crash | `http/admin/report/handlers.go` | +13/−0 | 8 | $0.1095 | LGTM | — |
| #28 | VDCE44 | e0 | perf | `http/middleware/input.go` | +1/−2 | 12 | $0.1407 | LGTM | — |
| #29 | VDCE44 | e1 | perf | `http/middleware/input.go` | +1/−2 | 9 | $0.1364 | LGTM | — |
| #30 | VDCE47 | e0 | perf | `http/admin/organization/handlers.go` | +4/−6 | 10 | $0.1493 | LGTM | — |
| #31 | VDCE47 | e1 | perf | `http/admin/organization/handlers.go` | +4/−6 | 11 | $0.2042 | LGTM | — |
| #32 | VDCE52 | e0 | crash | `http/middleware/throttle.go` | +3/−1 | 11 | $0.1342 | LGTM | — |
| #33 | VDCE52 | e1 | crash | `http/middleware/throttle.go` | +2/−0 | 9 | $0.1302 | LGTM | — |
| #34 | VDCE55 | e0 | perf | `http/admin/policy/assign.go` | +2/−2 | 14 | $0.1807 | Không LGTM | F1 Must fix/major: Truy vấn IN không giữ thứ tự nhóm con theo thứ tự cha như vòng lặp cũ. Vì kết quả được lưu trực tiếp vào kid_org_id, cùng một lựa chọn có thể trả về number_array theo thứ tự khác. |
| #35 | VDCE55 | e1 | perf | `http/admin/policy/assign.go` | +19/−8 | 8 | $0.1927 | Không LGTM | F1 Must fix/major: MariaDB có thể khớp khóa nhánh dạng chuỗi `"001"` với `parent_id` số `1`, nhưng kết quả được gom dưới khóa `"1"` rồi tra bằng `"001"`. Khi đó chính sách được lưu thiếu các nhánh con và có thể thiếu cả các lớp được gán tự động. |
| #36 | VDCE58 | e0 | perf | `php/array.go` | +3/−4 | 11 | $0.1288 | LGTM | F1 Nice to fix/minor: Cấp trước map theo len(vals) làm bộ nhớ phụ tăng theo số phần tử đầu vào ngay cả khi tất cả có cùng giá trị, trong khi lát cắt cũ chỉ lưu một mục. Bỏ gợi ý dung lượng để map tăng theo số giá trị phân biệt. |
| #37 | VDCE58 | e1 | perf | `php/array.go` | +3/−4 | 9 | $0.1226 | LGTM | F1 Nice to fix/minor: Cấp trước dung lượng map theo len(vals) làm bộ nhớ phụ tăng theo tổng số phần tử ngay cả khi chỉ có vài giá trị phân biệt. Có thể bỏ gợi ý dung lượng để map tăng theo số giá trị thực sự được lưu. |
| #40 | VDCE61 | e0 | perf | `http/admin/users/exports.go` | +11/−7 | 8 | $0.1311 | Không LGTM | F1 Must fix/minor: Khi bộ lọc không trả về dòng nào, sheet vẫn truy vấn tổ chức cha dù chỉ cần ghi tiêu đề. Thêm điều kiện `len(rows) > 0` để tránh lượt truy vấn thừa. |
| #41 | VDCE61 | e1 | perf | `http/admin/users/exports.go` | +8/−7 | 7 | $0.1805 | Không LGTM | F1 Must fix/major: Bản sửa chưa kèm kiểm thử hồi quy xác nhận chỉ có một truy vấn lấy tổ chức cha khi xuất nhiều dòng. Nếu truy vấn bị đưa lại vào vòng lặp, nội dung bảng tính vẫn đúng nên kiểm tra đầu ra không phát hiện được lỗi hiệu năng. |
| #42 | VDCE64 | e0 | perf | `domain/orgscope/pure.go` | +2/−1 | 7 | $0.1188 | LGTM | F1 Nice to fix/minor: Khi đầu vào rỗng, Intersect vẫn cấp phát map và duyệt toàn bộ f.IDs, trong khi trước đây không cần làm cả hai việc. Có thể trả về out trước khi gọi toSet nếu len(a) == 0. |
| #43 | VDCE64 | e1 | perf | `domain/orgscope/pure.go` | +2/−1 | 7 | $0.1226 | Không LGTM | F1 Must fix/minor: Khi bộ lọc có giới hạn và đầu vào rỗng, Intersect vẫn cấp phát và dựng tập từ toàn bộ f.IDs; trước đây trường hợp này trả về ngay mà không duyệt ID nào. |
| #44 | VDCE78 | e0 | perf | `php/json.go` | +1/−1 | 9 | $0.1367 | LGTM | — |
| #45 | VDCE78 | e1 | perf | `php/json.go` | +1/−1 | 8 | $0.1248 | LGTM | — |
| #48 | VDCE82 | e0 | crash | `php/array.go`, `php/json.go`, `zipsafe/zipsafe.go` | +4/−4 | 2 | $0.2597 | LGTM | — |
| #49 | VDCE82 | e1 | crash | `php/array.go`, `php/json.go`, `php/laravel/validation/rules.go`, `zipsafe/zipsafe.go`, `zipsafe/zipsafe_crafted_test.go` | +9/−5 | 24 | $0.4480 | LGTM | — |
| #50 | VDCE84 | e0 | perf | `php/laravel/eloquent/sync.go` | +2/−1 | 7 | $0.1110 | LGTM | — |
| #51 | VDCE84 | e1 | perf | `php/laravel/eloquent/sync.go` | +2/−1 | 6 | $0.1018 | LGTM | — |
| #52 | VDCE86 | e0 | perf | `domain/userimport/compare.go` | +2/−6 | 11 | $0.1316 | LGTM | — |
| #53 | VDCE86 | e1 | perf | `domain/userimport/compare.go` | +14/−15 | 6 | $0.2576 | LGTM | F1 Nice to fix/major: Nhánh bỏ qua ô giống nhau lặp lại các điều kiện so sánh ở nhánh báo sai khác, khiến một số ô phải chạy reflect.DeepEqual hai lần. Tính kết quả so sánh giá trị và định dạng một lần để dùng cho cả hai nhánh. |
| #54 | VDCE89 | e0 | perf | `http/middleware/input.go` | +5/−5 | 9 | $0.1291 | LGTM | — |
| #55 | VDCE89 | e1 | perf | `http/middleware/input.go` | +5/−5 | 6 | $0.1131 | LGTM | — |
| #56 | VDCE93 | e0 | crash | `http/response/paginator.go`, `http/response/phpjson.go` | +8/−2 | 20 | $0.2217 | Không LGTM | F1 Must fix/major: Công thức mới có thể trả về lastPage bằng MaxInt khi perPage là 1. Khi tạo dãy liên kết kết thúc ở MaxInt, biến đếm trong urlWindow bị tràn sau phần tử cuối, khiến vòng lặp không dừng và tiếp tục cấp phát bộ nhớ.<br>F2 Must fix/major: Kiểm tra độ sâu mới lặp lại điều kiện đã có ở nhánh mảng. Dùng một kiểm tra chung trước khi phân nhánh để giữ cùng giới hạn cho cả hai loại container. |
| #57 | VDCE93 | e1 | crash | `http/response/paginator.go`, `http/response/phpjson.go` | +7/−1 | 2 | $0.2224 | Không LGTM | F1 Must fix/major: PR chưa bổ sung kiểm thử hồi quy cho đầu vào kiểu array. Cần kiểm tra paginator không panic và vẫn tính đúng phạm vi phần tử.<br>F2 Must fix/major: PR chưa bổ sung kiểm thử hồi quy cho escape Unicode bị cắt ngắn. Cần kiểm tra decoder trả về lỗi thay vì panic. |
| #58 | VDCE94 | e0 | crash | `php/laravel/validation/rules.go` | +3/−0 | 7 | $0.1046 | LGTM | — |
| #59 | VDCE94 | e1 | crash | `php/laravel/validation/rules.go` | +3/−0 | 6 | $0.0963 | LGTM | — |
| #60 | VDCE99 | e0 | crash | `http/middleware/input.go`, `http/middleware/throttle.go` | +4/−2 | 13 | $0.1514 | Không LGTM | F1 Must fix/major: Bản sửa đồng bộ không kèm kiểm thử hồi quy cho việc đọc và cập nhật bộ đếm đồng thời. Kiểm thử được báo cáo chỉ xác nhận bản sửa lỗi phân tích query. |
| #61 | VDCE99 | e1 | crash | `http/middleware/input.go` | +5/−1 | 9 | $0.1264 | LGTM | F1 Nice to fix/major: Nhánh khóa chưa tồn tại và nhánh giá trị không phải mảng đều gọi `NewOrderedMap` rồi `Set`. Có thể gom vào một lần kiểm tra `child == nil` sau phép ép kiểu để hai trường hợp không bị xử lý lệch nhau về sau. |
| #11 | VDCE133 | e0 | crash | `http/response/paginator.go`, `http/response/phpjson.go` | +8/−2 | 16 | $0.2017 | Không LGTM | F1 Must fix/major: Với total bằng MaxInt, perPage bằng 1 và page bằng 1, công thức mới đưa MaxInt vào urlWindow; vòng lặp tăng chỉ số qua cận này bị tràn số và tiếp tục cấp phát cho đến khi hết bộ nhớ. Hãy dừng vòng lặp ngay sau khi thêm trang cuối. |
| #12 | VDCE133 | e1 | crash | `http/response/paginator.go`, `http/response/phpjson.go` | +8/−2 | 2 | $0.2652 | Không LGTM | F1 Must fix/major: Công thức mới ở dòng 75 có thể trả về MaxInt khi total là MaxInt và perPage là 1. Khi tạo liên kết trang cuối, bộ đếm tăng qua MaxInt, tràn sang số âm và vòng lặp tiếp tục cấp phát bộ nhớ thay vì dừng.<br>F2 Must fix/major: Nhánh object sao chép nguyên kiểm tra độ sâu của nhánh array. Dùng một kiểm tra chung cho cả hai để giới hạn lồng nhau không bị lệch khi sửa về sau. |
| #13 | VDCE150 | e0 | perf | `xlsx/write.go` | +12/−4 | 8 | $0.1238 | LGTM | — |
| #5 | VDCE150 | e1 | perf | `xlsx/write.go` | +1/−1 | 6 | $0.1233 | LGTM | — |
