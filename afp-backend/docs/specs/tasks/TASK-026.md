# TASK-026: Đưa gợi ý chưa xếp giờ vào lịch trình
**Complexity**: S · **Nhóm việc**: Must còn lại · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-025-manual-edit (2/3) — TASK-025 (1/3) lưu sửa tay · TASK-026 gợi ý chưa xếp giờ (phiếu này) · TASK-027 (3/3) đánh dấu cố định
**Dependencies**: TASK-025 (blocks) — dùng `PUT …/activities`, `ItineraryEditService`, `ActivityEdits` của TASK-025 và sửa tiếp đúng các file đó
**Parallel**: no — trong nhóm "Must còn lại" đụng `ItineraryEditService.java`, `ActivityEdits.java`, `ItineraryEntity.java`, `ActivityEditsTest.java`, `ItineraryTestSupport.java` với TASK-025 (đã kiểm bằng task-collision.sh 05/12/2026). Với TASK-027 (nhóm "Hoàn thiện"): §12 rời nhau, chạy song song được sau khi TASK-025 merge.

> Viết 05/12/2026, cùng chain CH-025 Bình duyệt ngày 05/12/2026. Hoạt động mới từ dữ liệu điểm đến và `ITINERARY_PLACE_NOT_ALLOWED` đã chuyển sang TASK-025 (lý do ở phiếu đó); phiếu này chỉ còn nguồn "gợi ý chưa xếp giờ".

## 1. Mục đích & Phạm vi
Lịch trình có danh sách "gợi ý chưa xếp giờ": địa điểm AI chọn nhưng chưa xếp được vì thiếu thời lượng hoặc hết giờ trong ngày. Người dùng đưa một gợi ý vào lịch bằng cách chọn ngày, giờ bắt đầu và nhập thời lượng; App tính giờ kết thúc và gửi trong cùng lần lưu sửa tay. Máy chủ nhận địa điểm đó và bỏ nó khỏi danh sách gợi ý.

**In-scope:**
- `PUT …/activities` (§2.8) chấp nhận `placeId` thuộc "gợi ý chưa xếp giờ" của lịch trình, kể cả khi địa điểm không còn trong dữ liệu điểm đến hiện tại của chuyến đi.
- Bỏ khỏi `unscheduledSuggestions` mọi gợi ý có địa điểm vừa được đưa vào lịch.

**Out-of-scope:**
- Hoạt động mới từ dữ liệu điểm đến, kiểm `ITINERARY_PLACE_NOT_ALLOWED`, `version`, cảnh báo — TASK-025.
- Tính `endTime` từ thời lượng: App làm (`itinerary-api.md` §2.8, AC-F28.5).
- Đưa hoạt động ngược về danh sách gợi ý khi xoá: contract không có.
- Chặng nội thành sau khi lưu (AC-BE-39.5): chưa có FR-BE-29, xem TASK-025 §11.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 (AC-F28.5, F28.7) · F-GD1-19 (BRULE-ATP-39) | Must · Must còn lại |
| BRD | FR-ATP-30 · BRULE-ATP-39 | |
| PRD hệ | FR-BE-39 (AC-BE-39.1 phần "thuộc gợi ý chưa xếp giờ", AC-BE-39.3) | |
| ADR | — | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.4 §2.8 (dòng `placeId`, `endTime`, quy tắc gợi ý), §3.5, §3.9 | Không đổi contract |
| Rule | `03-structure.md` luật lớp 2, 4 | |
| Design (consumer) | `afp-design/app/pages/activity-edit.md` mục B, `activity-add.md` (nhóm "Gợi ý chưa xếp giờ của chuyến đi") | afp-app |
| TEST_PLAN | (b) Unit · Integration "Module + lưu trữ" · gần SP-02 | |
| Chain | TASK-025 (1/3) lưu sửa tay · TASK-026 (2/3) — phiếu này · TASK-027 (3/3) ghim | Phiếu này cần TASK-025 (blocks) |

