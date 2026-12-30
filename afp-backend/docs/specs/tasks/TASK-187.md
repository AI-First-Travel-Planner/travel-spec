# TASK-187: Đăng, sửa, xoá bài check-in và gợi ý nơi
**Complexity**: L · **Nhóm việc**: RD · **Estimate**: ~5h · **Session**: 1 phiên, chung với TASK-188
**Chain**: CH-187-check-in (1/2)
**Dependencies**: TASK-056 (bảng tin), TASK-070 (ảnh), TASK-176 (đối tượng giữ ảnh) — đều đã merge
**Parallel**: yes — TASK-185, TASK-186 không cùng file; số migration V47

> Viết 30/12/2026. Bình chốt 30/12/2026: làm backend check-in trước, App nối sau. Theo bản nháp RD của Sang (check-in v0.2-draft).

## 1. Mục đích & Phạm vi
Người dùng chọn nơi, đăng bài check-in có ảnh, sửa, xoá bài của mình; người khác xem danh sách bài của một người.

**In-scope:** `POST /community/checkin/place-suggestions`; `POST`, `PATCH`, `DELETE /community/posts…`; `GET /community/profiles/{accountId}/check-ins`; bài giữ ảnh và giữ nơi.

**Out-of-scope:** bảng tin, thích, bình luận, lưu, ẩn, báo cáo, mở bài theo id (TASK-188); gắn chuyến, Kỷ niệm, khoản chi (CQ-CM-06); thông báo bài mới; tự dịch; quản trị ẩn bài; phía App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-62 (RD) | AC-KP-62.1 → 62.4, 62.6, 62.7 |
| PRD hệ | FR-BE-65 | AC-BE-65.1 → 65.7, 65.9 |
| Contract | `community-api.md` v0.3 §2.12, §3.14 → §3.16, §4 · `media-api.md` §1.2, §1.3 | CASC-E-053 |
| Design (consumer) | RD-50, RD-09, RD-08 | |

## 3. Yêu cầu chức năng
- **FR-T187-1 — Gợi ý nơi.** Theo §2.12: nơi trong lịch hôm nay (`Asia/Ho_Chi_Minh`) của chuyến người gọi có hôm nay trong khoảng ngày; nơi trong 2 km; nơi khớp tên. Đọc lịch qua module `itinerary`, chuyến qua module `trip`, nơi qua `PlaceService`. Chuyến không đọc được lịch ⇒ bỏ qua chuyến đó.
- **FR-T187-2 — Đăng.** Kiểm trường → nơi → giới hạn ngày → ảnh → ghi, trong một giao dịch cùng `Idempotency-Key`. Kết quả idempotency không lưu URL ký; phát lại thì ký lại.
- **FR-T187-3 — Lời kể.** Bỏ thẻ HTML, tiêu đề, trích dẫn, mã, gạch ngang, liên kết (giữ chữ của liên kết), ảnh Markdown; giữ `**`, `*`, `- `, xuống dòng. Đo 2.000 ký tự trên chữ người dùng gửi, sau khi cắt khoảng trắng.
- **FR-T187-4 — Đã xác thực.** Tính lúc đăng; nơi thiếu toạ độ ⇒ `false`.
- **FR-T187-5 — Sửa.** Khoá dòng bài, so `version`, thay phần được gửi, `version + 1`. Ảnh bị bỏ ⇒ `media.released_at`; ảnh thêm ⇒ kiểm như khi đăng; ảnh giữ lại không kiểm lại.
- **FR-T187-6 — Xoá.** Xoá cứng, thôi giữ ảnh, cùng giao dịch.
- **FR-T187-7 — Giữ ảnh.** Bài là đối tượng giữ ảnh (`MediaHolders`); một ảnh chỉ ở một bài.
- **FR-T187-8 — Giữ nơi.** Nơi có bài không bị xoá khi nạp lại dữ liệu, chỉ bị ẩn (`PlaceUsagePort`); bài vẫn đọc được.
- **FR-T187-9 — Danh sách theo người.** Quyền xem lọc ngay trong truy vấn; dựng theo lô, không N+1.
- **FR-T187-10 — Log.** Chỉ id. Không log vị trí, lời kể, từ khoá.

## 5. Giao diện tích hợp & Dữ liệu
Theo contract. Không gọi dịch vụ ngoài.

## 5b. Data model & Migration
`V47__community_check_in.sql`:
- `community_check_in`: tác giả (FK cascade), nơi (FK không cascade), `destination_id`, lời kể, bốn điểm, chi phí, mức xem, đã xác thực, ngày ghé, `version`, thời điểm.
- `community_check_in_photo`: bài (FK cascade), vị trí, ảnh (FK `media` không cascade, duy nhất).

