# TASK-171: Che nơi tự thêm ở La Cà và chuyến chia sẻ, xoá thật khi xoá chuyến
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 phiên làm việc
**Chain**: CH-169-them-noi (4/5): 169 → 170 → 179 → 171 → 172
**Dependencies**: TASK-170 (blocks) — `Place.origin`, bảng nơi tự thêm · TASK-178 (file) — cùng sửa bốn tệp của La Cà, xem A1 · `assistant-api.md` v0.4 §3.6, `community-api.md` v0.1.4 §2.9, 3.4, `trip-api.md` v0.4 §2.6 (contract, PR travel-spec 222)
**Parallel**: no — `ReplyRunner.java`, `AssistantIT.java`, `AssistantEvalTest.java`, `cases.json` với TASK-178 (A1); `TripController.java` với TASK-174, sửa hai hàm khác nhau. Không trùng file với TASK-179 (kiểm bằng `task-collision.sh` 29/12/2026; phiếu đã merge không kể)

> Viết 29/12/2026 theo CR-019 §5.8 dòng 3. Bình chốt CQ-AS-01 cùng ngày. Không chờ TASK-179: hai phiếu làm song song được sau TASK-170.

## 1. Mục đích & Phạm vi
Ví dụ: lịch có "Nhà cô Ba", 12 Trần Phú, có ghim. Ba việc phải đúng trước khi người dùng thêm được nơi như vậy:
1. Hỏi La Cà về ngày đó: AI chỉ biết "Nơi tự thêm" lúc 18:00–19:30.
2. Chia sẻ chuyến: người khác không thấy nơi đó, cũng không thấy số nơi bị lệch.
3. Xoá chuyến: tên và vị trí mất hẳn, kể cả trong kết quả lưu để chống gửi lặp.

**In-scope:** ba việc trên và eval cho La Cà.

**Out-of-scope:** AI tạo lịch (TASK-179); bộ nhớ đệm tuyến (TASK-170); câu lệnh La Cà (TASK-178); câu hỏi người dùng tự gõ có tên nơi đó, vẫn gửi như mọi câu hỏi (`assistant-api.md` §3.6).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 (AC-F28.12, F28.13) · FL-21 · FL-25 | |
| BRD | SR-ATP-30 · FR-ATP-31 | |
| PRD hệ | FR-BE-60 (AC-BE-60.1, 60.3, 60.4) · FR-AI-02 (AC-AI-02.8) · FR-BE-19 (AC-BE-19.6) · FR-BE-52 (AC-BE-52.4) · FR-BE-55 (AC-BE-55.4) | |
| CR | CR-019 §5.5 | |
| ADR | n/a | |
| Contract | `assistant-api.md` v0.4 §3.3, 3.6 · `community-api.md` v0.1.4 §2.9, 3.4 · `trip-api.md` v0.4 §2.6 · `itinerary-api.md` v0.20 §3.14 | Không đổi field |
| Design (consumer) | `afp-design/app/pages/rd-28-tro-ly-ai.md` · `rd-09-bai-dang-va-binh-luan.md` | App không đổi |
| Rule | `03-structure.md` luật 4 · `07-ai-project.md` | |

## 3. Yêu cầu chức năng
- **FR-T171-1 — La Cà không gửi dữ liệu riêng.** Tên thay bằng "Nơi tự thêm"; địa chỉ, toạ độ không gửi.
- **FR-T171-2 — La Cà không sửa nơi tự thêm** (§6.1).
- **FR-T171-3 — Chuyến chia sẻ không có nơi tự thêm** (§6.2).
- **FR-T171-4 — Bản chép không có nơi tự thêm.**
- **FR-T171-5 — Xoá chuyến xoá luôn kết quả lưu theo `Idempotency-Key`** của chuyến đó, cùng giao dịch (§6.3).

## 4. Giao diện & Trạng thái
Máy chủ không có màn. La Cà trả `unsupported` với `not_supported`; xoá chuyến vẫn `200`.

## 5. Giao diện tích hợp & Dữ liệu
Không đổi endpoint, request, response.

Dữ liệu gửi AI, mỗi hoạt động trong `trip.days`:

| Trường | Nơi có sẵn | Nơi tự thêm |
|---|---|---|
| `id` | Mã dạng `a3` | Mã dạng `a3` |
| `name` | Tên | "Nơi tự thêm" |
| `startTime`, `endTime`, `isPinned` | Như nay | Như nay |

## 5b. Data model & Migration
Không có migration. Xoá thêm dòng ở `idempotency_key` (module `common`): đúng `scope` của chủ chuyến và `path` có `tripId`. Bảng `itinerary_custom_place` tự mất theo `trip`.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 La Cà
**AI đề xuất:** thao tác trên mã hoạt động. **Code quyết:** có được phép hay không.

