# TASK-176: Đặt, đổi, bỏ ảnh đại diện
**Complexity**: M · **Nhóm việc**: RD · **Estimate**: ~4h · **Session**: 1 phiên, chung với TASK-177
**Chain**: CH-176-anh-dai-dien (1/2)
**Dependencies**: TASK-046 (data), TASK-070 (contract, file) — đều đã merge
**Parallel**: no — TASK-174 (ảnh điểm đến) lấy số migration trước; TASK-177 sửa cùng file `CommunityAccess`, `CommunityProfileService`

> Viết 29/12/2026 theo issue travel-backend #141 (Sang chốt ba điểm 26/12/2026). Bình cho mở việc 29/12/2026.

## 1. Mục đích & Phạm vi
Người dùng gắn ảnh đã tải lên (TASK-070) vào hồ sơ, đổi, hoàn tác, bỏ ảnh; `Profile` trả `avatar`.

**In-scope:** `PUT`, `DELETE /community/me/profile/avatar`; `avatar` ở `Profile` (hồ sơ của mình, của người khác); hồ sơ là đối tượng giữ ảnh đầu tiên (`MediaHolders`); giữ ảnh cũ ít nhất 24 giờ cho "Hoàn tác"; bộ dọn ảnh chạy đúng khi có ảnh đang được giữ.

**Out-of-scope:** `avatar` ở `ProfileSummary`, `Actor` (TASK-177); `AccountResponse` (Sang chốt không thêm); check-in; ẩn ảnh bằng đổi mã ở kho (ADR-E11 mục 5); phía App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FR-KP-68 (RD, Should), FR-NN-87 | AC-KP-68.5, AC-NN-87.1 → 87.3 |
| PRD hệ | FR-BE-63 | AC-BE-63.1 → 63.4, 63.7, phần hồ sơ của 63.5 |
| ADR | ADR-E11 | mục 5, 6 |
| Contract | `community-api.md` v0.2 §2.1, §3.1 · `media-api.md` v0.1.2 §1.3, §4 | CASC-E-047 |
| Design (consumer) | RD-36 | Có nút "Hoàn tác" |

## 3. Yêu cầu chức năng
- **FR-T176-1 — Đặt, đổi.** Thân thiếu `mediaId`, không phải chuỗi UUID ⇒ `422` tại `mediaId`. Trong một giao dịch: bảo đảm có dòng hồ sơ (chưa có ⇒ tạo dòng trống, `private`), khoá dòng hồ sơ, khoá dòng ảnh, kiểm theo thứ tự ở §7, ghi `avatar_media_id`. Lỗi ⇒ không để lại dòng hồ sơ mới, ảnh đang dùng giữ nguyên.
- **FR-T176-2 — Gửi lại ảnh đang dùng.** `200`, không ghi gì.
- **FR-T176-3 — Bỏ ảnh.** `avatar_media_id = null`; đang không có ảnh hoặc chưa có hồ sơ ⇒ `200`, không tạo dòng.
- **FR-T176-4 — Thôi giữ ảnh cũ.** Đổi hoặc bỏ ảnh ghi `media.released_at` = bây giờ cho ảnh cũ, cùng giao dịch. Gắn lại ⇒ xoá `released_at`.
- **FR-T176-5 — Bộ dọn.** Xoá ảnh khi: tạo quá 24 giờ, không ai giữ, và `released_at` trống hoặc quá 24 giờ. Khoá dòng ảnh (bỏ qua dòng đang bị khoá) **trước** khi hỏi ai đang giữ, để không xoá ảnh vừa được gắn. Duyệt hết các lô: ảnh đang được giữ không được chiếm chỗ làm ảnh mới hơn không bao giờ bị dọn.
- **FR-T176-6 — `DELETE /media/{mediaId}`.** Ảnh đang làm ảnh đại diện ⇒ `409 MEDIA_IN_USE`. Hỏi "ai giữ" và xoá trong cùng giao dịch, sau khi khoá dòng ảnh.
- **FR-T176-7 — `Profile.avatar`.** `GET`, `PUT /me/profile`, hai route avatar, `GET /profiles/{accountId}`, `/by-username/{username}`: `MediaRef` của ảnh hiện tại, URL ký sinh mỗi lần trả. Hồ sơ `private` vẫn trả; người gọi đã chặn người này ⇒ `null`.
- **FR-T176-8 — Xoá tài khoản.** Bản ghi ảnh, hồ sơ mất ngay; byte ảnh vào hàng chờ xoá (TASK-070 FR-T070-9), kể cả ảnh đang dùng.
- **FR-T176-9 — Log.** Không ghi URL ký; `MediaRef.toString()` không chứa URL.

## 5. Giao diện tích hợp & Dữ liệu
Theo `community-api.md` v0.2 §2.1, §3.1; `MediaRef { mediaId, url, thumbUrl, width, height }` theo `media-api.md` §3.1.

## 5b. Data model & Migration
`V42__community_avatar.sql` (V41 dành cho TASK-174):
- `community_profile.avatar_media_id` uuid null, FK `media (id)`, duy nhất khi có giá trị. FK không cascade: nếu Backend phải lùi về bản cũ (chưa biết ảnh đại diện là đối tượng giữ), bộ dọn cũ không xoá được ảnh đang dùng.
- `media.released_at` timestamptz null.

## 6. Quy tắc nghiệp vụ & Biên
- Thứ tự khoá: hồ sơ → ảnh, trùng thứ tự cascade khi xoá tài khoản.
- Hai lần đổi ảnh song song của một người: chạy lần lượt; ảnh bị thay luôn có `released_at`.

