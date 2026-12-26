# TASK-033: RD-18 — Thêm vào lịch: nhập thủ công, ghim vị trí trên bản đồ (phần 1: nhập thủ công)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7,5h · **Session**: 1 Claude Code session
**Chain**: CH-032-them-vao-lich (2/4) — TASK-032 tấm tìm và thêm nơi có sẵn → **TASK-033 nhập thủ công** → TASK-107 ghim vị trí · TASK-088 mục "Chưa xếp giờ" (chỉ cần TASK-032)
**Dependencies**: TASK-032 (blocks, đã merge) — tấm RD-18, tấm RD-63m, đường lưu và cách đối chiếu lần lưu chưa rõ · travel-backend issue #117 mục 2, tức dòng 3 của bảng handoff 24/12 (contract, **chưa ký**, staging chưa có) — đặc tả nháp `docs/rd-spec/api-contracts/itinerary.md` §2.3; test chạy bằng adapter HTTP giả trong `test/`
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-033` (26/12, trên `travel-spec` `91eaa4c` cộng hai nháp này) ra, với phiếu chưa có mã ở `main`: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (031, 035–039, 043, 044, 086–088, 107) · `lib/core/di/data_overrides.dart` (030, 034, 035, 037–040, 043, 086, 103) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (034, 088, 107) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 034, 039, 086, 088, 107) · `lib/features/itinerary/data/itinerary_mapper.dart` (088, 107) · `lib/features/itinerary/domain/itinerary_save.dart`, `test/staging/itinerary_staging_test.dart`, `test/features/itinerary/add_to_itinerary_data_test.dart`, `test/features/itinerary/add_to_itinerary_sheet_test.dart`, `test/features/itinerary/manual_entry_sheet_test.dart`, `lib/features/itinerary/presentation/manual_entry_sheet.dart`, `lib/features/itinerary/state/add_to_itinerary_controller.dart` (107). Các file còn lại chỉ trùng phiếu đã merge
**Trạng thái**: Viết lại 26/12 từ bản dữ liệu giả 22/12, Sang duyệt 26/12 cùng §11. Sang chốt 26/12: tách ghim vị trí thành TASK-107; viết phiếu ngay, phần backend chưa có thì handoff. Cỡ L (chạm contract). Chỉ merge khi staging có route (§11 Q1).

## 1. Mục đích & Phạm vi

Ở tấm RD-18, nút "Nhập thủ công" hiện chỉ báo "Chưa nhập thủ công được. Tính năng sẽ có ở bản sau." Phiếu này cho người dùng tự đặt tên một nơi không có trong dữ liệu (nhà người quen, quán chưa có tên), chọn ngày, giờ rồi lưu vào lịch trên máy chủ.

**Trong phạm vi**
1. Tấm "Nhập thủ công" (RD-18g): tên, ba chip điền nhanh, "Quay lại tìm kiếm", "Chọn ngày và giờ".
2. Lưu nơi tự nhập bằng `POST …/itinerary/activities` với `source = manual`, dùng chung cách chống thêm trùng của TASK-032.

**Ngoài phạm vi**
- Màn "Ghim vị trí" (RD-18h), dòng "Ghim vị trí trên bản đồ" trong tấm, `source = pinned`: TASK-107. Tới lúc đó dòng này ẩn, nút chân "Ghim vị trí" vẫn báo chưa hỗ trợ.
- "Chưa xác định ngày giờ" (`startTime = null`): issue #117 mục 1.
- Ô địa chỉ (`custom.address`), "Loại địa điểm", "Bạn sẽ làm gì ở đây?" của RD-63m.
- Sửa tên, xoá nơi tự nhập sau khi thêm; "Hoàn tác" (TASK-032 §11 Q6).
- Phương án đang xem và chuyến cục bộ: giữ như TASK-032.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-30: AC-LT-30.3 (phần lối nhập thủ công), AC-LT-30.4, phần "Đã thêm vào <ngày>" của AC-LT-30.6, AC-LT-30.7 · FR-LT-25: AC-LT-25.7 (xung đột) · BR-01 |
| NFR | NFR-02 (không log PII), NFR-10 (trạng thái màn), NFR-13 (chống gửi trùng) |
| Feature List v1.7 | F-30 (Must) · SCR-EU-18 |
| USERFLOW v1.2 | UF-05 |
| Design | `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (tấm "Nhập thủ công", khung RD-18g) · export `specs/afp-design/app/exports/screens/rd-18-them-vao-lich@states.png` · prototype `spikes/design/man-18.js` (`OVER.hand18`) · `MASTER.md` §5, §6 |
| Contract CONSUME | **Nháp, chưa ký:** `docs/rd-spec/api-contracts/itinerary.md` §2.3, §3.1, §3.3, §4 · Đã ký: `itinerary-api.md` v0.13 §2.8, §3.9 |
| ADR | ADR-E01, ADR-E07 (đổi repository bằng override provider) |
| Consumer | `afp-app` |
| Chain | TASK-032: tìm, thêm nơi có sẵn, đường lưu. TASK-033: nơi tự nhập. TASK-107: toạ độ ghim. TASK-088: "Chưa xếp giờ" |

