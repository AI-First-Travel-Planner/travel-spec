# TASK-190: Giữ ghi chú, ngân sách khi chọn phương án mới
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~10 phút viết code và test, ước theo TASK-185; chưa tính chờ duyệt và chạy đủ bộ test · **Session**: 1 phiên làm việc
**Chain**: CR-022 (2/4) — TASK-189 → TASK-190 → TASK-191 → TASK-192
**Dependencies**: TASK-189 (blocks) — cột và field · TASK-016 (file, đã xong) — chọn phương án · `itinerary-api.md` v0.21 §2.6 (contract, **chưa ký**)
**Parallel**: no — `ItineraryService.java` trùng TASK-189, 191, 192. Làm lần lượt theo chain

> Viết 30/12/2026 theo travel-backend issue 114 và CR-022, đề xuất A của câu 1 và câu 2. **Cả hai câu: Bình chọn A, 30/12/2026; chờ Sang xác nhận.** Bình cho code trước ở nhánh trên máy, chưa push (31/12/2026); nếu Sang chọn khác thì sửa lại phần API. Chỉ mở PR code sau khi Sang xác nhận và contract v0.21 merge. Không merge trước buổi demo 31/12/2026.

## 1. Mục đích & Phạm vi
Ví dụ: Lan ghim Bà Nà, ghi chú "vé đã mua", rồi tạo lại lịch. Chọn phương án mới thì máy chủ xoá mọi ngày cũ và ghi lại, nên hiện nay ghi chú mất dù Bà Nà vẫn còn. Sau phiếu này ghi chú theo Bà Nà sang lịch mới.

**In-scope:** ghép hoạt động cũ với hoạt động mới cùng nơi khi chọn phương án.

**Out-of-scope:** chặn chọn phương án; trả danh sách sẽ mất (App tự so, contract §2.6); giữ cho nơi không còn trong phương án (câu 4 đã chốt là mất).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-BE-66 (AC-BE-66.4) · FR-BE-36 | |
| CR | CR-022 câu 4 | Bình chốt 30/12/2026 |
| Contract | `itinerary-api.md` v0.21 §2.6 | CASC-E-054 |
| Rule | `03-structure.md` | Phép ghép là hàm thuần ở `domain` |

## 3. Yêu cầu chức năng
- **FR-T190-1 — Đọc trước khi xoá.** Trong giao dịch chọn phương án, lấy hoạt động cũ có `note` hoặc `budgetVnd` trước khi xoá ngày.
- **FR-T190-2 — Ghép.** Theo §6.1, gắn giá trị vào hoạt động mới trước khi ghi.

## 4. Giao diện & Trạng thái
Máy chủ không có màn. Trạng thái ở app theo RD-57 (`rd-57-chi-tiet-hoat-dong.md`).

## 5. Giao diện tích hợp & Dữ liệu
Không đổi request, response của `POST …/itinerary/selection`. `Itinerary` trả về đã có `note`, `budgetVnd` được giữ.

## 5b. Data model & Migration
n/a.

## 6. Quy tắc nghiệp vụ & Biên

### 6.1 Phép ghép
Ghép theo `placeId`, ba lượt. Mỗi hoạt động cũ và mỗi hoạt động mới dùng tối đa một lần.

| Lượt | Điều kiện, ngoài cùng nơi |
|---|---|
| 1 | Cùng ngày và cùng giờ bắt đầu |
| 2 | Cùng ngày |
| 3 | Còn lại, theo ngày rồi giờ tăng dần |

Chạy hết một lượt cho mọi hoạt động rồi mới sang lượt sau, để hoạt động đã ghim luôn nhận lại đúng ghi chú của nó. Hoạt động cũ còn dư thì mất giá trị.

### 6.2 Biên
- Cả hai giá trị đi cùng nhau, không ghép từng cái.
- Chọn lại đúng phương án đang dùng: trả lịch hiện tại, không đụng ghi chú, như hiện nay.
- Hoạt động ghim sau khi tạo lượt có thể không có trong phương án: mất như contract §2.6 "Phương án cũ".
- Không ghi nội dung hay số lượng ghi chú bị mất vào nhật ký.

