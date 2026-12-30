# TASK-206: Cuộc La Cà của từng chuyến
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 phiên làm việc
**Chain**: none
**Dependencies**: TASK-205 (file) — cùng sửa `AssistantService`, `AssistantRepository`, `ReplyRunner`
**Parallel**: no — migration V54 phải merge sau V51 (TASK-205) và V52, V53 (TASK-202 → 204): Flyway không cho chạy số nhỏ sau số lớn

> Phần 2 của CR-024. Bình chốt giữ tin tới khi xoá chuyến; Sang đồng ý, Bình báo lại 31/12/2026.

## 1. Mục đích & Phạm vi
Ví dụ: người dùng chọn xong phương án Vũng Tàu. Màn Trò chuyện có thêm dòng "Vũng Tàu" của La Cà với lời chào. Tuần sau mở lại vẫn thấy các câu đã nhắn.

**In-scope:** một cuộc giữ lâu cho mỗi chuyến đã có lịch trình; danh sách; lịch sử tin; chính sách quyền riêng tư.

**Out-of-scope:** phần App; đẩy thông báo; xoá riêng một cuộc; đếm chưa đọc; đổi câu lệnh AI.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-21 | |
| CR | CR-024 §4.2 | Thay quy định giữ 2 giờ của CR-011 cho loại cuộc này |
| Contract | `assistant-api.md` v0.6 §2.1, §2.4, §2.5, §3.6, §3.7, §3.9 | |
| Rule | `03-structure.md` luật 4 | Đọc chuyến và lịch trình qua service của module đó |

## 3. Yêu cầu chức năng
- **FR-T206-1** — Nhắn bằng `tripId` của chuyến đã có lịch trình luôn vào một cuộc.
- **FR-T206-2** — Danh sách có mọi chuyến đã có lịch trình, kể cả chuyến chọn trước khi có phiếu này.
- **FR-T206-3** — Lịch sử tin theo trang.
- **FR-T206-4** — AI chỉ đọc phần trò chuyện liền mạch: bỏ các tin trước lần im lặng quá 2 giờ gần nhất.

## 4. Giao diện & Trạng thái
Chưa nhắn: `conversationId = null`, tin cuối là lời chào. Trạng thái tin như §2.2.

## 5. Giao diện tích hợp & Dữ liệu
Xem `assistant-api.md` v0.6.

## 5b. Data model & Migration
`V54`: `assistant_conversation.is_kept boolean NOT NULL DEFAULT false`; `CHECK (NOT is_kept OR trip_id IS NOT NULL)`; unique `(trip_id) WHERE is_kept`. Không chuyển dữ liệu cũ.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Hai thiết bị nhắn câu đầu cùng lúc | Một cuộc; câu thứ hai `409 ASSISTANT_REPLY_PENDING` |
| Chuyến chưa có lịch trình | Cuộc giữ tạm như trước |
| Chọn lại phương án khác | Vẫn cuộc cũ |
| Xoá chuyến, xoá tài khoản | Mất cuộc và mọi tin |
| "Muộn hơn nữa" sau một tuần | AI không thấy tin cũ, hỏi lại ngày nào |

Không có phần AI mới.

## 7. Xử lý lỗi
Dùng mã đã có: `TRIP_NOT_FOUND`, `ITINERARY_NOT_FOUND`, `ASSISTANT_MESSAGE_NOT_FOUND`.

## 8. NFR liên quan
Tin giữ lâu hơn trước ⇒ chính sách quyền riêng tư ghi rõ. Nhật ký không ghi nội dung tin.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T206-1** — WHEN chuyến có lịch trình, THE SYSTEM SHALL trả chuyến đó ở danh sách với lời chào, không trừ lượt.
- [ ] **AC-T206-2** — WHEN nhắn nhiều lần bằng `tripId`, THE SYSTEM SHALL ghi vào cùng một cuộc.
- [ ] **AC-T206-3** — THE SYSTEM SHALL không dọn cuộc này theo mốc 2 giờ.
- [ ] **AC-T206-4** — WHEN xoá chuyến, THE SYSTEM SHALL xoá cuộc và mọi tin.
- [ ] **AC-T206-5** — IF người gọi không phải chủ chuyến THEN THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND`.

## 10. Test Cases
| # | Lớp | Case |
|---|---|---|
| TC-01, TC-02 | Tích hợp `AssistantIT` | Danh sách, lời chào, một cuộc, phân trang tin |
| TC-03 | Tích hợp `AssistantIT` | Giữ quá 2 giờ, người khác không thấy, xoá chuyến |
| TC-04 | Tích hợp `AssistantIT` | Năm câu đầu cùng lúc |
| TC-05 | Unit `CurrentSessionTest` | Cắt ở lần im lặng quá 2 giờ gần nhất |

## 11. Giả định & Câu hỏi mở
- Trang chính sách quyền riêng tư đổi thành phiên bản v2. Có cần xin người dùng đồng ý lại hay không: chờ Sang.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V54__assistant_trip_conversation.sql` — tạo mới
- `src/main/resources/static/legal/privacy.html` — sửa
- `src/main/java/com/aitravelplanner/assistant/api/AssistantController.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/api/dto/TripConversationResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/api/dto/TripHistoryResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/assistant/application/AssistantRules.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/AssistantService.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa
- `src/main/java/com/aitravelplanner/assistant/persistence/AssistantRepository.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/trip/api/dto/DestinationPhotoResponse.java` — sửa
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa
