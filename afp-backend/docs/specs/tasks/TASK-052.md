# TASK-052: Chia sẻ chuyến ba mức, đổi link
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (7/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-046 (blocks) — gói `community` · `trip-api.md` (đọc chuyến qua `TripService`)
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityMockSeeder.java` (TASK-046, TASK-047, TASK-057, TASK-064) · `SharedTripRepository.java` (TASK-053, TASK-054) · `TripShareService.java` (TASK-053) · `TripShareController.java` (TASK-053); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045) · `application.yaml` (TASK-034, TASK-035, TASK-037, TASK-044). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-052`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Chủ chuyến chọn Riêng tư · Chỉ link · Công khai, bật tắt hiện ngày và chi phí, viết lời kể, đổi link.

**In-scope:**
- `GET`, `PUT /community/trips/{tripId}/share` · `POST …/share/link-rotation` (§2.5).
- Bảng `community_shared_trip`, `community_link_access`; cấu hình `WEB_BASE_URL`.
- Mock §5: dòng chia sẻ `…c0001`, `…c0002` (`mock-link-0002`), `…c0003`.

**Out-of-scope:**
- `GET /me/shares`: TASK-053.
- Xem chuyến, ghi quyền mở bằng link: TASK-054.
- Trang web `/s/{token}` (CQ-CM-04); bật mức cho người dùng (App, §1.3).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-CD-48 · R-08.1, R-08.3, R-08.4 · AC-CD-48.5 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-51 | v2.0 §3.I |
| NFR | NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.5 (share, link-rotation), §3.3, §3.12, §3.13, §4, §5 · `trip-api.md` (`TRIP_NOT_FOUND`) |  |
| Design (consumer) | RD-14 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 7/20 |  |

## 3. Yêu cầu chức năng
- **FR-T052-1 — Đọc.** Chỉ chủ chuyến (`TripService.get`; khác ⇒ `404 TRIP_NOT_FOUND`). Chưa có dòng ⇒ `level = private`, `sharedTripId`, `linkToken`, `linkUrl`, `caption`, `publishedAt` là `null`, hai công tắc `false`, `updatedAt` = lúc tạo chuyến.
- **FR-T052-2 — Ghi.** `PUT` lần đầu tạo dòng (`sharedTripId` UUIDv7). `showDates`, `showCost` vắng ⇒ giữ (lần đầu `false`). `caption` cắt khoảng trắng, ≤ 300, `null` ⇒ xoá. `link`/`public` khi chuyến chưa có lịch (`TripService.hasItinerary`) ⇒ `409 COMMUNITY_TRIP_NOT_SHAREABLE`. `private` → `link`/`public` ⇒ token mới; `link` ↔ `public` giữ token. Về `private` ⇒ `linkToken = null`, xoá mọi `community_link_access` của chuyến. `public` lần đầu ⇒ `publishedAt = now`. Ghi có giá trị đổi ⇒ `updated_at = now`; `content_updated_at = now` chỉ khi `level`, `caption`, `showDates` hoặc `showCost` thật sự đổi (so với dòng cũ). `PUT` lặp y hệt không đổi cột nào, nên không đẩy chuyến lên bảng tin.
- **FR-T052-3 — Đổi link.** `link-rotation`, `Idempotency-Key` bắt buộc. `private` hoặc chưa có dòng ⇒ `409 COMMUNITY_SHARE_PRIVATE`. Khác ⇒ token mới, xoá `community_link_access`, `200 TripShare`.
- **FR-T052-4 — Link.** `linkToken` = 16 byte `SecureRandom`, base64url không đệm (22 ký tự). `linkUrl = {WEB_BASE_URL}/s/{linkToken}`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-14. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** chưa chia sẻ ⇒ `level = private`.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/trips/{tripId}/share` | — | `200 TripShare` |
| `PUT /api/app/v1/community/trips/{tripId}/share` | `level` enum ✔ · `showDates` bool? · `showCost` bool? · `caption` string? ≤300 | `200 TripShare` |
| `POST /api/app/v1/community/trips/{tripId}/share/link-rotation` | `Idempotency-Key` | `200 TripShare` |


`TripShare` (§3.3): `tripId` · `sharedTripId?` · `level` · `linkToken?` · `linkUrl?` · `showDates` · `showCost` · `caption?` · `publishedAt?` · `updatedAt`.

## 5b. Data model & Migration
**Module sở hữu:** `community`. `V23__community_shared_trip.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_shared_trip` | `id uuid PK` · `trip_id uuid NOT NULL` → `trip(id) ON DELETE CASCADE` · `owner_id uuid NOT NULL` → `account(id) ON DELETE CASCADE` · `level varchar(16) NOT NULL` · `link_token varchar(43)` · `show_dates`, `show_cost boolean NOT NULL` · `caption varchar(300)` · `published_at timestamptz` · `content_updated_at`, `created_at`, `updated_at timestamptz NOT NULL` | `UNIQUE (trip_id)` · `UNIQUE (link_token)` · `CHECK (level IN ('private','link','public'))` · `CHECK ((level = 'private') = (link_token IS NULL))` · index `(level, content_updated_at DESC, id DESC)` · index `(owner_id, updated_at DESC)` |
| `community_link_access` | `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `account_id` → `account(id) ON DELETE CASCADE` · `link_token varchar(43) NOT NULL` · `granted_at timestamptz NOT NULL` | `PK (shared_trip_id, account_id)` |
- Xoá chuyến, xoá tài khoản ⇒ cascade (§3.13). Không lấy `community_post` của `social-clean` (bài viết tự do).
- Seeder chạy với `INTEGRATION_*=mock` như `MockAccountSeeder`, idempotent (`ON CONFLICT DO NOTHING`).

## 6. Quy tắc nghiệp vụ & Biên
- Hai `PUT` song song: `INSERT … ON CONFLICT (trip_id) DO NOTHING` rồi `SELECT … FOR UPDATE`, token chỉ sinh một lần.
- `PUT` tự idempotent.
- Log chỉ id; không log `caption`, `linkToken`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | (chung) | (chung) | Chuyến không của mình (`trip-api.md`) |
| `COMMUNITY_TRIP_NOT_SHAREABLE` | 409 | Chọn xong lịch trình rồi mới chia sẻ được. | Choose an itinerary before sharing this trip. | `link`/`public` khi chưa có lịch |
| `COMMUNITY_SHARE_PRIVATE` | 409 | Chuyến đang ở chế độ riêng tư. | This trip is private. | `link-rotation` khi `private` |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |
| `COMMON_IDEMPOTENCY_*` | (chung) | (chung) | (chung) | POST có `Idempotency-Key` |

## 8. NFR liên quan
- `linkToken` ≥ 128 bit ngẫu nhiên.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN chủ chuyến chưa từng chia sẻ gọi `GET /share` THE SYSTEM SHALL trả `level = private`, `showDates = false`, `showCost = false`.
- [ ] WHEN chủ chuyến chuyển `private` sang `link` THE SYSTEM SHALL cấp `linkToken` mới và `linkUrl` theo `WEB_BASE_URL`.
- [ ] WHEN chủ chuyến chuyển về `private` THE SYSTEM SHALL bỏ `linkToken` và xoá mọi quyền mở bằng link.
- [ ] WHEN chủ chuyến chọn `link` hoặc `public` cho chuyến chưa có lịch trình THE SYSTEM SHALL trả `409 COMMUNITY_TRIP_NOT_SHAREABLE`.
- [ ] WHEN chủ chuyến đổi link THE SYSTEM SHALL cấp token mới khác token cũ.
- [ ] WHEN chủ chuyến gửi lại `PUT` với cài đặt y hệt THE SYSTEM SHALL không đổi `updatedAt` và thứ tự trên bảng tin.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `TripShareIT` | `GET /share` chuyến mới có lịch | `level = private`, `sharedTripId = null` |
| TC-02 | Integration `TripShareIT` | `PUT level = link` | `linkToken` 22 ký tự base64url; `linkUrl` đúng |
| TC-03 | Integration `TripShareIT` | `public` chuyến chưa có lịch; chuyến người khác | `409 COMMUNITY_TRIP_NOT_SHAREABLE`; `404 TRIP_NOT_FOUND` |
| TC-04 | Integration `TripShareIT` | `link` → `public` → `private` → `link` | Token giữ ở bước 2, `null` ở bước 3, mới ở bước 4; `publishedAt` đặt ở bước 2 và giữ |
| TC-05 | Integration `TripShareIT` | `PUT { link, showDates: true }` rồi `PUT { link }` | `showDates` vẫn `true` |
| TC-06 | Integration `TripShareIT` | `PUT { public, caption: "A" }` rồi gửi lại y hệt; sau đó đổi `caption = "B"` | Lần hai: `updatedAt`, `content_updated_at` giữ nguyên; lần ba: cả hai tăng |
| TC-07 | Integration `TripShareIT` | `link-rotation` khi `link`; khi `private`; cùng key hai lần | Token mới; `409 COMMUNITY_SHARE_PRIVATE`; response cũ |
| TC-08 | Integration `TripShareIT` | Xoá tài khoản chủ chuyến đang `public` có người đã mở link | Không còn dòng `community_shared_trip`, `community_link_access` của chuyến |
| TC-09 | Integration `TripShareIT` | Xoá chuyến đang chia sẻ | Không còn dòng chia sẻ |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- `WEB_BASE_URL` chờ CQ-CM-04; dev mặc định `http://localhost:8080`.
- Đổi link (`link-rotation`) không đổi `content_updated_at` vì nội dung người xem thấy không đổi: suy luận, gắn CQ-CM-02 (thứ tự bảng tin tạm).

## 12. Files to Create/Modify
- src/main/resources/db/migration/V23__community_shared_trip.sql — tạo mới
- src/main/resources/application.yaml — sửa (`WEB_BASE_URL`)
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/TripShareController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/TripShareRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/TripShareResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/TripShareService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/LinkTokens.java — tạo mới
- src/main/java/com/aitravelplanner/community/domain/ShareLevel.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SharedTripRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityMockSeeder.java — sửa
- src/test/java/com/aitravelplanner/community/TripShareIT.java — tạo mới
