# TASK-047: Chia sẻ chuyến đi ba mức
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (2/8) — 1/8 TASK-046 hồ sơ, theo dõi, chặn, báo cáo · 3/8 TASK-048 xem chuyến được chia sẻ · 4/8 TASK-049 bảng tin, ẩn bài · 5/8 TASK-050 thích, bình luận · 6/8 TASK-051 chép chuyến · 7/8 TASK-052 đã lưu · 8/8 TASK-053 chấm sao địa điểm
**Dependencies**: TASK-046 (blocks) — module `community`, `ApiPaths.COMMUNITY` · `community-api.md` v0.1 (đã merge, CASC-E-023)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain (`ApiPaths.java`, `ErrorCode.java`, `CommunityMockSeeder.java`); TASK-048 → TASK-053 đọc bảng `community_shared_trip` của phiếu này

> Viết 17/12/2026 theo CR-007 §5 và `community-api.md` v0.1. Bình yêu cầu tách phần chia sẻ, bảng tin, tương tác, chép, đã lưu (bản đầu của TASK-047, 25 endpoint) thành sáu phiếu TASK-047 → TASK-052 để mỗi phiếu tự xanh và đúng luồng code.

## 1. Mục đích & Phạm vi
Chủ chuyến chọn mức chia sẻ Riêng tư · Chỉ link · Công khai, bật tắt hiện ngày và chi phí, viết lời kể, đổi link. Phiếu này tạo dòng chia sẻ; xem chuyến, bảng tin, tương tác làm ở các phiếu sau.

**In-scope** (`community-api.md` v0.1 §2.5, §3.3, §3.12):
- `GET`, `PUT /community/trips/{tripId}/share` · `POST /community/trips/{tripId}/share/link-rotation` · `GET /community/me/shares`.
- Bảng `community_shared_trip`, `community_link_access` (quyền mở bằng link; ghi ở TASK-048, xoá ở phiếu này khi đổi link hoặc về `private`).
- Cấu hình `WEB_BASE_URL`, dựng `linkUrl`.
- Mock §5: dòng chia sẻ `…c0001` (`public`, hiện ngày, chi phí), `…c0002` (`link`, `linkToken = mock-link-0002`), `…c0003` (`public`, chuyến đã bỏ lịch).

**Out-of-scope:** xem chuyến, quyền xem (TASK-048) · bảng tin (TASK-049) · trang web `/s/{token}` (CQ-CM-04) · bật mức cho người dùng (App, §1.3).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-CD-48 · R-08.1, R-08.3, R-08.4 · AC-CD-48.5 · RD-14 | |
| CR | CR-007 §5 điểm 2, 3, 8 | Chuyến mới riêng tư; ngày, chi phí mặc định tắt |
| Contract | `community-api.md` v0.1 §2.5, §3.3, §3.12, §3.13, §4, §5 · `trip-api.md` (`TRIP_NOT_FOUND`) | |
| Design (consumer) | RD-14, RD-36, RD-63 | |
| Chain | CH-046-community 2/8 | |

