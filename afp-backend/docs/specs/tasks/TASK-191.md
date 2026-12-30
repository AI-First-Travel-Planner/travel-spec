# TASK-191: Nơi dự phòng và đổi sang nơi dự phòng
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~20 phút viết code và test, ước theo TASK-185; chưa tính chờ duyệt và chạy đủ bộ test · **Session**: 1 phiên làm việc
**Chain**: CR-022 (3/4) — TASK-189 → TASK-190 → TASK-191 → TASK-192
**Dependencies**: TASK-189 (blocks) — `PATCH`, `PUT` mở rộng · TASK-190 (blocks) — phép ghép khi chọn phương án · TASK-033 (file, đã xong) — tính lại chặng · `itinerary-api.md` v0.21 §2.8, §2.9, §2.13, §3.4 (contract, **chưa ký**)
**Parallel**: no — `ItineraryService.java`, `ItineraryView.java` trùng TASK-189, 190, 192; `ItineraryEditService.java`, `ActivityEdits.java` trùng TASK-189. Làm lần lượt theo chain

> Viết 30/12/2026 theo travel-backend issue 114 và CR-022, đề xuất A của câu 1 và câu 2. **Cả hai câu: Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026.** Contract v0.21 đã merge 31/12/2026 (PR travel-spec 271). Không merge trước buổi demo 31/12/2026.

## 1. Mục đích & Phạm vi
Ví dụ: Lan định đi biển Mỹ Khê lúc 15:00, chọn Bảo tàng Chăm làm dự phòng. Trời mưa, Lan bấm "Đổi sang": 15:00 thành Bảo tàng Chăm, Mỹ Khê lui về dự phòng, đường đi tính lại. Tạnh mưa thì bấm lần nữa để đổi về.

**In-scope:** cột `backup_place_id`; `backup` ở response; `backupPlaceId` ở `PATCH` và `PUT`; route `backup-swap`; giữ dự phòng khi chọn phương án; giữ dữ liệu của nơi đang làm dự phòng.

**Out-of-scope:** nhiều nơi dự phòng; gợi ý nơi dự phòng; tự thêm nơi mới làm dự phòng; "Chuyển vào dự phòng" trong thiết kế RD-57.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-BE-66 (AC-BE-66.3, 66.4, 66.5, 66.7) · FR-LT-28 (AC-LT-28.1) | |
| CR | CR-022 | Câu 1: Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026 |
| Contract | `itinerary-api.md` v0.21 §2.6, §2.8, §2.9, §2.13, §3.4, §3.15, §4.1 | CASC-E-054 |
| Rule | `03-structure.md` · BRULE-ATP-01 | |

## 3. Yêu cầu chức năng
- **FR-T191-1 — Trả `backup`.** Mọi response có `Itinerary` trả `backup: { place }` hoặc `null` cho từng hoạt động.
- **FR-T191-2 — Đặt, bỏ dự phòng.** `PATCH` nhận `backupPlaceId`; `PUT` nhận khi `id = null`.
- **FR-T191-3 — Đổi sang.** `POST …/backup-swap` đổi chỗ hai nơi (§6.2).
- **FR-T191-4 — Đổi nơi trùng dự phòng.** `PUT` đổi nơi thành đúng nơi dự phòng thì bỏ dự phòng.
- **FR-T191-5 — Chọn phương án.** Phép ghép của TASK-190 mang thêm dự phòng.
- **FR-T191-6 — Giữ dữ liệu nơi dự phòng.** Nơi đang làm dự phòng tính là đang được dùng: nạp dữ liệu mới thì ẩn, không xoá.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Trạng thái ở app theo RD-57 (`rd-57-chi-tiet-hoat-dong.md`).

## 5. Giao diện tích hợp & Dữ liệu
| Method | Đường dẫn | Body | Trả |
|---|---|---|---|
| `POST` | `/api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}/backup-swap` | `{ "version": 3 }` | `200 Itinerary` |

`PATCH`, `PUT …/activities[]` thêm `backupPlaceId` (UUID \| null). `Activity.backup.place` là `Place` như `Activity.place`.