## 6. Quy tắc nghiệp vụ & Biên
- Giới hạn ⏳ 20 bài mỗi ngày: khoá theo người đăng trong giao dịch để hai lần đăng song song không vượt.
- Khoá ảnh theo thứ tự id, sau khi khoá bài.
- Bài đăng được khi hồ sơ `private`; danh sách ở trang cá nhân khi đó chỉ chủ xem.

## 7. Xử lý lỗi
Theo `community-api.md` §2.12, §4. Thêm: `COMMUNITY_PHOTO_LIMIT_EXCEEDED` 422, `COMMUNITY_POST_VERSION_CONFLICT` 409.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN đăng với ảnh, nơi hợp lệ THE SYSTEM SHALL trả `201` và bài có đủ ảnh theo thứ tự.
- [ ] IF một ảnh không hợp lệ THEN THE SYSTEM SHALL trả đúng mã `MEDIA_*` và không tạo bài, không giữ ảnh nào.
- [ ] WHEN vị trí trong 1 km và ngày ghé là hôm nay THE SYSTEM SHALL đặt `isVerified = true`; còn lại `false`.
- [ ] THE SYSTEM SHALL không lưu vị trí ở bảng nào.
- [ ] WHEN sửa với `version` cũ THE SYSTEM SHALL trả `409` kèm `currentVersion`, không đổi bài.
- [ ] WHEN xoá bài THE SYSTEM SHALL thôi giữ ảnh; gọi lại ⇒ `404`.
- [ ] WHILE mức xem là `followers` THE SYSTEM SHALL chỉ cho tác giả và người đang theo dõi xem.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CheckInWriteIT` | Đăng đủ trường, đứng cạnh nơi | `201`, đủ field, `isVerified = true`, `version = 1` |
| TC-02 | Integration | Đứng xa; không gửi vị trí; ngày ghé hôm qua | `201`, `isVerified = false` |
| TC-03 | Integration | Từng lỗi trường; 7 ảnh; `food` ở nơi không bán đồ ăn; nơi không có | Đúng mã, đúng field; không có dòng nào |
| TC-04 | Integration | Ảnh của người khác, sai loại, chưa sẵn sàng, đã ở bài khác; một ảnh tốt một ảnh hỏng | Đúng mã `MEDIA_*`; ảnh tốt không bị giữ |
| TC-05 | Integration | Gửi lại cùng `Idempotency-Key` | Cùng bài, một dòng; bản ghi idempotency không có URL ảnh |
| TC-06 | Integration | Sửa từng phần, xoá giá trị bằng `null`, đổi ảnh | Đúng phần đổi; ảnh bỏ có `released_at`; `version` tăng |
| TC-07 | Integration | `version` cũ; hai lần sửa song song | `409` + `currentVersion`; đúng một bên `200` |
| TC-08 | Integration | Xoá; xoá lần hai; sửa, xoá bài của người khác | `200`; `404`; `404` |
| TC-09 | Integration | Đăng bài thứ 21 trong ngày; hai lần đăng song song ở bài thứ 20 | `429`; đúng một bên `201` |
| TC-10 | Integration | Danh sách theo người: người lạ, người theo dõi, chính chủ, đã chặn, hồ sơ riêng tư | Đúng tập bài; `404`; `403` |
| TC-11 | Integration | Xoá tài khoản có bài | Bài, ảnh mất |
| TC-12 | Integration `CheckInSuggestionIT` | Có chuyến đang đi; có vị trí; có `q` không dấu; tham số sai | Ba nhóm đúng; `422` |
| TC-13 | Unit `StoryTextTest` | Lời kể có thẻ, tiêu đề, liên kết, đậm, danh sách | Bỏ và giữ đúng |
| TC-14 | Integration | `DELETE /media/{id}` ảnh đang ở bài | `409 MEDIA_IN_USE` |

Eval: không có AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-12

## 11. Giả định & Câu hỏi mở
1. ⏳ CQ-CM-06: chưa nhận `tripId`. Backend chưa có Kỷ niệm, chi tiêu.
2. ⏳ CQ-CM-07: 20 bài mỗi ngày, theo bản nháp RD (OQ-12).
3. Vị trí được băm chung với cả body để so `Idempotency-Key` (SHA-256); không suy ngược được vị trí từ bản ghi đó nếu không biết phần còn lại của body.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V47__community_check_in.sql` — tạo mới
- `src/main/java/com/aitravelplanner/community/{api,application,domain,persistence}/CheckIn*.java`, `StoryText.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/…/TripDirectory.java`, `TripRepository.java`, `place/application/PlaceService.java`, `common/api/{ApiPaths,ErrorCode}.java` — sửa
- `src/test/java/com/aitravelplanner/community/{CheckInWriteIT,CheckInSuggestionIT,CheckInFixtures}.java`, `application/StoryTextTest.java` — tạo mới
- `docs/db/MIGRATIONS.md`, `.claude/rules/03-structure.md`, `docs/progress/journal/2026-12-30-task-187-188-check-in.md`