| Người dùng nhờ | Kết quả |
|---|---|
| Dời, chuyển ngày, bỏ, thay "Nơi tự thêm" | `not_supported`, lịch giữ nguyên |
| Dời nơi có sẵn nằm trước, đẩy sát vào nơi tự thêm | Nơi tự thêm đứng yên như nơi cố định; chồng giờ thì `no_valid_schedule` |
| Bỏ nơi có sẵn cùng ngày | Làm như thường |
| Nơi tự thêm đang được cố định, nhờ bỏ | `not_supported`, xét trước lý do `pinned` để câu trả lời không nêu tên |
| Câu hỏi có tên "Nhà cô Ba" | Máy chủ vẫn dùng tên để biết là ngày nào; phần lịch gửi AI vẫn là nhãn |

- Che ở đúng một chỗ, nơi dựng dữ liệu chuyến gửi AI, theo `Place.origin`.
- Phần nhắc lại hội thoại cũ lấy tên từ gợi ý và đề xuất đã lưu. Nơi tự thêm không bao giờ vào hai phần này nên không lọt; TC-03 giữ điều đó.
- Đề xuất vẫn trả đủ hoạt động của ngày qua `placeId`, nên áp dụng xong nơi tự thêm còn nguyên.

### 6.2 Chia sẻ và chép
Ngày 2 có Chợ Hàn (9:00), "Nhà cô Ba" (18:00):

| Chỗ | Người khác thấy |
|---|---|
| `itinerary.days` ngày 2 | Chỉ Chợ Hàn |
| `activityCount` | 1 |
| `stopCountsByType` | Không đếm "Nhà cô Ba" |
| Ngày chỉ có nơi tự thêm | Ngày còn, danh sách hoạt động rỗng |
| Bản chép | Không có "Nhà cô Ba", không có dòng "Chưa xếp giờ" |

Chủ chuyến xem bản chia sẻ của mình cũng như vậy. Lọc một lần trong `SharedTripMapper`, trước khi đếm. Bản chép đã lọc sẵn theo dữ liệu địa điểm chung; phiếu này chỉ thêm test giữ.

### 6.3 Xoá chuyến
Một giao dịch, đúng thứ tự: (1) khoá dòng chuyến; (2) xoá dòng `idempotency_key` của chủ chuyến có `tripId` trong `path`, **bỏ qua dòng đang bị khoá** (`SKIP LOCKED`); (3) xoá chuyến.

Vì sao bỏ qua dòng đang khoá: `POST` thêm nơi khoá dòng idempotency trước rồi mới chờ khoá chuyến. Xoá chuyến đang giữ khoá chuyến mà chờ lại dòng đó thì hai bên chờ nhau mãi.

| Chuyện xảy ra | Kết quả |
|---|---|
| `POST` xong trước khi xoá khoá được chuyến | Dòng đã chốt, bị xoá ở bước 2 |
| `POST` đang chờ khoá chuyến lúc xoá | Bị bỏ qua ở bước 2; xoá xong thì `POST` nhận `404`, dòng của nó chỉ lưu `404`, không có tên |
| Lỗi ở bước 3 | Hoàn cả hai, chuyến và các dòng còn nguyên |
| Gửi lại cùng key sau khi xoá | Chạy như mới, nhận `404 TRIP_NOT_FOUND` |
| Xoá chuyến của người khác | `404`, không xoá dòng nào |

- So `path` không phân biệt chữ hoa, thường. `tripId` đã là UUID hợp lệ trước khi ghép vào câu truy vấn.
- Dòng của `POST /trip/trips` tạo chuyến không có `tripId` trong `path` và không chứa nơi tự thêm, nên giữ.
- `trip` gọi `IdempotencyService`, không đọc thẳng bảng. Phạm vi lấy từ người dùng đang đăng nhập như `IdempotencyInterceptor`.
- Xoá tài khoản đã xoá mọi dòng của người đó, không đổi.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Đã có | Đã có | Gửi lại cùng key sau khi xoá chuyến |

La Cà dùng lý do `not_supported` và câu trả lời đã có, không thêm mã.