## 5b. Data model & Migration
- Tạm `V50__itinerary_activity_backup.sql`; chọn số lúc ghép như TASK-189 §5b.

```sql
ALTER TABLE itinerary_activity
    ADD COLUMN backup_place_id uuid
        CONSTRAINT itinerary_activity_backup_check CHECK (backup_place_id <> place_id);
```

Không có khoá ngoại vì nơi cũ lui về làm dự phòng có thể là nơi tự thêm, nằm ở bảng khác. Bản code cũ đổi `place_id` thành đúng nơi dự phòng sẽ vi phạm CHECK; chỉ xảy ra nếu lùi bản sau khi đã có dự phòng.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Nơi nào làm dự phòng được
| Đường ghi | Điều kiện |
|---|---|
| `PATCH` | Nơi có sẵn, chưa ẩn, thuộc điểm đến của ngày, cùng `type`, khác nơi đang dùng |
| `PUT`, `id = null` (hoàn tác) | Nơi có sẵn của các điểm đến trong chuyến hoặc trong lịch, kể cả đã ẩn, hoặc nơi tự thêm của chính chuyến; khác nơi đang dùng |
| `backup-swap` | Nơi cũ, không kiểm lại |

Hoàn tác nới hơn vì nơi dự phòng có thể đã bị ẩn sau khi đặt, và chặn lại sẽ làm hỏng việc hoàn tác xoá. Sai ⇒ `ITINERARY_BACKUP_NOT_ALLOWED`.

Chuyển hoạt động sang ngày của điểm đến khác: giữ dự phòng, dù hai nơi giờ khác điểm đến.

### 6.2 `backup-swap`
1. Khoá chuyến, tìm lịch, tìm hoạt động, so `version` như `PATCH`. Không có dự phòng ⇒ `422 ITINERARY_NO_BACKUP`.
2. Nơi dự phòng không còn đọc được (`backup = null` ở response) ⇒ cũng `422 ITINERARY_NO_BACKUP`. Nơi dự phòng nằm ngoài các điểm đến của lịch và của chuyến ⇒ `422 ITINERARY_BACKUP_OUTSIDE_TRIP`, `backup` vẫn trả về, không lưu gì (Bình đồng ý, 31/12/2026). Nơi ngoài các điểm đến đó mà thành nơi chính thì cả lịch không mở được nữa.
3. Đổi chỗ hai cột trong một câu ghi, `isManuallyEdited = true`, giữ ngày, giờ, `isPinned`, `note`, `budgetVnd`.
4. Nơi vừa vào lịch rời "Chưa xếp giờ", như `PUT`.
5. Xoá chặng nội thành của ngày đó; sau commit tính lại như TASK-033. Tính lỗi thì lần đổi vẫn thành công.
6. Không kiểm giờ mở cửa hay trùng giờ để chặn; cảnh báo tính ở response.

### 6.3 Đọc
- Nơi dự phòng đọc chung truy vấn địa điểm của lịch. Nơi ở ngoài các điểm đến đó thì đọc thêm một lần cho cả lịch, không đọc từng hoạt động: một câu tìm điểm đến có nơi đó, rồi đọc địa điểm của riêng các điểm đến ấy. Chuyến chia sẻ không trả dự phòng nên không đọc thêm.
- Không tìm thấy ⇒ `backup = null`, ghi một dòng cảnh báo có `tripId`, `placeId`. Không ném lỗi như với nơi chính.
- Nơi dự phòng không vào chặng, bản đồ, chi phí, cảnh báo, lời gọi AI, chuyến chia sẻ.

