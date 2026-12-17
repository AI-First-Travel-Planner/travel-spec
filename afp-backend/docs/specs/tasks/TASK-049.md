# TASK-049: Bảng tin Khám phá và ẩn bài
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (4/8) — xem danh sách ở TASK-047
**Dependencies**: TASK-048 (blocks) — `SharedTripAccess`, `SharedTripMapper`, `content_updated_at` theo lịch · TASK-046 (blocks) — theo dõi, chặn, ẩn người đăng · `community-api.md` v0.1 (đã merge)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain (`ApiPaths.java`, `ErrorCode.java`)

> Viết 17/12/2026, tách từ bản đầu của TASK-047 theo yêu cầu của Bình.

## 1. Mục đích & Phạm vi
Bảng tin Khám phá hai tab: Dành cho bạn (mọi chuyến công khai) và Bạn bè (chuyến công khai của người mình theo dõi); người dùng ẩn một bài khỏi bảng tin của mình.

**In-scope** (`community-api.md` v0.1 §2.7, §2.3 phần bài, §3.8):
- `GET /community/feed` · `PUT`, `DELETE /community/hidden-posts/{postId}`.

**Out-of-scope:** cá nhân hoá tab Dành cho bạn (CQ-CM-02) · bài check-in, tab "Nơi đang ở" (v0.2) · ẩn mọi bài của một người (TASK-046).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-61 · AC-KP-61.2, AC-KP-61.3 · FR-KP-71 (ẩn bài) · R-12.1 | |
| Contract | `community-api.md` v0.1 §2.3, §2.7, §3.7 (`FeedTab`, `FeedItemKind`), §3.8, §4 | |
| Design (consumer) | RD-60, RD-01, RD-10 | |
| Chain | CH-046-community 4/8 | |

## 3. Yêu cầu chức năng
- **FR-T049-1 — Bảng tin.** `tab` bắt buộc ∈ `for_you` · `following`; `destinationId` tuỳ chọn (UUID). `for_you`: mọi dòng `level = public`. `following`: `public` của người mình theo dõi, bỏ chuyến của mình. Cả hai lọc: bài mình đã ẩn, người mình đã ẩn, chặn hai chiều với người đăng. Thứ tự `content_updated_at DESC, id DESC`. Item `{ kind: "shared_trip", sharedTrip: SharedTripSummary }` dựng bằng `SharedTripMapper` theo lô.
- **FR-T049-2 — Lọc theo điểm đến.** `destinationId` có ⇒ chỉ chuyến có điểm đến đó: lấy tập `tripId` qua `TripDirectory.tripIdsWithDestination(destinationId)` rồi lọc `trip_id = ANY(:ids)`. Điểm đến không có ⇒ danh sách rỗng (không lỗi).
- **FR-T049-3 — Ẩn bài.** `PUT /hidden-posts/{postId}` (`postId` = `sharedTripId`): người gọi phải xem được bài (`SharedTripAccess`), không ⇒ `404 COMMUNITY_POST_NOT_FOUND`; thêm dòng (lặp lại không lỗi), `{ isHidden: true }`. `DELETE` bỏ dòng, `{ isHidden: false }`, kể cả khi chưa ẩn. Chỉ ảnh hưởng người gọi.

## 4. Giao diện & Trạng thái
App RD-60, RD-01 (bảng tin), RD-10 (menu bài: Ẩn, Hoàn tác). Rỗng ⇒ `items = []`.

## 5. Giao diện tích hợp & Dữ liệu
| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/feed` | `tab` ✔ · `destinationId` UUID? · `limit` 1–50 · `offset` ≥0 | `200 { items: FeedItem[], pagination }` |
| `PUT`·`DELETE /api/app/v1/community/hidden-posts/{postId}` | — | `200 { isHidden }` |

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V21__community_hidden_post.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_hidden_post` | `account_id` → `account(id) ON DELETE CASCADE` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (account_id, shared_trip_id)` |

## 6. Quy tắc nghiệp vụ & Biên
- Một truy vấn trang (lọc + sắp + `LIMIT/OFFSET`), một truy vấn đếm, dựng theo lô.
- `TripDirectory.tripIdsWithDestination` trả tập id; đủ cho quy mô đồ án (xem §11).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_POST_NOT_FOUND` | 404 | Không tìm thấy bài đăng. | Post not found. | Ẩn bài không xem được |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | | `tab` thiếu/sai, `destinationId` sai định dạng, phân trang |

## 8. NFR liên quan
- p95 `GET /feed` ≤ 500 ms trên staging.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng mở tab `for_you` THE SYSTEM SHALL trả chuyến `public` của mọi người, mới cập nhật trước.
- [ ] WHEN người dùng mở tab `following` THE SYSTEM SHALL chỉ trả chuyến `public` của người mình theo dõi và không có chuyến của mình.
- [ ] WHEN người dùng ẩn một bài hoặc một người THE SYSTEM SHALL bỏ bài đó, người đó khỏi bảng tin của người dùng đó.
- [ ] WHEN người đăng và người xem chặn nhau THE SYSTEM SHALL bỏ bài khỏi bảng tin.
- [ ] WHEN chủ sửa lịch một chuyến `public` THE SYSTEM SHALL đưa chuyến lên đầu tab `for_you`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityFeedIT` | Chuyến `public` của A, C, D và `link` của E; B theo dõi C | `for_you` của B có A, C, D (không E); `following` của B chỉ C |
| TC-02 | Integration `CommunityFeedIT` | B ẩn bài D; B ẩn người A; rồi `DELETE` ẩn bài D | `for_you` chỉ C; sau đó có C, D |
| TC-03 | Integration `CommunityFeedIT` | A chặn B | `for_you` của B và của A không có bài của nhau |
| TC-04 | Integration `CommunityFeedIT` | C sửa tay lịch chuyến `public` cũ nhất | Chuyến của C lên đầu `for_you` |
| TC-05 | Integration `CommunityFeedIT` | `destinationId` = Đà Lạt với một chuyến Đà Lạt, một chuyến Hà Nội; `destinationId` không có | Chỉ chuyến Đà Lạt; rỗng |
| TC-06 | Integration `CommunityFeedIT` | `tab` thiếu; `tab = x`; `limit = 51` | `422 COMMON_VALIDATION_FAILED` |
| TC-07 | Integration `CommunityFeedIT` | Ẩn bài `link` chưa mở link; ẩn bài không có | `404 COMMUNITY_POST_NOT_FOUND` |

## 11. Giả định & Câu hỏi mở
- CQ-CM-02 thứ tự tab Dành cho bạn: mới đăng hoặc mới cập nhật trước (tạm).
- Lọc điểm đến qua tập `tripId` của `trip`: lớn hơn quy mô đồ án thì thêm cột điểm đến vào `community_shared_trip`.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V21__community_hidden_post.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/trip/application/TripDirectory.java — sửa (`tripIdsWithDestination`)
- src/main/java/com/aitravelplanner/community/api/CommunityFeedController.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityFeedService.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityFeedRepository.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityFeedIT.java — tạo mới
