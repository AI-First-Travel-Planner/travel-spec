# TASK-170: Lưu và đọc nơi tự thêm trong lịch
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 phiên làm việc
**Chain**: CH-169-them-noi (2/5): 169 → 170 → 179 → 171 → 172
**Dependencies**: TASK-169 (file) — dùng hàm gộp dòng "Chưa xếp giờ" · `place-api.md` v0.7 §3.8, `itinerary-api.md` v0.20 §3.14 (contract, PR travel-spec 222)
**Parallel**: no — `UnscheduledSuggestions.java`, `ItineraryService.java`, `ItineraryEditService.java` với TASK-169, làm trước; `CustomPlaces.java`, `ItineraryEditService.java` với TASK-172, làm sau; `MIGRATIONS.md` với TASK-169, 174, 176 (kiểm bằng `task-collision.sh` 29/12/2026; phiếu đã merge không kể)

> Viết 29/12/2026 theo CR-019 §5.8 dòng 2. Phần tạo lại lịch tách sang TASK-179 vì gộp vào thì vượt 8 giờ và 24 file. Bình chốt CQ-IT-10 cùng ngày.

## 1. Mục đích & Phạm vi
Ví dụ: "Nhà cô Ba" là nơi người dùng ghim trên bản đồ, nằm ở ngày 2 tại Đà Nẵng. Nơi này không có trong dữ liệu địa điểm chung. Hiện nay lịch có một nơi không tra được thì đọc lịch báo lỗi 500.

Phiếu này tạo chỗ lưu riêng cho nơi tự thêm và cho mọi chỗ đọc lịch hiểu nó. **Người dùng chưa thêm được nơi tự thêm** cho tới TASK-172; test tạo dữ liệu thẳng vào bảng.

**In-scope:** bảng mới; `Place.origin`; đọc lịch, chi phí, cảnh báo, bản đồ, tối ưu; điểm đến theo ngày; tính chặng, không ghi bộ nhớ đệm tuyến; giữ dòng "Chưa xếp giờ" của nơi tự thêm khi chọn phương án.

**Out-of-scope:** tạo lại lịch (TASK-179); La Cà, chia sẻ, chép, xoá chuyến (TASK-171); thêm mới và hoàn tác qua API (TASK-172).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 (AC-F28.10, F28.11, F28.12) · F-GD1-30 (AC-F30.7) | |
| BRD | R-01 · BRULE-ATP-35 | |
| PRD hệ | FR-BE-59 (AC-BE-59.3, 59.4) · FR-BE-60 (AC-BE-60.2, 60.3) · FR-BE-36 (AC-BE-36.7) | AC-BE-59.3: phần đọc |
| CR | CR-019 §5.7 | |
| ADR | ADR-E05 S4 | Bộ nhớ đệm tuyến; nơi tự thêm không dùng |
| Contract | `place-api.md` v0.7 §3.1, 3.8 · `itinerary-api.md` v0.20 §2.6, 3.14 | |
| Design (consumer) | `afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` · `rd-64-chi-phi-uoc-tinh.md` | |

## 3. Yêu cầu chức năng
- **FR-T170-1 — Chỗ lưu riêng.** Bảng `itinerary_custom_place`, mất theo chuyến.
- **FR-T170-2 — Đọc được ở mọi chỗ dùng lịch.** Nơi tự thêm trả về như một `Place` theo §5.
- **FR-T170-3 — Điểm đến theo ngày** (§6.1).
- **FR-T170-4 — Cảnh báo và chi phí đúng** (§6.2).
- **FR-T170-5 — Chặng không lưu đệm.** Nơi ghim tính chặng bằng toạ độ, không đọc, không ghi `route_cache`; nơi không có toạ độ thì chặng `unknown`.
- **FR-T170-6 — Chọn phương án mới** giữ dòng "Chưa xếp giờ" của nơi tự thêm theo TASK-169 §6.4.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. App phân biệt nơi tự thêm bằng `place.origin`.

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint. Mọi `Place` có thêm `origin`: `catalog` · `user_manual` · `user_pinned`, không null.

| Trường của nơi tự thêm | Giá trị |
|---|---|
| `id`, `name`, `type`, `address` | Như đã lưu |
| `coordinates` | Nơi ghim: đúng số đã lưu. Tự gõ: `null` |
| `destinationId` | Theo §6.1 |
| `openingHours`, `visitDuration`, `price` | `status = unknown`. `price.unit`: `per_room_night` với `lodging`, còn lại `per_person` |
| `source` | "Người dùng thêm" |
| Còn lại | `null` hoặc danh sách rỗng |

