# TASK-099: RD-31 — Giờ đi và về

**Complexity**: M (ngân sách task-write) · quy trình cỡ L (rule 11) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-099-thong-tin-chuyen (1/2): **TASK-099 giờ đi và về** → TASK-100 hỏi số người trước khi lên lịch
**Dependencies**: none — field `departureTime`, `returnTime` đã có trong `trip-api.md` v0.2 đang ghim và trên staging; các phiếu cùng tệp (TASK-025, 026, 084, 085) đã merge
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-099` (25/12) ra tệp trùng với phiếu chưa làm: TASK-100 (`trip_info_screen.dart`, `strings.dart`, bốn test RD-31; làm sau phiếu này) · TASK-086 (`app_icons.dart`) · TASK-030, 033, 034, 040, 041, 042 (`strings.dart`). Hai tệp sau chỉ thêm dòng, ai merge sau thì gộp. Các phiếu trùng còn lại (028, 029, 052, 082, 083, 084, 085, 089) đã merge
**Trạng thái**: Task-review PASS (lần 2, 25/12). Sang duyệt 25/12, gồm ba test Type B (§10) và A1–A4 (§11). Sang chốt cách tách phiếu, bảng giờ hai cột cuộn và cách báo giờ ngược 25/12. Quy trình **cỡ L** (rule 11: chạm luồng tạo chuyến đi): `/task-review` PASS → `/implement-task`, commit `test(` đỏ tách trước `feat(` → `reviewer` → `/finish-task`.

## 1. Mục đích & Phạm vi

Màn Thông tin chuyến chưa cho nhập giờ đi, giờ về. AI vì thế xếp ngày đầu và ngày cuối như hai ngày trọn, dù người dùng tới nơi buổi chiều hay phải về buổi sáng. Máy chủ đã nhận hai giờ này và dùng chúng để cắt khung ngày đầu, ngày cuối. Phiếu này thêm dòng "Giờ đi và về" vào mục Không bắt buộc:

- Chọn, đổi, xoá từng giờ; để trống được.
- Gửi khi tạo chuyến, đọc và sửa ở chuyến đã có.
- Chuyến đi trong ngày: giờ về phải sau giờ đi.

**Trong phạm vi:** RD-31 của chuyến mới và chuyến trên máy chủ; đưa bảng chọn giờ hai cột cuộn của RD-57 ra dùng chung, RD-57 giữ nguyên cách chạy.

**Ngoài phạm vi:** tấm hỏi số người (TASK-100); nhận giờ từ câu kể ở Trang chủ; cách AI xếp ngày đầu và ngày cuối; chuyến chỉ có trong phiên (A4).

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-AI-17: AC-AI-17.4 (giờ về phải sau giờ đi), AC-AI-17.5 (nút mờ khi chưa hợp lệ), AC-AI-17.8 (hỏi khi quay lại) · FR-AI-23 (sửa thông tin chuyến) |
| FL | F-17, F-23 |
| US + Journey | UF-04 (USERFLOW v1.2): RD-31 |
| NFR | PRD v0.9 NFR-10, NFR-11 · rule 04: vùng chạm ≥48dp, chữ 130%, trình đọc màn hình |
| ADR | Không có ADR mới |
| Design | `specs/afp-design/app/pages/rd-31-thong-tin-chuyen.md` (dòng và tấm "Giờ đi và về", trạng thái giờ ngược) · `exports/screens/rd-31-thong-tin-chuyen.png`, `@states.png` · `prototype/man-31.js` (`time31`, `wheel31`, `okclock31`) |
| Contract CONSUME | `trip-api.md` v0.2 §2.2, §2.4, §2.5, §3.2, §3.4, §4 |
| Consumer | Người dùng cuối |
| Chain | TASK-100 (2/2) làm sau, cùng sửa `trip_info_screen.dart` |

## 3. Yêu cầu chức năng

- **FR-T099-1 — Dòng "Giờ đi và về".** Nằm ngay dưới "Số người", cùng kiểu các dòng Không bắt buộc. Đủ hai giờ: "Đi 07:30, Về 18:00". Một giờ: "Đi 07:30" hoặc "Về 18:00". Chưa có: "Chưa chọn". Hiện ở chuyến mới và chuyến trên máy chủ.
- **FR-T099-2 — Tấm "Giờ đi và về".** Hai dòng "Giờ đi", "Giờ về", mỗi dòng ghi giờ hoặc "Chưa chọn"; dòng có giờ thì có nút × ("Xoá giờ đi", "Xoá giờ về"). Bấm dòng thì mở bảng chọn giờ. "Xong" ghi cả hai vào nháp; đóng bằng ×, vuốt xuống hay chạm ngoài thì bỏ thay đổi.
- **FR-T099-3 — Bảng chọn giờ dùng chung.** Hai cột cuộn giờ và phút, nấc 5 phút, nút "Huỷ" và "Xong". Chưa có giờ thì mở ở 08:00 (giờ đi), 18:00 (giờ về). Chuyển từ RD-57 lên `lib/core/widgets/`; RD-57 dùng lại, giữ tiêu đề, khoá widget và cách khoá nút "Xong" khi vượt nửa đêm.
- **FR-T099-4 — Chuyến đi trong ngày.** Giờ về bằng hoặc trước giờ đi là không hợp lệ. Chọn trong tấm: tấm báo "Đi trong ngày thì giờ về phải sau giờ đi." và giữ giờ cũ. Đổi ngày làm giờ thành không hợp lệ: giữ cả hai giờ, câu báo hiện dưới dòng "Giờ đi và về", nút lên lịch và nút lưu tắt tới khi sửa ngày hoặc giờ. App không tự xoá giờ.
- **FR-T099-5 — Gửi và đọc.** Tạo chuyến gửi hai giờ dạng `HH:mm`, chưa chọn thì `null`. Mở chuyến trên máy chủ thì đọc hai giờ; giá trị sai định dạng coi như chưa có. Sửa chuyến chỉ gửi giờ đã đổi, xoá thì gửi `null`. Chỉ đổi giờ thì không hỏi "Bỏ phương án đang có?" và không báo lịch chưa khớp.
- **FR-T099-6 — Thay đổi chưa lưu và lỗi máy chủ.** Đổi giờ tính là thay đổi chưa lưu (nút lưu, hỏi khi quay lại). `422` có `departureTime` hoặc `returnTime` thì hiện câu của máy chủ dưới dòng "Giờ đi và về"; mở tấm rồi bấm "Xong" thì câu đó mất.

## 4. Giao diện & Trạng thái

Màn: RD-31 (hộp Không bắt buộc) và tấm "Giờ đi và về" theo page spec.

| Trạng thái | Hiển thị |
|---|---|
| **Rỗng** | "Chưa chọn", chữ mờ; tấm hiện hai dòng "Chưa chọn", không có nút × |
| Đã chọn | Theo FR-T099-1 |
| Giờ ngược khi đang chọn | Câu báo ở đầu tấm (`TripSheetFrame.error`), giờ cũ còn nguyên |
| Giờ ngược sau khi đổi ngày, hoặc chuyến tải về đã vậy | Câu báo dưới dòng; nút tắt |
| **Đang tải** chuyến | Như TASK-026: khung chờ, chưa có dòng nào |
| Đang gửi | Như TASK-025, 026: khoá form |
| **Lỗi**, **mất mạng** | Như TASK-025, 026: banner có "Thử lại", giờ đã chọn giữ nguyên |

Icon dòng: đồng hồ nét Regular của bộ Phosphor, thêm vào `AppIcons`. Trình đọc màn hình đọc "Giờ đi, 07:30" và "Giờ đi, Chưa chọn".

**Chuỗi:** "Giờ đi và về" dùng lại `L10n.goBackTime`. Mới: "Giờ đi" · "Giờ về" · "Xoá giờ đi" · "Xoá giờ về" · "Đi {giờ}" · "Về {giờ}" · "Đi trong ngày thì giờ về phải sau giờ đi." Bảng chọn giờ ở RD-31 lấy "Giờ đi" hoặc "Giờ về" làm tiêu đề.

## 5. Giao diện tích hợp & Dữ liệu

Không có endpoint mới. Trích `trip-api.md` v0.2, chỉ hai field thêm vào ba lời gọi đã có:

| Method · path | Vai trò của hai field |
|---|---|
| `POST /api/app/v1/trip/trips` (§2.2) | REQUEST |
| `GET /api/app/v1/trip/trips/{tripId}` (§2.4) | RESPONSE |
| `PATCH /api/app/v1/trip/trips/{tripId}` (§2.5) | REQUEST (merge patch kèm `version`) và RESPONSE |

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `departureTime` | string \| null | Không | `HH:mm`, giờ địa phương |
| `returnTime` | string \| null | Không | `HH:mm`, giờ địa phương |

RESPONSE bọc `{ "success": true, "data": Trip }`; trong `Trip` (§3.4) cả hai field kiểu `string | null`. Các field khác của `Trip` giữ như TASK-026.

PATCH: field vắng là giữ nguyên, `null` là xoá. Đổi giờ không đổi lịch trình, không huỷ lượt đang chạy (§2.5).

Đã đối chiếu `travel-backend` `209f5b1` và Swagger staging 25/12: `TripRequest`, `TripResponse` có hai field; máy chủ kiểm định dạng nhưng không kiểm giờ về trước giờ đi.

## 5b. Data model & Migration

n/a: không lưu cục bộ. `TripDraft.goTime`, `backTime` (số phút từ 0 giờ) đã có trong `lib/core/models/models.dart`.

## 6. Quy tắc nghiệp vụ & Biên

- Chuyến từ 2 ngày: giờ về được sớm hơn giờ đi (đi 18:00, về 08:00 hôm sau là đúng).
- Chỉ có một giờ thì luôn hợp lệ.
- Chưa chọn ngày: nhận mọi giờ; kiểm khi đã có ngày.
- Mở tấm khi giờ đang ngược: câu báo hiện sẵn, "Xong" tắt tới khi hai giờ hợp lệ hoặc một giờ được xoá.
- Giờ từ máy chủ không rơi vào nấc 5 phút (vd 07:32): dòng ghi đúng 07:32; bảng mở ở 07:30. Không bấm "Xong" ở bảng thì giữ 07:32.
- Đổi giờ rồi đổi lại như cũ: không còn thay đổi, không gửi PATCH.
- Giờ sai định dạng từ máy chủ: dòng ghi "Chưa chọn"; người dùng không đụng tới thì PATCH không có field đó.
- "Tải lại" sau `409`: hai giờ lấy theo bản mới.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `TRIP_VALIDATION_FAILED` | 422 | Thông tin chuyến đi chưa hợp lệ. | Trip details are invalid. | Đọc `details.fieldErrors` theo dòng dưới |
| `TRIP_FIELD_FORMAT_INVALID` (fieldError `departureTime`, `returnTime`) | 422 | Định dạng chưa đúng. | Invalid format. | Câu của máy chủ dưới dòng "Giờ đi và về" |
| `TRIP_VERSION_CONFLICT` | 409 | Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The trip was changed on another device. Please reload. | Như TASK-026 |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Như TASK-026 |

Giờ ngược trong ngày do app chặn trước khi gửi, không có mã lỗi.

## 8. NFR liên quan

- Dòng ở RD-31, dòng và nút × trong tấm, nút "Huỷ" và "Xong" cao ít nhất 48dp. Mỗi nấc trong cột cuộn giữ 44dp như RD-57 (chọn bằng cách cuộn, không phải chạm); 360×640 chữ 130% không tràn, không mất chữ.
- Câu báo giờ ngược được trình đọc màn hình đọc khi hiện ra (`liveRegion`).
- Coverage dòng ≥85% trên các tệp phiếu này sửa hoặc tạo (luồng tạo chuyến), không tính tệp sinh.

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-1, FR-2): WHEN người dùng chọn giờ đi 07:30, giờ về 18:00 rồi bấm "Xong" THE SYSTEM SHALL ghi "Đi 07:30, Về 18:00" ở dòng "Giờ đi và về".
- AC-2 (FR-2): WHEN người dùng đóng tấm mà không bấm "Xong" THE SYSTEM SHALL giữ hai giờ như trước khi mở tấm.
- AC-3 (FR-2): WHEN người dùng bấm "Xoá giờ đi" rồi "Xong" THE SYSTEM SHALL bỏ giờ đi và giữ giờ về.
- AC-4 (FR-3): WHEN người dùng mở bảng chọn giờ của giờ chưa chọn THE SYSTEM SHALL mở ở 08:00 với giờ đi và 18:00 với giờ về.
- AC-5 (FR-4): IF chuyến đi trong ngày và giờ vừa chọn làm giờ về bằng hoặc trước giờ đi THEN THE SYSTEM SHALL báo "Đi trong ngày thì giờ về phải sau giờ đi." và giữ giờ cũ.
- AC-6 (FR-4): WHEN đổi ngày làm chuyến thành đi trong ngày với giờ về bằng hoặc trước giờ đi THE SYSTEM SHALL giữ hai giờ, báo câu trên dưới dòng "Giờ đi và về" và tắt nút lên lịch, nút lưu.
- AC-7 (FR-5): WHEN tạo chuyến THE SYSTEM SHALL gửi `departureTime`, `returnTime` dạng `HH:mm`, hoặc `null` khi chưa chọn.
- AC-8 (FR-5): WHEN lưu chuyến trên máy chủ THE SYSTEM SHALL chỉ gửi giờ đã đổi, và gửi `null` cho giờ đã xoá.
- AC-9 (FR-5): WHEN chỉ giờ đi hoặc giờ về thay đổi trong lúc còn phương án chờ chọn THE SYSTEM SHALL lưu mà không hỏi "Bỏ phương án đang có?".
- AC-10 (FR-6): WHEN người dùng đổi giờ rồi quay lại mà chưa lưu THE SYSTEM SHALL hỏi "Bỏ thông tin vừa nhập?".
- AC-11 (FR-6): WHEN máy chủ trả `422` cho `departureTime` hoặc `returnTime` THE SYSTEM SHALL hiện câu của máy chủ dưới dòng "Giờ đi và về".
- AC-12 (FR-3): WHEN người dùng chọn giờ ở RD-57 THE SYSTEM SHALL chạy như trước phiếu này.

## 10. Test Cases

Ngày trong test tính từ hôm nay. "Trong ngày" là ngày đi trùng ngày về.

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | Chuyến mới, chưa chọn giờ — **rỗng** | Dòng nằm giữa "Số người" và "Sở thích", ghi "Chưa chọn"; tấm không có nút × | — |
| TC-02 | Mở bảng giờ đi · giờ về lần đầu, bấm "Xong" ở bảng | 08:00 · 18:00 | SP-17 |
| TC-03 | Chọn 07:30 và 18:00, "Xong" · chỉ giờ đi · chỉ giờ về | "Đi 07:30, Về 18:00" · "Đi 07:30" · "Về 18:00" | SP-17 |
| TC-04 | Đang có 07:30 và 18:00: đổi giờ đi thành 09:00 rồi đóng tấm bằng × · chạm ngoài · "Huỷ" ở bảng giờ | Dòng vẫn "Đi 07:30, Về 18:00" ở cả ba | — |
| TC-05 | Đang có hai giờ: "Xoá giờ đi", "Xong" | "Về 18:00" | — |
| TC-06 | Trong ngày, đi 09:00: chọn về 09:00 · 08:55 · 09:05 | Hai lần đầu báo câu AC-5 ở tấm, giờ về giữ "Chưa chọn"; lần ba nhận | SP-17 |
| TC-07 | Hai ngày, đi 18:00, về 08:00 | Nhận, không báo | — |
| TC-08 | Như TC-07 rồi đổi thành trong ngày | Dòng vẫn "Đi 18:00, Về 08:00", có câu báo; "Lên lịch với AI" tắt, không có "Lưu, lên lịch sau". Đổi lại hai ngày: hết báo, nút bật | SP-17 |
| TC-09 | Mở tấm ở trạng thái TC-08 | Có câu báo, "Xong" tắt; xoá giờ về thì "Xong" bật | — |
| TC-10 | Mapper: `goTime` 450, `backTime` 1080 · chỉ `goTime` 5 | `'07:30'`, `'18:00'` · `'00:05'`, `null` | — |
| TC-11 | `POST` của chuyến mới có hai giờ (máy chủ giả trong test) | Body có `departureTime: '07:30'`, `returnTime: '18:00'` | SP-17 |
| TC-12 | DTO: `null` và `'18:00'` · `'7:30'` · `'25:00'` · `'07:30:00'` | `null` và 18:00 · ba giá trị sau đều coi như không có, không ném lỗi | — |
| TC-13 | Patch, bản đã tải 07:30 và 18:00: không đổi · đổi giờ đi 09:00 · xoá giờ về · đổi rồi đổi lại | `null` · chỉ `departureTime: '09:00'` · chỉ `returnTime: null` · `null`; `changesPlanInputs` và `changesSchedule` false khi chỉ đổi giờ | — |
| TC-14 | Patch: bản đã tải có giờ sai định dạng, chỉ đổi ngân sách | Patch chỉ có `version`, `budgetVnd` | — |
| TC-15 | Chuyến máy chủ 07:30, 18:00, có phương án chờ: đổi giờ đi 09:00, "Lưu thay đổi" | Không có hộp thoại; một PATCH `version`, `departureTime`; "Đã lưu" | SP-17 |
| TC-16 | Chuyến máy chủ trong ngày, đi 18:00, về 08:00, đổi ngân sách: chưa có lịch · đã có lịch | Có câu báo dưới dòng ở cả hai. Chưa có lịch: "Lên lịch với AI" tắt, không có nút lưu · đã có lịch: "Lưu thay đổi" mờ. Sửa giờ xong thì lưu được | — |
| TC-17 | Chuyến máy chủ 07:32 | Dòng "Đi 07:32"; bảng mở ở 07:30; "Huỷ" rồi "Xong" ở tấm: không có thay đổi | — |
| TC-18 | Chuyến mới chỉ đổi giờ, quay lại | Hỏi "Bỏ thông tin vừa nhập?" | — |
| TC-19 | `422` field `departureTime` · `returnTime` khi tạo — **lỗi** | Câu của máy chủ dưới dòng "Giờ đi và về", không có banner; mở tấm, "Xong" thì mất | — |
| TC-20 | Tạo chuyến **mất mạng**, "Thử lại" | Hai giờ còn nguyên; hai POST cùng body, cùng `Idempotency-Key` | SP-07 |
| TC-21 | **Đang tải** chuyến máy chủ | Khung chờ, chưa có dòng "Giờ đi và về" | — |
| TC-22 | Chuyến chỉ có trong phiên (`existingTrip`) | Không có dòng "Giờ đi và về" | — |
| TC-23 | Bảng giờ dùng chung: cuộn · nút "Xong" theo điều kiện truyền vào · test RD-57 hiện có | Nấc 5 phút · tắt khi không hợp lệ · test RD-57 xanh, không sửa | SP-04 |
| TC-24 | 360×640, chữ 1,3: màn, tấm có câu báo, bảng giờ | `takeException` null; dòng, nút × và các nút ≥48dp (không tính nấc trong cột cuộn) | — |

Eval AI: n/a.

### Test cũ phải đổi (Type B, Sang duyệt 25/12)

| Test | Đang ghi | Đổi thành | Vì sao |
|---|---|---|---|
| `trip_patch_builder_test.dart` "TC-04 · bỏ chọn phương tiện gửi null; … không gửi giờ đi và về" | Nháp có 07:30 và 18:00, patch **không** có giờ | Patch có thêm `departureTime: '07:30'`, `returnTime: '18:00'`; bỏ "không gửi giờ đi và về" khỏi tên | Test ghi lại lúc màn chưa có ô nhập giờ |
| `trip_info_create_remote_test.dart` "TC-13 · fieldError không khớp dòng nào" và "fieldError không khớp dòng: banner nằm trên dòng ngày" | Field mẫu `departureTime` | Field mẫu `timezone`; kỳ vọng giữ nguyên | `departureTime` nay có dòng riêng, xem TC-19 |

## 11. Giả định & Câu hỏi mở

**Sang chốt 25/12:** tách hai phiếu · bảng giờ hai cột cuộn, nấc 5 phút, dùng chung với RD-57 · đổi thành trong ngày mà giờ ngược thì báo và giữ giờ, không tự xoá.

**Giả định, Sang duyệt 25/12:**
- A1 — Chọn giờ ngược trong tấm thì câu báo nằm trong tấm. Bản cũ của page spec ghi Snackbar, nhưng Snackbar bị tấm che. Page spec sửa cùng PR với phiếu này.
- A2 — Hai giờ chỉ được ghi khi bấm "Xong", như các tấm khác của RD-31.
- A3 — Chuyến tải về đã có giờ ngược trong ngày: chặn lưu cả khi người dùng chỉ sửa mục khác, tới khi sửa giờ.
- A4 — Chuyến chỉ có trong phiên không có chỗ giữ giờ, nên ẩn dòng này.

**Câu hỏi mở, không chặn:**
- Q1 — CQ-TR-06 của `trip-api.md` (máy chủ chặn hay cho qua giờ ngược trong ngày) còn mở. App chặn theo AC-AI-17.4; máy chủ hiện cho qua.
- Q2 — CQ-TR-04 của `trip-api.md` (đổi giờ có huỷ lượt đang chạy không) còn mở. AC-9 dựa vào §2.5 và backend `209f5b1`: hiện không huỷ. Backend đổi thì sửa `changesPlanInputs`.

## 12. Files to Create/Modify

- lib/core/widgets/time_wheel_dialog.dart — tạo mới
- lib/core/l10n/strings.dart — sửa
- lib/core/design_system/tokens/app_icons.dart — sửa
- lib/features/itinerary/presentation/activity_detail_sheets.dart — sửa
- lib/features/trip_create/domain/trip_detail.dart — sửa
- lib/features/trip_create/domain/trip_draft_mapper.dart — sửa
- lib/features/trip_create/domain/trip_patch_builder.dart — sửa
- lib/features/trip_create/data/dto/trip_detail_dto.dart — sửa
- lib/features/trip_create/data/dto/trip_detail_dto.freezed.dart — sửa
- lib/features/trip_create/data/dto/trip_detail_dto.g.dart — sửa
- lib/features/trip_create/presentation/trip_time_sheet.dart — tạo mới
- lib/features/trip_create/presentation/trip_info_screen.dart — sửa
- docs/progress/journal/2026-12-25-gio-di-ve-so-nguoi.md — sửa
- test/core/widgets/time_wheel_dialog_test.dart — tạo mới
- test/features/trip_create/trip_time_sheet_test.dart — tạo mới
- test/features/trip_create/trip_draft_mapper_test.dart — sửa
- test/features/trip_create/trip_patch_builder_test.dart — sửa
- test/features/trip_create/trip_detail_dto_test.dart — sửa
- test/features/trip_create/trip_info_create_remote_test.dart — sửa
- test/features/trip_create/trip_info_edit_remote_test.dart — sửa
- test/features/trip_create/trip_info_back_dialog_test.dart — sửa
- test/features/trip_create/trip_info_artboard_test.dart — sửa
