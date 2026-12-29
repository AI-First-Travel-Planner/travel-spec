# TASK-169: Thêm nơi có sẵn vào lịch, mục "Chưa xếp giờ", toạ độ điểm đến
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 phiên làm việc
**Chain**: CH-169-them-noi (1/5): 169 → 170 → 179 → 171 → 172
**Dependencies**: `itinerary-api.md` v0.20 §2.6, 2.11, 2.12, `trip-api.md` v0.4 §3.1 (contract, PR travel-spec 222) — phải merge trước khi code. Không chờ phiếu nào khác trong chain
**Parallel**: no — `UnscheduledSuggestions.java`, `ItineraryService.java`, `ItineraryEditService.java` với TASK-170; `ItineraryAddService.java`, `AddActivityRequest.java`, `ItineraryController.java`, `ErrorCode.java`, `ItineraryAddIT.java`, `travel-backend.postman_collection.json` với TASK-172, cả hai làm sau phiếu này; `DestinationResponse.java`, `travel-backend.postman_collection.json` với TASK-174, `ApiPaths.java` với TASK-176, `MIGRATIONS.md` với TASK-170, 174, 176 (A3) (kiểm bằng `task-collision.sh` 29/12/2026; phiếu đã merge không kể)

> Viết 29/12/2026 theo CR-019 §5.8 dòng 1, đối chiếu `travel-backend` ở `64b12af`. Bình chốt CQ-IT-08, CQ-IT-09 cùng ngày.

## 1. Mục đích & Phạm vi
Ví dụ: đang xem lịch Đà Nẵng, người dùng muốn thêm Chợ Hàn vào ngày 2.
- Chọn 9:00, ở lại 60 phút: Chợ Hàn vào ngày 2 lúc 9:00–10:00.
- Chưa biết giờ: Chợ Hàn nằm ở "Chưa xếp giờ". Tạo lại lịch rồi chọn phương án mới thì Chợ Hàn vẫn còn ở đó, trừ khi phương án đã xếp giờ cho nó.

Hiện nay máy chủ chỉ có `PUT` cả danh sách hoạt động, không nhận nơi chưa có giờ, và chọn phương án mới thì ghi đè cả mục "Chưa xếp giờ".

**In-scope:** `POST …/activities` với `source = catalog`; `DELETE` một dòng "Chưa xếp giờ"; `id`, lý do `user_added`; giữ và gộp dòng khi chọn phương án; `Destination.coordinates`.

**Out-of-scope:**
- `source = manual`, `pinned`: TASK-172. Tới lúc đó gửi hai giá trị này nhận `422 COMMON_VALIDATION_FAILED` tại `source`.
- Lưu nơi tự thêm (TASK-170), tạo lại lịch (TASK-179), phần riêng tư (TASK-171).
- `PUT …/activities`: không đổi.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-19 (AC-F19.4) · F-GD1-28 (AC-F28.7) · F-GD1-30 (AC-F30.7) · F-GD1-10 | |
| BRD | BRULE-ATP-01 · BRULE-ATP-35 · BRULE-ATP-39 | |
| PRD hệ | FR-BE-59 (AC-BE-59.1, 59.2, 59.5, 59.6, 59.7) · FR-BE-36 (AC-BE-36.7, 36.8) · FR-BE-14 (AC-BE-14.5) | AC-BE-59.5: phần giờ và thời lượng |
| CR | CR-019 §5.1, 5.4, 5.6 | |
| ADR | n/a | Không có quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.20 §2.6, 2.11, 2.12, 3.5, 3.13 · `trip-api.md` v0.4 §3.1 | |
| Design (consumer) | `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` | App TASK-088 |

## 3. Yêu cầu chức năng
- **FR-T169-1 — Thêm nơi có sẵn.** `POST` xếp nơi vào ngày đã chọn, hoặc vào "Chưa xếp giờ" theo §6.1.
- **FR-T169-2 — Không thêm hai lần.** Gửi lại cùng `Idempotency-Key` trả kết quả cũ (§6.3).
- **FR-T169-3 — Bỏ một dòng "Chưa xếp giờ".** `DELETE` theo `suggestionId`.
- **FR-T169-4 — Mỗi dòng có `id`.** Có ở lịch đã lưu và ở phương án, kể cả dữ liệu cũ (§6.2).
- **FR-T169-5 — Chọn phương án mới không làm mất dòng người dùng thêm** (§6.4).
- **FR-T169-6 — Danh mục điểm đến có toạ độ trung tâm** (§5b).