## 3. Yêu cầu chức năng
- **FR-T047-1 — Đọc chia sẻ.** Chỉ chủ chuyến (`TripService.get`; khác ⇒ `404 TRIP_NOT_FOUND`). Chưa có dòng ⇒ `level = private`, `sharedTripId = null`, `linkToken = null`, `linkUrl = null`, `showDates = false`, `showCost = false`, `caption = null`, `publishedAt = null`, `updatedAt` = lúc tạo chuyến.
- **FR-T047-2 — Ghi chia sẻ.** `PUT` lần đầu tạo dòng với `sharedTripId` mới (UUIDv7); `showDates`, `showCost` vắng ⇒ giữ giá trị cũ (lần đầu `false`); `caption` cắt khoảng trắng, ≤ 300, `null` ⇒ xoá. `level` `link`/`public` khi chuyến chưa có lịch trình (`TripService.hasItinerary`) ⇒ `409 COMMUNITY_TRIP_NOT_SHAREABLE`. `private` → `link`/`public` ⇒ `linkToken` mới; `link` ↔ `public` giữ token. Về `private` ⇒ `linkToken = null`, xoá mọi dòng `community_link_access` của chuyến. `public` lần đầu ⇒ `publishedAt = now` (không đổi ở lần sau). Mỗi lần ghi ⇒ `updated_at = now`, `content_updated_at = now`.
- **FR-T047-3 — Đổi link.** `POST …/link-rotation`, `Idempotency-Key` bắt buộc. `level = private` hoặc chưa có dòng ⇒ `409 COMMUNITY_SHARE_PRIVATE`. Khác ⇒ token mới, xoá `community_link_access` của chuyến, `200 TripShare`.
- **FR-T047-4 — Link.** `linkToken` = 16 byte `SecureRandom`, base64url không đệm (22 ký tự). `linkUrl = {WEB_BASE_URL}/s/{linkToken}`. Không log token.
- **FR-T047-5 — Chuyến đang chia sẻ của mình.** `GET /me/shares`: `{ tripId, sharedTripId, level }` các dòng của mình có `level ≠ private`, mới cập nhật trước, + `pagination`.

## 4. Giao diện & Trạng thái
Không có màn ở Backend. App RD-14 (chọn mức, công tắc, đổi link), RD-36 thẻ Chuyến đi (nhãn mức xem), lời nhắc "Chuyến này đang chia sẻ, người xem sẽ thấy thay đổi" dựa trên `GET /me/shares`.

