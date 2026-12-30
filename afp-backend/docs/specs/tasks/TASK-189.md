# TASK-189: Ghi chú và ngân sách riêng của hoạt động
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~20 phút viết code và test, ước theo TASK-185; chưa tính chờ duyệt và chạy đủ bộ test · **Session**: 1 phiên làm việc
**Chain**: CR-022 (1/4) — TASK-189 → TASK-190 → TASK-191 → TASK-192
**Dependencies**: TASK-025, TASK-027 (file, đã xong) — `PUT`, `PATCH` hoạt động · `itinerary-api.md` v0.21 §2.8, §2.9, §3.4, §3.15 (contract, sửa cùng PR với phiếu này, **chưa ký**) · CR-022 (contract)
**Parallel**: no — `ItineraryService.java`, `ItineraryView.java` trùng TASK-190, 191, 192; `ItineraryEditService.java`, `ActivityEdits.java`, `ItineraryController.java` trùng TASK-191. Làm lần lượt theo chain

> Viết 30/12/2026 theo travel-backend issue 114 và CR-022, đề xuất A của câu 1 và câu 2. **Cả hai câu: Bình chọn A, 30/12/2026; chờ Sang xác nhận.** Bình cho code trước ở nhánh trên máy, chưa push (31/12/2026); nếu Sang chọn khác thì sửa lại phần API. Chỉ mở PR code sau khi Sang xác nhận và contract v0.21 merge. Không merge trước buổi demo 31/12/2026.

## 1. Mục đích & Phạm vi
Ví dụ: Lan ghi "Mang áo khoác, vé đã mua" và đặt 450.000đ cho buổi tham quan Bà Nà. Mở lại app vẫn thấy. Lan lỡ xoá hoạt động rồi bấm Hoàn tác thì ghi chú và số tiền trở lại.

**In-scope:** hai cột mới; `GET` trả `note`, `budgetVnd`; `PATCH` nhận hai field này; `PUT` nhận khi `id = null`; kiểm riêng tư.

**Out-of-scope:** nơi dự phòng (TASK-191); giữ khi chọn phương án mới (TASK-190); đưa ngân sách vào chi phí (TASK-192); đổi giờ, đổi ngày qua `PATCH`; `version` từng hoạt động.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-BE-66 (AC-BE-66.1, 66.2, 66.3, 66.7) · FR-BE-41 · FR-LT-28 (AC-LT-28.2) | |
| CR | CR-022 | Câu 3 chốt; câu 1, 2: Bình chọn A, 30/12/2026; chờ Sang xác nhận |
| Contract | `itinerary-api.md` v0.21 §2.8, §2.9, §3.4, §3.11, §3.15, §4.1 | CASC-E-054 |
| Rule | `03-structure.md` · `04-conventions.md` · `07-ai-project.md` | |

## 3. Yêu cầu chức năng
- **FR-T189-1 — Trả field.** Mọi response có `Itinerary` trả `note`, `budgetVnd` cho từng hoạt động; chưa đặt thì `null`, khoá vẫn có mặt. Phương án (`PlanOption`) không có hai field này.
- **FR-T189-2 — `PATCH` nhận thêm.** `version` bắt buộc, kèm ít nhất một trong `isPinned`, `note`, `budgetVnd`. Vắng là giữ, `null` là xoá; riêng `isPinned` không nhận `null`.
- **FR-T189-3 — `PUT` giữ và nhận.** Hoạt động có `id` luôn giữ giá trị đang lưu. Hoạt động `id = null` lấy giá trị trong request.
- **FR-T189-4 — Riêng tư.** Theo §6.3.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Trạng thái ở app theo RD-57 (`rd-57-chi-tiet-hoat-dong.md`).

## 5. Giao diện tích hợp & Dữ liệu
`PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}`, `Content-Type: application/json`, trả `200 Itinerary`.

| Field | Kiểu | Ràng buộc |
|---|---|---|
| `version` | integer | `Itinerary.version` |
| `isPinned` | boolean | Không bắt buộc nữa |
| `note` | string \| null | ≤ 500 ký tự sau khi bỏ khoảng trắng hai đầu; rỗng = xoá |
| `budgetVnd` | integer \| null | 1–10.000.000.000, tiền cả nhóm |

`PUT …/activities`: `days[].activities[]` nhận thêm `note`, `budgetVnd`, cùng kiểu.

`PATCH` lên trước `backupPlaceId` (TASK-191). Trong thời gian đó gửi riêng `backupPlaceId` nhận `422 COMMON_VALIDATION_FAILED`.

## 5b. Data model & Migration
- Tạm `V49__itinerary_activity_note_budget.sql`. Ngày 31/12/2026 `main` ở V48 (nhắn riêng, TASK-193).
- **Chọn số lúc ghép:** ngay trước khi merge, lấy số liền sau số lớn nhất trên `main`.

```sql
ALTER TABLE itinerary_activity
    ADD COLUMN note varchar(500),
    ADD COLUMN budget_vnd bigint
        CONSTRAINT itinerary_activity_budget_vnd_check CHECK (budget_vnd BETWEEN 1 AND 10000000000);
```