## 4. Giao diện & Trạng thái
Máy chủ không có màn. App nhận: thành công (`201`, `200`), không còn (`404`), lịch đã đổi ở máy khác (`409`), dữ liệu sai (`422` kèm trường sai).

## 5. Giao diện tích hợp & Dữ liệu
**`POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (§2.11), `Idempotency-Key` bắt buộc.

| REQUEST | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `itineraryVersion` | integer | ✔ | |
| `source` | enum | ✔ | Phiếu này chỉ nhận `catalog` |
| `placeId` | UUIDv7 | ✔ | Nơi chưa ẩn, thuộc điểm đến của chuyến |
| `date` | `YYYY-MM-DD` | ✔ | Một ngày của lịch |
| `startTime` | `HH:mm` \| null | — | |
| `durationMinutes` | integer \| null | — | 5–1.440 |

`custom` gửi kèm `catalog` thì bỏ qua.

| RESPONSE `201` | Kiểu | Nullable |
|---|---|---|
| `itinerary` | `Itinerary` | — |
| `changedActivityIds` | UUIDv7[] | — (rỗng khi vào "Chưa xếp giờ") |
| `unscheduledSuggestionId` | UUIDv7 | ✔ |

**`DELETE …/itinerary/unscheduled-suggestions/{suggestionId}?version=`** (§2.12) → `200 Itinerary`.

**`UnscheduledSuggestion`** (§3.5): `id`, `place`, `reason` (`visit_duration_unknown` · `no_time_slot` · `user_added`), `date` (nullable).

**`GET /api/app/v1/trip/destinations`**: thêm `coordinates` `{ lat, lng }`.

## 5b. Data model & Migration
`V43__destination_coordinates.sql`, bảng `destination` (module `trip`): thêm `lat double precision`, `lng double precision`, đều nullable, kèm CHECK hai cột cùng có hoặc cùng trống. Điền sáu dòng:

| `code` | `lat` | `lng` | Nguồn, tra ngày 29/12/2026 | Điểm giữa của các nơi trong `data/places` |
|---|---|---|---|---|
| `ha_noi` | 21.028333 | 105.854041 | OpenStreetMap node 74132064 | 21.0318, 105.8478 |
| `da_nang` | 16.068501 | 108.224024 | OpenStreetMap node 369487028 | 16.0636, 108.2298 |
| `hoi_an` | 15.879586 | 108.331941 | OpenStreetMap node 110506070 | 15.8780, 108.3320 |
| `da_lat` | 11.940242 | 108.437576 | OpenStreetMap node 369486906 | 11.9403, 108.4362 |
| `tp_hcm` | 10.775556 | 106.701944 | Wikidata Q1854, P625 | 10.7767, 106.6975 |
| `vung_tau` | 10.348189 | 107.075335 | OpenStreetMap node 369487044 | 10.3489, 107.0790 |

- Cột cuối là trung vị vĩ độ, kinh độ của các nơi đội đã nạp, chỉ để đối chiếu. Sáu nguồn đều cách trung vị dưới 1 km.
- TP.HCM lấy Wikidata vì node 369486734 của OpenStreetMap (10.7737, 106.7166) nằm bên Thủ Thiêm, cách khu trung tâm khoảng 1,6 km.
- Migration ghi nguồn từng dòng trong chú thích. Số trong ví dụ của `trip-api.md` là gần đúng, không dùng.
- Số V43: V41 dành cho TASK-174, V42 cho TASK-176. Lúc code phải xem lại số trống; Flyway không chạy file số nhỏ hơn khi số lớn hơn đã áp, nên phiếu nào merge trước lấy số nhỏ hơn.

`itinerary.unscheduled_suggestions` (jsonb, module `itinerary`): không đổi cột. Dòng mới ghi `reason = "user_added"`, `date` là ngày đã gửi. Không sửa dữ liệu cũ (§6.2).

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Nơi vào đâu
Chuyến Đà Nẵng, thêm Chợ Hàn vào ngày 2:

| `startTime` | `durationMinutes` | Dữ liệu Chợ Hàn | Kết quả |
|---|---|---|---|
| 09:00 | 60 | — | 09:00–10:00, `isManuallyEdited = true`, `isPinned = false` |
| 09:00 | trống | Biết 90 phút | 09:00–10:30 |
| 09:00 | trống | Chưa biết | "Chưa xếp giờ" |
| trống | 60 | — | "Chưa xếp giờ"; 60 phút không được giữ (CQ-IT-08) |
| 23:30 | 30 | — | Lỗi: kết thúc 24:00, quá 23:59 |

- Chồng giờ, ngoài giờ mở cửa: cảnh báo, vẫn lưu.
- Chợ Hàn đang ở "Chưa xếp giờ": thêm có giờ thì dòng đó rời danh sách. Thêm tiếp không giờ thì vẫn một dòng, thành `user_added` với `date` vừa gửi, dù lý do cũ là gì (CQ-IT-09).
- Không tự điền thời lượng mặc định (R-BE-01, thiếu khác 0).

### 6.2 `id` của dòng
`id` bằng `place.id`, điền lúc đọc, ở cả lịch đã lưu và phương án. Mỗi nơi chỉ có một dòng nên không trùng. Dữ liệu cũ vì vậy có `id` ngay, không cần migration. App không được dựa vào điều này (contract §3.5).

### 6.3 Giao dịch
1. Một giao dịch: giữ bản ghi idempotency, khoá chuyến, so `version`, kiểm, ghi, tăng `version`, chốt kết quả idempotency. Thứ tự khoá giống `POST …/itinerary/selection`.
2. Sau khi commit mới tính lại chặng của ngày vừa thêm, vì phải gọi mạng (như `TripCopyService.routeLegs`). Rồi đọc lại lịch để trả.

| Chuyện xảy ra | Kết quả |
|---|---|
| Tiến trình chết trước commit | Không lưu gì, gửi lại chạy từ đầu |
| Tiến trình chết sau commit, trước khi tính chặng | Nơi đã được lưu; gửi lại cùng key nhận `201` cũ; ngày đó chưa có chặng tới lần sửa sau |
| Nguồn tuyến lỗi | Vẫn `201`, như `PUT` hiện nay |
| Hai máy cùng thêm với một `version` | Một `201`, một `409` |
| Hai lần gửi cùng key chồng nhau | Một nơi được thêm; lần kia `409 COMMON_IDEMPOTENCY_IN_PROGRESS` hoặc kết quả cũ |

Kết quả lưu cho lần gửi lại được chốt ở bước 1 nên phần chặng của ngày vừa thêm có thể trống. App đọc lại lịch bằng `GET` là có đủ (A1).

### 6.4 Chọn phương án mới
Lịch cũ có ba dòng `user_added`: Chợ Hàn (ngày 2), Cầu Rồng (ngày 5), Chùa Cầu ở Hội An. Phương án mới dài 3 ngày, đã bỏ Hội An.

| Dòng cũ | Phương án mới | Sau khi chọn |
|---|---|---|
| Chợ Hàn | Đã xếp ngày 2 | Bỏ dòng |
| Chợ Hàn | Cũng để "Chưa xếp giờ" | Còn một dòng `user_added` |
| Chùa Cầu | Không còn Hội An | Bỏ dòng |
| Cầu Rồng | Không có ngày 5 | Giữ, `date` thành ngày đầu tiên ở Đà Nẵng |
| Chợ Hàn | Ngày 2 nay thuộc điểm đến khác | Giữ, `date` thành ngày đầu tiên ở Đà Nẵng |

- "Bỏ khỏi chuyến" xét theo điểm đến của chuyến. Điểm đến còn trong chuyến mà phương án không có ngày nào ở đó thì `date` là ngày đầu của lịch.
- Dòng có lý do khác `user_added` ở lịch cũ thì bỏ như hiện nay.
- Gửi lại đúng `optionId` đang chọn: `200`, không gộp lần nữa.
- Phép gộp là hàm thuần, nhận sẵn điểm đến của từng nơi, để TASK-170 dùng lại cho nơi tự thêm.

Không có phần AI.

## 7. Xử lý lỗi
Thứ tự kiểm: dạng dữ liệu → chuyến, lịch → `version` → từng trường. Có lỗi thì không lưu phần nào.

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` · `ITINERARY_NOT_FOUND` | 404 | Đã có | Đã có | Chuyến của người khác cũng là 404 |
| `ITINERARY_SUGGESTION_NOT_FOUND` (mới) | 404 | Gợi ý này không còn. | This suggestion is no longer available. | `DELETE` không thấy dòng, kể cả `suggestionId` sai định dạng |
| `ITINERARY_VERSION_CONFLICT` | 409 | Đã có | Đã có | Kèm `details.currentVersion` |
| `COMMON_VALIDATION_FAILED` | 422 | Đã có | Đã có | Thiếu trường bắt buộc, `source` không nhận, `placeId` sai định dạng, `DELETE` thiếu `version` |
| `ITINERARY_VALIDATION_FAILED` + trường: | 422 | Đã có | Đã có | Các dòng dưới nằm trong `fieldErrors` |
| — `ITINERARY_PLACE_NOT_ALLOWED` tại `placeId` | | Đã có | Đã có | Nơi đã ẩn hoặc ngoài điểm đến |
| — `ITINERARY_DAYS_MISMATCH` tại `date` | | Đã có | Đã có | Không phải ngày của lịch, hoặc sai định dạng |
| — `ITINERARY_TIME_FORMAT_INVALID` tại `startTime` | | Đã có | Đã có | |
| — `ITINERARY_DURATION_OUT_OF_RANGE` (mới) tại `durationMinutes` | | Thời lượng từ 5 phút đến 24 giờ. | Duration must be 5 minutes to 24 hours. | Kiểm cả khi không có giờ |
| — `ITINERARY_ACTIVITY_CROSSES_MIDNIGHT` (mới) tại `durationMinutes` | | Hoạt động phải kết thúc trong cùng ngày. Hãy chọn giờ sớm hơn hoặc rút ngắn thời lượng. | The activity must end on the same day. Choose an earlier time or a shorter duration. | |