## 5. Giao diện tích hợp & Dữ liệu
Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/trips/{tripId}/share` | — | `200 TripShare` |
| `PUT /api/app/v1/community/trips/{tripId}/share` | `level` enum ✔ (`private` · `link` · `public`) · `showDates` bool? · `showCost` bool? · `caption` string? ≤300 | `200 TripShare` |
| `POST /api/app/v1/community/trips/{tripId}/share/link-rotation` | `Idempotency-Key` | `200 TripShare` |
| `GET /api/app/v1/community/me/shares` | `limit` 1–50, `offset` ≥0 | `200 { items: { tripId, sharedTripId, level }[], pagination }` |

`TripShare` (§3.3): `tripId` · `sharedTripId?` · `level` · `linkToken?` · `linkUrl?` · `showDates` · `showCost` · `caption?` · `publishedAt?` · `updatedAt`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V20__community_shared_trip.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_shared_trip` | `id uuid PK` · `trip_id uuid NOT NULL` → `trip(id) ON DELETE CASCADE` · `owner_id uuid NOT NULL` → `account(id) ON DELETE CASCADE` · `level varchar(16) NOT NULL` · `link_token varchar(43)` · `show_dates`, `show_cost boolean NOT NULL` · `caption varchar(300)` · `published_at timestamptz` · `content_updated_at`, `created_at`, `updated_at timestamptz NOT NULL` | `UNIQUE (trip_id)` · `UNIQUE (link_token)` · `CHECK (level IN ('private','link','public'))` · `CHECK ((level = 'private') = (link_token IS NULL))` · index `(level, content_updated_at DESC, id DESC)` · index `(owner_id, updated_at DESC)` |
| `community_link_access` | `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `account_id` → `account(id) ON DELETE CASCADE` · `link_token varchar(43) NOT NULL` · `granted_at timestamptz NOT NULL` | `PK (shared_trip_id, account_id)` |

- Xoá chuyến, xoá tài khoản ⇒ cascade (§3.13). `content_updated_at` dùng cho thứ tự bảng tin (TASK-049), TASK-048 cập nhật khi lịch đổi.
- Không lấy `community_post` của nhánh `social-clean` (bài viết tự do).

## 6. Quy tắc nghiệp vụ & Biên
- Hai `PUT` song song cùng chuyến: tạo dòng bằng `INSERT … ON CONFLICT (trip_id) DO NOTHING` rồi `SELECT … FOR UPDATE`, nên `linkToken` chỉ sinh một lần.
- `PUT` tự idempotent: gửi lại cùng body không đổi token.
- Log chỉ id; không log `caption`, `linkToken`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | (theo `trip-api.md`) | | Chuyến không của mình |
| `COMMUNITY_TRIP_NOT_SHAREABLE` | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. | `link`/`public` khi chưa có lịch |
| `COMMUNITY_SHARE_PRIVATE` | 409 | Chuyến đang ở chế độ riêng tư. | This trip is private. | `link-rotation` khi `private` |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | | `level`, `caption`, phân trang |
| `COMMON_IDEMPOTENCY_*` | (chung) | | | `link-rotation` |

## 8. NFR liên quan
- `linkToken` ≥ 128 bit ngẫu nhiên. Không thêm thư viện.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN chủ chuyến chưa từng chia sẻ gọi `GET /share` THE SYSTEM SHALL trả `level = private`, `showDates = false`, `showCost = false`.
- [ ] WHEN chủ chuyến chuyển `private` sang `link` THE SYSTEM SHALL cấp `linkToken` mới và `linkUrl` theo `WEB_BASE_URL`.
- [ ] WHEN chủ chuyến chuyển về `private` THE SYSTEM SHALL bỏ `linkToken` và xoá mọi quyền mở bằng link.
- [ ] WHEN chủ chuyến chọn `link` hoặc `public` cho chuyến chưa có lịch trình THE SYSTEM SHALL trả `409 COMMUNITY_TRIP_NOT_SHAREABLE`.
- [ ] WHEN chủ chuyến đổi link THE SYSTEM SHALL cấp token mới khác token cũ.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `TripShareIT` | `GET /share` chuyến mới có lịch | `level = private`, `sharedTripId = null`, hai công tắc `false` |
| TC-02 | Integration `TripShareIT` | `PUT level = link` | `200`; `linkToken` 22 ký tự base64url; `linkUrl = WEB_BASE_URL + "/s/" + linkToken` |
| TC-03 | Integration `TripShareIT` | `PUT level = public` chuyến chưa có lịch; chuyến của người khác | `409 COMMUNITY_TRIP_NOT_SHAREABLE`; `404 TRIP_NOT_FOUND` |
| TC-04 | Integration `TripShareIT` | `link` → `public` → `private` → `link` | token giữ ở bước 2; `null` ở bước 3; token mới ở bước 4; `publishedAt` đặt ở bước 2 và giữ |
| TC-05 | Integration `TripShareIT` | `PUT { level: link, showDates: true }` rồi `PUT { level: link }` | `showDates` vẫn `true`; `showCost = false` |
| TC-06 | Integration `TripShareIT` | `link-rotation` khi `link`; khi `private`; cùng `Idempotency-Key` hai lần | token mới; `409 COMMUNITY_SHARE_PRIVATE`; response cũ |
| TC-07 | Integration `TripShareIT` | `GET /me/shares` với ba chuyến `private`, `link`, `public` | Hai dòng, mới cập nhật trước |
| TC-08 | Integration `TripShareIT` | Xoá chuyến đang chia sẻ | Không còn dòng `community_shared_trip` |
**Map TEST_PLAN:** chưa có SP cho cộng đồng.

## 11. Giả định & Câu hỏi mở
- `WEB_BASE_URL` chờ CQ-CM-04; dev mặc định `http://localhost:8080`.
- `updatedAt` khi chưa có dòng lấy thời điểm tạo chuyến (contract ghi `updatedAt` không null). Suy luận.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V20__community_shared_trip.sql — tạo mới
- src/main/resources/application.yaml — sửa (`WEB_BASE_URL`)
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/TripShareController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/TripShareDtos.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/TripShareService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/LinkTokens.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SharedTripRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa (ba dòng chia sẻ mock)
- src/test/java/com/aitravelplanner/community/TripShareIT.java — tạo mới
