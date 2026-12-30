# TASK-211: Thanh Tạo chuyến trong trò chuyện hỏi chung với La Cà

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì chạm luồng tạo chuyến đi và vượt 12 file; 1 màn sửa, không endpoint mới) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-210 (blocks, đã vào `main`) — `tripDraft`, nút "Xem lại thông tin chuyến", mở RD-31 điền sẵn · TASK-208 (file) — cùng sửa màn, controller, DTO La Cà; PR travel-connect #322 đang mở, phiếu này gộp `main` sau khi #322 merge
**Parallel**: no — kiểm bằng `task-collision.sh` 31/12/2026, trừ các phiếu đã vào `main`: đụng TASK-208 (`lib/features/assistant/presentation/assistant_screen.dart`, `lib/features/assistant/state/assistant_chat_controller.dart`, `lib/features/assistant/domain/assistant.dart`, `lib/features/assistant/data/dto/assistant_dto.dart`, `test/features/assistant/data/remote_assistant_repository_test.dart`), TASK-209 (`lib/features/assistant/presentation/assistant_screen.dart`, `lib/app/community_navigator.dart`, `lib/core/shared/community/domain/community_navigator.dart`, `test/support/fake_community_navigator.dart`), TASK-193 (ba file điều hướng như TASK-209), TASK-201 (`lib/app/community_navigator.dart`). Chuỗi l10n (`lib/core/l10n/arb/app_vi.arb` và hai file sinh ra) trùng với mọi phiếu thêm chữ chưa xong. PR vào sau thì gộp `main`
**Trạng thái**: Sang chốt cách đặt thanh và "vẫn làm thanh" ngày 31/12/2026 (§11 A1). `/task-review` 31/12/2026: PASS sau hai lượt sửa.

## 1. Mục đích & Phạm vi

Ở cuộc hỏi chung, La Cà hỏi dần tới khi đủ thông tin rồi app mới mở màn tạo chuyến (TASK-210). Người không muốn trả lời tiếp, hoặc gặp lúc La Cà lỗi hay hết lượt hỏi, chưa có lối đi tiếp. Phiếu này thêm một thanh ngay trên ô nhập, bấm là mở RD-31 với những gì đã nói.

