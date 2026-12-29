# TASK-166: RD-63, RD-18: đổi chỗ ở của lịch đã lưu

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì 2 màn; 3 endpoint, 12 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-096 (blocks, đã vào `main`) — dòng "Đêm", tấm "Chỗ ở gợi ý" · TASK-032 (blocks, đã vào `main`) — tấm RD-18, `ItinerarySaveDraft`, `SavedItineraryController.save` · TASK-120 (blocks, đã vào `main`) — `ItineraryEditor`, Hoàn tác 5 giây · `itinerary-api.md` v0.18 §2.7, §2.8, §3.7 (contract, đã ký, backend đã chạy)
**Parallel**: no — đụng phiếu cùng nhóm chưa vào `main`: `day_plan_view.dart` (TASK-030, 034, 039, 107), `add_to_itinerary_sheet.dart` (TASK-034, 107), `itinerary_save.dart`, `add_to_itinerary_controller.dart`, `add_to_itinerary_sheet_test.dart` (TASK-107), `itinerary_staging_test.dart` (TASK-030, 107, 142), ba file l10n (TASK-030, 035 đến 039, 043, 044, 087, 107, 133 đến 135, 162, 164, 165; chỉ thêm dòng). TASK-163 (nhóm khác, PR travel-connect #212) cũng sửa `day_plan_view.dart` (đã kiểm bằng `task-collision.sh`, 29/12)
**Trạng thái**: Sang duyệt 29/12/2026 (gồm Q1, Q2, Q3).

## 1. Mục đích & Phạm vi

Lịch trình gợi ý tối đa ba chỗ ở cho mỗi điểm đến và dùng chỗ đứng đầu để tính chi phí lưu trú. Người dùng xem được danh sách này nhưng chưa đổi được: ở RD-63 tấm chỉ để xem, ở RD-18 chạm một chỗ ở thì app báo "Chưa đổi được chỗ ở. Tính năng sẽ có ở bản sau.".

Backend xác nhận ngày 28/12 (travel-backend #117, mục 3) rằng app đổi được chỗ ở qua `PUT …/itinerary/activities` với `lodgingOptions`, không cần route mới. Phiếu này nối hai chỗ trên vào route đó.

**Trong phạm vi**
1. RD-63: chọn một chỗ ở khác ngay trong tấm "Chỗ ở gợi ý".
2. RD-18: chạm một chỗ ở, trong danh sách gợi ý hoặc kết quả tìm, để đổi sang chỗ đó.
3. Báo "Đã đổi chỗ ở sang {tên}" kèm Hoàn tác; chi phí lấy theo lịch máy chủ trả về.

**Ngoài phạm vi**
- Đổi quán ăn: đã có ở RD-63 (journal travel-connect `2026-12-29-rd-63-dai-goi-y.md`).
- Chọn chỗ ở riêng cho từng đêm: contract giữ một danh sách cho cả điểm đến.
- Chỗ ở tự nhập, ghim trên bản đồ (B-20, CR-019).
- Thêm chỗ ở từ RD-06 vào chuyến (RD-06i).
- Đổi chỗ ở khi đang xem phương án chưa chọn và ở chuyến chỉ có trên máy: không có lịch trên máy chủ để lưu.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-29: AC-LT-29.3; AC-LT-29.1 phần giá và khoảng cách ghi "chưa xác định" · FR-LT-25 (Hoàn tác 5 giây, xung đột phiên bản) · BR-01 |
| NFR | NFR-02, NFR-10 |
| Feature List v1.6 | F-29 (Should) |
| USERFLOW v1.2 | UF-05 |
| Design | `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (khung RD-18c) · `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` (dòng "Đêm", khung RD-63q; còn ghi chỉ xem, §11 Q3) · export `specs/afp-design/app/exports/screens/rd-63-lich-tung-ngay-tuy-chinh@states.png` · MASTER §5, §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.18 §2.7, §2.8, §3.7, §3.9, §4.1 · `place-api.md` §2.1, §3.1 · `registry.md` |
| Backend thật | `travel-backend` `bd9ec40`: `ItineraryChoiceWriter`, `ChoiceLists` |
| ADR | ADR-E01 (Flutter) |
| Phiếu trước | TASK-032 AC-7, TC-15 và §11 Q2 (hoãn việc này vì khi đó chưa có route) · TASK-096 AC-05 |

## 3. Yêu cầu chức năng

**FR-T166-1: Danh sách chỗ ở gửi đi.** Thêm vào `itinerary_save.dart`:
- Hàm tính danh sách mới của một điểm đến: chỗ vừa chọn đứng đầu, sau đó là các chỗ cũ theo thứ tự cũ, bỏ chỗ trùng, giữ tối đa 3. Ví dụ đang có A, B, C: chọn C thành C, A, B; chọn D ở ngoài danh sách thành D, A, B.
- Cách gắn danh sách đó vào `ItinerarySaveDraft` cho đúng một điểm đến. `days` vẫn là cả lịch như mọi lần sửa; không gửi `isPinned`, `isManuallyEdited`, `meals`, `validUntil`.

**FR-T166-2: Hoàn tác giữ chỗ ở cũ.** Thân Hoàn tác gửi lại danh sách chỗ ở cũ của điểm đến vừa đổi, đúng thứ tự. `ItinerarySaveDraft.undoOnto` hiện bỏ mất `lodgingOptions`, nên phải sửa để giữ lại; nếu không, Hoàn tác gửi thành công mà chỗ ở không đổi về. Các lần sửa không đụng chỗ ở vẫn không gửi khoá này.

**FR-T166-3: Đổi trong tấm "Chỗ ở gợi ý" (RD-63).** Với lịch đã lưu trên máy chủ, mỗi chỗ ở có nút "Chọn", trừ chỗ đang dùng. Chỗ đang dùng là dòng mà màn đang hiện ở "Đêm" (`StayChoiceList.shown`). Chọn xong thì đóng tấm và lưu theo FR-T166-5. Danh sách chỉ có một chỗ thì tấm vẫn mở để xem, không có nút.

**FR-T166-4: Đổi từ RD-18.** Chạm một chỗ ở thì đóng tấm RD-18 và trả lựa chọn về RD-63; RD-63 lưu theo FR-T166-5 cho điểm đến của ngày đang mở tấm. Chỗ đang dùng ghi "Đang chọn" và không chạm được. Điểm đến không có mục nào trong `Itinerary.lodgingOptions` thì máy chủ không nhận, nên app báo câu ở §4 và không gửi.

**FR-T166-5: Lưu, báo, Hoàn tác.** Một đường lưu dùng chung cho hai lối vào, theo đúng cách đổi quán đang làm (`_replace` ở `day_plan_view.dart`, `ItineraryEditor.replace`):
- Dựng thân từ lịch đang giữ lúc lưu, không phải lúc mở tấm.
- Đang gửi thì báo "Đang lưu lịch trình…"; đang có lần lưu khác thì báo bận và không gửi.
- Xong thì báo "Đã đổi chỗ ở sang {tên}" kèm "Hoàn tác" trong 5 giây.
- Dòng "Đêm", quãng đường về chỗ ở và RD-64 vẽ lại theo lịch trong phản hồi. App không tự tính chi phí.

## 4. Giao diện & Trạng thái

Dùng lại tấm `_showChoices` và dòng `_ChoiceRow` của `stay_choices_section.dart`, `AppButton`, `Snackbar`. Không thêm component.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | RD-63: khung xương như hiện có. RD-18: `StateView.loading` như hiện có | Không |
| Rỗng | RD-63: "Chỗ ở: chưa xác định", không chạm được như hiện có. RD-18: câu chưa có dữ liệu như hiện có | RD-18 vẫn chọn được chỗ ở khi điểm đến có mục mà danh sách rỗng |
| Có dữ liệu | Tấm có thêm dòng "Áp dụng cho mọi đêm ở điểm đến này." dưới tiêu đề khi có nút "Chọn" (§11 Q2). Chỗ đang dùng giữ nhãn "Dùng để tính chi phí" ở RD-63, ghi "Đang chọn" ở RD-18 | "Chọn" |
| Thiếu giá, đánh giá, khoảng cách | "Giá: chưa xác định", "Đánh giá: chưa xác định", "Khoảng cách: chưa xác định"; ở RD-18 giá ghi "chưa xác định" như hiện có | Vẫn chọn được |
| Điểm đến không có mục chỗ ở | RD-18 báo "Điểm đến này chưa đổi được chỗ ở." (§11 Q2) | Tấm còn mở |
| Lỗi, mất mạng | Theo §7; dòng "Đêm" giữ theo lịch máy chủ | Chọn lại hoặc "Tải lại" |

## 5. Giao diện tích hợp & Dữ liệu

Không có route mới. Phản hồi bọc `{ success, data }`.

**`PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (§2.8). Path `tripId` UUIDv7 bắt buộc. Header `Authorization` do interceptor gắn. Không cần `Idempotency-Key`.

| Field gửi | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` đang giữ |
| `days[].date` | `YYYY-MM-DD` | ✔ | Đủ mọi ngày của lịch |
| `days[].activities[]` | `{ id, placeId, startTime, endTime }` | ✔ | Giữ nguyên như lịch đang giữ |
| `lodgingOptions[].destinationId` | UUIDv7 | ✔ | Có trong `Itinerary.lodgingOptions`; chỉ gửi điểm đến vừa đổi |
| `lodgingOptions[].placeIds` | UUIDv7[] | ✔ | 0–3 nơi, không trùng, theo hạng: chỗ ở chưa ẩn tại điểm đến đó, hoặc đang nằm trong danh sách |

`data` là `Itinerary` mới (§3.9). App đọc:

| Field nhận | Kiểu | Null | App dùng |
|---|---|---|---|
| `version` | integer | — | Lần lưu sau, Hoàn tác |
| `lodgingOptions[].destinationId` | UUIDv7 | — | Ghép với `days[].destinationId` |
| `…choices[].rank`, `isUsedForCost` | integer, boolean | — | Thứ tự, chỗ đang dùng |
| `…choices[].place` | `Place` | — | `id`, `name`, `price`, `rating`, `ratingCount`, `address`, `coordinates`; trừ `id`, `name` đều có thể thiếu |
| `…choices[].distance` | `{ meters, status }` | `meters` ✔ | Khoảng cách; chỗ mới chọn từ ngoài danh sách luôn `unknown` |
| `costEstimate` | `CostEstimate` | — | RD-64 như hiện có |

**`GET /api/app/v1/itinerary/trips/{tripId}/itinerary`** (§2.7): như hiện có, dùng khi tải lại.

**`GET /api/app/v1/place/destinations/{destinationId}/places`** (`place-api.md` §2.1): như hiện có ở RD-18, `type = lodging` theo chip hoặc `q` khi gõ. Không đổi cách gọi.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. Một điểm đến có một danh sách chỗ ở, nên đổi ở một đêm thì mọi đêm ở điểm đến đó đổi theo, kể cả khi chuyến quay lại điểm đến đó lần hai.
2. Điểm đến khác giữ nguyên: không gửi trong `lodgingOptions`.
3. Mở RD-18 từ ngày cuối của lịch vẫn đổi được chỗ ở của điểm đến ngày đó, dù ngày cuối không có dòng "Đêm".
4. Chọn chỗ ngoài danh sách khi đã có ba chỗ thì chỗ hạng ba ra khỏi danh sách. Hoàn tác trả lại đủ ba chỗ cũ.
5. Danh sách cũ rỗng thì Hoàn tác gửi `placeIds: []`.
6. Lịch vừa đọc lại trong lúc tấm "Chỗ ở gợi ý" (RD-63) còn mở mà chỗ đang dùng đã khác thì báo "Lịch vừa thay đổi. Bạn chọn lại nhé.", không gửi. Tấm RD-18 vẽ theo lịch đang giữ nên không cần kiểm này.
7. Không đổi hoạt động, giờ, cố định hay quán (BRULE-ATP-01).
8. Mất mạng, hết giờ chờ hoặc 5xx: chưa biết máy chủ đã nhận chưa. App báo lỗi rồi đọc lại lịch, không tự gửi lại; dòng "Đêm" theo bản vừa đọc.
9. Chỗ ở đã nằm trong lịch như một hoạt động có giờ vẫn chọn được; hoạt động đó giữ nguyên.
10. Thiếu khác 0 (BR-01): giá thiếu ghi "chưa xác định". Không log tên, địa chỉ chỗ ở (NFR-02).

## 7. Xử lý lỗi

| `code` | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | Snackbar kèm "Tải lại"; không ghi đè |
| `ITINERARY_VALIDATION_FAILED` | 422 | Chỉnh sửa chưa hợp lệ. | Invalid itinerary changes. | Hiện câu của `fieldErrors[0]`, đọc lại lịch |
| `ITINERARY_PLACE_NOT_ALLOWED` | 422 (fieldError) | Địa điểm không thuộc điểm đến của chuyến đi. | Place is not in this trip's destinations. | Như trên |
| `ITINERARY_DAYS_MISMATCH` | 422 (fieldError) | Danh sách ngày không khớp lịch trình. | Days do not match the itinerary. | Như trên |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Báo câu lỗi, đọc lại; RD-63 chuyển trạng thái như hiện có |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Như trên |
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Luồng đăng nhập chung |
| 5xx, mất mạng, quá giờ | — | MASTER §6 | — | Báo lỗi, đọc lại lịch (§6 luật 8) |

## 8. NFR liên quan

- NFR-10: đủ trạng thái ở §4. NFR-02: §6 luật 10.
- Nút "Chọn" có vùng chạm ≥48dp, trình đọc màn hình đọc "Chọn {tên}". Chữ 130% ở khung 360dp không tràn.

## 9. Acceptance Criteria (EARS)

- AC-01: WHEN người dùng mở tấm "Chỗ ở gợi ý" của lịch đã lưu trên máy chủ có từ hai chỗ ở THE SYSTEM SHALL hiện nút "Chọn" ở mọi chỗ ở trừ chỗ đang dùng.
- AC-02: WHEN người dùng chọn một chỗ ở khác ở RD-63 hoặc RD-18 THE SYSTEM SHALL đóng tấm, gửi một `PUT` với danh sách chỗ ở mới của đúng điểm đến đó và giữ nguyên mọi hoạt động.
- AC-03: WHEN lưu xong THE SYSTEM SHALL hiện chỗ ở mới ở dòng "Đêm" của mọi đêm tại điểm đến đó và báo "Đã đổi chỗ ở sang {tên}" kèm "Hoàn tác" (AC-LT-29.3).
- AC-04: WHEN người dùng chạm "Hoàn tác" trong 5 giây THE SYSTEM SHALL gửi lại danh sách chỗ ở cũ đúng thứ tự và hiện lại chỗ ở cũ.
- AC-05: WHEN chỗ ở đã đổi hoặc đã hoàn tác THE SYSTEM SHALL hiện chi phí ước tính theo lịch máy chủ vừa trả (AC-LT-29.3).
- AC-06: WHILE RD-18 hiện chỗ ở đang dùng THE SYSTEM SHALL ghi "Đang chọn" ở dòng đó và không cho chạm.
- AC-07: IF máy chủ trả `409 ITINERARY_VERSION_CONFLICT` THEN THE SYSTEM SHALL giữ chỗ ở cũ trên màn, báo lịch đã đổi ở máy khác kèm "Tải lại" và không gửi lại.
- AC-08: IF lưu lỗi vì mất mạng, quá giờ hoặc 5xx THEN THE SYSTEM SHALL báo lỗi, đọc lại lịch và không tự gửi lại.
- AC-09: IF chỗ đang dùng đã khác lúc mở tấm "Chỗ ở gợi ý" ở RD-63 THEN THE SYSTEM SHALL báo chọn lại và không gửi.
- AC-10: IF điểm đến không có mục trong `Itinerary.lodgingOptions` THEN THE SYSTEM SHALL báo chưa đổi được chỗ ở, giữ tấm RD-18 và không gửi.
- AC-11: WHILE đang xem phương án chưa chọn THE SYSTEM SHALL giữ tấm "Chỗ ở gợi ý" chỉ để xem.

## 10. Test Cases

Viết test trước theo TDD. Dữ liệu giả ở `test/`.

| # | Lớp | Case | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-T166-1 | unit, domain | Đang có A, B, C: chọn C · chọn D · đang có A: chọn B · đang rỗng: chọn A | C, A, B · D, A, B · B, A · A | AC-02 |
| TC-T166-2 | unit, domain | Thân đổi chỗ ở của lịch 3 ngày, hai điểm đến | `lodgingOptions` chỉ có điểm đến vừa đổi; đủ 3 ngày, hoạt động như cũ; không có `isPinned`, `isManuallyEdited`, `meals`, `validUntil` | AC-02 |
| TC-T166-3 | unit, domain | `undoOnto` của lần đổi chỗ ở · danh sách cũ rỗng · của lần đổi giờ | `placeIds` cũ đúng thứ tự, `version` của lần lưu · `placeIds: []` · không có khoá `lodgingOptions` | AC-04 |
| TC-T166-4 | widget, RD-63 | Lịch 4 ngày, ba ngày đầu ở A, ba chỗ ở; mở tấm ở ngày 1, chọn chỗ hạng 3 | Hai nút "Chọn"; một `PUT`; dòng "Đêm" ngày 1, 2, 3 đều là chỗ mới; snackbar "Đã đổi chỗ ở sang {tên}" | AC-01, 02, 03 |
| TC-T166-5 | widget, RD-63 | Sau TC-T166-4 chạm "Hoàn tác" · để quá 5 giây | `PUT` thứ hai có danh sách cũ, dòng "Đêm" về chỗ cũ · snackbar tự đóng, không có `PUT` | AC-04 |
| TC-T166-6 | widget, RD-63 | Phản hồi có `costEstimate` mới; mở RD-64 trước và sau Hoàn tác | Số tiền theo phản hồi từng lần | AC-05 |
| TC-T166-7 | widget, RD-63 | `409` · mất mạng · `422 ITINERARY_PLACE_NOT_ALLOWED` | Câu xung đột kèm "Tải lại", không `PUT` thêm · câu mất mạng, một `GET`, không `PUT` thêm · câu của `fieldErrors`, một `GET` | AC-07, 08 |
| TC-T166-8 | widget, RD-63 | Lịch đọc lại có chỗ đang dùng khác khi tấm còn mở · bấm khi đang có lần lưu khác | "Lịch vừa thay đổi. Bạn chọn lại nhé.", không `PUT` · câu bận, không `PUT` thứ hai | AC-09 |
| TC-T166-9 | widget, RD-63 | Phương án chưa chọn · một chỗ ở duy nhất · thiếu giá · chữ 130% ở khung 360dp | Không có nút · không có nút · "Giá: chưa xác định", vẫn có nút · không tràn, nút ≥48dp, đọc "Chọn {tên}" | AC-01, 11 |
| TC-T166-10 | widget, RD-18 | Chip Chỗ ở: chạm chỗ ngoài danh sách · gõ tên rồi chạm kết quả là chỗ ở · mở từ ngày cuối | Tấm đóng, `PUT` có chỗ đó đứng đầu, snackbar đúng câu, kèm "Hoàn tác" | AC-02, 03 |
| TC-T166-11 | widget, RD-18 | Dòng chỗ đang dùng · điểm đến không có mục chỗ ở | "Đang chọn", chạm không làm gì · câu chưa đổi được, tấm còn mở, không `PUT` | AC-06, 10 |
| TC-T166-12 | widget, RD-18 | Đang tải · không có chỗ ở · lỗi · mất mạng | Bốn trạng thái như hiện có, "Thử lại" đọc lại | NFR-10 |
| TC-T166-13 | staging, tự bỏ qua khi thiếu biến | Chuyến ở `STAGING_EDIT_TRIP_ID`: đổi chỗ ở sang chỗ hạng 2, đọc lại, rồi hoàn tác | Hạng 1 là chỗ vừa chọn, `isUsedForCost = true`; sau hoàn tác về đúng danh sách cũ | AC-02, 04 |

**10.1 Test cũ phải đổi giá trị mong đợi (Type B, Sang duyệt 29/12, §11 Q1)**

| Test hiện có | Đang mong đợi | Đổi thành |
|---|---|---|
| `add_to_itinerary_sheet_test.dart` TC-26, bước chạm "Khách sạn Sông Hàn" (TASK-032 AC-15) | Báo "Chưa đổi được chỗ ở…", không `PUT` | Bỏ bước này khỏi TC-26; hành vi mới ở TC-T166-10, 11. Các bước còn lại giữ nguyên |
| `stay_choices_section_test.dart` TC-06, ca "chỗ ở: thêm khoảng cách" (TASK-096 AC-05) | Tấm chỉ xem | Có nút "Chọn" ở chỗ không đang dùng; các kiểm tra khác giữ nguyên |

**Map TEST_PLAN:** SP-16, thêm bước đổi chỗ ở ở dòng "Đêm", xem lại chi phí, rồi Hoàn tác. Không gọi AI, không cần eval case.

## 11. Giả định & Câu hỏi mở

- **Q1 (Sang duyệt 29/12): đổi hai giá trị mong đợi cũ ở §10.1.** Hai chỗ đó ghi lại lúc máy chủ chưa đổi được chỗ ở. Đề xuất: duyệt, vì AC-LT-29.3 yêu cầu hành vi mới.
- **Q2 (Sang duyệt 29/12): hai câu design chưa có.** "Áp dụng cho mọi đêm ở điểm đến này." để người dùng biết đổi một đêm là đổi cả điểm đến; "Điểm đến này chưa đổi được chỗ ở." khi máy chủ không có mục chỗ ở.
- **Q3 (Sang duyệt 29/12): page spec RD-63** còn ghi tấm "Chỗ ở gợi ý" chỉ để xem, không có nút chọn, và contract không có field chọn chỗ ở (dòng 54, 73, 129, 133, 137). Đề xuất: sửa bằng một commit `design(rd-63)` trong cùng PR với phiếu này, trước khi code (rule 08). RD-18 đã mô tả đúng.
- **A1:** RD-63 chỉ đưa các chỗ ở máy chủ gợi ý (F-29: "trong 3 lựa chọn"). Muốn chỗ khác thì vào RD-18.
- **A2:** khoảng cách của chỗ ở luôn "chưa xác định" vì mốc đo chưa chốt (CQ-IT-05).
- **A3:** lên lịch lại rồi chọn phương án mới thì chỗ ở theo phương án đó, không giữ chỗ đã đổi.
- **A4:** B-11 chưa xong nên app chưa ẩn nút với Người xem.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary_save.dart` — sửa (danh sách mới, gắn vào bản nháp, `undoOnto` giữ `lodgingOptions`)
- `lib/features/itinerary/state/add_to_itinerary_controller.dart` — sửa (thêm một kết quả `AddOutcome` cho chỗ ở được chọn)
- `lib/features/itinerary/presentation/stay_choices_section.dart` — sửa (nút "Chọn" trong tấm chỗ ở)
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — sửa (chạm chỗ ở, "Đang chọn")
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (lưu, báo, Hoàn tác)
- `lib/core/l10n/arb/app_vi.arb` — sửa (bỏ `placeLodgingUnsupported`; thêm câu báo đã đổi và hai câu ở §11 Q2; dùng lại `placeChoose`, `placeChooseThis`, `mealCurrent`)
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/itinerary/domain/swap_lodging_test.dart` — tạo mới (TC-T166-1 → 3)
- `test/features/itinerary/presentation/stay_choices_section_test.dart` — sửa (TC-T166-4 → 9, §10.1)
- `test/features/itinerary/add_to_itinerary_sheet_test.dart` — sửa (TC-T166-10 → 12, §10.1)
- `test/staging/itinerary_staging_test.dart` — sửa (TC-T166-13)

Tổng 12 file. Journal, TEST_PLAN và dashboard không tính.