Dòng cũ nhận `NULL`, không nạp lại. Bản code cũ vẫn chạy được với bảng mới.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 `PATCH`
1. Kiểm dạng body trước như hiện nay. `note` không phải chuỗi, `budgetVnd` không phải số nguyên (kể cả `1.0`, `"1"`) ⇒ `422 COMMON_VALIDATION_FAILED`.
2. Khoá chuyến, tìm lịch, tìm hoạt động, so `version` theo đúng thứ tự của TASK-027.
3. Giá trị sai (dài quá, ngoài khoảng) ⇒ gom hết vào `ITINERARY_VALIDATION_FAILED`. Có lỗi thì không lưu field nào, kể cả `isPinned`.
4. Lưu, `version` + 1, không đổi `isManuallyEdited`, không đụng chặng. Gửi giá trị trùng giá trị cũ vẫn tăng `version`, như `isPinned` hiện nay.

- Đếm 500 theo ký tự Unicode (`codePointCount`), cùng cách đếm của `varchar` trong PostgreSQL. Emoji tính là một hoặc vài ký tự tuỳ loại.
- Ký tự `\u0000` không lưu được vào PostgreSQL: bỏ trước khi đếm. Giữ xuống dòng.

### 6.2 `PUT`
- `id` có giá trị: bỏ qua `note`, `budgetVnd` trong request, kể cả khi sai. La Cà và bản app cũ không gửi hai field này nên không được làm mất.
- `id = null`: kiểm như §6.1, `field` là `days[i].activities[j].note` hoặc `…budgetVnd`, gom chung với lỗi khác của lần lưu.
- Đổi giờ, đổi ngày, đổi nơi của hoạt động có sẵn: giữ hai giá trị.

### 6.3 Riêng tư
- Record mang `note` (request, `InActivity`, `Create`, `ItineraryView.Activity`, response) không in `note` ở `toString()`.
- Thông báo lỗi CSDL có thể chứa giá trị của dòng. Kiểm độ dài và khoảng tiền trước khi ghi để không chạm CHECK.
- Lời gọi AI (tạo lịch, La Cà), chuyến chia sẻ, bản chép liệt kê từng field nên không có hai giá trị này; TC-08, TC-09 chứng minh.

### 6.4 Ba câu hỏi giao dịch
| Câu hỏi | Trả lời |
|---|---|
| Chết giữa chừng | Một giao dịch; chưa commit thì không có gì đổi. App gọi lại với `version` cũ: thành công nếu chưa lưu, `409` nếu đã lưu |
| Chồng nhau | Khoá chuyến như TASK-027; bên sau nhận `409`, không ghi đè |
| Ghi lỗi | Cả lần `PATCH` bị huỷ, kể cả `isPinned` |

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào |
|---|---|---|
| `ITINERARY_NOTE_TOO_LONG` | 422 (fieldError) | Ghi chú quá 500 ký tự |
| `ITINERARY_BUDGET_OUT_OF_RANGE` | 422 (fieldError) | Ngoài 1–10.000.000.000 |
| `COMMON_VALIDATION_FAILED` | 422 | Thiếu `version`, không có field nào để đổi, sai kiểu |
| `ITINERARY_VERSION_CONFLICT` | 409 | `version` cũ |
| `TRIP_NOT_FOUND`, `ITINERARY_NOT_FOUND`, `ITINERARY_ACTIVITY_NOT_FOUND` | 404 | Như TASK-027 |

Câu chữ hai mã mới lấy ở contract §4.1.