## 5b. Data model & Migration
`V44__itinerary_custom_place.sql`, bảng `itinerary_custom_place` (module `itinerary`):

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `trip_id` | uuid | NOT NULL → `trip` ON DELETE CASCADE, có chỉ mục |
| `destination_id` | uuid | NOT NULL → `destination`; điểm đến gần nhất |
| `origin` | varchar(16) | `user_manual` · `user_pinned` |
| `kind` | varchar(16) | `attraction` · `dining` · `lodging` |
| `name` | varchar(100) | NOT NULL |
| `address` | varchar(200) | NULL |
| `lat`, `lng` | double precision | Cùng có với `user_pinned`, cùng trống với `user_manual`; trong khoảng −90…90, −180…180 |
| `created_at` | timestamptz | NOT NULL |

- `itinerary_activity.place_id` không có khoá ngoại nên giữ nguyên.
- `unscheduled_suggestions`: dòng của nơi tự thêm chỉ lưu `place.id`, lúc đọc dựng lại từ bảng. Tên chỉ nằm một chỗ.
- Không ghi vào bảng `place`.
- V44 là số tiếp sau TASK-169; lúc code xem lại số trống.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Điểm đến theo ngày
| Chuyện xảy ra | `destinationId` trả về |
|---|---|
| "Nhà cô Ba" ở ngày Đà Nẵng | Đà Nẵng |
| Chuyển sang ngày Hội An bằng `PUT` | Hội An, `id` không đổi |
| Ở "Chưa xếp giờ", `date` là ngày Hội An | Hội An |
| Ở "Chưa xếp giờ", `date` không còn trong lịch | Điểm đến lưu trong bảng |

Mỗi lần nơi đó đổi ngày thì cập nhật `destination_id` trong cùng giao dịch. Cột này chỉ dùng để chọn lại `date` khi chọn phương án mới (CR-019 §5.7). Cùng một nơi nằm ở hai ngày: mỗi hoạt động theo ngày của nó, bảng lưu ngày muộn hơn.

### 6.2 Những chỗ đọc lịch
| Chỗ | Nơi tự thêm |
|---|---|
| Cảnh báo | Không có `opening_hours_unknown`; vẫn có chồng giờ |
| Chi phí | Thiếu giá: `isIncomplete = true`, không tính 0 |
| `type = dining`, `lodging` | Không vào `diningOptions`, `lodgingOptions` |
| Bản đồ | Nơi ghim có trên bản đồ; tự gõ nằm trong danh sách không định vị được |
| Tối ưu ngày | Ngày có nơi không toạ độ thì bỏ qua với `route_data_missing`, như nay |
| Xem trước chi phí | Không lỗi |

- Nơi tự thêm chỉ đọc theo `trip_id` của chính chuyến. `placeId` của chuyến khác coi như không có.
- Một nơi không có ở cả dữ liệu chung lẫn bảng này: giữ cách báo lỗi hiện nay (OQ-BE-12).
- Đọc nhiều lịch một lần: một truy vấn cho bảng mới, không theo từng chuyến.
- Nguồn tuyến chỉ nhận hai cặp toạ độ. Nhật ký chỉ có id.

Không có phần AI.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| — | — | — | — | Không thêm mã lỗi |