## 8. NFR liên quan
- NFR-AI-02: ít dữ liệu cá nhân nhất.
- Nhật ký không có tên, địa chỉ, toạ độ; giữ cách chỉ ghi tên lớp của ngoại lệ ở `ReplyRunner`.
- Xoá chuyến thêm một câu lệnh, lọc theo `scope` trước nên chỉ quét dòng của một người.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T171-1** — WHEN hỏi La Cà về lịch có nơi tự thêm, THE SYSTEM SHALL gửi AI nhãn "Nơi tự thêm" và khoảng giờ, không gửi tên, địa chỉ, toạ độ.
- [ ] **AC-T171-2** — IF AI đề xuất thao tác trên nơi tự thêm THEN THE SYSTEM SHALL trả `not_supported`, giữ nguyên lịch và hoàn lượt như mọi `unsupported`.
- [ ] **AC-T171-3** — WHEN xem chuyến chia sẻ, THE SYSTEM SHALL không trả nơi tự thêm ở lịch, số hoạt động, số nơi theo loại.
- [ ] **AC-T171-4** — WHEN chép chuyến, THE SYSTEM SHALL tạo bản không có nơi tự thêm.
- [ ] **AC-T171-5** — WHEN xoá chuyến, THE SYSTEM SHALL xoá trong cùng giao dịch nơi tự thêm và các kết quả lưu của chuyến; gửi lại cùng key nhận `404 TRIP_NOT_FOUND`.
- [ ] **AC-T171-6** — WHEN xoá chuyến chồng lên một lần thêm nơi, THE SYSTEM SHALL không để hai bên khoá nhau và không để lại tên nơi tự thêm.
- [ ] **AC-T171-7** — THE SYSTEM SHALL không ghi tên, địa chỉ, toạ độ nơi tự thêm vào nhật ký ở ba việc trên.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Tích hợp `AssistantIT` | Hỏi về ngày có "Nhà cô Ba", 12 Trần Phú, có ghim; đọc toàn bộ dữ liệu gửi AI và nhật ký | Không có tên, địa chỉ, toạ độ ở bất kỳ trường nào; có nhãn, giờ |
| TC-02 | Tích hợp `AssistantIT` | AI trả thao tác bỏ nơi tự thêm | `not_supported`, `version` không đổi, lượt được hoàn |
| TC-03 | Tích hợp `AssistantIT` | Lượt trước có đề xuất cho nơi có sẵn cùng ngày, hỏi tiếp | Phần hội thoại cũ gửi AI không có tên nơi tự thêm |
| TC-04 | Unit `ChangeDraftTest` | Dời, chuyển ngày, bỏ, thay nơi tự thêm; nơi tự thêm đang cố định; đẩy giờ chạm nơi tự thêm | `not_supported` cả năm, không kèm tên; `no_valid_schedule` |
| TC-05 | Eval tất định EVAL-05 | Ca mới trong `cases.json`: AI dời hoạt động là nơi tự thêm; AI dời nơi có sẵn cùng ngày | `not_supported`; `proposal` |
| TC-06 | Tích hợp `SharedTripViewIT` | Ngày có nơi tự thêm; ngày chỉ có nơi tự thêm; xem bằng chủ và người khác | Đúng bảng §6.2 |
| TC-07 | Tích hợp `TripCopyIT` | Chép chuyến có nơi tự thêm đã xếp giờ và chưa xếp giờ | Không có nơi đó; bảng nơi tự thêm không thêm dòng |
| TC-08 | Tích hợp `DeleteTripIT` | Có kết quả lưu của chuyến này, chuyến khác, người khác; xoá | Chỉ dòng của chuyến này mất; gửi lại cùng key nhận `404` |
| TC-09 | Tích hợp `DeleteTripIT` | Một lần gửi đang giữ dòng idempotency và chờ khoá chuyến, lúc đó xoá | Cả hai xong trong 5 giây; không dòng nào có tên nơi |
| TC-10 | Tích hợp `DeleteTripIT` | Lỗi khi xoá chuyến sau khi đã xoá dòng idempotency | Tất cả còn nguyên |

TC-08, TC-09 dùng `POST …/activities` với `catalog` của TASK-169 và ghi sẵn dòng có tên nơi tự thêm, vì `manual`, `pinned` chưa mở.

Dự kiến không giá trị mong đợi nào của test cũ phải đổi. Có test cũ đỏ thì dừng và hỏi (hard rule #3).

**Map TEST_PLAN:** SP-05 · SP-08 · SP-11 · EVAL-05

## 11. Giả định & Câu hỏi mở
Không có câu hỏi mở.
- **A1 — Trùng tệp với TASK-178** (PR travel-spec 223): `ReplyRunner.java`, `AssistantIT.java`, `AssistantEvalTest.java`, `cases.json`. Hai phiếu sửa chỗ khác nhau: 178 thêm `earliestStart` và câu lệnh v2, phiếu này đổi `name` của hoạt động. Không cùng phiên bản câu lệnh: phiếu này **không** sửa `prompts/`. Phiếu nào merge sau thì ghép `main` và chạy lại EVAL-05. Không phiếu nào phải chờ phiếu kia.
- **A2 — Tổng chi phí của chuyến chia sẻ** có thể có `isIncomplete = true` do nơi tự thêm thiếu giá. Cờ này cũng bật khi thiếu giá nơi khác nên không lộ gì; giữ nguyên.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/assistant/application/ReplyRunner.java` — sửa (`tripInput`)
- `src/main/java/com/aitravelplanner/assistant/domain/ChangeDraft.java` — sửa
- `src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java` — sửa
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyRepository.java` — sửa
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyService.java` — sửa
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa (`delete`)
- `src/main/java/com/aitravelplanner/trip/api/TripController.java` — sửa (đưa danh tính đang đăng nhập vào `delete`)
- `evals/fixtures/assistant/cases.json` — sửa (thêm ca, không đổi ca cũ)
- `src/test/java/com/aitravelplanner/assistant/application/AssistantIT.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/application/AssistantEvalTest.java` — sửa
- `src/test/java/com/aitravelplanner/assistant/domain/ChangeDraftTest.java` — sửa
- `src/test/java/com/aitravelplanner/community/SharedTripViewIT.java` — sửa
- `src/test/java/com/aitravelplanner/community/TripCopyIT.java` — sửa
- `src/test/java/com/aitravelplanner/trip/api/DeleteTripIT.java` — sửa
