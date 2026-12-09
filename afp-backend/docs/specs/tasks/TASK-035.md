# TASK-035: Bảng chặng liên tỉnh và gợi ý thứ tự điểm đến theo phương tiện
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: không — phiếu đứng một mình; phiếu sau (chặng `intercity` trong lịch trình đọc bảng) dựa vào bảng của phiếu này
**Dependencies**: TASK-031 (adapter Vietmap — đã merge) · TASK-005 (chuyến đi — đã merge) · ADR-E05 sửa 09/12/2026 lần 2 (cùng PR spec) · dữ liệu bảng `plane`, `train`, `coach` (data — xem §11)
**Parallel**: yes — không task nào đang mở

> Viết 09/12/2026. Bình chốt 09/12/2026: gợi ý thứ tự điểm đến theo phương tiện liên tỉnh người dùng chọn, một bảng `intercity_leg` dùng chung với chặng trong lịch trình; thiếu dữ liệu ⇒ `insufficient_data`, không thay phương tiện (ADR-E05 sửa 09/12/2026 lần 2 S15–S18, `route-api.md` v0.2, `trip-api.md` v0.2).

## 1. Mục đích & Phạm vi
Endpoint `GET /routing/destination-order` đang `scaffold`, và chưa có dữ liệu thời gian giữa các điểm đến. Phiếu này dựng bảng `intercity_leg`, lệnh nạp bảng, lưu phương tiện liên tỉnh của chuyến đi, và làm endpoint gợi ý thứ tự.

**In-scope:**
- Migration: bảng `intercity_leg`; cột `trip.intercity_transport`.
- Tệp dữ liệu `data/intercity/intercity-legs.json` và lệnh nạp (cùng cơ chế lệnh của `PlaceDataCommand`).
- Lệnh nạp tính dòng `private_car` bằng Vietmap `car` giữa điểm đại diện của hai điểm đến khi tệp không có dòng đó.
- `intercityTransport` trong `POST`, `PATCH`, `GET` chuyến đi (`trip-api.md` v0.2).
- `GET /routing/destination-order` theo `route-api.md` v0.2.

**Out-of-scope:**
- Chặng `intercity` của phương án và lịch trình đọc bảng (AC-BE-29.7) — phiếu sau.
- Chi phí chặng liên tỉnh (CQ-IT-04).
- Màn chọn phương tiện liên tỉnh và màn gợi ý thứ tự trên App.
- Gọi Vietmap lúc xử lý request.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-33 · F-GD1-11 | AC-F33.1, F33.3, F33.4 |
| BRD | FR-ATP-45 · BRULE-ATP-01, 32, 33 · NFR-ATP-05 | |
| PRD hệ | FR-BE-43 · FR-BE-16 (AC-BE-16.5) · FR-BE-44 | PRD v1.4 |
| ADR | ADR-E04 (bổ sung 09/12/2026) · ADR-E05 sửa 09/12/2026 lần 2 S15–S18 | |
| Contract | `route-api.md` v0.2 §2.2, §3.2, §5 · `trip-api.md` v0.2 §3.2 | |
| Design (consumer) | `afp-design/app/pages/destination-order.md` | Chưa có chọn phương tiện — App cập nhật sau |

## 3. Yêu cầu chức năng
- **FR-T035-1** — Bảng `intercity_leg` theo `data-model.md` §4.6: khoá `(from_destination_id, to_destination_id, transport_mode)`, có chiều; không có dòng = thiếu dữ liệu.
- **FR-T035-2** — Lệnh nạp đọc `data/intercity/intercity-legs.json`: ghi đè dòng có trong tệp, xoá dòng không còn trong tệp, trong một giao dịch. Tệp sai (điểm đến lạ, đi = tới, phương tiện ngoài 4 giá trị, phút ≤ 0, trùng khoá) ⇒ dừng, không ghi gì, in lỗi.
- **FR-T035-3** — Khi tệp không có dòng `private_car` cho một cặp và chế độ tuyến là `vietmap`, lệnh nạp gọi Vietmap `car` giữa điểm đại diện hai điểm đến (`representativePoints` trong tệp), lưu phút, mét, nguồn "Vietmap", cả hai chiều gọi riêng. Không có tuyến hay Vietmap lỗi ⇒ bỏ cặp đó (thiếu dữ liệu), in cảnh báo, các cặp khác vẫn nạp. Chế độ `mock` ⇒ không tính.
- **FR-T035-4** — Chuyến đi nhận, lưu, trả `intercityTransport`; chỉ `plane`, `train`, `coach`, `private_car` hoặc `null`; giá trị khác ⇒ fieldError `TRIP_ENUM_INVALID`. `PATCH` đổi giá trị không đổi lịch trình (`trip-api.md` §2.5).
- **FR-T035-5** — `GET /routing/destination-order?destinationIds=…&intercityTransport=…`: kiểm tham số theo §7; vét cạn hoán vị, tính tổng theo bảng, chọn theo S18; trả `DestinationOrderSuggestion`.