### 6.3 Ba câu hỏi giao dịch
| Câu hỏi | Trả lời |
|---|---|
| Chết giữa chừng | Cùng giao dịch với việc xoá và ghi ngày: hoặc lịch cũ nguyên vẹn, hoặc lịch mới đã có ghi chú |
| Chồng nhau | `PATCH` ghi chú và chọn phương án cùng khoá chuyến. `PATCH` sau thì nhận `404 ITINERARY_ACTIVITY_NOT_FOUND` hoặc `409` |
| Ghi lỗi | Lịch cũ và ghi chú cũ còn nguyên |

## 7. Xử lý lỗi
Không thêm mã. Lỗi của §2.6 giữ nguyên.

## 8. NFR liên quan
- Thêm một truy vấn đọc hoạt động cũ mỗi lần chọn thay lịch; không thêm khi chọn lần đầu.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T190-1** — WHEN phương án mới có nơi đang có ghi chú, THE SYSTEM SHALL chuyển `note`, `budgetVnd` sang hoạt động mới của nơi đó.
- [ ] **AC-T190-2** — WHEN một nơi xuất hiện nhiều lần, THE SYSTEM SHALL ghép theo thứ tự §6.1 và không chép một ghi chú sang hai hoạt động.
- [ ] **AC-T190-3** — WHEN phương án mới không còn nơi đó, THE SYSTEM SHALL bỏ giá trị và vẫn chọn thành công.
- [ ] **AC-T190-4** — IF ghi lịch mới lỗi, THEN THE SYSTEM SHALL giữ lịch cũ cùng ghi chú.

## 10. Test Cases
| # | Lớp | Case | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ActivityExtrasMatcherTest` | Cùng nơi, khác ngày giờ; nơi không còn; không có ghi chú nào | Chuyển; bỏ; không đổi |
| TC-02 | Unit `ActivityExtrasMatcherTest` | Hai hoạt động cũ cùng nơi, hai hoạt động mới đảo thứ tự, một cái trùng đúng ngày giờ | Cái trùng ngày giờ nhận đúng ghi chú của nó; cái kia nhận phần còn lại |
| TC-03 | Unit `ActivityExtrasMatcherTest` | Hai cũ một mới; một cũ hai mới | Một ghi chú được dùng; hoạt động mới thứ hai không có |
| TC-04 | Tích hợp `ItinerarySelectionExtrasIT` | Ghim và ghi chú, tạo lại, chọn phương án | `201`; hoạt động ghim đủ `note`, `budgetVnd`; `GET` giống |
| TC-05 | Tích hợp `ItinerarySelectionExtrasIT` | Chọn lại phương án đang dùng bằng khoá khác | `200`, ghi chú còn |
| TC-06 | Tích hợp `ItinerarySelectionExtrasIT` | Ghi hoạt động mới lỗi (trigger thử) | Lịch cũ, `version` cũ, ghi chú còn |

Không có test cũ nào phải đổi giá trị mong đợi.

- **Nơi chạy:** toàn bộ test trên máy ảo. Không dùng Docker trên máy Bình.
- Test cũ khác đỏ thì dừng và hỏi, không đổi giá trị mong đợi.

**Map TEST_PLAN:** SP-02.

## 11. Giả định & Câu hỏi mở
- **Câu 4 (CR-022), đã chốt: Bình, 30/12/2026.** Nơi không còn thì mất, App báo trước.
- **A1** — App so theo `place.id` giữa lịch và phương án là đủ để báo. Nơi có hai ghi chú mà phương án chỉ còn một lần thì App nên báo; contract §2.6 nêu mỗi hoạt động cũ chỉ chuyển một lần.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityExtrasMatcher.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryActivityRepository.java` — sửa (đọc ghi chú của lịch cũ)
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityExtrasMatcherTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItinerarySelectionExtrasIT.java` — tạo mới
- `docs/progress/journal/2026-12-30-task-190-giu-ghi-chu-khi-chon-phuong-an.md` — tạo mới (ngày theo lúc làm)
