# TASK-036: Chặng liên tỉnh của phương án đọc bảng chặng liên tỉnh
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: không — phiếu đứng một mình, dựa vào bảng `intercity_leg` của TASK-035
**Dependencies**: TASK-035 (bảng `intercity_leg`, `trip.intercityTransport` — đã merge, staging đã nạp 09/12/2026) · TASK-012 (chặng `intercity` trong phương án — đã merge)
**Parallel**: yes — không task nào đang mở

> Viết 09/12/2026. Làm AC-BE-29.7 (PRD v1.4): chặng `intercity` lấy phương tiện từ `intercityTransport` của chuyến đi và thời gian từ bảng `intercity_leg` (ADR-E05 sửa 09/12/2026 lần 2 S15–S17). Bình chốt 09/12/2026 hai điểm ở §6: thiếu dòng vẫn ghi phương tiện đã chọn; nguồn ghi theo dòng bảng.

## 1. Mục đích & Phạm vi
Chặng `intercity` của phương án hiện luôn có `transportMode = null`, thời lượng và khoảng cách `unknown` (TASK-012). Bảng `intercity_leg` đã có dữ liệu (TASK-035). Phiếu này nối hai phần: khi tạo phương án, chặng liên tỉnh đọc bảng theo phương tiện liên tỉnh của chuyến đi, và bộ xếp giờ dùng thời lượng đó.

**In-scope:**
- `PlanningInput` mang `intercityTransport` của chuyến đi.
- Module `routing` có service tra một dòng `intercity_leg` theo (đi, tới, phương tiện); `planner` gọi service này (rule 03 luật 4).
- `PlanPipeline` điền thời lượng, khoảng cách, nguồn vào chặng liên tỉnh của `DaySelection`; bộ xếp giờ đã dùng `durationMinutes` (không đổi).
- `PlanOptionSnapshotFactory` ghi `transportMode`, `duration`, `distance`, `source` của chặng `intercity` theo §5.
- `itinerary-api.md` v0.6 §3.6 (CASC-E-016).

**Out-of-scope:**
- Chi phí chặng liên tỉnh (CQ-IT-04) — `cost` giữ `unknown`.
- Phương án, lịch trình đã tạo trước phiếu này — không tính lại.
- `PATCH` chuyến đi đổi `intercityTransport` — không đánh dấu lệch lịch, không tính lại chặng (`trip-api.md` v0.2 §2.5).
- Sửa tay lịch trình (TASK-033) — chặng liên tỉnh giữ nguyên như hiện có.
- Đường vẽ chặng liên tỉnh trên bản đồ.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-20 · F-GD1-33 | AC-F20.1, F20.2, F20.4 |
| BRD | BRULE-ATP-32, 33 · NFR-ATP-05 | |
| PRD hệ | FR-BE-29 (AC-BE-29.7) · FR-BE-44 | PRD v1.4 |
| ADR | ADR-E05 sửa 09/12/2026 lần 2 S15–S17 | |
| Contract | `itinerary-api.md` v0.6 §3.6 | CASC-E-016 |

## 3. Yêu cầu chức năng
- **FR-T036-1** — `PlanningInput` thêm `intercityTransport` (`TransportMode | null`) lấy từ chuyến đi; không lấy `preferredTransport` thay.
- **FR-T036-2** — Ngày liên tỉnh (điểm đến khác ngày trước): nếu `intercityTransport` khác `null` và bảng có dòng (điểm đến ngày trước, điểm đến ngày này, `intercityTransport`) thì chặng mang phút, mét, tên nguồn, `updated_at` của dòng đó.
- **FR-T036-3** — `intercityTransport` khác `null` nhưng không có dòng: chặng mang phương tiện đã chọn, thời lượng và khoảng cách `unknown`. `intercityTransport = null`: như hiện có (phương tiện `null`, `unknown`). Không thay bằng phương tiện khác (S17).
- **FR-T036-4** — Bộ xếp giờ lùi giờ bắt đầu ngày liên tỉnh theo phút của chặng; thiếu phút ⇒ khoảng đệm như hiện có (OQ-BE-03).
- **FR-T036-5** — Chọn phương án ⇒ chặng liên tỉnh lưu vào `itinerary_leg` với các giá trị trên (đường chọn phương án hiện có, không đổi code `itinerary`).

## 4. Giao diện & Trạng thái
n/a — chỉ API. App đã hiển thị "chưa xác định" khi `unknown` (AC-F20.2).

## 5. Giao diện tích hợp & Dữ liệu
Chặng `intercity` (`itinerary-api.md` v0.6 §3.6):

| Trường hợp | `transportMode` | `duration` | `distance` | `source` |
|---|---|---|---|---|
| Có dòng | `intercityTransport` | `{minutes, known}` | `{meters, known}` hoặc `{null, unknown}` khi dòng không có mét | `{name: source_name của dòng, isEstimate: true, updatedAt: updated_at của dòng}` |
| Có phương tiện, không dòng | `intercityTransport` | `{null, unknown}` | `{null, unknown}` | `{name: "Chưa có dữ liệu chặng liên tỉnh", isEstimate: true, updatedAt: null}` |
| Chuyến đi chưa chọn | `null` | `{null, unknown}` | `{null, unknown}` | `{name: "Chưa có dữ liệu tuyến", isEstimate: true, updatedAt: null}` (như hiện có) |