## 4. Giao diện & Trạng thái
n/a — chỉ API. Consumer cần phân biệt: `suggested` có thứ tự khác · `suggested` giữ nguyên thứ tự · `insufficient_data` · lỗi `422`.

## 5. Giao diện tích hợp & Dữ liệu
**Request** (`route-api.md` v0.2 §2.2): `destinationIds` (2–5 UUID, phẩy, không trùng, có trong danh mục) · `intercityTransport` (bắt buộc, 4 giá trị).

**Response `200`** (`route-api.md` §3.2): `status` · `intercityTransport` · `inputOrder` · `suggestedOrder` (null khi thiếu) · `inputTotalTravelMinutes`, `suggestedTotalTravelMinutes` (null khi thiếu) · `source { name: "Bảng chặng liên tỉnh", isEstimate: true, updatedAt }` (`updatedAt` mới nhất trong các dòng đã dùng; null khi thiếu).

**Trip** (`trip-api.md` v0.2 §3.2): thêm `intercityTransport: TransportMode | null`.

**Tệp dữ liệu** `data/intercity/intercity-legs.json`:
```json
{
  "checkedOn": "2026-12-09",
  "representativePoints": [ { "destination": "ha_noi", "name": "Hồ Hoàn Kiếm", "lat": 21.0287, "lng": 105.8524 } ],
  "legs": [
    { "from": "ha_noi", "to": "da_nang", "mode": "plane", "durationMinutes": 80,
      "sourceName": "Lịch bay …", "sourceUrl": "https://…", "note": null }
  ]
}
```
`from`, `to`, `destination` dùng `destination.code`. `durationMinutes` là thời gian di chuyển đại diện (không gồm thời gian chờ ở ga, sân bay, trừ khi `note` ghi rõ).

## 5b. Data model & Migration
`V15__intercity_leg.sql`:
- `ALTER TABLE trip ADD COLUMN intercity_transport varchar(32)` + `CHECK (intercity_transport IN ('plane','train','coach','private_car'))`.
- `CREATE TABLE intercity_leg` theo `data-model.md` §4.6: `from_destination_id uuid NOT NULL REFERENCES destination`, `to_destination_id uuid NOT NULL REFERENCES destination`, `transport_mode varchar(32) NOT NULL`, `duration_minutes integer NOT NULL CHECK (> 0)`, `distance_meters integer`, `source_name varchar(128) NOT NULL`, `source_url varchar(512)`, `note varchar(256)`, `updated_at timestamptz NOT NULL`; PK `(from_destination_id, to_destination_id, transport_mode)`; `CHECK (from_destination_id <> to_destination_id)`; `CHECK (transport_mode IN (…4 giá trị…))`.

Forward-only. Không backfill `trip` (null = chưa chọn).

## 6. Quy tắc nghiệp vụ & Biên
- Tổng của một thứ tự = cộng `duration_minutes` các cặp liên tiếp theo chiều, cùng `intercityTransport`; không tính chặng quay về.
- Thứ tự nhập thiếu bất kỳ cặp nào ⇒ `insufficient_data` (không xét hoán vị). Hoán vị có cặp thiếu bị bỏ qua.
- Liệt kê hoán vị theo thứ tự từ điển của **vị trí trong thứ tự nhập** (thứ tự nhập là hoán vị đầu tiên); giữ hoán vị đầu tiên đạt tổng nhỏ nhất. Hệ quả: thứ tự khác chỉ được chọn khi ngắn hơn hẳn.
- Không gọi AI, không gọi `RouteProvider` lúc xử lý request; không gọi `TripService` (đề xuất không đổi chuyến đi — BRULE-ATP-01).
- Không thay phương tiện: thiếu `plane` không lấy `private_car`.
- 2 điểm đến: vẫn tính (2 hoán vị).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `ROUTING_ORDER_NOT_APPLICABLE` | 422 | Cần ít nhất 2 điểm đến để đề xuất thứ tự. | At least 2 destinations are required. | Đúng 1 id hợp lệ |
| `ROUTING_QUERY_INVALID` | 422 | Danh sách điểm đến chưa hợp lệ. | Invalid destination list. | fieldError `destinationIds` (thiếu, rỗng, không phải UUID, id lạ, trùng, > 5) hoặc `intercityTransport` (thiếu, giá trị lạ, giá trị nội thành) |
| `TRIP_ENUM_INVALID` | 422 | (đã có) | (đã có) | fieldError `intercityTransport` ở chuyến đi |
| `AUTH_*` | 401 | (đã có) | (đã có) | Không có Bearer hợp lệ |