## 3. Yêu cầu chức năng

**FR-T033-1: Mở "Nhập thủ công".**
- Nút chân "Nhập thủ công" ở tấm RD-18 mở tấm "Nhập thủ công": đầu tấm "Nhập thủ công", dòng phụ "Thêm vào ngày {n}", nút đóng.
- Ô tìm có chữ và lần tìm của chữ đó trả danh sách rỗng thì điền sẵn chữ đó (đã cắt khoảng trắng, lấy 60 ký tự đầu). Còn lại, kể cả khi tìm đang chạy hoặc lỗi, tên để trống.
- Trạng thái "Loại chưa có dữ liệu" và "Không thấy kết quả" có thêm nút "Nhập thủ công" dưới câu đang có, mở cùng tấm. Câu chữ hiện có giữ nguyên.
- Tấm này là **nội dung thay chỗ** trong cùng tấm trượt RD-18 (như prototype), không mở thêm một tấm chồng lên. Nhờ vậy chữ tìm và chip còn nguyên, câu báo dùng chung messenger của RD-18 không bị che, và `_finish` đóng một lần là về RD-63.
- "Quay lại tìm kiếm" và nút quay lại của máy về nội dung tìm, còn chữ tìm và chip. Nút đóng thì đóng tấm về RD-63, không đổi lịch.

**FR-T033-2: Tên hoạt động.** Mục "Tên hoạt động", ô "Nhập tên hoạt động", tối đa 60 ký tự. Ba chip "Đi dạo", "Mua sắm", "Gặp bạn bè" thay tên bằng chữ của chip. "Chọn ngày và giờ" khoá khi tên trống hoặc chỉ có khoảng trắng.

**FR-T033-3: Chọn ngày, giờ.** "Chọn ngày và giờ" mở tấm RD-63m của TASK-032 với tên đã cắt khoảng trắng, đã gộp khoảng trắng liền nhau thành một, không có thời lượng (người dùng phải chọn, không điền sẵn). Truyền `hasOpeningHours = true` để không hiện cảnh báo thiếu giờ mở cửa, vì nơi tự nhập không có khái niệm này. Đóng RD-63m thì về tấm "Nhập thủ công", còn tên.

**FR-T033-4: Lưu nơi tự nhập.**
- Interface mới `CustomActivityRepository.add(tripId, request, idempotencyKey)` ở `itinerary_save.dart`, trả `Result<Itinerary>`. `RemoteItineraryRepository` hiện thực bằng `ApiClient.post`, lấy lịch từ `data.itinerary`. Không thêm hàm vào `ItinerarySaveRepository`, nên kho giả của test TASK-032 không phải sửa.
- `kind` theo chip đang chọn ở RD-18 lúc mở tấm: Tham quan và Tour → `attraction`, Ăn uống → `dining`, Chỗ ở → `lodging` (§11 A1).
- `SavedItineraryController` dùng chung một chốt "đang lưu", một chỗ ghi bản ghi chưa rõ cho cả `PUT` và `POST`. Lưu xong thì thay state bằng lịch trong phản hồi.
- Thành công: đóng các tấm, RD-63 chuyển tới ngày vừa thêm, snackbar "Đã thêm vào {ngày}". Chữ ở ô tìm **không** vào "Tìm gần đây", vì không dẫn tới nơi có sẵn nào (AC-LT-30.7).