### 6.4 Ba câu hỏi giao dịch
| Câu hỏi | Trả lời |
|---|---|
| Chết giữa chừng | Chết sau commit, trước khi tính chặng: ngày đó không có chặng, như TASK-033 |
| Chồng nhau | Hai lần bấm "Đổi sang" cùng `version`: một lần thành công, lần kia `409`, nên không đổi ngược |
| Ghi lỗi | Hai nơi giữ nguyên chỗ |

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `ITINERARY_BACKUP_NOT_ALLOWED` | 422 (fieldError `backupPlaceId`) | §6.1 |
| `ITINERARY_NO_BACKUP` | 422 | Đổi sang khi chưa có dự phòng |
| `ITINERARY_BACKUP_OUTSIDE_TRIP` | 422 | Đổi sang khi nơi dự phòng ngoài các điểm đến của lịch và của chuyến |
| `COMMON_VALIDATION_FAILED` | 422 | Thiếu `version`; `backupPlaceId` không phải UUID |
| `ITINERARY_VERSION_CONFLICT` | 409 | `version` cũ |
| `TRIP_NOT_FOUND`, `ITINERARY_NOT_FOUND`, `ITINERARY_ACTIVITY_NOT_FOUND` | 404 | Như §2.9 |

## 8. NFR liên quan
- Lịch không có dự phòng nằm ngoài các điểm đến: không thêm truy vấn. Có thì thêm một câu tìm điểm đến và một lần đọc cho mỗi điểm đến tìm được (§6.3).
- Tính lại chặng theo hạn mức có sẵn của TASK-033.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T191-1** — WHEN `PATCH` `backupPlaceId` hợp lệ, THE SYSTEM SHALL lưu và trả `backup.place`; `null` thì bỏ.
- [ ] **AC-T191-2** — IF nơi dự phòng không thoả §6.1, THEN THE SYSTEM SHALL trả `422 ITINERARY_BACKUP_NOT_ALLOWED` và không lưu gì.
- [ ] **AC-T191-3** — WHEN đổi sang, THE SYSTEM SHALL đổi chỗ hai nơi, giữ giờ, ghi chú, ngân sách, đặt `isManuallyEdited = true` và tính lại chặng của ngày.
- [ ] **AC-T191-4** — WHEN đổi sang lần thứ hai với `version` mới, THE SYSTEM SHALL trả hai nơi về chỗ ban đầu, kể cả khi một nơi đã bị ẩn.
- [ ] **AC-T191-5** — IF hoạt động chưa có dự phòng, THEN THE SYSTEM SHALL trả `422 ITINERARY_NO_BACKUP`.
- [ ] **AC-T191-6** — WHEN hoàn tác xoá hoặc chọn phương án còn nơi đó, THE SYSTEM SHALL giữ dự phòng.
- [ ] **AC-T191-7** — IF nơi dự phòng không còn trong dữ liệu, THEN THE SYSTEM SHALL trả `backup = null` và vẫn trả được lịch.
- [ ] **AC-T191-8** — IF nơi dự phòng nằm ngoài các điểm đến của lịch và của chuyến, THEN THE SYSTEM SHALL vẫn trả `backup`, từ chối đổi sang bằng `422 ITINERARY_BACKUP_OUTSIDE_TRIP` và không lưu gì.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `ItineraryBackupIT` | Đặt, đọc lại, bỏ | `backup.place.id` đúng; `null`; `isManuallyEdited` không đổi |
| TC-02 | Tích hợp `ItineraryBackupIT` | Khác loại; khác điểm đến; đã ẩn; chính nơi đang dùng; không tồn tại; nơi tự thêm; không phải UUID | Sáu ca đầu `ITINERARY_BACKUP_NOT_ALLOWED`; ca cuối `COMMON_VALIDATION_FAILED` |
| TC-03 | Tích hợp `ItineraryBackupIT` | Đổi sang; đổi lần hai | Đúng §6.2; chặng của ngày khác trước, ngày khác giữ nguyên; lần hai về chỗ cũ |
| TC-04 | Tích hợp `ItineraryBackupIT` | Đổi sang khi: chưa có dự phòng; `version` cũ; thiếu `version`; chuyến của người khác | `422`; `409`; `422`; `404` |
| TC-05 | Tích hợp `ItineraryBackupIT` | Hai lần đổi sang cùng lúc | Một `200`, một `409` |
| TC-06 | Tích hợp `ItineraryBackupIT` | Nơi chính là nơi tự thêm, dự phòng là nơi có sẵn; đổi sang; đổi lại | Cả hai lần `200` |
| TC-07 | Tích hợp `ItineraryBackupIT` | `PUT` đổi nơi thành nơi dự phòng; xoá rồi hoàn tác kèm dự phòng đã ẩn | `backup = null`; dự phòng trở lại |
| TC-08 | Tích hợp `ItineraryBackupIT` | Nạp dữ liệu bỏ nơi đang làm dự phòng; rồi xoá thẳng dòng đó trong CSDL | Nơi bị ẩn, `backup` còn; `backup = null`, `GET` vẫn `200` |
| TC-09 | Tích hợp `ItineraryBackupIT` | Đổi sang khi nguồn tuyến lỗi | `200`, hai nơi đã đổi, ngày đó không có chặng |
| TC-10 | Tích hợp `ItinerarySelectionExtrasIT` | Chọn phương án còn nơi đó; phương án có nơi đó và dự phòng thuộc điểm đến khác | Dự phòng còn ở cả hai |
| TC-11 | Tích hợp `ItineraryBudgetCostIT` | Chia sẻ, chép, hỏi La Cà | Tên nơi dự phòng không có trong dữ liệu gửi đi |
| TC-12 | Tích hợp `ItineraryBackupIT` | Nơi dự phòng ở điểm đến ngoài chuyến: đọc lịch; đổi sang; bỏ dự phòng | `backup` còn; `422 ITINERARY_BACKUP_OUTSIDE_TRIP`, lịch và `version` giữ nguyên; bỏ được |