**Ngoài phạm vi:**
- App tự tạo chuyến hoặc tự gọi AI lên lịch (CR-024 Q1).
- Thanh ở cuộc theo chuyến: chuyến đã có rồi.
- Mang số ngày ("3 ngày") hay mức ngân sách ("tiết kiệm") sang RD-31 khi chưa có ngày và số tiền cụ thể: RD-31 không có ô cho hai giá trị này.
- Đổi luật tự mở RD-31 và nút "Xem lại thông tin chuyến" của TASK-210.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-LT-37 (trợ lý La Cà) · R-06.1 (La Cà chỉ đề xuất) · FR-AI-16, FR-AI-17 (kể chuyến, tự điền thông tin chuyến) |
| Feature List | F-37 · F-16, F-17 |
| Userflow | UF-03, UF-04, UF-06 |
| CR | CR-024 §4.1 |
| Design | `specs/afp-design/app/pages/rd-28-tro-ly-ai.md`, `rd-31-thong-tin-chuyen.md`; export `rd-28-tro-ly-ai.png`. Mockup Sang duyệt: `spikes/design/rd-28-tao-chuyen.html` (travel-connect), cách B |
| Contract | `afp-ecosystem/api-contracts/assistant-api.md` v0.6 §3.1, §3.8. Không đổi |
| ADR | ADR-E07 |
| NFR | NFR-02 · NFR-10 · NFR-11 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T211-1 — Đọc phần đã gom.** App đọc cả `tripDraft` chưa đủ (`isReady = false`) của câu trả lời ở cuộc hỏi chung.
- **FR-T211-2 — Thanh Tạo chuyến.** Sau câu trả lời đầu tiên của cuộc hỏi chung, trên ô nhập có thanh gồm ảnh, nơi đến, số người và nút "Tạo chuyến". Thanh theo thông tin mới nhất (§6 luật 1, 2).
- **FR-T211-3 — Mở RD-31.** Bấm "Tạo chuyến" thì mở RD-31 điền sẵn mọi thông tin đang có; phần thiếu để trống. Quay lại thì về đúng cuộc trò chuyện.
- **FR-T211-4 — Lúc ẩn.** Ẩn thanh khi đang gõ, và khi đã có nút "Xem lại thông tin chuyến" vì nút đó mở cùng màn với thông tin đầy đủ hơn.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Cuộc mới chưa hỏi gì, hoặc đang chờ câu trả lời đầu | Không có thanh |
| Có nơi đến | Ảnh 48 của nơi đầu tiên, tên các nơi cách nhau dấu phẩy, tối đa hai dòng; dưới là "{n} người" nếu biết. Nút chính "Tạo chuyến" |
| Nơi không có ảnh sẵn trong app | Ô 48 nền `primaryContainer`, biểu tượng ghim |
| Chưa có nơi đến | Biểu tượng ghim, "Chưa có nơi đến", "Chọn ở bước sau"; nút vẫn bấm được |
| Đang chờ câu trả lời sau, hoặc đang thử lại câu lỗi | Thanh đã hiện thì giữ nguyên, nút mờ từ lúc bấm gửi tới khi có câu trả lời, hoặc tới khi gửi không được, vì thông tin có thể đổi |
| La Cà chưa trả lời được, hoặc không làm được việc nhờ | Có thanh |
| Hết lượt hỏi | Thanh nằm trên khối "hết lượt", kể cả khi hết lượt ngay câu đầu |
| Mất mạng khi gửi câu đầu | Không có thanh; câu còn trong ô nhập như TASK-121 |
| Bàn phím đang mở | Không có thanh; đóng bàn phím thì hiện lại |
| Đã có nút "Xem lại thông tin chuyến" | Không có thanh; La Cà gom lại mà chưa đủ thì thanh hiện lại |
| Cuộc theo chuyến | Không có thanh |
| Cỡ chữ từ 120% | Nút xuống hàng riêng, rộng hết thanh |

Điều kiện ẩn luôn thắng điều kiện hiện: câu trả lời đầu đã đủ thông tin, hay hết lượt khi đang có nút "Xem lại thông tin chuyến", thì không có thanh.

Trình đọc màn hình: nút đọc "Tạo chuyến {các nơi}", chưa có nơi thì "Tạo chuyến"; ảnh và biểu tượng không đọc.