**FR-T033-5: Chống thêm trùng.** Đi qua `AddToItinerary` của TASK-032, không viết luồng thứ hai.
- Khoá nhận dạng chung thay cho `String placeId` ở mọi chỗ đang so nơi: `UnclearSave`, `AddChoice.matches`, `_untold`, `_savedFor`, `sheetClosed`, `ItineraryNotice.untold`, bảng chữ tìm `_queries` của RD-18 và `_recheck` ở `day_plan_view.dart`. Nơi có sẵn: khoá là `placeId`, hành vi không đổi. Nơi tự nhập: khoá là tên.
- Nơi tự nhập coi là đã lưu khi lịch có hoạt động **mới** (id ngoài lịch gốc) trùng ngày, giờ bắt đầu, giờ kết thúc, trùng tên, và `place.origin` khác `catalog`. `origin` vắng hoặc lạ vẫn tính là khớp: báo "đã thêm" nhầm thì người dùng nhìn lịch thấy ngay, còn bỏ sót thì thêm trùng.
- So tên sau khi cắt hai đầu và gộp khoảng trắng ở cả hai phía. App gửi tên đã gộp sẵn nên máy chủ không còn gì để gộp. Khác dạng Unicode thì app không tự chuẩn hoá được nếu không thêm package; handoff H3 yêu cầu máy chủ trả đúng tên đã nhận.
- Mỗi thân mới có một `Idempotency-Key` sinh bằng `generateUuidV7()`. "Thử lại" gửi đúng thân cũ, đúng key cũ. Đổi lựa chọn hoặc đọc lại lịch rồi thêm lại là thân mới, key mới.
- `409 COMMON_IDEMPOTENCY_IN_PROGRESS`: lần trước còn đang xử lý. Giữ bản ghi, hiện banner và "Thử lại" cùng key; không coi là thất bại.

## 4. Giao diện & Trạng thái

Tấm RD-18g theo page spec và export ở §2. Component: `BottomSheet`, `TextField`, `ChipGroup`, `Button`, `IconButton`, `StateView`. Không thêm token.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Tên trống | Mới mở, hoặc xoá hết chữ | Nút "Chọn ngày và giờ" khoá | Gõ, chọn chip |
| Có tên (RD-18g) | Có ít nhất một ký tự | Nút mở | Tiếp |
| Đang tải | Đang `POST` | Nút "Thêm vào chuyến đi" ở RD-63m bận, không đóng được tấm | Không |
| Rỗng | Không áp: tấm không đọc danh sách | — | — |
| Lỗi dữ liệu nơi | `422 ITINERARY_CUSTOM_PLACE_INVALID` | Về tấm "Nhập thủ công", câu của máy chủ dưới ô tên | Sửa tên; gõ thì câu mất |
| Lỗi khác | 5xx, `409`, `422` khác | Banner trong RD-63m như TASK-032 | "Thử lại" hoặc "Tải lại" |
| Mất mạng | `OfflineFailure`, `NetworkFailure` | Banner trong RD-63m, giữ lựa chọn | "Thử lại" cùng key |

## 5. Giao diện tích hợp & Dữ liệu

⚠️ Route dưới đây là đặc tả nháp của `travel-connect`. Kiểm `/v3/api-docs` staging 26/12: `…/itinerary/activities` chỉ có `PUT`, `placeId` bắt buộc. Backend đổi khác thì sửa §5, §7 trước khi merge.

### 5.1 `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` (`itinerary.md` §2.3)

Header `Authorization`, `Idempotency-Key` (bắt buộc).

| Field | Kiểu | Bắt buộc | Ràng buộc | App gửi |
|---|---|---|---|---|
| `itineraryVersion` | integer | ✔ | Bản đang giữ | `Itinerary.version` |
| `source` | enum | ✔ | `catalog` · `manual` · `pinned` · `tour` · `event` | `manual` |
| `custom.name` | string | ✔ | 1–100 ký tự, PII | Tên đã cắt hai đầu và gộp khoảng trắng, tối đa 60 |
| `custom.kind` | enum | ✔ | `attraction` · `dining` · `lodging` | FR-T033-4 |
| `custom.coordinates` | object \| null | ✔ | `null` khi `manual` | `null` |
| `custom.address` | string | — | ≤ 200 ký tự, PII | Không gửi |
| `date` | `YYYY-MM-DD` | ✔ | Một ngày của lịch | Từ RD-63m |
| `startTime` | `HH:mm` \| null | — | | Từ RD-63m, luôn có |
| `durationMinutes` | integer \| null | — | 5–1.440 | Từ RD-63m, luôn có |

