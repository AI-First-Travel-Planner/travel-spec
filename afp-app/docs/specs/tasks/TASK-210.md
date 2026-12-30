# TASK-210: Lên lịch qua chat với La Cà, mở màn tạo chuyến điền sẵn

**Complexity**: L (công ~7h; 2 màn sẵn có RD-28, RD-31; không endpoint mới, đọc thêm một field; chạm luồng tạo chuyến đi) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 phiên
**Dependencies**: TASK-121 (blocks, đã vào `main`) — màn hỏi đáp · TASK-025 (blocks, đã vào `main`) — tạo chuyến từ RD-31 · `assistant-api.md` v0.6 §3.8 (contract, backend TASK-205 đã có trên staging)
**Parallel**: no — phần còn lại của CR-024 là TASK-208 (`lib/features/assistant/**`, `test/features/assistant/**`, `test/staging/assistant_staging_test.dart`, `lib/core/l10n/**`) và TASK-209 (`lib/app/community_navigator.dart`, `lib/core/shared/community/domain/community_navigator.dart`, `lib/features/assistant/presentation/assistant_screen.dart`, `test/support/fake_community_navigator.dart`, `test/staging/assistant_staging_test.dart`, `lib/core/l10n/**`), travel-spec #294: hai phiếu đó làm sau, gộp `main` rồi mới sửa. Phiếu khác chưa có mã trong `main` (`task-collision.sh` 31/12/2026): TASK-193 (`lib/app/community_navigator.dart`, `lib/core/shared/community/domain/community_navigator.dart`, `test/support/fake_community_navigator.dart`), TASK-201 (`lib/app/community_navigator.dart`), TASK-184 cùng nhiều phiếu khác chỉ trùng tệp chuỗi `lib/core/l10n/**`. PR vào sau thì gộp `main`
**Trạng thái**: Sang giao 31/12/2026 kèm thông báo của Backend (CR-024). Quy trình cỡ L (rule 11). `/task-review` 31/12/2026: PASS (phiếu soát dưới số nháp 208, đổi số vì trùng travel-spec #294).

## 1. Mục đích & Phạm vi

Người dùng nhờ La Cà lên lịch ở cuộc hỏi chung. La Cà hỏi dần tới khi đủ nơi đến, ngày, ngân sách. Lúc đó app mở màn tạo chuyến đã điền sẵn; người dùng xem lại rồi tự bấm tạo.

**Ngoài phạm vi:** app tự tạo chuyến hoặc tự gọi AI lên lịch (CR-024 Q1) · hiện phần đang gom khi chưa đủ (La Cà tự hỏi bằng chữ) · gửi ảnh, số lượt.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-LT-37 (trợ lý La Cà) · R-06.1 (La Cà chỉ đề xuất). PRD chưa có dòng riêng cho lên lịch qua chat, xem §11 A1 |
| Feature List | F-37 · F-16, F-17 (tạo chuyến) |
| CR | CR-024 §4.1 (Q1 Bình chốt, Q3 Sang đồng ý 31/12/2026) |
| Design | `specs/afp-design/app/pages/rd-28-tro-ly-ai.md`, `rd-31-thong-tin-chuyen.md` ⟨Δ 31/12 TASK-210⟩ |
| Contract | `afp-ecosystem/api-contracts/assistant-api.md` v0.6 §2.2, §3.1, §3.8 (CASC-E-057) · `trip-api.md` §2.2 (tạo chuyến, không đổi) |
| ADR | ADR-E07 |
| NFR | NFR-02 · NFR-10 · NFR-11 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T210-1 — Đọc thông tin chuyến.** App đọc `tripDraft` của câu trả lời ở cuộc hỏi chung. Chưa đủ (`isReady = false`) hoặc đọc sai dạng thì chỉ hiện chữ như thường, và thông tin ở câu trước coi là đã cũ.
- **FR-T210-2 — Tự mở màn tạo chuyến.** Câu trả lời đủ thông tin vừa về thì app mở RD-31 điền sẵn nơi đến, ngày, ngân sách và mọi mục tuỳ chọn đã nói. Mỗi câu trả lời chỉ tự mở một lần.
- **FR-T210-3 — Mở lại.** Quay lại chat thì dưới câu trả lời có thông tin chuyến mới nhất có nút "Xem lại thông tin chuyến".
- **FR-T210-4 — La Cà nhắc ở RD-31.** Vào từ La Cà thì góc dưới bên phải có hình La Cà và bong bóng "Mình điền sẵn rồi nè. Bạn xem lại rồi bấm tạo nhé!". Bong bóng ẩn khi chạm vào nó hoặc khi bắt đầu sửa.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Chưa đủ thông tin | Bong bóng chữ, không nút |
| Đủ thông tin, câu mới nhất | Bong bóng chữ, dưới có nút viền "Xem lại thông tin chuyến"; RD-31 tự mở |
| Đủ thông tin, câu cũ hơn | Chỉ chữ. Nút chỉ ở câu có thông tin mới nhất |
| Đủ rồi mà câu sau La Cà gom lại (`tripDraft` có, chưa đủ) | Không còn nút nào, tới khi đủ lại |
| Đủ rồi mà câu sau nói chuyện khác (`tripDraft` là `null`) | Nút giữ ở câu cũ |
| Chờ trả lời, lỗi, mất mạng, hết lượt | Như TASK-121 §4 |
| RD-31 vào từ La Cà | La Cà rộng 64 ở góc dưới phải, nằm trên chân màn; bong bóng nền `primaryContainer` (không chìm vào thẻ trắng phía sau), bo `md`, bóng `card`, bên trái hình |
| RD-31 sau khi ẩn bong bóng | Còn hình La Cà, không nhận chạm |
| RD-31 vào từ chỗ khác | Không có La Cà |

La Cà và bong bóng không che nút "Lên lịch với AI", "Lưu, lên lịch sau" ở khung 360×640, cỡ chữ 130%. Danh sách chừa thêm khoảng ở đáy để cuộn được mọi dòng ra khỏi hình. Trình đọc màn hình đọc câu của bong bóng khi màn mở; hình La Cà không đọc.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/assistant/messages/{messageId}` (đã dùng ở TASK-121), thêm field `tripDraft`:

| `TripDraft` §3.8 | Kiểu | Vào RD-31 |
|---|---|---|
| `destinations` | `{ id, name }[]` | Nơi đến theo thứ tự |
| `startDate`, `endDate` | `YYYY-MM-DD`, null | Ngày đi, ngày về |
| `budgetVnd` | integer, null | Ngân sách cả chuyến |
| `departureTime`, `returnTime` | `HH:mm`, null | Giờ đi, giờ về |
| `travelerCount` | integer, null | Số người |
| `interests` | `Interest[]` | Sở thích |
| `preferredTransport` | `TransportMode`, null | Đi trong thành phố |
| `intercityTransport` | `TransportMode`, null | Đi giữa các thành phố |
| `isReady` | boolean | Điều kiện mở màn |

Không đọc `dayCount`, `missing`: ngày đi, ngày về đã đủ và La Cà tự hỏi phần thiếu. Tạo chuyến vẫn là `POST /api/app/v1/trip/trips` của TASK-025.

## 5b. Data model & Migration

n/a: thông tin chuyến chỉ ở bộ nhớ của màn chat.

## 6. Quy tắc nghiệp vụ & Biên

1. **Dùng được khi:** `isReady` là `true`, có ít nhất một nơi đến đủ `id`, `name`, có ngày đi, ngày về (về không trước đi), ngân sách lớn hơn 0. Thiếu hoặc sai dạng bất kỳ field nào ở §5 thì bỏ cả bản, câu trả lời vẫn hiện.
2. **Chỉ ở cuộc hỏi chung.** Cuộc theo chuyến bỏ qua `tripDraft`.
3. **Mã lạ** ở sở thích, phương tiện thì bỏ mã đó. Một nơi đến thì bỏ phương tiện giữa các thành phố (FR-T025-6).
4. **Tự mở** khi chat đang ở trên cùng. Đang có màn khác nằm trên thì đợi tới lúc chat hiện lại rồi mở, vẫn một lần. Bàn phím đóng trước khi mở; chữ đang gõ dở giữ nguyên.
5. **Nút mở lại** luôn mở đúng thông tin của câu trả lời, không giữ phần đã sửa ở lần mở trước.
6. **Chưa sửa gì** thì quay lại không hỏi "Bỏ thông tin vừa nhập?" (như nháp từ RD-01).
7. **Bắt đầu sửa** là mở bất kỳ tấm hay màn nào từ RD-31. Bong bóng đã ẩn thì không hiện lại ở lần mở đó.
8. **Câu trả lời không có chữ** mà đủ thông tin thì chỉ hiện nút, không coi là lỗi.
9. **Quyền riêng tư:** không log thông tin chuyến ngoài nhật ký gỡ lỗi sẵn có của dev, staging (NFR-02).

## 7. Xử lý lỗi

| Mã | Khi nào | UX |
|---|---|---|
| `tripDraft` sai dạng | Đọc câu trả lời | Chỉ hiện chữ |
| `TRIP_VALIDATION_FAILED` (422) | Bấm tạo, máy chủ kiểm lại không đạt (vd để qua ngày) | Lỗi dưới đúng dòng, như TASK-025 §7 |
| Lỗi khác | | Như TASK-121 §7, TASK-025 §7 |

## 8. NFR liên quan

NFR-02 · NFR-10 · NFR-11 (vùng chạm 48, cỡ chữ 130%, trình đọc màn hình).

## 9. Acceptance Criteria (EARS)

- **AC-T210-1** — WHEN câu trả lời của cuộc hỏi chung có `isReady = true` về tới và màn chat đang ở trên cùng, THE SYSTEM SHALL mở RD-31 với mọi thông tin đã nói điền sẵn, đúng một lần cho câu đó.
- **AC-T210-2** — IF `isReady = false`, `tripDraft` là `null` hoặc sai dạng, THEN THE SYSTEM SHALL chỉ hiện chữ của La Cà.
- **AC-T210-3** — WHEN người dùng quay lại chat, THE SYSTEM SHALL không tự mở lại RD-31 và hiện nút "Xem lại thông tin chuyến" dưới câu trả lời có thông tin chuyến mới nhất; IF một câu sau đó có thông tin chưa đủ, THEN THE SYSTEM SHALL ẩn nút.
- **AC-T210-4** — THE SYSTEM SHALL không gọi `POST /trip/trips` cho tới khi người dùng bấm nút tạo ở RD-31.
- **AC-T210-5** — WHERE RD-31 được mở từ La Cà, THE SYSTEM SHALL hiện hình La Cà và bong bóng nhắc ở góc dưới bên phải mà không che nút tạo; WHEN người dùng chạm bong bóng hoặc bắt đầu sửa, THE SYSTEM SHALL ẩn bong bóng. Trình đọc màn hình đọc câu của bong bóng khi màn mở.
- **AC-T210-6** — WHERE RD-31 được mở từ chỗ khác, THE SYSTEM SHALL không hiện La Cà.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T210-1 | Repository: `tripDraft` đủ mọi field, `isReady = true`: Đà Nẵng, Hội An, 08/01/2027 đến 10/01/2027, 5.000.000, 07:30, 18:00, 2 người, `food`, `beach`, `motorbike`, `train` | Đọc đúng từng giá trị |
| TC-T210-2 | Repository: `isReady = false`; `null`; thiếu nơi đến; ngày `2027-02-30`; ngày về trước ngày đi; ngân sách 0; `budgetVnd` là chuỗi; `tripDraft` là mảng | Không có thông tin chuyến, chữ của câu trả lời vẫn còn |
| TC-T210-3 | Đổi sang nháp RD-31: dữ liệu TC-T210-1; mã sở thích lạ; một nơi đến có `train` | Đúng chỉ số chip; bỏ mã lạ; không có phương tiện giữa các thành phố |
| TC-T210-4 | Controller: cuộc hỏi chung; cuộc theo chuyến cùng dữ liệu | Câu trả lời có thông tin chuyến; không có |
| TC-T210-5 | Widget: câu trả lời đủ thông tin về | Mở RD-31 đúng một lần, đúng thông tin; dưới câu có "Xem lại thông tin chuyến"; bấm thì mở lần hai; bàn phím đóng trước khi mở |
| TC-T210-6 | Widget: câu trả lời về lúc có màn khác nằm trên; đóng màn đó | Chưa mở; mở đúng một lần khi chat hiện lại |
| TC-T210-7 | Widget: hai câu trả lời đều đủ thông tin; câu trả lời chưa đủ | Một nút, ở câu sau; không nút, không mở |
| TC-T210-7b | Widget: đủ thông tin, rồi câu nói chuyện khác, rồi câu gom lại chưa đủ | Còn nút; hết nút |
| TC-T210-8 | RD-31 từ La Cà | Đúng nơi đến, ngày, ngân sách, giờ, số người, sở thích, phương tiện; có bong bóng; nút tạo bấm được; chưa gọi mạng; quay lại không hỏi |
| TC-T210-9 | RD-31: chạm bong bóng; mở "Ngân sách cả chuyến" rồi đóng | Bong bóng mất, hình La Cà còn; như trên và không hiện lại. Lúc mới mở, bong bóng là vùng đọc tự động, hình không đọc |
| TC-T210-10 | RD-31 khung 360×640, cỡ chữ 130% | Không tràn; bong bóng và hình không chồng lên hai nút ở chân màn; cuộn hết thì dòng "Phương tiện" nằm trên hình |
| TC-T210-11 | RD-31 mở từ chỗ khác (chuyến mới, nháp từ RD-01) | Không có La Cà, bong bóng |
| TC-T210-12 | Đường đi thật của app: mở từ La Cà | RD-31 với nháp điền sẵn và bong bóng |
| TC-T210-13 | Staging, có `STAGING_ID_TOKEN`: "lên lịch Vũng Tàu 3 ngày 2 đêm" → "thứ Sáu tuần sau" → "5 triệu" | Câu cuối có thông tin chuyến: Vũng Tàu, 3 ngày, 5.000.000. Thiếu biến thì bỏ qua và ghi lý do |

Smoke: SP-64 (TEST_PLAN).

## 11. Giả định & Câu hỏi mở

- A1: PRD v0.9 chưa có AC cho lên lịch qua chat. Phiếu lấy AC từ CR-024 §4.1 và contract §3.8; PRD cập nhật ở đợt đồng bộ sau.
- A2: chữ nút "Xem lại thông tin chuyến" là đề xuất, CR-024 chỉ ghi "hiện nút để mở lại".
- A4: `tripDraft` là `null` cả khi hỏi chuyện khác lẫn khi người dùng thôi không đi nữa (contract §3.8), app không phân biệt được nên giữ nút.
- A3: tạo chuyến xong mà quay lại chat thì nút vẫn còn, bấm nữa là điền một chuyến khác. Chấp nhận: người dùng vẫn phải tự bấm tạo.

## 12. Files to Create/Modify

- `lib/core/shared/assistant_proposal/domain/planned_trip.dart` — tạo mới
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (mở RD-31 từ La Cà)
- `lib/app/community_navigator.dart` — sửa
- `lib/features/assistant/domain/assistant.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.freezed.dart` — sửa (sinh ra)
- `lib/features/assistant/data/dto/assistant_dto.g.dart` — sửa (sinh ra)
- `lib/features/assistant/state/assistant_chat_controller.dart` — sửa
- `lib/features/assistant/presentation/assistant_screen.dart` — sửa
- `lib/features/assistant/presentation/assistant_message_view.dart` — sửa
- `lib/features/trip_create/domain/trip_patch_builder.dart` — sửa (đổi sang nháp)
- `lib/features/trip_create/presentation/trip_info_screen.dart` — sửa
- `lib/features/trip_create/presentation/widgets/la_ca_prefilled_hint.dart` — tạo mới
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh ra)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh ra)
- `test/support/fake_community_navigator.dart` — sửa
- `test/features/assistant/data/remote_assistant_repository_test.dart` — sửa
- `test/features/assistant/state/assistant_chat_controller_test.dart` — sửa
- `test/features/assistant/assistant_screen_test.dart` — sửa
- `test/features/trip_create/trip_info_from_la_ca_test.dart` — tạo mới
- `test/staging/assistant_staging_test.dart` — sửa