`COMMON_IDEMPOTENCY_*` do phần dùng chung lo.

## 8. NFR liên quan
- Không gọi mạng trong lúc giữ khoá chuyến.
- NFR-GD1-06: gửi lại không tạo bản thứ hai.
- Nhật ký chỉ có `tripId`, `version`, số dòng.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T169-1** — WHEN thêm nơi có sẵn có giờ và biết thời lượng, THE SYSTEM SHALL trả `201`, hoạt động mới có `isManuallyEdited = true`, `version` tăng 1 và chi phí tính lại.
- [ ] **AC-T169-2** — WHEN thiếu giờ hoặc không biết thời lượng, THE SYSTEM SHALL đưa nơi vào "Chưa xếp giờ" với `user_added`, `date` đã gửi, và mỗi nơi chỉ có một dòng.
- [ ] **AC-T169-3** — IF dữ liệu sai theo §7 THEN THE SYSTEM SHALL trả đúng mã tại đúng trường và không lưu gì.
- [ ] **AC-T169-4** — WHEN gửi lại cùng `Idempotency-Key`, THE SYSTEM SHALL trả kết quả cũ và không thêm lần hai.
- [ ] **AC-T169-5** — IF nguồn tuyến lỗi THEN THE SYSTEM SHALL vẫn lưu nơi và trả `201`.
- [ ] **AC-T169-6** — WHEN bỏ một dòng đang có, THE SYSTEM SHALL trả lịch không còn dòng đó, `version` tăng 1.
- [ ] **AC-T169-7** — WHEN chọn phương án mới, THE SYSTEM SHALL xử lý dòng `user_added` theo §6.4 và mỗi nơi chỉ hiện một lần trong lịch.
- [ ] **AC-T169-8** — WHEN đọc lịch hoặc phương án lưu trước phiếu này, THE SYSTEM SHALL trả `id` cho mọi dòng "Chưa xếp giờ".
- [ ] **AC-T169-9** — WHEN lấy danh mục, THE SYSTEM SHALL trả `coordinates` cho cả sáu điểm đến.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `ItineraryAddIT` | Thêm có giờ và 60 phút; thêm có giờ, dùng thời lượng của nơi | `201`; đúng giờ kết thúc, cờ, `version`, `changedActivityIds`; ngày đó có chặng mới |
| TC-02 | Tích hợp `ItineraryAddIT` | Không giờ; có giờ mà nơi chưa biết thời lượng | "Chưa xếp giờ", `unscheduledSuggestionId` bằng `id` của dòng |
| TC-03 | Tích hợp `ItineraryAddIT` | Nơi đang có dòng `no_time_slot`: thêm không giờ, rồi thêm có giờ | Một dòng `user_added` với `date` mới; sau đó không còn dòng |
| TC-04 | Tích hợp `ItineraryAddIT` | 23:30 + 29 phút; 23:30 + 30 phút; 4, 5, 1.440, 1.441 phút không giờ | Nhận; `CROSSES_MIDNIGHT`; sai, nhận, nhận, sai |
| TC-05 | Tích hợp `ItineraryAddIT` | Nơi đã ẩn; nơi ở Hà Nội; ngày ngoài lịch; giờ `9h`; `source = manual`; thiếu `placeId` | Đúng mã, đúng trường; CSDL không đổi |
| TC-06 | Tích hợp `ItineraryAddIT` | Gửi lại cùng key; hai lần cùng key chồng nhau; hai key cùng `version` chồng nhau | Một hoạt động; một `201` và một `409` |
| TC-07 | Tích hợp `ItineraryAddIT` | Chết trước commit; chết sau commit (`IdempotencyFaults`) | Không lưu gì; gửi lại nhận `201` cũ, một hoạt động |
| TC-08 | Tích hợp `ItineraryAddIT` | Nguồn tuyến lỗi | `201`, nơi đã lưu |
| TC-09 | Tích hợp `ItineraryAddIT` | `DELETE` dòng đang có; gọi lại với `version` cũ, `version` mới; thiếu `version`; chuyến của người khác | `200`; `409`; `404` gợi ý; `422`; `404` chuyến |
| TC-10 | Unit `UnscheduledSuggestionsTest` | Năm dòng của bảng §6.4, dòng lý do khác, điểm đến không có ngày nào | Đúng bảng |
| TC-11 | Tích hợp `ItinerarySelectionIT` | Chọn phương án có xếp Chợ Hàn khi Chợ Hàn đang chưa xếp giờ (AC-BE-36.8); gửi lại cùng `optionId` | Chỉ ở ngày 2; `200`, không đổi |
| TC-12 | Tích hợp `ListPlanOptionsIT` | Phương án có dòng "Chưa xếp giờ" lưu không có `id` | Mọi dòng có `id` |
| TC-13 | Tích hợp `TripQueryIT` | `GET /trip/destinations` | Sáu `coordinates` đúng bảng §5b |

