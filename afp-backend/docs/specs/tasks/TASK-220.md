# TASK-220: Gắn bài check-in vào chuyến
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~4h · **Session**: 1 phiên
**Chain**: none
**Dependencies**: TASK-187, 188 (bài check-in), TASK-213 (vai trò trong chuyến), TASK-219 (chi tiêu)
**Parallel**: no — migration V61

> Viết 31/12/2026 theo travel-backend issue #191 mục 1. Bình yêu cầu làm.

## 1. Mục đích & Phạm vi
Ví dụ: Lan đang đi Đà Nẵng, đăng bài ở quán mì với chi phí 60.000 đ và gắn chuyến: ảnh hiện ở Kỷ niệm của chuyến, 60.000 đ hiện ở Chi tiêu. Lan gỡ chuyến thì cả hai mất, bài vẫn còn.

**In-scope:** `community-api.md` v0.6: `tripId` khi đăng, gắn, gỡ, `suggestedTripId`, `CheckIn.tripId`, Kỷ niệm chỉ đọc.
**Out-of-scope:** tải ảnh thẳng vào Kỷ niệm, tiêu đề và lời kể của ảnh; nơi tự nhập, hoàn tác xoá bài (CR-025); chia tiền.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-62, FR-CD-44 (RD) | AC-KP-62.5, AC-CD-44.3, R-09.7, CQ-E07 |
| PRD hệ | FR-BE-65 | AC-BE-65.11 → 65.15 |
| Contract | `community-api.md` v0.6 §2.12, §2.13, §3.14, §3.17 | CASC-E-067 |
| Design (consumer) | RD-50, RD-09, RD-11h | |

## 3. Yêu cầu chức năng
- **FR-T220-1** — Gắn khi đăng hoặc sau khi đăng; quyền và ngày kiểm sau khi khoá dòng chuyến.
- **FR-T220-2** — Kỷ niệm tính từ bài đang gắn lúc đọc, không lưu bản sao.
- **FR-T220-3** — Khoản chi do module `expense` ghi; mỗi bài tối đa một khoản, có ràng buộc duy nhất.
- **FR-T220-4** — Khoá theo thứ tự chuyến (theo id) → bài → ảnh, cùng thứ tự với xoá chuyến.
- **FR-T220-5** — Log chỉ id.

### Khác bản nháp RD (`checkin.md` v0.2-draft)
| Nháp RD | Ở đây | Lý do |
|---|---|---|
| Trả `effects` (id kỷ niệm, khoản chi) | Không có | App đọc lại Kỷ niệm, Chi tiêu |
| `PUT` cần `Idempotency-Key` | Không cần | Gắn lại cùng chuyến không đổi gì |
| Gỡ khi chưa gắn ⇒ `409` | `200`, không đổi gì | App coi hai trường hợp như nhau |
| `TripMemory` có `title`, `story`, `version` | Chưa có | Chưa sửa được ảnh kỷ niệm |

## 5b. Data model & Migration
V61, `data-model.md` §4.10.

## 6. Quy tắc nghiệp vụ & Biên
| Tình huống | Xử lý |
|---|---|
| Chuyến đi từ hôm nay | Gắn được |
| Tác giả rời chuyến hoặc bị hạ xuống Người xem | Bài vẫn gắn; tác giả vẫn sửa, gỡ được phần của mình |
| Bài `private` gắn chuyến | Nhóm thấy ảnh, không mở được bài |
| Xoá chuyến | Bài còn, thôi gắn |
| Người đăng xoá tài khoản | Ảnh mất, khoản chi của nhóm giữ |
| Hai lần gắn cùng lúc | Một khoản chi |

## 7. Xử lý lỗi
Theo contract. Mã mới: `COMMUNITY_TRIP_NOT_STARTED` 422.

## 9. Acceptance Criteria (EARS)
AC-BE-65.11 → 65.15 ở PRD.

## 10. Test Cases
Integration `CheckInTripIT`:

| # | Tình huống |
|---|---|
| TC-01 | Đăng kèm chuyến, gửi lại cùng key; Kỷ niệm đúng thứ tự, phân trang |
| TC-02 | Chuyến chưa bắt đầu, người ngoài, Người xem, id sai: không tạo gì |
| TC-03 | Gắn, gắn lại, chuyển chuyến, gỡ, gỡ lại; mục của bài khác giữ nguyên |
| TC-04 | Gắn bị từ chối; bài của người khác |
| TC-05, 06 | Sửa chi phí; khoản đã sửa tay, đã xoá tay |
| TC-07 | Đổi ảnh, xoá bài |
| TC-08 | Người xem đọc Kỷ niệm; bài riêng tư; `tripId` chỉ tác giả thấy |
| TC-09 | Người sửa rời chuyến rồi gỡ bài |
| TC-10 | Xoá chuyến; bài mất theo tài khoản |
| TC-11 | `suggestedTripId` |
| TC-12 | Bốn lần gắn cùng lúc |

Eval: không có AI — không cần eval case (rule 07).

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V61__check_in_trip.sql` — tạo mới
- `src/main/java/com/aitravelplanner/expense/application/CheckInExpenses.java`, `community/application/TripMemoryService.java`, `community/domain/TripMemory.java`, `community/api/dto/{AttachTripRequest,TripMemoryResponse}.java` — tạo mới
- `community/**/CheckIn*.java`, `expense/persistence/ExpenseStore.java`, `trip/application/TripService.java`, `common/api/{ApiPaths,ErrorCode}.java` — sửa