`cost` luôn `{null, unknown}` (CQ-IT-04). `routeStatus` luôn `unavailable` (không có đường vẽ). Không đổi schema CSDL.

## 6. Quy tắc nghiệp vụ & Biên
- Bình chốt 09/12/2026: (1) chuyến đi đã chọn phương tiện mà thiếu dòng ⇒ vẫn ghi phương tiện đã chọn, thời lượng "chưa xác định"; (2) nguồn chặng ghi theo `source_name` của dòng (hãng, nhà xe, "Vietmap"), không ghi chung "Bảng chặng liên tỉnh".
- Tra bảng một lần cho mỗi lần tạo phương án (tối đa 4 cặp), không gọi dịch vụ tuyến.
- Hai ngày liên tiếp cùng điểm đến ⇒ không có chặng liên tỉnh (như hiện có).
- Dòng `plane` cho Đà Nẵng ↔ Hội An, TP.HCM ↔ Vũng Tàu là đường bộ (`note`); chặng vẫn ghi `plane` theo lựa chọn của người dùng.

## 7. Xử lý lỗi
Không mã lỗi mới. Lỗi đọc bảng ⇒ lỗi hệ thống như mọi lỗi CSDL khác của job tạo phương án.

## 8. NFR liên quan
- NFR-ATP-05: `source.isEstimate = true`, có `updatedAt` khi có dòng.
- Hiệu năng: một truy vấn bảng mỗi job.
- Data safety: không gửi dữ liệu mới ra ngoài; không thêm dữ liệu vào prompt AI.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN chuyến đi có `intercityTransport` và bảng có dòng cho chặng THE SYSTEM SHALL ghi phương tiện, phút, mét, nguồn của dòng vào chặng `intercity` (AC-BE-29.7).
- [ ] WHEN chuyến đi có `intercityTransport` mà bảng không có dòng THE SYSTEM SHALL ghi phương tiện đã chọn, thời lượng và khoảng cách `unknown`, không lấy phương tiện khác.
- [ ] WHEN `intercityTransport = null` THE SYSTEM SHALL giữ chặng như hiện có (phương tiện `null`, `unknown`).
- [ ] WHEN chặng có phút THE SYSTEM SHALL bắt đầu hoạt động đầu ngày liên tỉnh không sớm hơn giờ bắt đầu ngày cộng số phút đó.
- [ ] WHEN chọn phương án THE SYSTEM SHALL lưu chặng liên tỉnh với cùng giá trị vào lịch trình.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `PlanOptionSnapshotFactoryTest` (đã có) | Ngày liên tỉnh, chặng có `plane`, 80 phút, 630000 mét, nguồn "Vietnam Airlines", `updatedAt` | `transportMode = plane`, `duration {80, known}`, `distance {630000, known}`, `source.name` "Vietnam Airlines", `routeStatus = unavailable`, `cost` unknown |
| TC-02 | Unit `PlanOptionSnapshotFactoryTest` | Chặng có `coach`, không phút | `transportMode = coach`, `duration`, `distance` unknown, `source.name` "Chưa có dữ liệu chặng liên tỉnh" |
| TC-03 | Unit `PlanOptionSnapshotFactoryTest` | Chặng không phương tiện | như hiện có (TASK-012) |
| TC-04 | Integration `PlanPipeline` (test pipeline hiện có) | Chuyến đi Hà Nội → Đà Nẵng, `intercityTransport = plane`, bảng có HN→ĐN `plane` 80 | chặng ngày 2 có 80 phút; hoạt động đầu ngày 2 bắt đầu ≥ giờ bắt đầu ngày + 80 phút |
| TC-05 | Integration pipeline | Như TC-04 nhưng `intercityTransport = train`, bảng chỉ có `plane` | chặng `train`, `unknown`; không dùng 80 phút của `plane` |
| TC-06 | Integration pipeline | `intercityTransport = null` | chặng `transportMode = null`, `unknown` |
| TC-07 | Integration chọn phương án (test hiện có) | Chọn phương án của TC-04 | `GET` lịch trình trả chặng `intercity` `plane`, 80 phút |
| TC-08 | Unit `IntercityLegLookup` hoặc IT store | Tra cặp có dòng, cặp không dòng | trả dòng / rỗng |

Eval: không đổi prompt, không đổi dữ liệu gửi AI — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. Thời lượng bảng là thời gian di chuyển, không gồm chờ ở ga, sân bay (TASK-035 §11 mục 5); bộ xếp giờ cộng đúng số đó.
2. Chi phí liên tỉnh chờ CQ-IT-04.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/routing/application/IntercityLegLookup.java` — tạo mới (service tra bảng cho module khác)
- `src/main/java/com/aitravelplanner/planner/domain/PlanningInput.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanningInputFactory.java` — sửa
- `src/main/java/com/aitravelplanner/planner/domain/DaySelection.java` — sửa (`IntercityLeg` mang phương tiện, mét, nguồn)
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionSnapshotFactory.java` — sửa
- test tương ứng (`PlanOptionSnapshotFactoryTest`, test pipeline, test chọn phương án, test tra bảng)
- `docs/progress/journal/2026-12-09-task-036-intercity-leg-in-itinerary.md` — tạo mới