Dự kiến không giá trị mong đợi nào của test cũ phải đổi. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

**Map TEST_PLAN:** SP-02 · SP-11

## 11. Giả định & Câu hỏi mở
Không có câu hỏi mở.
- **A1 — Kết quả gửi lại có thể thiếu chặng của ngày vừa thêm** (§6.3). Đổi lại, tài nguyên và bản ghi idempotency luôn cùng còn hoặc cùng mất.
- **A2 — `registry.md`:** `POST …/activities` ghi "đã làm một phần (`catalog`)" tới khi TASK-172 xong.
- **A3 — TASK-174** cùng sửa `DestinationResponse.java`: phiếu nào merge sau thì ghép lại, hai trường không đụng nhau.
- **A4 — URL ảnh trong kết quả lưu để gửi lại.** `itinerary` có thể kèm URL ký của ảnh địa điểm, như `POST …/itinerary/selection` hiện nay. Làm theo câu trả lời của Sang cho TASK-115 A2; không chặn việc code.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V43__destination_coordinates.sql` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa (ba mã)
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/AddActivityRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ItineraryResultResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryAddService.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/UnscheduledSuggestions.java` — tạo mới (đọc, thêm, bỏ, gộp)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa (`select`, điền `id`)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa (dùng chung hàm bỏ dòng)
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionService.java` — sửa (điền `id`)
- `src/main/java/com/aitravelplanner/trip/domain/Destination.java` — sửa (giữ hàm dựng bốn tham số)
- `src/main/java/com/aitravelplanner/trip/persistence/DestinationEntity.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/DestinationResponse.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryAddIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/application/UnscheduledSuggestionsTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItinerarySelectionIT.java` — sửa
- `src/test/java/com/aitravelplanner/planner/api/ListPlanOptionsIT.java` — sửa
- `src/test/java/com/aitravelplanner/trip/api/TripQueryIT.java` — sửa
- `docs/db/MIGRATIONS.md` — sửa
- `postman/travel-backend.postman_collection.json` — sửa