## 8. NFR liên quan
- NFR-BE-08: §6.3.
- Không thêm truy vấn khi đọc lịch.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T189-1** — WHEN người dùng `PATCH` `note`, `budgetVnd` hợp lệ, THE SYSTEM SHALL lưu, tăng `version` 1, giữ nguyên `isManuallyEdited`, và trả giá trị mới ở mọi lần `GET` sau.
- [ ] **AC-T189-2** — WHEN `PATCH` gửi `null` hoặc ghi chú chỉ có khoảng trắng, THE SYSTEM SHALL xoá giá trị đó và giữ các giá trị khác.
- [ ] **AC-T189-3** — IF một field sai, THEN THE SYSTEM SHALL trả `422` và không lưu field nào.
- [ ] **AC-T189-4** — WHEN `PATCH` gửi body cũ `{ version, isPinned }`, THE SYSTEM SHALL chạy như trước.
- [ ] **AC-T189-5** — WHEN `PUT` có hoạt động cũ, THE SYSTEM SHALL giữ `note`, `budgetVnd` đang lưu, dù request có hay không có hai field.
- [ ] **AC-T189-6** — WHEN `PUT` có hoạt động `id = null` kèm hai field, THE SYSTEM SHALL lưu chúng cho hoạt động mới.
- [ ] **AC-T189-7** — THE SYSTEM SHALL không đưa `note`, `budgetVnd` vào lời gọi AI, chuyến chia sẻ, bản chép, và không ghi `note` vào nhật ký.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `ItineraryNoteBudgetIT` | `PATCH` cả hai; rồi chỉ `note`; rồi `GET` | `200`, `version` 2 rồi 3; `budgetVnd` còn; `isManuallyEdited`, chặng không đổi |
| TC-02 | Tích hợp `ItineraryNoteBudgetIT` | `note = null`; `"   "`; `budgetVnd = null` | Giá trị đó `null`, khoá có mặt; giá trị kia còn |
| TC-03 | Tích hợp `ItineraryNoteBudgetIT` | 500, 501 ký tự, có dấu tiếng Việt và emoji; `budgetVnd` 0, 1, 10.000.000.000, 10.000.000.001, −1 | Đúng biên; lỗi thì `fieldErrors` đủ, `version` không tăng, `isPinned` gửi kèm không đổi |
| TC-04 | Tích hợp `ItineraryNoteBudgetIT` | Chỉ có `version`; `note` là số; `budgetVnd` là `"1"`, `1.5` | `422 COMMON_VALIDATION_FAILED` |
| TC-05 | Tích hợp `ItineraryNoteBudgetIT` | `version` cũ; hai lần `PATCH` cùng lúc | `409`; đúng một lần thành công |
| TC-06 | Tích hợp `ItineraryNoteBudgetIT` | `PUT` đổi giờ, đổi ngày, đổi nơi, không gửi hai field; rồi gửi giá trị khác | Giá trị đang lưu không đổi |
| TC-07 | Tích hợp `ItineraryNoteBudgetIT` | Xoá bằng `PUT`, hoàn tác bằng `id = null` kèm hai field; ca kèm ghi chú 501 ký tự | Trở lại đủ; `422`, `field = days[0].activities[0].note` |
| TC-08 | Tích hợp `ItineraryNoteBudgetIT` | Đặt ghi chú có chuỗi lạ; tạo lại lịch, hỏi La Cà với mô hình giả ghi lại đầu vào; đọc nhật ký | Chuỗi lạ và số tiền không có trong đầu vào AI; chuỗi lạ không có trong nhật ký |
| TC-09 | Tích hợp `ItineraryNoteBudgetIT` | Chia sẻ chuyến, người khác xem và chép | Không có `note`, `budgetVnd` ở hoạt động; bản chép là `null` |
| TC-10 | Unit `ActivityEditsTest` | Hoạt động mới có giá trị; hoạt động cũ gửi giá trị sai | `Create` mang giá trị; hoạt động cũ không lỗi, không đổi |

### Test cũ phải đổi giá trị mong đợi — **Bình đồng ý, 31/12/2026**
| Test | Đang mong đợi | Đổi thành |
|---|---|---|
| `ItineraryQueryIT.get_returnsSameItineraryAsSelected_allFields` | Hoạt động có đúng 8 field | Thêm `note`, `budgetVnd` (10 field) |

`PlanOptionSnapshotFactoryTest` giữ nguyên vì phương án không đổi. `ItineraryPinIT` giữ nguyên: body chỉ có `version` vẫn là `422`. Giữ constructor cũ của `InActivity` để `ActivityEditsTest` không phải sửa.

- **Nơi chạy:** toàn bộ test trên máy ảo. Không dùng Docker trên máy Bình.
- Test cũ khác đỏ thì dừng và hỏi, không đổi giá trị mong đợi.

**Map TEST_PLAN:** SP-02 (lưu và mở lại lịch), SP-05 (chia sẻ), SP-08 (La Cà).

## 11. Giả định & Câu hỏi mở
- **Câu 1 (CR-022): Bình chọn A, 30/12/2026; chờ Sang xác nhận.** Nếu đổi sang B thì `PATCH` phải nhận cả giờ, ngày và viết lại §5, §6.1.
- **Câu 3, đã chốt: Bình, 30/12/2026.** Ngân sách là tiền cả nhóm.
- **A1 — Chưa vào chi phí.** Từ lúc phiếu này lên tới TASK-192, đặt ngân sách chưa đổi tổng chi phí. App chưa mở nút nên người dùng không thấy.
- **A2 — Cần TASK-190 trước khi App mở nút.** Thiếu nó, tạo lại lịch làm mất ghi chú của cả nơi đã ghim.
- **A3 — Mỗi lần lưu tăng `version`,** nên đề xuất La Cà hoặc bản tối ưu đang mở sẽ gặp `409`. Giống `isPinned` hiện nay.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V49__itinerary_activity_note_budget.sql` — tạo mới (số theo §5b)
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryActivityEntity.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityEdits.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityExtras.java` — tạo mới (kiểm và giữ các giá trị)
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryView.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryPinService.java` — sửa (nơi xử lý `PATCH`)
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/PinRequest.java` — đổi thành `ActivityPatchRequest.java`
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivityPatchRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivityFields.java` — tạo mới (đọc đúng kiểu JSON)
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ItineraryResponse.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryNoteBudgetIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryQueryIT.java` — sửa một chỗ (§10)
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityEditsTest.java` — sửa (chỉ thêm ca)
- `postman/travel-backend.postman_collection.json` — sửa
- `docs/progress/journal/2026-12-30-task-189-ghi-chu-ngan-sach.md` — tạo mới (ngày theo lúc làm)
