# TASK-049: Ẩn người đăng và báo cáo
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (4/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-048 (blocks) — `CommunityAccess` có lọc chặn
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `CommunityAccess.java` (TASK-046, TASK-047, TASK-048, TASK-055); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-049`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Ẩn mọi bài của một người khỏi bảng tin của mình; báo cáo người dùng vào hàng chờ quản trị, với điểm mở để phiếu sở hữu bài, bình luận đăng ký loại đối tượng của mình.

**In-scope:**
- `PUT`, `DELETE /community/hidden-authors/{accountId}` (§2.3) · `POST /community/reports` (§2.4).
- Bảng `community_hidden_author`, `community_report`.
- `ReportTarget` (interface) + `AccountReportTarget`; `CommunityAccess.hiddenAuthors(viewer)`.

**Out-of-scope:**
- Báo cáo `post`: TASK-054. Báo cáo `comment`: TASK-057 (phiếu sở hữu đối tượng). Tới khi có ⇒ `404 COMMUNITY_REPORT_TARGET_NOT_FOUND`.
- Xử lý báo cáo (contract quản trị riêng).
- Ngưỡng `COMMON_RATE_LIMITED` (CQ-CM-05).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-71 (ẩn, báo cáo) · AC-KP-61.3 · R-12.2 · RD-08l | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-49, FR-BE-50 | v2.0 §3.I |
| NFR | NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §2.3 (hidden-authors), §2.4, §3.7 (`ReportTargetType`, `ReportReason`), §4 |  |
| Design (consumer) | RD-08 (gồm sheet báo cáo RD-08l) | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 4/20 |  |

## 3. Yêu cầu chức năng
- **FR-T049-1 — Ẩn người đăng.** `PUT`: người kia phải có tài khoản và không chặn người gọi, không ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`. Chèn dòng (lặp lại không lỗi). `DELETE` xoá, kể cả khi chưa ẩn. Response `{ isHidden }`. Chỉ ảnh hưởng người gọi.
- **FR-T049-2 — Nhận báo cáo.** `POST /reports`, `Idempotency-Key` bắt buộc. `targetType` ∈ `account` · `post` · `comment`; `reason` ∈ `impersonation` · `offensive` · `spam` · `wrong_place_info`; `targetId` UUID; sai ⇒ `422 COMMON_VALIDATION_FAILED`.
- **FR-T049-3 — Tìm đối tượng.** Tra `ReportTarget` đã đăng ký theo `targetType`; không có resolver hoặc không thấy (gồm cả chặn hai chiều) ⇒ `404 COMMUNITY_REPORT_TARGET_NOT_FOUND`. Resolver trả `ownerAccountId`; bằng người gọi ⇒ `422 COMMUNITY_REPORT_SELF`. `AccountReportTarget`: tài khoản tồn tại, không chặn hai chiều.
- **FR-T049-4 — Ghi báo cáo.** Cùng người báo, cùng `(targetType, targetId)` lần hai ⇒ `200` báo cáo cũ; lần đầu ⇒ `201 { reportId, createdAt }`, `status = pending`. Song song: `UNIQUE` quyết, request thua đọc lại và trả `200`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-08 (gồm sheet báo cáo RD-08l). Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `PUT /api/app/v1/community/hidden-authors/{accountId}` | — | `200 { isHidden: true }` |
| `DELETE /api/app/v1/community/hidden-authors/{accountId}` | — | `200 { isHidden: false }` |
| `POST /api/app/v1/community/reports` | `Idempotency-Key` · `targetType` enum ✔ · `targetId` UUID ✔ · `reason` enum ✔ | `201`/`200 { reportId, createdAt }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V22__community_hide_report.sql` (số theo `main` lúc làm).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_hidden_author` | `account_id`, `author_id uuid` → `account(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (account_id, author_id)` |
| `community_report` | `id uuid PK` · `reporter_id uuid NOT NULL` → `account(id) ON DELETE CASCADE` · `target_type varchar(16) NOT NULL` · `target_id uuid NOT NULL` · `target_account_id uuid` → `account(id) ON DELETE SET NULL` · `reason varchar(32) NOT NULL` · `status varchar(16) NOT NULL DEFAULT 'pending'` · `created_at timestamptz NOT NULL` | `UNIQUE (reporter_id, target_type, target_id)` · `CHECK` enum `target_type`, `reason`, `status IN ('pending')` · index `(status, created_at)` |
- `target_id` không FK vì trỏ nhiều loại đối tượng. Xoá tài khoản ⇒ xoá báo cáo người đó gửi (§3.13).

## 6. Quy tắc nghiệp vụ & Biên
- Người bị báo không biết ai báo: không endpoint nào trả `reporter_id`.
- Log chỉ id.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | Ẩn người không có hoặc chặn người gọi |
| `COMMUNITY_REPORT_TARGET_NOT_FOUND` | 404 | Không tìm thấy nội dung cần báo cáo. | Reported content not found. | FR-T049-3 |
| `COMMUNITY_REPORT_SELF` | 422 | Bạn không thể báo cáo chính mình. | You cannot report yourself. | FR-T049-3 |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |
| `COMMON_IDEMPOTENCY_*` | (chung) | (chung) | (chung) | POST có `Idempotency-Key` |

## 8. NFR liên quan
- NFR-BE-18: báo cáo lặp không tạo bản thứ hai.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN A ẩn B hai lần THE SYSTEM SHALL trả `isHidden = true` và giữ một dòng.
- [ ] WHEN cùng người báo cáo cùng đối tượng lần hai THE SYSTEM SHALL trả `200` với `reportId` của lần đầu.
- [ ] WHEN người dùng báo cáo chính mình THE SYSTEM SHALL trả `422 COMMUNITY_REPORT_SELF`.
- [ ] WHEN `targetType` chưa có resolver THE SYSTEM SHALL trả `404 COMMUNITY_REPORT_TARGET_NOT_FOUND`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `CommunityHideIT` | `PUT /hidden-authors/{B}` hai lần, `DELETE` hai lần | `true`, `true`, `false`, `false`; một dòng rồi không dòng |
| TC-02 | Integration `CommunityHideIT` | Xoá tài khoản A đã ẩn B; xoá tài khoản B bị A ẩn | Không còn dòng `community_hidden_author` nào có A hoặc B |
| TC-03 | Integration `CommunityHideIT` | Ẩn người đã chặn mình; id không có | `404 COMMUNITY_PROFILE_NOT_FOUND` |
| TC-04 | Integration `CommunityReportIT` | Báo cáo `account` B lý do `spam`; lần hai key khác; lần ba cùng key lần đầu | `201`; `200` cùng `reportId`; response cũ |
| TC-05 | Integration `CommunityReportIT` | Báo cáo chính mình; `targetType = post`; `reason = "x"` | `422 COMMUNITY_REPORT_SELF`; `404 COMMUNITY_REPORT_TARGET_NOT_FOUND`; `422 COMMON_VALIDATION_FAILED` |
| TC-06 | Integration `CommunityReportIT` | Xoá tài khoản người báo | Không còn dòng báo cáo của người đó |
**Map TEST_PLAN:** SP-04

## 11. Giả định & Câu hỏi mở
- CQ-CM-05 ngưỡng báo cáo: chưa áp.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V22__community_hide_report.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/CommunityHideController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/CommunityReportController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/HiddenResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReportRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/ReportResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityHideService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityReportService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/ReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/AccountReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/domain/ReportReason.java — tạo mới
- src/main/java/com/aitravelplanner/community/domain/ReportTargetType.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityHideRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/CommunityReportRepository.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/CommunityAccess.java — sửa
- src/test/java/com/aitravelplanner/community/CommunityHideIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/CommunityReportIT.java — tạo mới