Response `201`: `{ success, data: ItineraryResult }`.

| Field | Kiểu | Null | App dùng |
|---|---|---|---|
| `itinerary` | `Itinerary` | — | Thay state |
| `itinerary.days[].activities[].place.origin` | `catalog` · `user_manual` · `user_pinned` | — | Đối chiếu lần lưu chưa rõ |
| `changedActivityIds`, `unscheduledSuggestionId`, `undo` | — | — | Không đọc |

### 5.2 `PUT …/itinerary/activities` (`itinerary-api.md` v0.13 §2.8, đã dùng)

App gửi lại `placeId` của **mọi** hoạt động đang có. Khi lịch có nơi tự nhập, `placeId` đó là `place.id` của nơi tự nhập. Contract hiện chỉ nhận nơi thuộc dữ liệu điểm đến, nên backend phải nhận thêm `placeId` của nơi tự nhập đang nằm trong chính lịch đó; nếu không, thêm một nơi tự nhập sẽ làm mọi lần thêm nơi có sẵn sau đó bị `ITINERARY_PLACE_NOT_ALLOWED`. Ghi ở handoff H2 (Sang duyệt 26/12).

## 5b. Data model & Migration

n/a: không lưu cục bộ, không thêm package. Tên đang nhập chỉ sống trong state của tấm.

## 6. Quy tắc nghiệp vụ & Biên