## 3. Yêu cầu chức năng
- **FR-T026-1 — Địa điểm từ gợi ý được phép.** Tập `placeId` được phép của TASK-025 (FR-T025-3) mở thêm các `place.id` trong `unscheduledSuggestions` hiện tại của lịch trình. Áp cho hoạt động mới (`id = null`) và hoạt động có sẵn đổi sang địa điểm đó. Địa điểm không thuộc cả hai nguồn ⇒ vẫn `ITINERARY_PLACE_NOT_ALLOWED`.
- **FR-T026-2 — Bỏ khỏi danh sách gợi ý.** `ActivityEdits.Plan` trả thêm tập địa điểm vừa đưa vào lịch: `placeId` của hoạt động mới và của hoạt động có sẵn đổi địa điểm. Lưu thành công ⇒ bỏ khỏi `unscheduledSuggestions` mọi phần tử có `place.id` trong tập đó (cả `visit_duration_unknown` lẫn `no_time_slot`), giữ nguyên thứ tự và nội dung các phần tử còn lại. Hoạt động có sẵn không đổi địa điểm không làm bỏ gợi ý nào.
- **FR-T026-3 — Không đổi gì khác.** Hoạt động đưa vào từ gợi ý theo đúng luật của TASK-025: `isManuallyEdited = true`, `isPinned` theo request hoặc `false`, cảnh báo tính lúc đọc. Request lỗi (`409`, `422`) ⇒ danh sách gợi ý không đổi.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App (`activity-edit` mục B, "Đưa vào lịch"):
- **Loading / Error / Offline:** như TASK-025 §4.
- **Empty:** đưa gợi ý cuối cùng vào lịch ⇒ `unscheduledSuggestions: []`, App ẩn nhóm "Gợi ý chưa xếp giờ".

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint, field, mã lỗi. Cùng request và response `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` như TASK-025 §5. Field phiếu này chạm:

| Field | Kiểu | Ghi chú |
|---|---|---|
| request `…activities[].placeId` | UUIDv7 | Được phép thêm nguồn "gợi ý chưa xếp giờ" (FR-T026-1) |
| request `…activities[].endTime` | `HH:mm` | App tính `startTime + thời lượng` |
| response `unscheduledSuggestions[]` | `UnscheduledSuggestion[]` (§3.5: `place`, `reason`, `date` nullable) | Đã bỏ phần tử của địa điểm vừa đưa vào lịch |

Mã trong code:
- `ActivityEdits.Plan` thêm `Set<UUID> introducedPlaceIds`.
- `ItineraryEntity` thêm hàm thay `unscheduled_suggestions` (chuỗi JSON).
- `ItineraryEditService`: tập được phép = địa điểm của điểm đến hiện tại ∪ `place.id` của gợi ý; sau khi áp `Plan`, lọc mảng gợi ý (Jackson) rồi ghi trong cùng giao dịch.

## 5b. Data model & Migration
n/a — không đổi schema. Cột `itinerary.unscheduled_suggestions jsonb NOT NULL` (V8) có sẵn, module `itinerary` sở hữu.

## 6. Quy tắc nghiệp vụ & Biên
- Một địa điểm có nhiều phần tử gợi ý (ví dụ hai ngày `no_time_slot`) ⇒ bỏ hết (§2.8: "được bỏ khỏi danh sách đó").
- Địa điểm vừa thuộc dữ liệu điểm đến vừa thuộc gợi ý ⇒ vẫn bỏ khỏi gợi ý khi đưa vào lịch.
- Gợi ý có `date` (`no_time_slot`) không ràng buộc ngày của hoạt động: người dùng chọn ngày nào cũng được.
- Ghi lịch trình và danh sách gợi ý trong một giao dịch; lỗi ⇒ rollback cả hai.

## 7. Xử lý lỗi
Không có mã mới. Như TASK-025 §7; mã phiếu này chạm:

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `ITINERARY_VALIDATION_FAILED` + `ITINERARY_PLACE_NOT_ALLOWED` | 422 | Địa điểm không thuộc điểm đến của chuyến đi. | Place is not in this trip's destinations. | Lỗi tại trường `placeId` |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | Gợi ý giữ nguyên, App tải lại |

