# TASK-033: Tính lại chặng nội thành sau khi sửa tay lịch trình
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-030-routing: TASK-030, 031, 032 (đã merge) · **TASK-033** tính lại chặng khi sửa tay · sau: thứ tự điểm đến FR-BE-43
**Dependencies**: TASK-032 (travel-backend PR #56, đã merge)
**Parallel**: yes — không task nào đang mở

> Viết 09/12/2026. Bình chốt 09/12/2026: làm phần tính lại chặng khi sửa tay ("làm đi"). Thay hành vi FR-T030-10 (TASK-030 đã ship, không sửa phiếu đó): ngày bị sửa không còn mất chặng nội thành mà được tính lại.

## 1. Mục đích & Phạm vi
Hiện `PUT …/activities` xoá chặng nội thành của ngày bị sửa và không tính lại (FR-T030-10), nên ngày đó mất thời gian, khoảng cách và đường vẽ trên bản đồ. Phiếu này thực hiện AC-BE-39.5: sau khi lưu, lấy lại chặng cho các hoạt động liền kề của ngày bị sửa qua `RouteService` (có `route_cache`), lưu kèm đường vẽ như TASK-032.

**In-scope:**
- Tính lại chặng `intracity` của mọi ngày bị sửa (thêm, xoá, đổi ngày, giờ, địa điểm) sau khi lưu.
- Gọi dịch vụ tuyến **ngoài** giao dịch lưu, không giữ khoá chuyến đi trong lúc chờ mạng.
- Response của `PUT` có chặng mới.

**Out-of-scope:**
- Chi phí chặng nội thành (vẫn `unknown`) và tính lại `costEstimate` theo chặng (AC-BE-39.6 giữ như hiện hành).
- Cảnh báo "không kịp di chuyển" theo thời gian chặng — chưa có trong contract.
- Chặng `intercity` — giữ nguyên như FR-T030-10.
- `PATCH …/activities/{id}` (ghim) — không đổi chặng.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 (AC-F28.6) · F-GD1-20 · F-GD1-32 | |
| PRD hệ | FR-BE-39 (AC-BE-39.5) · FR-BE-29 (AC-BE-29.3, 29.5, 29.6) · FR-BE-42 | |
| Task trước | TASK-030 FR-T030-10 (thay hành vi) · TASK-032 FR-T032-3 (lưu đường vẽ) | |
| Contract | `itinerary-api.md` §2.8 (response `Itinerary` có `legs`) · §3.6 `Leg` | Không đổi |
| Data model | `itinerary_leg` | Không đổi, không migration |
| Rule | `03-structure.md` luật lớp 1, 4 · `04-conventions.md` (không log vị trí) | |

## 3. Yêu cầu chức năng
- **FR-T033-1 — Lưu trước, tính sau.** Giao dịch lưu giữ như hiện hành (kiểm `version`, ghi hoạt động, xoá chặng `intracity` của ngày bị sửa, `version + 1`), rồi commit. Sau commit, không giữ khoá, tính chặng cho các ngày bị sửa.
- **FR-T033-2 — Cách tính.** Mỗi ngày bị sửa: hoạt động sắp theo `startTime`, `endTime`; mỗi cặp liền kề một chặng qua `RouteService.forJob(phương tiện hiệu lực)` — cùng quy tắc với lúc tạo phương án (TASK-030 FR-T030-6, TASK-031: đi bộ < 1.000 m, còn lại taxi; nguồn theo profile). Phương tiện hiệu lực = `preferredTransport` của chuyến đi, không có ⇒ của hồ sơ du lịch (như `PlanningInputFactory`). Địa điểm lấy theo điểm đến của ngày và của chuyến đi, gồm địa điểm đã ẩn.
- **FR-T033-3 — Ghi chặng.** Giao dịch thứ hai: khoá chuyến đi, đọc lại lịch trình; `version` vẫn bằng bản vừa lưu ⇒ xoá chặng `intracity` còn lại của các ngày đó rồi ghi chặng mới (`scope = intracity`, `fromDestinationId = toDestinationId` = điểm đến của ngày, `cost` `unknown`, `source` theo nguồn của profile, `isEstimate = true`, `routeStatus`, đường vẽ cùng kết quả). `version` khác (đã có lần lưu mới hơn) ⇒ bỏ kết quả, không ghi. Ghi chặng **không** tăng `version`.
- **FR-T033-4 — Lỗi.** Dịch vụ tuyến lỗi ⇒ chặng `unknown`, `routeStatus = unavailable` (như FR-T030-9). Lỗi bất ngờ khi tính hoặc ghi chặng ⇒ log cảnh báo, lần sửa vẫn thành công, ngày đó không có chặng (như trước phiếu này).
- **FR-T033-5 — Response.** `PUT` trả lịch trình đọc lại sau bước ghi chặng.

## 4. Giao diện & Trạng thái
Không có màn hình mới. Sau khi lưu sửa tay, Chi tiết lịch trình và bản đồ của ngày bị sửa có chặng.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, field, mã lỗi.

## 5b. Data model & Migration
Không có migration.

## 6. Quy tắc nghiệp vụ & Biên
- Ngày không bị sửa giữ nguyên chặng cũ (AC-BE-38.6); chỉ ghim/bỏ ghim không tính lại.
- Ngày bị sửa còn 0 hoặc 1 hoạt động ⇒ không có chặng nội thành.
- Hai lần lưu chồng nhau: lần cũ thấy `version` đổi thì không ghi, lần mới tự tính chặng của mình.
- Tiến trình dừng giữa hai giao dịch ⇒ lần sửa đã lưu, ngày đó không có chặng tới lần sửa sau — chấp nhận.
- Gọi lại các cặp đã có trong `route_cache` không tốn lượt Vietmap.
- Log không ghi toạ độ.

## 7. Xử lý lỗi
Không có mã lỗi mới. Theo FR-T033-4.

## 8. NFR liên quan
- Thời gian `PUT` tăng thêm thời gian gọi tuyến của ngày bị sửa; cặp đã cache trả ngay; lỗi nguồn ⇒ tối đa một lần chờ mỗi nguồn (FR-T030-9).
- NFR-ATP-05: `source` đúng nguồn từng chặng.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng đổi giờ hoặc địa điểm một hoạt động THE SYSTEM SHALL lưu, rồi tính lại chặng nội thành của ngày đó và trả chặng mới trong response.
- [ ] WHEN ngày không bị sửa THE SYSTEM SHALL giữ nguyên chặng của ngày đó.
- [ ] WHEN dịch vụ tuyến lỗi THE SYSTEM SHALL vẫn lưu, chặng `unknown`, `unavailable`.
- [ ] WHEN có lần lưu mới hơn trước khi ghi chặng THE SYSTEM SHALL không ghi chặng của lần cũ.
- [ ] WHILE gọi dịch vụ tuyến THE SYSTEM SHALL không giữ khoá chuyến đi.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `ItineraryEditLegsIT` | Ngày 1 có a1 → a2 (chặng cũ), đổi giờ a2 | response và `GET` có đúng 1 chặng `intracity` a1 → a2, id mới, nguồn mock, có phút, mét; chặng `intercity` giữ nguyên |
| TC-02 | Integration `ItineraryEditLegsIT` | Đổi ngày 1, ngày 2 không đổi | chặng ngày 2 giữ nguyên id |
| TC-03 | Integration `ItineraryEditLegsIT` | Thêm hoạt động mới giữa a1, a2 | 2 chặng a1 → mới → a2 theo giờ |
| TC-04 | Integration `ItineraryEditLegsIT` | Xoá a2 (ngày còn 1 hoạt động) | ngày 1 không còn chặng `intracity` |
| TC-05 | Integration `ItineraryEditLegsIT` | Chỉ đổi ghim | không tính lại, chặng giữ nguyên id (như TC-12 TASK-030) |
| TC-06 | Integration `ItineraryEditLegsIT` | Sau khi sửa, `GET …/itinerary/map` | đoạn của ngày bị sửa `available`, có đường vẽ |
| TC-07 | Unit `ItineraryLegRecalculatorTest` | Nguồn tuyến lỗi | chặng `unknown`, `unavailable`, không ném |
| TC-08 | Unit `ItineraryLegRecalculatorTest` | `version` đã đổi trước khi ghi | không ghi chặng |
| TC-09 | Unit `ItineraryLegRecalculatorTest` | Địa điểm thiếu toạ độ ở giữa ngày | chặng kề `unknown`, các chặng khác vẫn tính |

Eval: không có AI mới — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Ghi chặng không tăng `version`: chặng là dữ liệu suy ra từ hoạt động, App nhận ngay trong response của `PUT`.
2. Phương tiện hiệu lực đọc tại thời điểm sửa (chuyến đi rồi hồ sơ), có thể khác lúc tạo phương án nếu người dùng đã đổi — chấp nhận, đúng AC-BE-29.3.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryLegRecalculator.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryLegRepository.java` — sửa (nếu cần truy vấn)
- Test theo §10
- `docs/progress/journal/2026-12-09-task-033-recalculate-legs.md` — tạo mới