Thanh: nền `surface`, bo `lg`, bóng `card`, lề hai bên bằng ô nhập. RD-31 mở từ thanh không có La Cà và bong bóng của TASK-210, vì câu "Mình điền sẵn rồi nè" chỉ đúng khi đã đủ; AC-T210-5 áp dụng cho lối đủ thông tin.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/assistant/messages/{messageId}` (đã dùng ở TASK-121, 210). Đọc `tripDraft` cả khi `isReady = false`; không thêm endpoint, không thêm field.

| `TripDraft` §3.8 | Kiểu | Vào thanh | Vào RD-31 |
|---|---|---|---|
| `isReady` | boolean | Đủ thì hiện nút "Xem lại thông tin chuyến" (TASK-210), chưa đủ thì vào thanh | |
| `destinations` | `{ id, name }[]`, rỗng khi chưa biết | Tên, ảnh | Nơi đến theo thứ tự |
| `travelerCount` | integer, null | "{n} người" | Số người |
| `startDate`, `endDate` | `YYYY-MM-DD`, null | Không hiện | Ngày đi, ngày về khi có cả hai |
| `budgetVnd` | integer, null | Không hiện | Ngân sách cả chuyến |
| `departureTime`, `returnTime` | `HH:mm`, null | Không hiện | Giờ đi, giờ về |
| `interests` | `Interest[]` | Không hiện | Sở thích |
| `preferredTransport`, `intercityTransport` | `TransportMode`, null | Không hiện | Phương tiện |

Không đọc `dayCount`, `missing`. Tạo chuyến vẫn là `POST /api/app/v1/trip/trips` của TASK-025, chỉ khi người dùng bấm ở RD-31.

## 5b. Data model & Migration

n/a: thông tin chỉ ở bộ nhớ của màn chat.

## 6. Quy tắc nghiệp vụ & Biên

1. **Nguồn.** Dùng `tripDraft` có mặt gần nhất. `null` ở câu sau thì giữ bản trước (contract §3.8: thông tin vẫn còn).
2. **La Cà chưa gom gì** (chưa câu nào có `tripDraft` đọc được): đọc từ câu của người dùng, lấy câu gần nhất có nhắc. Nơi đến theo bộ nhận tên sẵn có (`TripDraft.fromPrompt`), tên phải đứng trọn từ ("thuế" không phải Huế), tối đa 5 nơi đầu; số người là "một mình" hoặc "{1 đến 20} người", số đứng trọn ("45 người", "1.005 người" không đọc thành 5) và số ngoài khoảng thì bỏ qua, giữ số của câu trước. Khi hết lượt, câu còn trong ô nhập cũng được đọc như câu mới nhất.
3. **Sai dạng** thì bỏ cả bản đó, câu trả lời vẫn hiện: sai kiểu, sai định dạng ngày giờ, ngày không có thật, nơi đến thiếu `id` hoặc `name`. Khác TASK-210 có chủ ý: nút "Xem lại thông tin chuyến" mất vì thông tin coi là cũ, còn thanh hiện lại theo bản đọc được gần nhất, kể cả bản đã đủ.
4. **Giá trị không dùng được** thì để trống riêng phần đó: chỉ có một trong hai ngày, ngày về trước ngày đi, ngân sách từ 0 trở xuống, số người ngoài 1 đến 20.
5. **Mã lạ** ở sở thích, phương tiện, và phương tiện giữa các thành phố khi chỉ có một nơi: như TASK-210 §6 luật 3.
6. **Chưa sửa gì** ở RD-31 thì quay lại không hỏi "Bỏ thông tin vừa nhập?".
7. **Bấm liên tiếp** chỉ mở một RD-31. Bỏ con trỏ khỏi ô nhập trước khi mở, để quay lại không bật bàn phím.
8. **Quyền riêng tư:** không log câu người dùng hay thông tin đã gom (NFR-02).

## 7. Xử lý lỗi

| Mã | Khi nào | UX |
|---|---|---|
| `tripDraft` sai dạng | Đọc câu trả lời | §6 luật 3 |
| `ASSISTANT_QUOTA_EXCEEDED` (429) | Gửi câu hỏi | Khối hết lượt như TASK-121 §7, thanh vẫn dùng được |
| Lỗi khác khi gửi, khi chờ | | Như TASK-121 §7 |
| Lỗi khi tạo chuyến | Bấm ở RD-31 | Như TASK-025 §7 |

## 8. NFR liên quan

NFR-02 · NFR-10 · NFR-11 (vùng chạm 48, cỡ chữ 130%, trình đọc màn hình).

## 9. Acceptance Criteria (EARS)

- **AC-T211-1** — WHEN câu trả lời đầu tiên của cuộc hỏi chung về, hoặc máy chủ báo hết lượt, THE SYSTEM SHALL hiện thanh Tạo chuyến trên ô nhập, trừ khi AC-T211-5 áp dụng.
- **AC-T211-2** — WHILE đã có `tripDraft` đọc được, THE SYSTEM SHALL hiện nơi đến và số người của bản gần nhất; WHILE chưa có, THE SYSTEM SHALL lấy từ câu của người dùng theo §6 luật 2.
- **AC-T211-3** — WHEN người dùng bấm "Tạo chuyến", THE SYSTEM SHALL mở RD-31 điền sẵn mọi thông tin đang có, để trống phần thiếu, và không gọi `POST /trip/trips`.
- **AC-T211-4** — IF chưa có nơi đến, THEN THE SYSTEM SHALL ghi "Chưa có nơi đến" và vẫn cho bấm, trừ khi AC-T211-7 áp dụng.
- **AC-T211-5** — WHILE bàn phím đang mở, hoặc nút "Xem lại thông tin chuyến" đang hiện, THE SYSTEM SHALL ẩn thanh.
- **AC-T211-6** — WHERE cuộc gắn với một chuyến, THE SYSTEM SHALL không hiện thanh.
- **AC-T211-7** — WHILE đang gửi câu sau, câu thử lại, hoặc đang chờ La Cà trả lời câu đó, THE SYSTEM SHALL giữ thanh và không cho bấm.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T211-1 | Repository: `isReady = false`, Đà Lạt, 2 người, `cafe` lạ và `food`, mọi field khác `null` | Phần đã gom có Đà Lạt kèm `id`, 2 người; `plannedTrip` là `null` |
| TC-T211-2 | Repository: `tripDraft` `null`; là mảng; `destinations` có phần tử thiếu `id`; `budgetVnd` là chuỗi; ngày `2027-02-30` | Không có phần đã gom, chữ của câu trả lời còn |
| TC-T211-3 | Repository: chỉ có `startDate`; ngày về trước ngày đi; ngân sách 0; 25 người, kèm Huế | Có Huế; ngày, ngân sách, số người trống |
| TC-T211-4 | Đọc từ câu người dùng: "Lên lịch Đà Lạt, 2 người" rồi "Thôi đi Vũng Tàu"; "Huế rồi Đà Nẵng, một mình"; "đi biển cho mát"; "đoàn 45 người"; "2 người" rồi "đoàn 45 người"; "Đà Lạt" rồi "gồm thuế chưa"; sáu nơi trong một câu | Vũng Tàu, 2 người; Huế, Đà Nẵng, 1 người; trống; trống; 2 người; Đà Lạt; năm nơi đầu |
| TC-T211-5 | Đổi sang nháp RD-31: phần đã gom đủ mọi field; chỉ có nơi đến, không có `id` | Đúng từng giá trị; có nơi đến, các mục còn lại trống |
| TC-T211-6 | Widget: chưa hỏi; đang chờ câu đầu; câu trả lời về | Không thanh; không thanh; "Đà Lạt", "2 người", "Tạo chuyến" |
| TC-T211-7 | Widget: câu đầu có `tripDraft` Đà Lạt, câu sau `null`, câu sau nữa Vũng Tàu | Đà Lạt; Đà Lạt; Vũng Tàu |
| TC-T211-8 | Widget: câu trả lời `failed`; `unsupported`; hết lượt ngay câu đầu | Thanh lấy từ câu người dùng, bấm được |
| TC-T211-9 | Widget: không nhắc nơi nào | "Chưa có nơi đến", "Chọn ở bước sau"; bấm mở RD-31 trống nơi đến |
| TC-T211-10 | Widget: đủ thông tin; rồi La Cà gom lại chưa đủ | Có nút "Xem lại thông tin chuyến", không thanh; hết nút, có thanh |
| TC-T211-11 | Widget: mở bàn phím rồi đóng | Ẩn; hiện lại |
| TC-T211-12 | Widget: cuộc theo chuyến có câu trả lời | Không thanh |
| TC-T211-13 | Widget: bấm nút hai lần liền bằng phím Enter | Một lần mở, đúng thông tin |
| TC-T211-14 | Widget: khung 360×640, chữ 100% và 130%, ba nơi đến | Không tràn; nút cao từ 48; ở 130% nút nằm hàng riêng |
| TC-T211-15 | Đường đi thật của app: mở từ thanh | RD-31 có nơi đến, số người; không có La Cà nhắc; chưa gọi `POST`; quay lại không hỏi, cuộc trò chuyện còn |
| TC-T211-16 | Trình đọc màn hình: có Đà Lạt; chưa có nơi | "Tạo chuyến Đà Lạt"; "Tạo chuyến" |
| TC-T211-17 | Widget: đang gửi câu thứ hai, chưa có `202`; đang chờ trả lời; La Cà lỗi câu đầu rồi bấm Thử lại; câu thứ hai mất mạng | Thanh còn, nút mờ, bấm không mở gì ở ba lúc đầu; có câu trả lời hoặc gửi không được thì bấm được |
| TC-T211-18 | Widget: câu trả lời đầu đủ thông tin ngay; đang có nút "Xem lại" mà gửi câu sau thì hết lượt | Không thanh ở cả hai |
| TC-T211-19 | Widget: mất mạng khi gửi câu đầu | Không thanh, câu còn trong ô nhập |
| TC-T211-20 | Widget: có `tripDraft` Đà Lạt chưa đủ, câu sau hết lượt; chưa có `tripDraft`, câu sau "Thôi đi Vũng Tàu" hết lượt | Thanh giữ Đà Lạt, nằm trên khối hết lượt, bấm được; Vũng Tàu |
| TC-T211-21 | Widget: nơi đến Sa Pa | Biểu tượng ghim, không có ảnh nơi khác |
| TC-T211-22 | Widget: bản đủ thông tin, câu sau `tripDraft` sai dạng | Hết nút "Xem lại", thanh hiện theo bản đủ |

Smoke: SP-65 (TEST_PLAN).

## 11. Giả định & Câu hỏi mở

- A1: Sang chọn cách B trong ba cách của mockup, rồi chọn "Sửa câu gửi và vẫn làm thanh" sau khi biết TASK-210 đã vào `main` (31/12/2026). Phần sửa câu gửi ở Trang chủ là việc cỡ S riêng, không thuộc phiếu này.
- A2: PRD v0.9 chưa có AC riêng cho lối tạo chuyến từ trò chuyện, như TASK-210 §11 A1; cập nhật ở đợt đồng bộ sau.
- A3: người dùng nói "thôi không đi nữa" thì `tripDraft` là `null`, app không phân biệt được với hỏi chuyện khác nên thanh giữ thông tin cũ (như TASK-210 §11 A4).
- A4: bộ nhận tên nơi chỉ có danh sách sẵn trong app. Nơi khác thì thanh ghi "Chưa có nơi đến" cho tới khi La Cà gom. Bộ này chỉ bỏ nơi xuất phát sau chữ "từ" với TP.HCM, nên "Đi Đà Nẵng từ Hà Nội" điền cả hai nơi; người dùng sửa ở RD-31.
- A5: nút mờ khi La Cà đang trả lời là lựa chọn lúc viết phiếu, để không đổi luật tự mở của TASK-210 §6 luật 4. Chờ tối đa 75 giây (TASK-121).

## 12. Files to Create/Modify

- `lib/core/shared/assistant_proposal/domain/partial_trip.dart` — tạo mới
- `lib/core/shared/community/domain/community_navigator.dart` — sửa (mở RD-31 với phần đã gom)
- `lib/app/community_navigator.dart` — sửa
- `lib/features/assistant/domain/assistant.dart` — sửa
- `lib/features/assistant/data/dto/assistant_dto.dart` — sửa
- `lib/features/assistant/state/assistant_chat_controller.dart` — sửa
- `lib/features/assistant/presentation/assistant_screen.dart` — sửa
- `lib/features/assistant/presentation/create_trip_bar.dart` — tạo mới
- `lib/features/trip_create/domain/trip_patch_builder.dart` — sửa (đổi sang nháp)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh ra)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh ra)
- `test/support/fake_community_navigator.dart` — sửa
- `test/core/shared/assistant_proposal/partial_trip_test.dart` — tạo mới
- `test/features/assistant/data/remote_assistant_repository_test.dart` — sửa
- `test/features/assistant/create_trip_bar_test.dart` — tạo mới
- `test/features/trip_create/trip_info_from_la_ca_test.dart` — sửa