## 8. NFR liên quan
Thêm tối đa một truy vấn mỗi lần đọc lịch. Tên, địa chỉ, toạ độ không vào nhật ký, kể cả thông báo của ngoại lệ (`toString` của lớp mới không in ba giá trị này).

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T170-1** — WHEN lịch có nơi tự thêm, THE SYSTEM SHALL trả nơi đó theo §5 ở lịch, bản đồ và "Chưa xếp giờ".
- [ ] **AC-T170-2** — WHEN đổi ngày nơi tự thêm sang điểm đến khác, THE SYSTEM SHALL trả `destinationId` mới và giữ `id`.
- [ ] **AC-T170-3** — THE SYSTEM SHALL không tạo `opening_hours_unknown` cho nơi tự thêm và trả `isIncomplete = true` cho chi phí của lịch có nơi đó.
- [ ] **AC-T170-4** — WHEN tính chặng có nơi tự thêm, THE SYSTEM SHALL chỉ gửi toạ độ và không đọc, không ghi `route_cache`.
- [ ] **AC-T170-5** — IF nơi tự thêm không có toạ độ THEN THE SYSTEM SHALL ghi chặng `unknown` và vẫn trả lịch.
- [ ] **AC-T170-6** — WHEN chọn phương án mới, THE SYSTEM SHALL giữ dòng "Chưa xếp giờ" của nơi tự thêm, `date` theo điểm đến gần nhất.
- [ ] **AC-T170-7** — THE SYSTEM SHALL trả `origin = catalog` cho mọi nơi có sẵn.
- [ ] **AC-T170-8** — THE SYSTEM SHALL không ghi tên, địa chỉ, toạ độ nơi tự thêm vào nhật ký.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `ItineraryCustomPlaceIT` | Lịch có một nơi ghim, một nơi tự gõ; đọc lịch | Đủ trường §5, tên giữ nguyên dấu cách hai đầu |
| TC-02 | Tích hợp `ItineraryCustomPlaceIT` | `PUT` chuyển nơi từ ngày Đà Nẵng sang ngày Hội An | `destinationId` Hội An, `id` cũ, bảng đã cập nhật |
| TC-03 | Tích hợp `ItineraryCustomPlaceIT` | Chọn phương án mới khi nơi tự thêm ở "Chưa xếp giờ", `date` cũ không còn | Giữ dòng, `date` là ngày đầu của điểm đến gần nhất |
| TC-04 | Tích hợp `ItineraryCustomPlaceIT` | Hoạt động trỏ tới nơi tự thêm của chuyến khác | Không trả tên của chuyến kia |
| TC-05 | Tích hợp `ItineraryCustomPlaceIT` | Thu nhật ký khi đọc, đổi ngày, tính chặng, nguồn tuyến lỗi | Không có tên, địa chỉ, toạ độ |
| TC-06 | Tích hợp `ItineraryCustomPlaceIT` | Xoá tài khoản | Bảng không còn dòng nào |
| TC-07 | Unit `ActivityWarningsTest` | Nơi tự thêm chồng giờ nơi khác | Chỉ có `time_overlap` |
| TC-08 | Unit `RouteServiceTest` | Một đầu là nơi ghim; cả hai đầu có sẵn | Không đụng bộ nhớ đệm; như cũ |
| TC-09 | Unit `ItineraryLegRecalculatorTest` | Ngày có nơi ghim; có nơi tự gõ | Chặng có số phút; chặng `unknown` |
| TC-10 | Tích hợp `ItineraryMapIT` | Lịch có cả hai loại | Nơi ghim trên bản đồ; tự gõ trong danh sách không định vị được |
| TC-11 | Tích hợp `ItineraryOptimizationIT` | Ngày có nơi tự gõ | Không lỗi, `route_data_missing` |
| TC-12 | Tích hợp `PlaceSearchIT` | Tìm nơi | `origin = catalog`; không có nơi tự thêm |

**Cần Sang xác nhận trước khi sửa test cũ:** `PlaceSearchIT.PLACE_KEYS` liệt kê đúng 19 khoá của `Place`. Contract v0.7 thêm `origin` nên tập này phải thành 20 khoá. Chỉ thêm khoá, không bỏ khoá nào (hard rule #3). Test cũ khác mà đỏ thì dừng và hỏi.

**Map TEST_PLAN:** SP-02 · SP-11

## 11. Giả định & Câu hỏi mở
- **Q1 — Chờ Sang:** cho thêm khoá `origin` vào `PLACE_KEYS` (§10). Không chặn việc viết code, chặn merge.
- **A1 — Dữ liệu còn tới khi xoá chuyến hoặc tài khoản** (CQ-IT-10), kể cả khi đã bỏ khỏi lịch, để hoàn tác được.
- **A2 — Chặng chưa tính:** cặp có nơi không đọc được đang bị bỏ qua, không ghi dòng nào. Với nơi tự thêm không toạ độ thì phải có dòng `unknown`.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V44__itinerary_custom_place.sql` — tạo mới
- `src/main/java/com/aitravelplanner/place/domain/PlaceOrigin.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/domain/Place.java` — sửa (`origin`, giữ các hàm dựng cũ)
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceResponse.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java` — sửa (dựng `PlaceResponse`)
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryCustomPlaceEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryCustomPlaceRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/CustomPlaces.java` — tạo mới (dựng `Place`, đọc theo lô, đổi điểm đến)
- `src/main/java/com/aitravelplanner/itinerary/application/UnscheduledSuggestions.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryLegRecalculator.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityWarnings.java` — sửa
- `src/main/java/com/aitravelplanner/routing/application/RouteService.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryCustomPlaceIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityWarningsTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/application/ItineraryLegRecalculatorTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryOptimizationIT.java` — sửa
- `src/test/java/com/aitravelplanner/routing/application/RouteServiceTest.java` — sửa
- `src/test/java/com/aitravelplanner/routing/api/ItineraryMapIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/api/PlaceSearchIT.java` — sửa (Q1)
- `docs/db/MIGRATIONS.md` — sửa