## 8. NFR liên quan
- NFR-GD1-06: như TASK-025, danh sách gợi ý đổi cùng `version`.
- Coverage ≥85% cho `ActivityEdits` giữ nguyên sau khi thêm.

## 9. Acceptance Criteria (EARS)
- **AC-T026-1** — WHEN thêm hoạt động có `placeId` thuộc "gợi ý chưa xếp giờ" THE SYSTEM SHALL lưu với `id` mới, `isManuallyEdited = true`, kể cả khi địa điểm không còn trong dữ liệu điểm đến hiện tại của chuyến đi (AC-BE-39.1).
- **AC-T026-2** — WHEN địa điểm trong "gợi ý chưa xếp giờ" được đưa vào lịch với `startTime`, `endTime` THE SYSTEM SHALL lưu thành hoạt động có giờ và bỏ nó khỏi `unscheduledSuggestions` (AC-BE-39.3).
- **AC-T026-3** — WHEN lần lưu bị từ chối (`409` hoặc `422`) THE SYSTEM SHALL giữ nguyên `unscheduledSuggestions`.
- **AC-T026-4** — WHEN lưu mà không hoạt động mới hay đổi địa điểm nào dùng địa điểm của gợi ý THE SYSTEM SHALL giữ nguyên `unscheduledSuggestions`.

## 10. Test Cases
**Unit — `ActivityEditsTest`:**

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-1 | Mới `id = null` với `placeId` chỉ thuộc tập gợi ý được truyền vào tập được phép | Hợp lệ; `introducedPlaceIds` chứa địa điểm đó | T026-1 |
| TC-2 | Có sẵn đổi `placeId` sang địa điểm gợi ý · có sẵn giữ `placeId` | `introducedPlaceIds` chứa địa điểm mới · rỗng | T026-2, T026-4 |

**Integration — `ItinerarySuggestionEditIT`** (Testcontainers PostGIS; phương án chèn bằng `ItineraryTestSupport` có `unscheduledSuggestions` hai phần tử `P04` `visit_duration_unknown`, `P02` `no_time_slot`):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-3 | Đưa `P04` vào ngày 2, 09:00–10:30 (`id = null`) | `200`; ngày 2 có hoạt động `P04` 09:00–10:30, `isManuallyEdited = true`; `unscheduledSuggestions` chỉ còn `P02`; `GET` lại như vậy | T026-1, T026-2 |
| TC-4 | Gợi ý dùng địa điểm của điểm đến đã bỏ khỏi chuyến đi (sửa `trip_destination` bằng JDBC) | `200`, lưu được, gợi ý bị bỏ | T026-1 |
| TC-5 | Đưa `P04` vào nhưng một hoạt động khác `startTime` sau `endTime` · `version` cũ | `422` · `409`; `unscheduledSuggestions` vẫn đủ hai phần tử | T026-3 |
| TC-6 | Chỉ đổi giờ hoạt động có sẵn | `unscheduledSuggestions` y như trước | T026-4 |

Hồi quy: `ItineraryEditIT`, `ItineraryQueryIT`, `ItinerarySelectionIT` xanh.

## 11. Giả định & Câu hỏi mở
- 🟡 **A-T026-1** — Gợi ý `no_time_slot` có `date` nhưng không ép ngày khi đưa vào lịch; contract chỉ nói "đưa vào lịch có giờ".
- 🟡 **A-T026-2** — Xoá hoạt động không trả địa điểm về danh sách gợi ý; contract không có luật đó.
- TC-4 chỉ chạy được nếu dữ liệu mock có địa điểm thuộc điểm đến thứ hai; không có thì chèn gợi ý với `placeId` của điểm đến khác chuyến đi (Hội An mock) và giữ kỳ vọng.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityEdits.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryEntity.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityEditsTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItinerarySuggestionEditIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryTestSupport.java` — sửa
- `docs/progress/journal/2026-12-06-task-026-unscheduled-to-schedule.md` — tạo mới
