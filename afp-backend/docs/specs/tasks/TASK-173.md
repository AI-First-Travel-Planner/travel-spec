# TASK-173: Thứ tự điểm đến: trả số phút từng chặng
**Complexity**: XS · **Nhóm việc**: Hoàn thiện · **Estimate**: ~2h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-035 (blocks) — endpoint và bảng `intercity_leg`, đã merge
**Parallel**: yes — phiếu CR-019, ảnh điểm đến, ảnh đại diện không chạm module `routing`

> Viết 29/12/2026 theo [travel-backend issue 115](https://github.com/AI-First-Travel-Planner/travel-backend/issues/115). Tên field do Backend đề xuất, chờ Sang duyệt qua PR.

## 1. Mục đích & Phạm vi
Màn RD-31f, RD-31g cần hiện thời gian giữa hai điểm đến liền nhau. `GET /routing/destination-order` chỉ trả tổng của hai thứ tự, nên App đang ẩn thời gian từng chặng. Bảng `intercity_leg` đã có số phút từng cặp, phiếu này chỉ đưa ra response.

**In-scope:** thêm `inputLegs`, `suggestedLegs` vào response, kể cả khi `insufficient_data` (chỉ `inputLegs`).

**Out-of-scope:**
- Đổi field cũ, cách chọn thứ tự, mã lỗi, tham số.
- Thêm dữ liệu vào bảng, migration.
- `source` của từng chặng; `source.updatedAt` khi `insufficient_data` vẫn `null`.
- Hiện từng chặng trên App (phiếu riêng của App).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-33 | AC-F33.1, F33.4 |
| BRD | FR-ATP-45 · BRULE-ATP-01, 33 | Thiếu khác 0 |
| PRD hệ | FR-BE-43 · AC-BE-43.8, 43.9 | v2.18 |
| ADR | ADR-E05 S15–S18 | Không đổi |
| Contract | `route-api.md` v0.3 §2.2, §3.2 | CASC-E-045, chỉ thêm field |
| Design (consumer) | `afp-design/app/pages/rd-31-thong-tin-chuyen.md` | RD-31f, RD-31g |
| Phiếu App | TASK-083 §13 | Nơi App nêu nhu cầu |

## 3. Yêu cầu chức năng
- **FR-T173-1** — Response có `inputLegs`: mọi chặng liền nhau của `inputOrder`, đúng thứ tự, ở cả hai `status`.
- **FR-T173-2** — Response có `suggestedLegs`: tương tự cho `suggestedOrder`; `null` khi `insufficient_data`.
- **FR-T173-3** — `travelMinutes` lấy nguyên từ bảng theo chiều đi và đúng `intercityTransport`; không có dòng thì `null`.

## 4. Giao diện & Trạng thái
n/a — chỉ API.

## 5. Giao diện tích hợp & Dữ liệu
`DestinationLeg { fromDestinationId, toDestinationId, travelMinutes: integer | null }` (`route-api.md` v0.3 §3.2). Request không đổi. Mọi field luôn có mặt, kể cả khi `null`.

## 5b. Data model & Migration
Không có migration. Đọc cùng truy vấn hiện có.

## 6. Quy tắc nghiệp vụ & Biên
- Đủ dữ liệu: tổng `travelMinutes` của mỗi danh sách bằng đúng tổng đang trả.
- Thứ tự nhập đã tối ưu: hai danh sách bằng nhau.
- Mọi cặp đều thiếu: `inputLegs` vẫn đủ số phần tử, mọi `travelMinutes` là `null`.
- Hai chiều của một cặp là hai dòng khác nhau: chiều kia có dữ liệu thì chiều đang xét vẫn `null`.
- Không có chặng quay về.

## 7. Xử lý lỗi
Không đổi (`route-api.md` §4).

## 8. NFR liên quan
Không thêm truy vấn. Thêm field nên App bản cũ bỏ qua được.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN đủ dữ liệu THE SYSTEM SHALL trả `inputLegs` và `suggestedLegs` đúng thứ tự, đúng số phút, tổng mỗi danh sách bằng tổng tương ứng (AC-BE-43.8).
- [ ] WHEN thứ tự nhập thiếu một cặp THE SYSTEM SHALL trả `null` ở đúng chặng đó, giữ số phút các chặng khác, `suggestedLegs = null` (AC-BE-43.9).
- [ ] WHEN chỉ phương tiện khác hoặc chiều ngược lại có dữ liệu THE SYSTEM SHALL vẫn trả `null` cho chặng đó.
- [ ] THE SYSTEM SHALL giữ nguyên giá trị mọi field cũ.

## 10. Test Cases
Bảng `plane` của TASK-035 TC-01: HN→ĐN 80, ĐN→HCM 85, HN→HCM 130, HCM→ĐN 85, ĐN→HN 80, HCM→HN 130.

| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `DestinationOrderPlannerTest` | HN, HCM, ĐN | input: HN→HCM 130, HCM→ĐN 85 · đề xuất: HN→ĐN 80, ĐN→HCM 85 |
| TC-02 | Unit `DestinationOrderPlannerTest` | HN, HCM, ĐN; chỉ có HN→HCM 130 và ĐN→HCM 85 | input: 130, `null` · đề xuất: không có |
| TC-03 | Unit `DestinationOrderPlannerTest` | HN, ĐL; bảng rỗng | input: một chặng `null` |
| TC-04 | Integration `DestinationOrderIT` | Như TC-01 qua HTTP | Đúng id, số phút; tổng 215 và 165 bằng hai field tổng |
| TC-05 | Integration `DestinationOrderIT` | HN, ĐL, HCM với `plane`; bảng TC-01 thêm ĐL→HCM `plane` 50, HN→ĐL chỉ có `coach` | `insufficient_data`; HN→ĐL `null`, ĐL→HCM 50; `suggestedLegs` có mặt và `null`; hai tổng `null` |

Test cũ của TASK-035 giữ nguyên. Eval: không có AI.

## 11. Giả định & Câu hỏi mở
1. Mỗi chặng mang id hai đầu thay vì chỉ một mảng số phút, để App đối chiếu theo id khi người dùng kéo đổi thứ tự.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/routing/domain/DestinationOrderPlanner.java` — sửa
- `src/main/java/com/aitravelplanner/routing/application/DestinationOrderService.java` — sửa
- `src/main/java/com/aitravelplanner/routing/api/DestinationOrderController.java` — sửa (ghi chú phiên bản contract)
- `src/main/java/com/aitravelplanner/routing/api/dto/DestinationOrderResponse.java` — sửa
- `src/test/java/com/aitravelplanner/routing/domain/DestinationOrderPlannerTest.java` — sửa (thêm ca)
- `src/test/java/com/aitravelplanner/routing/api/DestinationOrderIT.java` — sửa (thêm ca)