1. Tên sau khi cắt khoảng trắng phải có ít nhất một ký tự; app giới hạn 60 theo design, contract cho 100.
2. Không gán toạ độ thay cho người dùng, kể cả toạ độ điểm đến. Chặng nối tới nơi này hiện "chưa xác định" theo dữ liệu máy chủ (AC-LT-30.4).
3. Không log tên nơi tự nhập, kể cả trong báo lỗi crash.
4. Hai hoạt động tự nhập trùng tên ở giờ khác nhau là hợp lệ, trừ khi lần lưu trước còn chưa rõ hoặc chưa được báo cho người dùng (luật 6 của TASK-032 §6).
5. Đóng RD-63m lúc kết quả chưa rõ thì đối chiếu như TASK-032, không gửi gì thêm. Đọc lại thấy đã lưu: đóng tấm RD-18, báo "Đã thêm vào {ngày}". Đọc lại lỗi: ở lại nội dung "Nhập thủ công", còn tên, snackbar "Chưa rõ {tên} đã được thêm hay chưa." kèm "Tải lại".

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `ITINERARY_VALIDATION_FAILED` + `ITINERARY_CUSTOM_PLACE_INVALID` | 422 | Cần nhập tên nơi; nơi ghim cần có vị trí. | A name is required; a pinned place needs a location. | Đóng RD-63m, câu dưới ô tên |
| `ITINERARY_VALIDATION_FAILED` + `ITINERARY_DURATION_OUT_OF_RANGE` | 422 | Thời lượng từ 5 phút đến 24 giờ. | Duration must be 5 minutes to 24 hours. | Banner trong RD-63m |
| `ITINERARY_VALIDATION_FAILED` + `ITINERARY_DAYS_MISMATCH` | 422 | Câu của máy chủ | Câu của máy chủ | Banner + "Tải lại" (TASK-032) |
| `ITINERARY_VERSION_CONFLICT` | 409 | Câu của máy chủ | Câu của máy chủ | Banner + "Tải lại" (TASK-032) |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Câu của máy chủ | Câu của máy chủ | Banner + "Thử lại" cùng key |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH`, `422` khác | 422 | Câu của máy chủ | Câu của máy chủ | Banner; người dùng bấm thêm lại thì là key mới |
| `TRIP_NOT_EDITOR` | 403 | Bạn chỉ xem được lịch trình này, không sửa được. | You can view this itinerary but not edit it. | Banner trong RD-63m, không có "Thử lại" |
| `TRIP_NOT_FOUND`, `ITINERARY_NOT_FOUND` | 404 | Câu của máy chủ | Câu của máy chủ | Đóng các tấm, RD-63 tự hiện trạng thái (TASK-032) |
| Mất mạng, hết giờ chờ, 5xx | — | — | — | Banner + "Thử lại" cùng key, giữ lựa chọn |

`messageVi` trống thì dùng câu chung của app (rule 04).

## 8. NFR liên quan

- NFR-02: không log tên nơi, token. NFR-13: thử lại giữ `Idempotency-Key`.
- Vùng chạm ≥48dp; cỡ chữ 130% trên 360×640 không tràn, bàn phím không che nút chính.
- Coverage ≥70% toàn hệ, ≥85% cho `add_to_itinerary_controller.dart` và `itinerary_save.dart`.

## 9. Acceptance Criteria (EARS)

Giữ nguyên văn từ bản 22/12 (AC-4, AC-7 chuyển nguyên văn sang TASK-107 §9):

- AC-1: WHEN người dùng chạm "Nhập thủ công" ở tấm RD-18 THE SYSTEM SHALL mở tấm "Nhập thủ công"; IF ô tìm có chữ mà không có kết quả THEN THE SYSTEM SHALL điền sẵn chữ đó vào "Tên hoạt động".
- AC-2: WHILE tên hoạt động trống THE SYSTEM SHALL khoá nút "Chọn ngày và giờ" (AC-LT-30.4).
- AC-3: WHEN người dùng chạm chip "Đi dạo", "Mua sắm" hoặc "Gặp bạn bè" THE SYSTEM SHALL điền chữ của chip vào tên.
- AC-5: WHEN người dùng thêm nơi chưa ghim THE SYSTEM SHALL thêm hoạt động `source = manual`, không có toạ độ; WHEN đã ghim THE SYSTEM SHALL thêm với `source = pinned` và toạ độ đã ghim; THE SYSTEM SHALL báo "Đã thêm vào {ngày}". *(Vế "đã ghim" nghiệm thu ở TASK-107.)*
- AC-6: WHEN người dùng chạm "Quay lại tìm kiếm" THE SYSTEM SHALL về tấm RD-18 còn nguyên chữ tìm.

Thêm mới:

- AC-8: WHEN người dùng chạm "Thử lại" sau khi mất mạng, hết giờ chờ hoặc 5xx THE SYSTEM SHALL gửi đúng thân cũ với đúng `Idempotency-Key` cũ.
- AC-9: IF lần thêm trước chưa rõ kết quả và lịch đọc lại đã có nơi đó THEN THE SYSTEM SHALL báo đã thêm và không gửi lần nữa.
- AC-10: IF máy chủ trả `ITINERARY_CUSTOM_PLACE_INVALID` THEN THE SYSTEM SHALL về tấm "Nhập thủ công", giữ tên và hiện câu của máy chủ dưới ô tên.
- AC-11: WHEN người dùng thêm nơi có sẵn vào lịch đang có nơi tự nhập THE SYSTEM SHALL gửi `PUT` còn đủ hoạt động tự nhập với `id` và `placeId` cũ.
- AC-12: THE SYSTEM SHALL không ghi tên nơi tự nhập vào log.

## 10. Test Cases

`test(TASK-033)` đỏ trước `feat(TASK-033)` (cỡ L). Mọi bản giả nằm trong `test/`.

Giữ nguyên văn:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-03 | Widget: RD-18 gõ "zzz" → "Nhập thủ công" · mở từ nút chân khi ô tìm trống | Ô tên có "zzz" · ô tên trống, nút "Chọn ngày và giờ" khoá | SP-23 |
| TC-04 | Widget: chip "Mua sắm" · xoá hết tên | Tên "Mua sắm", nút mở · nút khoá | — |
| TC-05 | Widget: tên 61 ký tự | Ô dừng ở 60 ký tự | — |
| TC-06 | Widget: "Quay lại tìm kiếm" | Tấm RD-18, ô tìm còn "zzz" | — |
| TC-11 | Widget: tên "Thăm nhà cô Ba", không ghim → "Chọn ngày và giờ" → chọn 1 giờ → "Thêm vào chuyến đi" | Không có cảnh báo giờ mở cửa; `addActivity` nhận `source = manual`; snackbar "Đã thêm vào {ngày}" | SP-23 |
| TC-13 | Widget: bản giả trả `422 ITINERARY_CUSTOM_PLACE_INVALID` | Câu "Cần nhập tên nơi; nơi ghim cần có vị trí." dưới ô tên | — |

Ở TC-11, "`addActivity`" là `CustomActivityRepository.add`; "bản giả" ở TC-13 là kho giả trong `test/`.

Thêm mới:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-14 | Adapter HTTP: thêm "Thăm nhà cô Ba", chip Tham quan, 25/12, 10:30, 60 phút, `version` 5 | Đúng một `POST` tới §5.1, có `Idempotency-Key`; thân có `itineraryVersion: 5`, `source: "manual"`, `custom: {name: "Thăm nhà cô Ba", kind: "attraction", coordinates: null}`, `date: "2026-12-25"`, `startTime: "10:30"`, `durationMinutes: 60`; không có `placeId`, `custom.address` | — |
| TC-15 | Adapter HTTP: `201` có hoạt động `origin: "user_manual"` · thiếu `itinerary` | Lịch mới, `PlaceOrigin.userManual`, `version` 6 · `ServerFailure`, không ném lỗi | — |
| TC-16 | Hết giờ chờ → "Thử lại" → `201` | Hai `POST` cùng thân, cùng key; một hoạt động; "Đã thêm vào {ngày}" | — |
| TC-17 | Hết giờ chờ, máy chủ đã lưu, người dùng đổi giờ rồi bấm "Thêm vào chuyến đi" | Đọc lại, không có `POST` thứ hai, báo nơi và giờ đã thêm | — |
| TC-18 | Đối chiếu: trùng tên nhưng khác giờ · trùng tên và giờ nhưng `origin: catalog` · trùng đủ nhưng id có trong lịch gốc · tên máy chủ thừa khoảng trắng · `origin` vắng | Ba ca đầu không tính là đã lưu · hai ca sau tính là đã lưu | — |
| TC-19 | `409 COMMON_IDEMPOTENCY_IN_PROGRESS` ở lần gửi lại | Banner, "Thử lại"; lần kế vẫn cùng key; bản ghi còn | — |
| TC-20 | `409 ITINERARY_VERSION_CONFLICT` → "Tải lại" → thêm lại | Lần sau có `itineraryVersion` mới, key mới | — |
| TC-21 | Lịch có một nơi tự nhập → thêm nơi có sẵn | `PUT` còn hoạt động tự nhập, đúng `id`, `placeId` | — |
| TC-22 | Mở từ chip Ăn uống · Chỗ ở · Tour | `kind` là `dining` · `lodging` · `attraction` | — |
| TC-23 | Danh sách rỗng ở chip Tham quan · không thấy kết quả "zzz" | Câu cũ còn nguyên, có nút "Nhập thủ công" mở tấm | — |
| TC-24 | Thêm xong bằng tên lấy từ ô tìm "zzz", mở lại RD-18 | "Tìm gần đây" không có "zzz" | — |
| TC-25 | Chữ 1.3 trên 360×640, bàn phím mở | Không tràn; "Chọn ngày và giờ" thấy được, vùng chạm ≥48dp | — |
| TC-36 | Hết giờ chờ → đóng RD-63m → đọc lại đã có · đọc lại lỗi | Về RD-63, "Đã thêm vào {ngày}" · ở lại "Nhập thủ công", còn tên, thấy câu "Chưa rõ…" kèm "Tải lại"; không có `POST` thứ hai | — |
| TC-37 | Hết giờ chờ → đóng RD-63m → đóng RD-18 trong lúc đang đọc lại → lần đọc đó lỗi → "Tải lại" trên snackbar ở RD-63, lịch đã có | Báo "{tên} đã được thêm vào {ngày} lúc {giờ}.", không có `POST` thứ hai | — |
| TC-38 | Nút quay lại của máy ở "Nhập thủ công" | Về nội dung tìm, còn chữ tìm; lần nữa thì đóng tấm | — |
| TC-26 | Staging (`test/staging`, cần `STAGING_ID_TOKEN`, `STAGING_EDIT_TRIP_ID`) | Thêm nơi tự nhập rồi đọc lại thấy; thêm nơi có sẵn sau đó vẫn được. Thiếu biến thì bỏ qua | SP-23 |

### 10.1 Test cũ phải thay (Type B, Sang duyệt 26/12)

| Ca cũ | Vì sao | Thay bằng |
|---|---|---|
| TC-01, TC-02 của phiếu này (vế `manual`) | Kiểm `FakeItineraryRepository` trong `lib/`; không thêm giả vào app | TC-13, 14, 15 (vế `pinned` ở TASK-107) |
| TC-26 của TASK-032, dòng "Nhập thủ công" báo chưa hỗ trợ | Nút nay mở tấm | TC-03. Các dòng khác của ca đó giữ nguyên |

Nguyên văn các ca cũ, giữ để tra, không thi công:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Repository giả: `addActivity(source: pinned)` thiếu `coordinates` · `source: manual` tên "   " | `Err(ApiFailure ITINERARY_VALIDATION_FAILED)`, fieldError `ITINERARY_CUSTOM_PLACE_INVALID` · như trên | — |
| TC-02 | Repository giả: `addActivity(source: manual, name: 'Thăm nhà cô Ba')` · `source: pinned` có toạ độ | Hoạt động `origin = user_manual`, `coordinates = null` · `origin = user_pinned`, đúng toạ độ | — |

TC-07 → TC-10, TC-12 và phần đổi của chúng ở TASK-107 §10.

Không gọi AI, không cần eval case (rule 07). SP-23 thêm vào `TEST_PLAN.md` cùng PR spec này.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 26/12):** tách hai phiếu theo màn; "cứ làm cái nào chưa có thì handoff cho backend".

**Sang chốt 26/12: "theo đề xuất" cho Q1 (a), Q2, A1**
- **Q1. Viết mã trước hay chờ backend.** (a) Viết mã và test bằng adapter giả trong `test/`, giữ PR, chỉ merge khi staging có route và TC-26 xanh. Giá: phải sửa nếu backend làm khác đặc tả. (b) Chờ contract ký rồi mới viết mã. (c) Merge ngay. Giá: người dùng nhập xong tên, giờ mới bị báo lỗi. **Đề xuất (a).** Nguồn: rule 09, `/v3/api-docs` 26/12.
- **Q2. Bảng Type B ở §10.1.** Đề xuất duyệt cả bảng.
- **A1.** `custom.kind` bắt buộc mà tấm không có ô chọn loại: lấy theo chip đang chọn. Tour thành `attraction` vì contract không nhận `tour` ở đây.

**Chờ backend (handoff, Sang duyệt 26/12):** H1 route §5.1. H2 `PUT` nhận nơi tự nhập đang có trong lịch (§5.2). H3 `place.id`, `place.destinationId` của nơi tự nhập có giá trị ổn định, tên trả về đúng như đã gửi; contract chưa nói rõ.

**Giả định**
- A2: ước tính 7,5h (mã 4h, test 3,5h), chưa đo.
- A3: tắt app khi lần lưu chưa rõ thì mất bản ghi đối chiếu, như TASK-032 A9.

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary_save.dart` — sửa
- `lib/features/itinerary/data/itinerary_api.dart` — sửa
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/data/remote_itinerary_repository.dart` — sửa
- `lib/features/itinerary/data/itinerary_repository_provider.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/features/itinerary/state/saved_itinerary_controller.dart` — sửa
- `lib/features/itinerary/state/add_to_itinerary_controller.dart` — sửa
- `lib/features/itinerary/presentation/manual_entry_sheet.dart` — tạo mới
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (chỉ `_recheck`)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/features/itinerary/add_to_itinerary_data_test.dart` — sửa
- `test/features/itinerary/add_to_itinerary_sheet_test.dart` — sửa
- `test/features/itinerary/manual_entry_sheet_test.dart` — tạo mới
- `test/staging/itinerary_staging_test.dart` — sửa

Tổng 18 file, 5 FR, 1 endpoint mới, 1 màn.
