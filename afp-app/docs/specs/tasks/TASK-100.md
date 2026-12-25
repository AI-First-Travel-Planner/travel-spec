# TASK-100: RD-31m — Hỏi số người trước khi lên lịch

**Complexity**: S (ngân sách task-write) · quy trình cỡ L (rule 11) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-099-thong-tin-chuyen (2/2): TASK-099 giờ đi và về → **TASK-100 hỏi số người trước khi lên lịch**
**Dependencies**: TASK-099 (file) — cùng sửa `trip_info_screen.dart`, `strings.dart` và bốn tệp test của RD-31; không gỡ được bằng đổi ranh giới vì cả hai thêm vào cùng màn
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-100` (25/12) ra tệp trùng với phiếu chưa làm: TASK-099 (`trip_info_screen.dart`, `strings.dart`, bốn test RD-31; làm trước) · TASK-030, 033, 034, 040, 041, 042 (`strings.dart`, chỉ thêm dòng, ai merge sau thì gộp). Các phiếu trùng còn lại (028, 029, 082, 083, 084, 085, 090) đã merge
**Trạng thái**: Task-review PASS (lần 3, 25/12, tự soát phần sửa sau lần 2). Sang duyệt 25/12, gồm thao tác test đổi (§10) và A1–A3 (§11). Sang chốt cách tách phiếu 25/12. Quy trình **cỡ L** (rule 11: chạm luồng tạo chuyến đi): `/task-review` PASS → `/implement-task`, commit `test(` đỏ tách trước `feat(` → `reviewer` → `/finish-task`.

## 1. Mục đích & Phạm vi

Số người là mục không bắt buộc. Khi thiếu, máy chủ tính chi phí cho 1 người, nên nhóm 4 người dễ nhận phương án có chi phí thấp hơn thực tế nhiều. Phiếu này hỏi số người một lần ngay trước khi gửi đi lên lịch. Người dùng chọn số người, hoặc bỏ qua và vẫn lên lịch.

**Trong phạm vi:** tấm RD-31m khi bấm "Lên lịch với AI" ở RD-31, với chuyến mới và chuyến trên máy chủ chưa có lịch trình.

**Ngoài phạm vi:** Trang chủ (vẫn mở RD-31 như hiện nay, A3); lên lịch lại từ RD-62, "Chuyến đi của tôi" và Trang chủ; nhãn "tạm tính 1 người" ở chi phí (TASK-095, 097); bỏ chặn khi AI đang lên lịch chuyến khác (Q1).

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-AI-17: AC-AI-17.7 (kiểm số người) · FR-AI-16: AC-AI-16.7 (hỏi một lần, bỏ qua thì tạm tính 1 người) |
| Quy tắc | USERFLOW v1.2 R-03.2 (hỏi đúng một lần trước khi lên lịch) |
| FL | F-17 (gồm RD-31m) |
| US + Journey | UF-04: RD-31, RD-31m |
| NFR | PRD v0.9 NFR-10, NFR-11 · rule 04: vùng chạm ≥48dp, chữ 130%, dữ liệu thiếu không thay bằng số tự đặt |
| ADR | Không có ADR mới |
| Design | `specs/afp-design/app/pages/rd-31-thong-tin-chuyen.md` (trạng thái "Chưa có số người khi lên lịch", khung RD-31m) · `exports/screens/rd-31-thong-tin-chuyen@states.png` · `prototype/man-31.js` (`ppl31`, `start31`) |
| Contract CONSUME | `trip-api.md` v0.2 §2.2, §2.5, §3.2, §4 |
| Consumer | Người dùng cuối |
| Chain | TASK-099 (1/2) làm trước |

## 3. Yêu cầu chức năng

- **FR-T100-1 — Khi nào hỏi.** Bấm "Lên lịch với AI" ở RD-31 khi số người là "Chưa chọn" thì mở tấm hỏi, chưa gửi gì. Đã có số người thì gửi ngay. "Lưu, lên lịch sau" và "Lưu thay đổi" không hỏi. AI đang lên lịch chuyến khác thì báo đợi như hiện nay, không hỏi.
- **FR-T100-2 — Tấm RD-31m.** Tiêu đề "Chuyến đi có bao nhiêu người?", câu phụ "Bỏ qua thì tạm tính chi phí cho 1 người.", nút trừ, số, nút cộng (1 đến 20, mở ở 2), nút chính "Lên lịch", nút chữ "Bỏ qua". Phần trừ, cộng dùng chung với tấm "Số người".
- **FR-T100-3 — "Lên lịch".** Ghi số người vào nháp rồi đi tiếp. Chuyến mới: `POST` có `travelerCount`. Chuyến trên máy chủ: `PATCH` xong mới mở màn chờ. Gửi lỗi thì số người vừa chọn còn trên dòng "Số người".
- **FR-T100-4 — "Bỏ qua".** Đi tiếp với số người để trống: chuyến mới gửi `travelerCount: null`; chuyến trên máy chủ không gửi `travelerCount`. App không tự gửi số 1. Dòng "Số người" vẫn "Chưa chọn".
- **FR-T100-5 — Hỏi một lần.** Đã bấm "Bỏ qua" thì "Thử lại" hoặc bấm "Lên lịch với AI" lần nữa khi chưa rời màn không hỏi lại. Đóng tấm bằng ×, vuốt xuống, chạm ngoài hay nút back thì ở lại RD-31, không gửi gì, lần bấm sau vẫn hỏi.

## 4. Giao diện & Trạng thái

Màn: RD-31 và tấm RD-31m theo page spec. Nút "Bỏ qua" nằm dưới nút "Lên lịch".

| Trạng thái | Hiển thị |
|---|---|
| **Rỗng** (chưa có số người) | Tấm mở ở 2 |
| Ở 1 người · 20 người | Nút trừ tắt · nút cộng tắt |
| Đang gửi | Tấm đã đóng; RD-31 khoá form, nút hiện vòng chờ như hiện nay |
| **Lỗi**, **mất mạng** | Banner của RD-31 có "Thử lại"; không hỏi lại |
| **Đang tải** chuyến | Như TASK-026: chưa có nút nên không hỏi |

**Chuỗi mới:** "Chuyến đi có bao nhiêu người?" · "Bỏ qua thì tạm tính chi phí cho 1 người." · "Lên lịch". "Bỏ qua" dùng lại `L10n.introSkip`.

## 5. Giao diện tích hợp & Dữ liệu

Không có endpoint mới, không có field mới với app. Trích `trip-api.md` v0.2:

| Method · path | Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `POST /api/app/v1/trip/trips` (§2.2) | `travelerCount` | integer \| null | Không | 1–20 |
| `PATCH /api/app/v1/trip/trips/{tripId}` (§2.5) | `travelerCount`, kèm `version` | integer | `version` bắt buộc | 1–20 |

RESPONSE cả hai: `{ "success": true, "data": Trip }`; app đọc `id`, `version` (integer), `travelerCount` (`integer | null`) như TASK-025, 026.

Sau đó RD-61 tạo lượt như hiện nay. Máy chủ tự ghi `travelerCountUsed`, `isTravelerCountAssumed` ở chi phí; phiếu này không đọc.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Việc đã bỏ qua chỉ nhớ trong lần mở màn.

## 6. Quy tắc nghiệp vụ & Biên

- Thứ tự kiểm: nút đang bật (đủ thông tin) → AI đang lên lịch chuyến khác → số người → gửi.
- Chuyến trên máy chủ vừa sửa mục khác vừa thiếu số người: chọn số người thì một `PATCH` gồm mọi thay đổi; bỏ qua thì `PATCH` chỉ có mục đã sửa; bỏ qua mà không sửa gì thì mở thẳng màn chờ, không có `PATCH`.
- Chuyến trên máy chủ đã có lịch hoặc có phương án chờ: không có nút "Lên lịch với AI" nên không hỏi.
- "Thử lại" của chuyến mới giữ `Idempotency-Key` cũ khi nội dung không đổi.
- Bỏ qua rồi rời màn, mở lại chuyến: số người vẫn trống nên hỏi lại (A2).
- Chuyến chỉ có trong phiên: "Lên lịch với AI" mở lịch trình tại chỗ như hiện nay, không hỏi.
- Máy chủ báo chuyến không còn trong lúc tấm mở: đóng cả tấm và màn như TASK-026.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_TRAVELER_COUNT_OUT_OF_RANGE` (fieldError `travelerCount`) | 422 | Số người từ 1 đến 20. | Travelers must be between 1 and 20. | Dưới dòng "Số người" như hiện nay; tấm không cho chọn ngoài 1–20 |
| `TRIP_VERSION_CONFLICT` | 409 | Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The trip was changed on another device. Please reload. | Như TASK-026; không mở màn chờ |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Như TASK-026 |

## 8. NFR liên quan

- Mọi nút của tấm cao ít nhất 48dp; 360×640 chữ 130% không tràn, hai nút luôn nhìn thấy.
- Đổi số thì trình đọc màn hình đọc số mới.
- Coverage dòng ≥85% trên các tệp phiếu này sửa hoặc tạo (luồng tạo chuyến).

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-1): WHEN người dùng bấm "Lên lịch với AI" ở RD-31 mà chưa chọn số người THE SYSTEM SHALL mở tấm "Chuyến đi có bao nhiêu người?" và chưa gửi yêu cầu nào.
- AC-2 (FR-1): WHEN người dùng bấm "Lên lịch với AI" và đã có số người THE SYSTEM SHALL gửi ngay, không hỏi.
- AC-3 (FR-1): WHEN người dùng bấm "Lưu, lên lịch sau" hoặc "Lưu thay đổi" THE SYSTEM SHALL lưu mà không hỏi số người.
- AC-4 (FR-1): IF AI đang lên lịch một chuyến khác THEN THE SYSTEM SHALL báo đợi và không mở tấm.
- AC-5 (FR-2): WHILE tấm đang mở THE SYSTEM SHALL chỉ cho chọn từ 1 tới 20 người, bắt đầu ở 2.
- AC-6 (FR-3): WHEN người dùng chọn 4 người rồi bấm "Lên lịch" THE SYSTEM SHALL gửi `travelerCount` bằng 4 trước khi mở màn chờ.
- AC-7 (FR-4): WHEN người dùng bấm "Bỏ qua" THE SYSTEM SHALL lên lịch với số người để trống và không tự gửi số 1.
- AC-8 (FR-5): WHEN gửi lỗi sau khi đã bấm "Bỏ qua" và người dùng bấm "Thử lại" THE SYSTEM SHALL gửi lại mà không hỏi nữa.
- AC-9 (FR-5): WHEN người dùng đóng tấm mà không chọn nút nào THE SYSTEM SHALL ở lại RD-31, không gửi gì, và hỏi lại ở lần bấm sau.

## 10. Test Cases

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | Chuyến mới đủ thông tin, chưa có số người, bấm "Lên lịch với AI" — **rỗng** | Tấm hiện đủ chữ FR-2, số 2; 0 POST | SP-18 |
| TC-02 | Tiếp TC-01: cộng tới 4, "Lên lịch" | 1 POST `travelerCount: 4`; mở RD-61 | SP-18 |
| TC-03 | Tiếp TC-01: "Bỏ qua" | 1 POST `travelerCount: null`; mở RD-61 | SP-02, SP-18 |
| TC-04 | Tiếp TC-01: đóng bằng × · chạm ngoài · back | Ở lại RD-31, 0 POST, "Số người" là "Chưa chọn"; bấm lại thì tấm mở lại | — |
| TC-05 | Đã có 3 người, bấm "Lên lịch với AI" | Không có tấm; 1 POST `travelerCount: 3` | — |
| TC-06 | Chưa có số người, "Lưu, lên lịch sau" · chuyến máy chủ "Lưu thay đổi" | Không có tấm; 1 POST · 1 PATCH | — |
| TC-07 | AI đang lên lịch chuyến khác, chưa có số người: chuyến mới · chuyến máy chủ | Câu báo đợi; không có tấm, không gửi | — |
| TC-08 | Tấm: trừ từ 2 · cộng tới 20 | Dừng ở 1, nút trừ tắt · dừng ở 20, nút cộng tắt | — |
| TC-09 | "Bỏ qua" rồi **mất mạng**, "Thử lại" | Không có tấm lần hai; 2 POST cùng `Idempotency-Key`; mở RD-61 | SP-07 |
| TC-10 | Chọn 4, "Lên lịch", máy chủ `500` — **lỗi**; "Thử lại" | Dòng "Số người" ghi "4 người"; không hỏi lại; POST thứ hai có `travelerCount: 4` | — |
| TC-11 | Chuyến máy chủ chưa có lịch, `travelerCount` null: chọn 2, "Lên lịch" | 1 PATCH `version`, `travelerCount: 2`; xong mới mở RD-61 đúng id | SP-18 |
| TC-12 | Như TC-11: "Bỏ qua" khi chưa sửa gì · đã đổi ngân sách | 0 PATCH, mở RD-61 · 1 PATCH chỉ `version`, `budgetVnd`, rồi mở RD-61 | — |
| TC-13 | Như TC-11, PATCH trả `409` | Hộp thoại "Tải lại"; không mở RD-61 | — |
| TC-14 | **Đang tải** chuyến máy chủ | Không có nút "Lên lịch với AI", không có tấm | — |
| TC-15 | Tấm "Số người" mở từ dòng | Vẫn tiêu đề "Số người", nút "Xong", không có "Bỏ qua" | — |
| TC-16 | Chuyến chỉ có trong phiên (`existingTrip`), chưa có số người, bấm "Lên lịch với AI" | Mở lịch trình tại chỗ; không có tấm | — |
| TC-17 | 360×640, chữ 1,3: tấm hỏi | `takeException` null; hai nút nhìn thấy, ≥48dp | — |

Eval AI: n/a.

### Test cũ đổi thao tác (kỳ vọng giữ nguyên)

Các test dưới bấm "Lên lịch với AI" khi chưa có số người. Thêm một bước bấm "Bỏ qua"; không đổi giá trị kỳ vọng nào.

- `trip_info_create_remote_test.dart`: "bấm 'Lên lịch với AI' một lần: có POST" · "TC-11" · "'Thử lại' của 'Lên lịch với AI' khi đã có lượt AI chạy".
- `home_compose_to_trip_test.dart`: hàm `_toPlanning` (TC-17, TC-18 đi qua hàm này) · "lượt AI gửi lỗi sau khi chuyến đã tạo" · "TC-19" · "TC-16 · danh mục lỗi lúc vào RD-31, có mạng lại: lên lịch ở lần bấm đầu" · TC-22 · nhóm "đang gửi": các test "chạm … lúc đang gửi", "… đã mở trước khi gửi: RD-61 vẫn thay đúng RD-31" (ba chỗ; bấm "Bỏ qua" ngay sau khi gọi nút lên lịch), "trình đọc màn hình, bàn phím và quay lại", "RD-31 đang đóng khi máy chủ trả 201", "tạo lỗi thì form mở khoá lại". Không đổi: TC-07 (đã chọn 2 người), TC-20 (dừng ở câu báo đợi).
- `test/trip_create_widget_test.dart`: "nút lên lịch tạo chuyến trên máy chủ rồi mở màn AI đang lên lịch".
- `trip_info_back_dialog_test.dart`: "chuyến mới đã tạo xong rồi quay lại từ màn chờ".

Test nào phải đổi kỳ vọng ngoài danh sách này thì dừng và hỏi Sang (hard rule #3).

## 11. Giả định & Câu hỏi mở

**Giả định, Sang duyệt 25/12:**
- A1 — Kiểm AI đang bận trước khi hỏi số người, theo bản chạy thử (`start31`), để không hỏi rồi mới báo đợi.
- A2 — "Hỏi một lần" tính trong một lần mở RD-31. Contract không có field ghi người dùng đã bỏ qua, nên mở lại chuyến còn trống số người thì hỏi lại.
- A3 — AC-AI-16.7 ghi tạm thời "không hỏi riêng" cho đường từ Trang chủ. Hiểu là Trang chủ không hỏi; khi gửi ở RD-31 thì hỏi theo AC-AI-17.7, kể cả chuyến bắt đầu từ câu kể.

**Câu hỏi mở, không chặn:**
- Q1 — AC-AI-16.5 (Sang chốt 23/12) cho các chuyến khác nhau lên lịch cùng lúc, nhưng app và page spec RD-31 vẫn chặn bằng câu "AI đang lên lịch một chuyến khác…". Phiếu này giữ nguyên; bỏ chặn cần phiếu riêng.

## 12. Files to Create/Modify

- lib/core/l10n/strings.dart — sửa
- lib/features/trip_create/presentation/trip_people_sheet.dart — tạo mới
- lib/features/trip_create/presentation/trip_sheet_frame.dart — sửa
- lib/features/trip_create/presentation/trip_info_screen.dart — sửa
- docs/progress/journal/2026-12-25-gio-di-ve-so-nguoi.md — sửa
- test/features/trip_create/trip_people_sheet_test.dart — tạo mới
- test/features/trip_create/trip_info_create_remote_test.dart — sửa
- test/features/trip_create/trip_info_edit_remote_test.dart — sửa
- test/features/trip_create/trip_info_back_dialog_test.dart — sửa
- test/features/trip_create/trip_info_artboard_test.dart — sửa
- test/features/trip_create/home_compose_to_trip_test.dart — sửa
- test/trip_create_widget_test.dart — sửa