### Test cũ phải đổi giá trị mong đợi — **Bình đồng ý, 31/12/2026**
| Test | Đang mong đợi (sau TASK-189) | Đổi thành |
|---|---|---|
| `ItineraryQueryIT.get_returnsSameItineraryAsSelected_allFields` | Hoạt động có 10 field | Thêm `backup` (11 field) |

- **Nơi chạy:** toàn bộ test trên máy ảo. Không dùng Docker trên máy Bình.
- Test cũ khác đỏ thì dừng và hỏi, không đổi giá trị mong đợi.

**Map TEST_PLAN:** SP-02.

## 11. Giả định & Câu hỏi mở
- **Câu 1 (CR-022): Bình chọn A, 30/12/2026; Sang xác nhận, Bình báo lại 31/12/2026.** Nếu đổi sang B thì route này trả `ItineraryResult`, nhận `version` của hoạt động; phần còn lại giữ.
- **A1** — Danh sách nơi cho người dùng chọn lấy từ `GET /place/destinations/{id}/places` lọc theo loại. App đang dùng route này.
- **A2** — Hoàn tác "Đổi sang" không trả `isManuallyEdited` về `false`. Chỉ ảnh hưởng lúc tạo lại lịch: hoạt động đó được giữ.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V50__itinerary_activity_backup.sql` — tạo mới (số theo §5b)
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryActivityEntity.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryActivityRepository.java` — sửa (nơi đang làm dự phòng)
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityEdits.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityExtras.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryView.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryPinService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryBackupService.java` — tạo mới (đổi sang)
- `src/main/java/com/aitravelplanner/place/application/PlaceService.java` — sửa (đọc nơi theo id, kể cả đã ẩn)
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSource.java` — sửa (đọc nơi theo id)
- `src/main/java/com/aitravelplanner/place/persistence/DbPlaceSource.java` — sửa (như trên)
- `src/main/java/com/aitravelplanner/place/persistence/PlaceStore.java` — sửa (tìm điểm đến có nơi cần đọc)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryPlaceUsage.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivityPatchRequest.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/BackupSwapRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ItineraryResponse.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryBackupIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItinerarySelectionExtrasIT.java` — sửa (thêm ca)
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — sửa một chỗ (§10)
- `postman/travel-backend.postman_collection.json` — sửa
- `docs/progress/journal/2026-12-30-task-191-noi-du-phong.md` — tạo mới (ngày theo lúc làm)
