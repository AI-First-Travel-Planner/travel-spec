# TASK-029: Giữ địa điểm bị gỡ khi nạp lại dữ liệu
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: none — bảng địa điểm và lệnh `load` (TASK-020), đọc bảng (TASK-021), lựa chọn lưu trú/ăn uống (TASK-028) đã merge
**Parallel**: yes — task-collision.sh (08/12/2026, nhóm "Luồng AI") chỉ ra file trùng với task đã merge; không trùng task nào đang mở

> Viết 08/12/2026 theo OQ-BE-12 (Bình chốt 08/12/2026, travel-spec PR #44): giữ bản ghi và `id` khi địa điểm còn được lịch trình đã lưu hoặc phương án chờ chọn tham chiếu; ẩn khỏi tìm kiếm và tập ứng viên mới. Thay FR-T020-5 (từ chối cả lượt nạp).

## 1. Mục đích & Phạm vi
Hiện `load` từ chối cả lượt nạp nếu tệp mới thiếu một địa điểm đang có trong lịch trình đã lưu hoặc phương án chờ chọn. Phiếu này cho lượt nạp đi tiếp: địa điểm đang được tham chiếu được **ẩn** (giữ dòng, giữ `id`, giữ giờ mở cửa), địa điểm không ai tham chiếu bị xoá như cũ. Lịch trình cũ vẫn mở được với đủ thông tin địa điểm; tìm kiếm và lập lịch mới không thấy địa điểm đã ẩn.

**In-scope:**
- Cột `place.retired_at` (migration V12).
- `load`: ẩn thay vì từ chối; bỏ ẩn khi địa điểm quay lại tệp; xoá địa điểm đã ẩn khi không còn ai tham chiếu.
- Mở rộng "đang được tham chiếu": thêm gợi ý chưa xếp giờ, lựa chọn lưu trú, ăn uống (lịch trình và bản chụp phương án).
- Đọc: tìm kiếm, ứng viên lập lịch, địa điểm hợp lệ cho sửa tay chỉ lấy địa điểm chưa ẩn; đọc lịch trình lấy cả địa điểm đã ẩn.

**Out-of-scope:**
- Báo cho người dùng biết địa điểm đã ẩn (cờ trong response, cảnh báo trên hoạt động): contract không có field — cần CR nếu muốn.
- Xoá địa điểm đã ẩn theo lịch: chỉ dọn ở lượt `load` sau.
- Tạo lại có hoạt động giữ lại ở địa điểm đã ẩn: giữ CQ-IT-06 đường (a) — `PLANNER_NO_OPTION`, như địa điểm không còn trong dữ liệu (TASK-023).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-34 (AC-F34.7) · F-GD1-16 | Lịch trình lưu tới khi người dùng xoá (BRULE-ATP-36) |
| PRD hệ | FR-BE-44 (AC-BE-44.6) · FR-BE-37 · FR-BE-40 · OQ-BE-12 | AC-BE-44.6 bỏ `[chờ xác nhận]` cùng PR spec này |
| ADR | ADR-E04 | Không quyết định kiến trúc mới |
| Contract | `place-api.md` §2.1, §3 · `itinerary-api.md` v0.5 | Không đổi contract |
| Data model | `data-model.md` §4.1 | Thêm cột `retired_at` |
| Rule | `03-structure.md` luật lớp 4 (`place` hỏi qua `PlaceUsagePort`) · `04-conventions.md` "ghi nhiều bảng trong một transaction" | |
| Phiếu thay thế | TASK-020 FR-T020-5, AC-T020 "từ chối khi đang dùng" | TASK-020 đã ship: thêm banner con trỏ, không sửa thân phiếu |

## 3. Yêu cầu chức năng
- **FR-T029-1 — Ẩn thay vì từ chối.** Trong `load`, địa điểm có trong CSDL mà tệp mới không có: nếu `PlaceUsagePort` báo đang được tham chiếu ⇒ đặt `retired_at = thời điểm nạp` (giữ giá trị cũ nếu đã ẩn), giữ mọi cột khác và giờ mở cửa, ngày đóng cửa; nếu không ⇒ xoá như hiện tại. Lượt nạp không bị từ chối vì lý do này.
- **FR-T029-2 — Bỏ ẩn.** Địa điểm đã ẩn xuất hiện lại trong tệp (cùng `sourceRef`) ⇒ cập nhật như mọi địa điểm, `retired_at = NULL`, giữ `id`.
- **FR-T029-3 — Dọn địa điểm đã ẩn.** Địa điểm đã ẩn, vẫn vắng trong tệp, và không còn được tham chiếu ⇒ xoá ở lượt nạp đó.
- **FR-T029-4 — Phạm vi tham chiếu.** `PlaceUsagePort` của `itinerary` gồm `itinerary_activity.place_id`, `itinerary.unscheduled_suggestions[*].place.id`, `itinerary.lodging_options[*].choices[*].place.id`, `itinerary_day.dining_options[*].place.id`. Của `planner` gồm `plan_option.snapshot` ở `days[*].activities[*]`, `unscheduledSuggestions[*]`, `lodgingOptions[*].choices[*]`, `days[*].diningOptions[*]` (`place.id`).
- **FR-T029-5 — Ẩn khỏi tập mới.** `PlaceSource.placesOf` chỉ trả địa điểm chưa ẩn ⇒ tìm kiếm (`place-api.md` §2.1), ứng viên lập lịch, lựa chọn lưu trú/ăn uống mới không có địa điểm đã ẩn. Sửa tay lịch trình (`PUT …/activities`): hoạt động mới hoặc đổi địa điểm chỉ nhận địa điểm chưa ẩn; hoạt động giữ nguyên địa điểm đã ẩn vẫn hợp lệ.
- **FR-T029-6 — Đọc lịch trình đủ dữ liệu.** Đọc lịch trình (`PlaceService.placesById`) lấy cả địa điểm đã ẩn ⇒ hoạt động, gợi ý, lựa chọn trả `place` đầy đủ; chi phí lúc đọc vẫn dùng giá của lựa chọn hạng 1 đã ẩn.
- **FR-T029-7 — Báo kết quả.** `LoadResult` thêm `retired` (số địa điểm ẩn ở lượt này, kể cả đã ẩn từ trước và vẫn còn tham chiếu); lệnh in `ẩn N`. `deleted` gồm cả địa điểm đã ẩn bị dọn.

## 4. Giao diện & Trạng thái
Không có màn hình mới. App không thấy thay đổi shape; địa điểm đã ẩn không còn trong kết quả tìm kiếm.

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint, không đổi field. Ảnh hưởng hành vi:
- `GET /api/app/v1/place/destinations/{destinationId}/places` — không trả địa điểm đã ẩn (`total` cũng không đếm).
- `GET …/itinerary`, response của `POST …/selection`, `PUT …/activities`, `PATCH …/activities/{activityId}` — `place` của địa điểm đã ẩn vẫn đầy đủ như trước khi ẩn.
- `PUT …/activities` — đổi sang hoặc thêm địa điểm đã ẩn ⇒ `422 ITINERARY_VALIDATION_FAILED` mã `PLACE_NOT_ALLOWED` như địa điểm ngoài dữ liệu (TASK-025).
- Lệnh `--app.places.command=load`: in thêm `ẩn N`.

## 5b. Data model & Migration
`V12__place_retired.sql`: `ALTER TABLE place ADD COLUMN retired_at timestamptz NULL` — `NULL` = đang dùng; có giá trị = đã ẩn từ thời điểm đó. Không index (mỗi điểm đến vài trăm dòng, đọc theo `destination_id` đã có index). Forward-only; dòng cũ mặc định `NULL`. `data-model.md` §4.1 thêm cột.

## 6. Quy tắc nghiệp vụ & Biên
- Chỉ "tham chiếu" theo FR-T029-4 giữ địa điểm; chuyến đi chưa có phương án hay lịch trình không giữ gì.
- Giờ mở cửa, ngày đóng cửa: lượt nạp chỉ thay của địa điểm có trong tệp; của địa điểm đã ẩn giữ nguyên.
- `sourceRef` của địa điểm đã ẩn vẫn thuộc điểm đến của nó: tệp điểm đến khác dùng lại mã đó ⇒ vẫn từ chối "đã thuộc điểm đến khác".
- Một giao dịch, khoá theo điểm đến như TASK-020; lỗi bất kỳ ⇒ không ghi gì.
- Lệnh `load` chạy lúc máy chủ không có người dùng (`05-commands.md`); job lập lịch chạy cùng lúc có thể tham chiếu địa điểm bị xoá — giữ như TASK-020, đọc lịch trình đã chịu được thiếu địa điểm của lựa chọn (FR-T028-5).

## 7. Xử lý lỗi
Không có mã lỗi mới. `load` không còn từ chối vì địa điểm đang dùng; các lý do từ chối khác (tệp sai, `sourceRef` thuộc điểm đến khác) giữ nguyên.

## 8. NFR liên quan
- NFR-BE "Thiếu ≠ 0": địa điểm đã ẩn giữ dữ liệu cũ, không xoá trường.
- Hiệu năng: thêm một điều kiện `retired_at IS NULL` vào truy vấn theo điểm đến; kiểm tham chiếu vẫn một truy vấn mỗi cổng.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN tệp mới thiếu địa điểm đang có trong lịch trình đã lưu hoặc phương án chờ chọn THE SYSTEM SHALL nạp xong, giữ dòng và `id` của địa điểm đó với `retired_at` khác `NULL` (AC-BE-44.6).
- [ ] WHEN tệp mới thiếu địa điểm không ai tham chiếu THE SYSTEM SHALL xoá địa điểm đó.
- [ ] WHEN địa điểm đã ẩn có lại trong tệp THE SYSTEM SHALL bỏ ẩn, giữ `id`.
- [ ] WHEN tìm kiếm địa điểm hoặc lập phương án mới THE SYSTEM SHALL không trả địa điểm đã ẩn.
- [ ] WHEN đọc lịch trình có hoạt động ở địa điểm đã ẩn THE SYSTEM SHALL trả `place` đầy đủ, `200`.
- [ ] WHEN sửa tay thêm hoặc đổi sang địa điểm đã ẩn THE SYSTEM SHALL trả `422` `PLACE_NOT_ALLOWED`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `PlaceLoadIT` | Hồ Gươm trong hoạt động lịch trình đã lưu; nạp tệp thiếu Hồ Gươm | nạp xong; Hồ Gươm còn, cùng `id`, `retired_at` khác `NULL`, giờ mở cửa giữ; `retired = 1`, `deleted = 0` |
| TC-02 | Integration `PlaceLoadIT` | Bia hơi Tạ Hiện trong gợi ý chưa xếp của phương án chờ chọn; nạp tệp thiếu nó | như TC-01 |
| TC-03 | Integration `PlaceLoadIT` | Địa điểm chỉ nằm trong `lodgingOptions` của bản chụp phương án / `lodging_options` của lịch trình / `dining_options` của ngày | được ẩn, không bị xoá |
| TC-04 | Integration `PlaceLoadIT` | Đã ẩn Hồ Gươm (TC-01), nạp lại tệp đủ | `retired_at = NULL`, cùng `id` |
| TC-05 | Integration `PlaceLoadIT` | Đã ẩn Hồ Gươm, xoá lịch trình, nạp lại tệp thiếu | Hồ Gươm bị xoá, `deleted = 1` |
| TC-06 | Integration `PlaceLoadIT` | Nạp lại tệp đủ khi không có gì ẩn | không đổi so với TASK-020 (giờ mở cửa không nhân đôi) |
| TC-07 | Integration `DbPlaceSourceIT` | Một địa điểm đã ẩn | `placesOf` không có; `placesIncludingRetiredOf` có, đủ trường và giờ mở cửa |
| TC-08 | Unit `PlaceServiceTest` (nguồn giả có 1 địa điểm đã ẩn) | `search`, `placesOf`, `activePlacesById`, `placesById` | 3 hàm đầu không có địa điểm đã ẩn; `placesById` có. `ItineraryEditService` lấy tập hợp lệ từ `activePlacesById`; hoạt động giữ nguyên địa điểm không bị kiểm lại (`ActivityEdits`, TASK-025) ⇒ giữ được địa điểm đã ẩn |

Map TEST_PLAN: SP-01 (tạo phương án → chọn → mở lại) sau khi nạp lại dữ liệu.

## 11. Giả định & Câu hỏi mở
- OQ-BE-12 đã chốt (Bình, 08/12/2026). Các chi tiết dưới đây suy ra từ câu chốt, chưa hỏi lại: bỏ ẩn khi quay lại tệp; dọn khi hết tham chiếu; tham chiếu gồm gợi ý và lựa chọn lưu trú/ăn uống; sửa tay không được chọn địa điểm đã ẩn.
- Không có field báo "đã ẩn" cho App — nếu cần hiển thị, mở CR sửa `place-api.md`.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V12__place_retired.sql` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceLoadService.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceDataCommand.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceService.java` — sửa
- `src/main/java/com/aitravelplanner/place/application/PlaceUsagePort.java` — sửa (javadoc)
- `src/main/java/com/aitravelplanner/place/persistence/PlaceStore.java` — sửa
- `src/main/java/com/aitravelplanner/place/persistence/DbPlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryPlaceUsage.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryRepository.java` — sửa
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionRepository.java` — sửa
- `src/test/java/com/aitravelplanner/place/application/PlaceLoadIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/persistence/DbPlaceSourceIT.java` — sửa
- `src/test/java/com/aitravelplanner/place/application/PlaceServiceTest.java` — sửa
- `docs/progress/journal/2026-12-08-task-029-retire-removed-places.md` — tạo mới