## 8. NFR liên quan
- NFR-ATP-05: `source.isEstimate = true`, có `updatedAt`.
- Hiệu năng: ≤ 120 hoán vị × ≤ 4 cặp, đọc bảng một truy vấn — không cần lưu đệm.
- Data safety: request không gửi dữ liệu ra ngoài. Lệnh nạp gửi toạ độ điểm đại diện (không phải dữ liệu người dùng) tới Vietmap (ADR-E05 S14).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN đủ dữ liệu cho phương tiện đã chọn THE SYSTEM SHALL trả `suggested` với `suggestedTotalTravelMinutes ≤ inputTotalTravelMinutes` (AC-BE-43.1).
- [ ] WHEN thứ tự nhập đã tối ưu hoặc thứ tự khác chỉ bằng tổng THE SYSTEM SHALL trả `suggestedOrder = inputOrder` (AC-BE-43.2).
- [ ] WHEN chỉ có 1 điểm đến THE SYSTEM SHALL trả `422 ROUTING_ORDER_NOT_APPLICABLE` (AC-BE-43.3).
- [ ] WHEN thứ tự nhập thiếu một cặp với phương tiện đã chọn THE SYSTEM SHALL trả `insufficient_data`, thứ tự và hai tổng `null`, kể cả khi phương tiện khác có dữ liệu (AC-BE-43.4).
- [ ] WHEN gọi đề xuất THE SYSTEM SHALL không đổi chuyến đi và không gọi AI hay dịch vụ tuyến đường (AC-BE-43.5, 43.7).
- [ ] WHEN id lạ, trùng, > 5, hoặc thiếu, sai `intercityTransport` THE SYSTEM SHALL trả `422 ROUTING_QUERY_INVALID` (AC-BE-43.6).
- [ ] WHEN tạo hoặc sửa chuyến đi với `intercityTransport` hợp lệ THE SYSTEM SHALL lưu và trả lại giá trị; giá trị nội thành ⇒ `TRIP_ENUM_INVALID` (AC-BE-16.5).
- [ ] WHEN chạy lệnh nạp với tệp hợp lệ THE SYSTEM SHALL làm bảng khớp tệp (thêm, sửa, xoá) và tính dòng `private_car` còn thiếu bằng Vietmap ở chế độ `vietmap`.
- [ ] WHEN tệp sai THE SYSTEM SHALL không ghi dòng nào.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DestinationOrderPlannerTest` | Hà Nội, TP.HCM, Đà Nẵng; bảng: HN→ĐN 80, ĐN→HCM 85, HN→HCM 130, HCM→ĐN 85, ĐN→HN 80, HCM→HN 130 (phút, `plane`) | `suggested`, HN → ĐN → HCM; `inputTotalTravelMinutes` 215 (130 + 85), `suggestedTotalTravelMinutes` 165 (80 + 85) |
| TC-02 | Unit `DestinationOrderPlannerTest` | Thứ tự nhập đã nhỏ nhất | `suggestedOrder = inputOrder`, hai tổng bằng nhau |
| TC-03 | Unit `DestinationOrderPlannerTest` | Hai thứ tự khác cùng tổng nhỏ nhất, nhỏ hơn input | lấy thứ tự gặp trước theo §6 |
| TC-04 | Unit `DestinationOrderPlannerTest` | Thứ tự khác bằng tổng input | giữ input |
| TC-05 | Unit `DestinationOrderPlannerTest` | Input thiếu một cặp `train`, có `private_car` | `insufficient_data`, các trường null |
| TC-06 | Unit `DestinationOrderPlannerTest` | Input đủ, một hoán vị thiếu cặp | hoán vị đó bị bỏ, kết quả từ hoán vị đủ |
| TC-07 | Unit `DestinationOrderPlannerTest` | 5 điểm đến đủ dữ liệu | kết quả đúng với vét cạn viết tay trong test; chỉ chiều đi tính |
| TC-08 | Integration `DestinationOrderIT` | Như TC-01 qua HTTP, seed bảng | `200`, `intercityTransport = plane`, `source.isEstimate = true`, `updatedAt` = mới nhất trong các dòng dùng |
| TC-09 | Integration `DestinationOrderIT` | 1 id | `422 ROUTING_ORDER_NOT_APPLICABLE` |
| TC-10 | Integration `DestinationOrderIT` | id lạ; trùng; 6 id; không phải UUID; thiếu `intercityTransport`; `intercityTransport=motorbike` | `422 ROUTING_QUERY_INVALID`, fieldError đúng tham số |
| TC-11 | Integration `DestinationOrderIT` | Không Bearer | `401` |
| TC-12 | Integration `DestinationOrderIT` | Gọi với chuyến đi đã có; so chuyến đi trước, sau | `version`, thứ tự điểm đến không đổi; mock tuyến không nhận lời gọi nào |
| TC-13 | Integration `TripIT` (hoặc file test trip hiện có) | Tạo với `intercityTransport=train`; `PATCH` sang `null`; `GET` | lưu, trả đúng; `PATCH` không đánh dấu lệch lịch trình |
| TC-14 | Integration `TripIT` | Tạo với `intercityTransport=walking`; giá trị lạ | `422` fieldError `intercityTransport` `TRIP_ENUM_INVALID` |
| TC-15 | Integration `IntercityLegLoadIT` | Nạp tệp 3 dòng; nạp lại tệp đã sửa 1, bỏ 1 | bảng khớp tệp sau mỗi lần |
| TC-16 | Integration `IntercityLegLoadIT` | Tệp có điểm đến lạ; đi = tới; phút 0; trùng khoá | dừng, bảng giữ nguyên |
| TC-17 | Unit `IntercityLegLoadServiceTest` | Chế độ `vietmap`, tệp thiếu `private_car` HN↔ĐN; provider mock trả 1 chiều, lỗi chiều kia | lưu chiều có kết quả, nguồn "Vietmap"; chiều lỗi bỏ, có cảnh báo |
| TC-18 | Unit `IntercityLegLoadServiceTest` | Chế độ `mock` | không gọi provider |
| TC-19 | Integration `FlywayMigrationVersionsTest` (đã có) | V15 | chạy được trên DB trống và DB có dữ liệu V14 |

Eval: không có AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. **Dữ liệu `plane`, `train`, `coach`** do chủ dữ liệu (Bình) duyệt trước khi merge: thời gian lấy từ lịch công khai của hãng, có URL. Cặp không có dịch vụ thì không ghi dòng.
2. Hội An, Vũng Tàu không có sân bay: dòng `plane` gộp bay tới sân bay gần nhất (Đà Nẵng, Tân Sơn Nhất) và đoạn đường bộ, `note` ghi tuyến gộp (ADR-E05 S15). Đà Nẵng ↔ Hội An, TP.HCM ↔ Vũng Tàu dùng chung sân bay: 4 dòng `plane` lấy số phút đường bộ (45, 150), `note` "không bay, đi đường bộ".
3. Điểm đại diện mỗi điểm đến chọn ở trung tâm (ví dụ Hồ Hoàn Kiếm, chợ Bến Thành); chỉ dùng cho dòng `private_car`.
4. Matrix v4 chưa kiểm có tham số phương tiện và có trong gói Trial; phiếu dùng Route v4 từng cặp (tối đa 30 lời gọi một lần nạp, dưới ngưỡng 450/ngày của S11).
5. Thời gian `durationMinutes` là thời gian di chuyển, không cộng giờ chờ; muốn cộng giờ ra sân bay thì sửa tệp, không đổi code.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V15__intercity_leg.sql` — tạo mới
- `data/intercity/intercity-legs.json` — tạo mới
- `src/main/java/com/aitravelplanner/routing/domain/DestinationOrderPlanner.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/application/DestinationOrderService.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/application/IntercityLegLoadService.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/application/IntercityLegCommand.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/persistence/IntercityLegStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/api/DestinationOrderController.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/api/dto/DestinationOrderResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/TripRequest.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/TripPatchRequest.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/TripResponse.java` — sửa
- `src/main/java/com/aitravelplanner/trip/application/TripPatch.java` — sửa
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa
- `src/main/java/com/aitravelplanner/trip/application/TripValidator.java` — sửa
- `src/main/java/com/aitravelplanner/trip/domain/Trip.java` — sửa
- `src/main/java/com/aitravelplanner/trip/persistence/TripEntity.java` — sửa
- `src/main/resources/application.yaml` — sửa (lệnh nạp bảng liên tỉnh)
- `.claude/rules/02-tech-stack.md` — sửa (dòng Email: Firebase theo ADR-E06)
- `src/test/java/com/aitravelplanner/routing/domain/DestinationOrderPlannerTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/routing/api/DestinationOrderIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/routing/application/IntercityLegLoadServiceTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/routing/application/IntercityLegLoadIT.java` — tạo mới
- `postman/` — sửa (thêm request gợi ý thứ tự, nếu bộ Postman đã commit)
