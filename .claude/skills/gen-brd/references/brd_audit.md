# Checklist audit BRD — 37 tiêu chí (bản chuyên gia)

Chạy sau khi viết xong, và sau mỗi lần ai đó format lại. Output: bảng finding theo nhóm, mức 🔴 (phải sửa trước khi giao) / 🟡 (nên sửa) / 🟢 (ghi nhận). Chờ user confirm rồi mới fix. Ghi kết quả vào Change log.

## A. Đầu vào và cấu trúc

| # | Tiêu chí | Kiểm |
|---|---|---|
| 1 | Elicitation tối thiểu đủ (SOW · business owner · người dùng cuối · hiện trạng · danh sách người ký) | Thiếu ≥2 → 🔴 dừng |
| 1b | ≥70% yêu cầu không ❓ | Dưới 70% → 🟡 đánh dấu "chưa đủ để ký" |
| 2 | Đủ 23 mục theo schema, đúng thứ tự | Thiếu mục → 🔴 |
| 3 | Kiểm soát tài liệu có Tác giả · Người duyệt · Trạng thái · Version · Change log · Quy tắc sau ký | Thiếu → 🔴 |
| 4 | Tóm tắt điều hành ≤5 câu, đọc riêng vẫn hiểu | 🟡 |
| 5 | Business Need tách riêng, nêu chi phí của việc không làm | Không có hoặc gộp vào As-is → 🔴 |
| 6 | Gap As-is → To-be có bảng rõ thay đổi + ảnh hưởng ai | Thiếu → 🔴 |
| 7 | Tác động và chuyển đổi: phòng, đào tạo, migrate, song song | Thiếu → 🔴 |
| 8 | Phạm vi: Ngoài có lý do + liên kết điều khoản hợp đồng | 🟡 |
| 9 | Business case tóm tắt có lợi ích định lượng | 🟡 |
| 10 | Phê duyệt đủ 4 vai + đoạn quy tắc CR sau ký | Thiếu → 🔴 |

## B. Chất lượng requirement (ISO 29148 + BABOK)

| # | Tiêu chí | Kiểm |
|---|---|---|
| 11 | Phân loại BR / SR / FR / NFR / TR — có TR (transition) | Không có TR → 🔴 |
| 12 | Mỗi yêu cầu singular | "và" nối 2 yêu cầu → 🟡 tách |
| 13 | Không mơ hồ: không "nhanh", "tốt", "thân thiện", "tối ưu", "cải thiện" thiếu số | 🔴 |
| 14 | Mỗi yêu cầu có tiêu chí chấp nhận đo được | Trống / "hoạt động đúng" → 🔴 |
| 15 | Mỗi yêu cầu có Nguồn | Trống → 🔴 |
| 16 | Mỗi yêu cầu có MoSCoW + Trạng thái (Chốt / ❓ / Withdrawn) | 🟡 |
| 17 | ID bất biến, đánh theo dải nhóm ([LOẠI]-[MODULE]-[nhóm×10+stt]) cho mọi loại kể cả OBJ/BRULE/AC/RISK; Withdrawn giữ mã | Đánh liên tục 01,02,03 không dải → 🟡; đánh lại → 🔴 |
| 17b | Mỗi BR Must có ≥1 AC dạng Given/When/Then có mã AC-xx | Thiếu → 🔴 |
| 17c | Nguồn ghi tới đơn vị nhỏ nhất (số câu buổi, mục biên bản, dòng SOW), không chỉ tên buổi | Chỉ "buổi 20/08" → 🟡 |
| 18 | Có cột Phụ thuộc, không vòng lặp | 🟡 |
| 19 | Không HOW trong BR/SR (màn hình, dropdown, API, bảng DB) | 🟡 |
| 20 | Objectives SMART: chỉ số + baseline + target + mốc + trả lời Need | Thiếu → 🔴 |
| 20b | **Tập requirement nhất quán**: không hai yêu cầu trùng lặp hoặc mâu thuẫn nhau (ISO 29148 set) | Có cặp đá nhau/trùng → 🔴 |

## C. Fidelity và trace

| # | Tiêu chí | Kiểm |
|---|---|---|
| 21 | Mọi yêu cầu trace về nguồn thật; không chế | Đối chiếu → chế → 🔴 |
| 22 | Coverage ngược: mỗi mục SOW / yêu cầu khách đã nêu có mã | Bảng 19b trống dòng → 🔴 sót |
| 22b | **Coverage Objectives**: mỗi OBJ-xx có ≥1 requirement phục vụ (bảng 19c) | OBJ mồ côi → 🔴 |
| 22c | Mỗi requirement phục vụ ≥1 OBJ hoặc Need gốc | Requirement mồ côi mục tiêu → 🟡 |
| 23 | Vênh nguồn ghi đủ: A nói gì · B nói gì · ưu tiên · ai quyết · hạn | Vênh tự chọn → 🔴 |
| 24 | Thuật ngữ đúng `terminology_locked`, không có từ trong `terminology_banned` (nếu có constants) | 🔴 |
| 24b | Format theo constants: emoji, icon, header bảng, cách ghi tham chiếu, đơn vị tư vấn/khách đúng tên | 🟡 |
| 25 | Chưa chốt → đỏ ❓ kèm buổi/người/hạn; không điền cho hợp lý | 🔴 |
| 26 | Không trùng module page: không ERD, không data model field-level, không danh sách màn hình SCR — chỉ trace | Có → 🟡 chuyển sang link |
| 26b | Tích hợp có cột Trạng thái spec (🔴/🟡/🟢) | Thiếu → 🟡 |
| 26c | Có mục Phụ thuộc chéo (BRD khác, buổi chưa họp, module khác) | Thiếu → 🟡 |

## D. Voice, format, đọc hiểu

| # | Tiêu chí | Kiểm |
|---|---|---|
| 27 | Readability: người không biết dự án đọc mục 1–4 trong 5 phút hiểu được; không jargon dev, không viết tắt chưa giải thích, không mã nội bộ | 🟡 |
| 28 | Format: bảng colgroup + gray_bg (Notion) hoặc markdown chuẩn; callout icon svg đã verify; không toggle; không table lồng table; TOC; ≤25 trang; mỗi mục trong giới hạn độ dài schema | 🟡 |

## Sau audit
- Báo bảng finding → chờ confirm → fix → ghi Change log "vX.Y — audit N điểm".
- User hoặc AI format lại → chạy lại nhóm C (tool format hay điền đầy ❓).
- Sau sign-off → mọi sửa qua CR, không sửa trực tiếp; audit lại CR trước re-sign.