## 7. Xử lý lỗi
Kiểm theo thứ tự; `messageVi`, `messageEn` theo `media-api.md` §4.

| error_code | HTTP | Khi nào |
|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | Thiếu, sai `mediaId` |
| `MEDIA_NOT_FOUND` | 404 | Không có, của người khác, đã xoá |
| `MEDIA_KIND_MISMATCH` | 422 | `kind` khác `avatar` |
| `MEDIA_REJECTED` | 422 | `rejected` vì `moderation_failed` |
| `MEDIA_NOT_READY` | 409 | Còn lại mà khác `ready` |

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng gắn ảnh `avatar` của mình đã `ready` THE SYSTEM SHALL trả `200` và `GET /community/me/profile` có `avatar` đó, kể cả khi chưa có `username`.
- [ ] WHEN đổi sang ảnh B rồi gửi lại ảnh A trong 24 giờ THE SYSTEM SHALL trả `200` với ảnh A, kể cả khi A tải lên đã lâu và bộ dọn vừa chạy.
- [ ] WHEN gọi `DELETE` hai lần THE SYSTEM SHALL trả `200`, `avatar = null` cả hai lần.
- [ ] IF ảnh không hợp lệ THEN THE SYSTEM SHALL trả đúng mã ở §7 và giữ ảnh đang dùng.
- [ ] WHILE ảnh đang được hồ sơ giữ THE SYSTEM SHALL không dọn ảnh đó.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityAvatarIT` | Tải ảnh tới `ready`, `PUT`, chưa có `username` | `200`, đủ năm khoá `MediaRef`; `GET` như vậy; `private` |
| TC-02 | Integration | Gửi lại đúng ảnh đang dùng | `200`; dòng hồ sơ không đổi `updated_at` |
| TC-03 | Integration | Năm nhóm lỗi ở §7, khi đang có ảnh và khi chưa có hồ sơ | Đúng mã; ảnh cũ giữ nguyên; không có dòng hồ sơ mới |
| TC-04 | Integration | A tạo 48 giờ trước → đổi B → bộ dọn chạy → `PUT` A | `200`; A không bị dọn |
| TC-05 | Integration | Đổi A → B, 25 giờ sau bộ dọn chạy | A mất, vào hàng chờ xoá; B còn |
| TC-06 | Integration | `DELETE` hai lần; `DELETE` khi chưa có hồ sơ | `200`, `null`; không tạo dòng |
| TC-07 | Integration | `DELETE /media/{id}` ảnh đang dùng; sau khi bỏ | `409 MEDIA_IN_USE`; `200` |
| TC-08 | Integration | `PUT /me/profile` sau khi có ảnh | Ảnh giữ nguyên trong kết quả và khi đọc lại |
| TC-09 | Integration | Người khác xem hồ sơ `private`, theo id; đã chặn | Có `avatar`; `null` |
| TC-10 | Integration | Hơn một lô ảnh cũ đang được giữ, sau đó là ảnh bỏ quên | Ảnh bỏ quên vẫn bị dọn |
| TC-11 | Integration | Hai `PUT` song song hai ảnh khác nhau | Cả hai `200`; đúng một ảnh được giữ, ảnh kia có `released_at` |
| TC-12 | Integration | Bộ dọn chạy khi giao dịch gắn ảnh chưa commit | Ảnh không bị xoá |
| TC-13 | Integration | Xoá tài khoản đang có ảnh | `200`; bản ghi mất; kho xoá |

Eval: không có AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
1. Ảnh `rejected` vì cỡ, định dạng, tệp hỏng trả `MEDIA_NOT_READY`: câu của `MEDIA_REJECTED` nói về quy tắc cộng đồng nên chỉ dùng cho `moderation_failed` (`media-api.md` §4).
2. Thời gian giữ cho "Hoàn tác" là 24 giờ, bằng hạn ảnh chưa gắn; nằm trong giới hạn 7 ngày Sang chốt.
3. Nếu TASK-174 không cần migration thì V41 để trống, không ảnh hưởng. Nếu có thì phải merge **trước** phiếu này: Flyway không chạy V41 khi V42 đã áp.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V42__community_avatar.sql` — tạo mới
- `src/main/java/com/aitravelplanner/media/domain/MediaRef.java` — tạo mới
- `src/main/java/com/aitravelplanner/media/application/MediaService.java` — sửa
- `src/main/java/com/aitravelplanner/media/application/MediaCleanupJob.java` — sửa
- `src/main/java/com/aitravelplanner/media/application/MediaHolders.java` — sửa
- `src/main/java/com/aitravelplanner/media/persistence/MediaRepository.java` — sửa
- `src/main/java/com/aitravelplanner/community/application/CommunityAvatarService.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/application/CommunityAvatarHolder.java` — tạo mới
- `src/main/java/com/aitravelplanner/community/application/CommunityProfileService.java` — sửa
- `src/main/java/com/aitravelplanner/community/domain/CommunityProfile.java` — sửa
- `src/main/java/com/aitravelplanner/community/persistence/CommunityProfileRepository.java` — sửa
- `src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java` — sửa (theo `CommunityProfile`)
- `src/main/java/com/aitravelplanner/community/api/CommunityProfileController.java` — sửa
- `src/main/java/com/aitravelplanner/community/api/dto/ProfileResponse.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/community/CommunityAvatarIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/community/AvatarFixtures.java` — tạo mới (dùng chung với TASK-177)
- `docs/db/MIGRATIONS.md`, `.claude/rules/03-structure.md` — sửa
- `docs/progress/journal/2026-12-29-task-176-177-anh-dai-dien.md` — tạo mới
