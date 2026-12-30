# TASK-017: Xoá tài khoản trong ứng dụng và đăng xuất
**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~9h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-003 (file, đã xong) — `account`, `AccountService`, `RegisteredAccountInterceptor` · TASK-002 (file, đã xong) — `BearerTokenAuthenticationFilter`, `ApiAuthenticationEntryPoint` · TASK-015/016 (data, đã xong) — `plan_job`, `itinerary` xoá theo FK cascade
**Parallel**: no — đụng `ErrorCode.java`, `ApiPaths.java`, `SecurityConfig.java`, `IdentityProvider` và các adapter; không còn task đang mở nào trùng file (02/12/2026).

> Viết 02/12/2026 theo kế hoạch 2 tuần việc 9, 10. Cách thu hồi token (OQ-BE-11): theo đúng `account-api.md` §2.6 — **dấu băm token tới hết hạn**, không dùng `sessions_valid_after` (cột đó thu hồi mọi thiết bị, trái AC-BE-06.4). CQ-AC-04: đường 1, không bắt xác thực lại.

> ⚠️ **Thay một phần bởi `account-api.md` v1.2.1 §2.9 (30/12/2026, CASC-E-049):** bảng màn, dòng `account-delete-confirm`, ý "`401` ⇒ coi là đã xoá". Nay `401 AUTH_SESSION_REVOKED` là chưa xoá; chỉ `401 AUTH_TOKEN_*` khi gọi lại sau lần mất kết nối hoặc lỗi máy chủ mới coi là đã xoá. **Vẫn đúng:** mọi FR và AC, gồm FR-T017-5; mã Backend không đổi.

## 1. Mục đích & Phạm vi
Người dùng đăng xuất khỏi thiết bị đang dùng, và xoá hẳn tài khoản ngay trong ứng dụng (Luật 91/2025, chính sách Google Play) — dữ liệu đang dùng mất ngay, danh tính ở IdP bị xoá, không khôi phục được.

**In-scope:**
- `POST /api/app/v1/account/sign-out` (`account-api.md` §2.6).
- `DELETE /api/app/v1/account/me` (§2.9), gồm gọi lại khi bước xoá danh tính IdP lỗi.
- `IdentityProvider.deleteUser` (bản thật Firebase Admin SDK, bản mock có chế độ lỗi).
- Bảng `revoked_token`, `deletion_log` (V9); việc dọn định kỳ.

**Out-of-scope:** xoá tài khoản qua web (F-GD1-09, `deletion_request`); dọn danh tính IdP chưa đăng ký (CQ-AC-02); xác thực lại trước khi xoá (CQ-AC-04 đường 2); đăng xuất mọi thiết bị.

## 2. Truy vết
| Loại | ID |
|---|---|
| PRD hệ | FR-BE-06 (AC-BE-06.1 → 06.5) · FR-BE-08 (AC-BE-08.1 → 08.7) |
| Feature | F-GD1-06 (AC-F06.1 → F06.3) · F-GD1-08 (AC-F08.1, F08.3 → F08.5) |
| Contract | `account-api.md` v0.2 §2.6, §2.9, §4.1 · registry 2 dòng |
| Data model | `data-model.md` §4.1 (+ `revoked_token`, `deletion_log.idp_deleted_at`, `UNIQUE (account_hash)`) |
| Consumer | afp-app `settings` (đăng xuất), `account-delete-confirm` |

## 3. Yêu cầu chức năng
- **FR-T017-1** — `POST sign-out` (tài khoản đã đăng ký): lưu SHA-256 của token đang trình vào `revoked_token` tới `expires_at` = lúc đăng xuất + 1 giờ (thời hạn tối đa ID token Firebase), trả `200 { signedOutAt }`. Không đụng dữ liệu khác, không đụng token khác.
- **FR-T017-2** — Mọi request có token đã thu hồi ⇒ `401 AUTH_SESSION_REVOKED`, kể cả gọi lại `sign-out` (AC-BE-06.5). Đường dẫn công khai vẫn đi qua được (như token hỏng — TASK-002).
- **FR-T017-3** — `DELETE /account/me`, một giao dịch: khoá dòng `account` (`FOR UPDATE`) → xoá bản ghi idempotency của danh tính (`scope = 'sub:<sub>'`, chứa body response có dữ liệu cá nhân) → ghi `deletion_log` (`account_hash` = SHA-256 hex của `sub`, `requested_via = app`, `deleted_at`, `purge_after` = +30 ngày, `idp_deleted_at = null`) → xoá `account` (FK cascade: `consent`, `travel_profile`, `trip` → `trip_destination`, `plan_job` → `plan_option`, `itinerary` → ngày/hoạt động/chặng, `revoked_token`). Commit. Sau đó gọi `IdentityProvider.deleteUser(sub)`; xong ⇒ ghi `idp_deleted_at`, trả `200 { deletedAt }`; lỗi ⇒ `503 COMMON_SERVICE_UNAVAILABLE`.
- **FR-T017-4** — Job `queued`/`running` của chuyến đi bị xoá cùng giao dịch (cascade); runner ghi kết quả có điều kiện nên không tạo lại gì (cơ chế TASK-015, BUG-004) — tương đương "huỷ trước khi xoá" (AC-BE-08.2).
- **FR-T017-5** — Danh tính có dòng `deletion_log` ⇒ mọi request bằng token của danh tính đó trả `401 AUTH_SESSION_REVOKED`, **trừ** `DELETE /account/me`: dòng `idp_deleted_at = null` ⇒ chạy lại bước xoá IdP (thành công ⇒ `200`, lỗi ⇒ `503`); đã xong ⇒ `200` với `deletedAt` cũ. Nhờ vậy token còn hạn của danh tính đã xoá không tạo lại được tài khoản bằng `POST /me`.
- **FR-T017-6** — `deleteUser` với danh tính không còn ở IdP ⇒ coi là xong (gọi lại an toàn).
- **FR-T017-7** — Dọn mỗi giờ: `revoked_token` quá `expires_at`; `deletion_log` quá `purge_after` (≤ 30 ngày — BRULE-ATP-42).
- **FR-T017-8** — Không có endpoint hay lệnh khôi phục (AC-BE-08.6). Danh tính chưa đăng ký (không có tài khoản, không có `deletion_log`) gọi `DELETE` ⇒ `403 ACCOUNT_NOT_REGISTERED` như mọi endpoint (CQ-AC-02 ngoài phạm vi).

## 4. Giao diện & Trạng thái
| Màn App | Dùng | Trạng thái |
|---|---|---|
| `settings` | `POST sign-out` | `200` hoặc mọi `401` ⇒ đăng xuất IdP trên máy |
| `account-delete-confirm` | `DELETE /me` | `200` ⇒ đăng xuất, về màn đầu · `503` ⇒ "thử lại" (gọi lại cùng request) · `401` ⇒ coi là đã xoá |

## 5. Giao diện tích hợp & Dữ liệu
### 5.1 `POST /api/app/v1/account/sign-out`
Header `Authorization: Bearer`. Không body. Response `200 { success: true, data: { signedOutAt: ISO UTC } }`. Không cần `Idempotency-Key`.

### 5.2 `DELETE /api/app/v1/account/me`
Header `Authorization: Bearer`. Không body. Response `200 { success: true, data: { deletedAt: ISO UTC } }`. Lỗi `401 AUTH_*`, `403 ACCOUNT_NOT_REGISTERED`, `503 COMMON_SERVICE_UNAVAILABLE`.

### 5.3 `IdentityProvider.deleteUser(String subject)`
Bản thật: `FirebaseAuth.deleteUser(uid)`; `USER_NOT_FOUND` ⇒ xong; lỗi khác ⇒ `IdentityUnavailableException`. Bản mock: ghi lại `subject` đã xoá; `failNextDeletes(n)` cho test.

## 5b. Data model & Migration
`V9__account_deletion_sign_out.sql` (module `account`):
- `revoked_token` — `token_hash varchar(64) PK` (SHA-256 hex, không lưu token) · `account_id uuid NOT NULL → account ON DELETE CASCADE` · `expires_at timestamptz NOT NULL`. Index `(expires_at)`.
- `deletion_log` — **không FK** (DB-09 ngoại lệ có chủ đích) · `id uuid PK` · `account_hash varchar(128) NOT NULL UNIQUE` · `requested_via varchar(8)` CHECK `app|web` · `deleted_at timestamptz NOT NULL` · **`idp_deleted_at timestamptz`** (NULL = bước xoá IdP chưa xong) · `purge_after timestamptz NOT NULL`. Index `(purge_after)`.
- So với `data-model.md` §4.4: thêm `idp_deleted_at` (chạy tiếp bước IdP khi gọi lại — contract §2.9 Idempotency) và `UNIQUE (account_hash)`; thêm bảng `revoked_token` (contract §2.6 "lưu dấu băm tới hết `exp`"). Cập nhật data-model cùng PR.

## 6. Quy tắc nghiệp vụ & Biên
- **Ba câu hỏi giao dịch (DELETE):**
  1. *Chết giữa chừng* — bước dữ liệu là một giao dịch: chết trước commit ⇒ không xoá gì, gọi lại làm từ đầu; chết sau commit, trước khi xoá IdP ⇒ `deletion_log` còn `idp_deleted_at = null`, token cũ chỉ còn gọi được `DELETE` ⇒ gọi lại chạy tiếp bước IdP.
  2. *Hai request chồng nhau* — hai `DELETE` cùng lúc: khoá dòng `account`, request sau thấy tài khoản đã mất ⇒ đi đường `deletion_log` ⇒ `200`, một dòng log (`UNIQUE`). `DELETE` chồng với request ghi khác (tạo chuyến đi, job đang chạy): request khác ghi trước ⇒ bị cascade xoá; ghi sau ⇒ FK lỗi, không còn dữ liệu nào; runner job ghi có điều kiện ⇒ không còn dòng nào.
  3. *Ghi lỗi* — lỗi CSDL ⇒ rollback, tài khoản còn nguyên, `500`; lỗi IdP ⇒ `503`, dữ liệu đã xoá, gọi lại được.
- **Sign-out** chèn `ON CONFLICT DO NOTHING` — hai request đăng xuất cùng token: một `200`, request kia hoặc `200` (chạy song song) hoặc `401` (tới sau).
- Không log token, `sub`, email; log `deletion_log.id` và số chuyến đi đã xoá.
- Đăng ký lại cùng email sau khi xoá: IdP tạo `sub` mới ⇒ tài khoản mới, không có dữ liệu cũ (AC-BE-08.5; `email` không UNIQUE).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | UX App |
|---|---|---|---|---|
| `AUTH_SESSION_REVOKED` | 401 | Bạn đã đăng xuất. Vui lòng đăng nhập lại. | You have signed out. Please sign in again. | Về màn đăng nhập |
| `ACCOUNT_NOT_REGISTERED` | 403 | (`account-api.md` §4.1) | | |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Dịch vụ tạm thời gián đoạn, vui lòng thử lại. | Service temporarily unavailable. | Nút thử lại |

## 8. NFR liên quan
NFR-GD1-02, 05 (xoá thật, không khôi phục) · NFR-ATP-03 (không log PII) · thêm một truy vấn khoá chính mỗi request cho kiểm thu hồi — trong ngân sách NFR-ATP-10.

## 9. Acceptance Criteria (EARS)
- **AC-T017-1** (AC-BE-06.1, 06.2) — WHEN đăng xuất THE SYSTEM SHALL trả `200 { signedOutAt }` và mọi request sau bằng token đó trả `401 AUTH_SESSION_REVOKED`.
- **AC-T017-2** (AC-BE-06.3, 06.4) — WHEN thiết bị A đăng xuất THE SYSTEM SHALL giữ dữ liệu chuyến đi và token của thiết bị B vẫn dùng được.
- **AC-T017-3** (AC-BE-06.5) — WHEN gọi lại `sign-out` bằng token đã thu hồi THE SYSTEM SHALL trả `401 AUTH_SESSION_REVOKED`.
- **AC-T017-4** (AC-BE-08.1) — WHEN xoá tài khoản có chuyến đi, job, phương án, lịch trình THE SYSTEM SHALL trả `200 { deletedAt }` và không còn dòng nào của tài khoản trong `account`, `consent`, `travel_profile`, `trip`, `plan_job`, `plan_option`, `itinerary*`, `idempotency_key`, `revoked_token`; danh tính IdP đã xoá.
- **AC-T017-5** (AC-BE-08.2) — WHEN xoá tài khoản khi job đang chạy THE SYSTEM SHALL không còn dòng `plan_job`/`plan_option` nào của tài khoản sau khi runner kết thúc.
- **AC-T017-6** (AC-BE-08.3) — WHEN xoá xong THE SYSTEM SHALL có đúng một dòng `deletion_log` với `account_hash` = SHA-256 của `sub`, không có email.
- **AC-T017-7** (AC-BE-08.4) — WHEN bước xoá IdP lỗi THE SYSTEM SHALL trả `503`, dữ liệu đã xoá; gọi lại ⇒ chạy tiếp bước IdP, `200`.
- **AC-T017-8** (FR-T017-5) — WHEN token của danh tính đã xoá gọi endpoint khác `DELETE /me` (kể cả `POST /me`) THE SYSTEM SHALL trả `401 AUTH_SESSION_REVOKED`, không tạo lại tài khoản.

## 10. Test Cases
- [ ] `SignOutIT` — đăng xuất ⇒ `200`, `GET /me` cùng token ⇒ `401 AUTH_SESSION_REVOKED`; gọi lại sign-out ⇒ `401`; token user-b vẫn `200`; chuyến đi của user-a còn trong CSDL; `/legal` công khai vẫn `200` với token đã thu hồi; dòng `revoked_token` không chứa token gốc.
- [ ] `DeleteAccountIT` — tài khoản có 2 chuyến đi, job, phương án, lịch trình, hồ sơ, bản ghi idempotency ⇒ `200`, mọi bảng không còn dòng của tài khoản, mock IdP ghi đã xoá `sub`, `deletion_log` một dòng đúng băm.
- [ ] `DeleteAccountIT` — IdP lỗi một lần ⇒ `503`, dữ liệu đã xoá, `idp_deleted_at` null; gọi lại ⇒ `200`, `idp_deleted_at` có giá trị; gọi lần ba ⇒ `200` cùng `deletedAt`.
- [ ] `DeleteAccountIT` — sau khi xoá: `POST /me`, `GET /trip/trips` bằng token cũ ⇒ `401 AUTH_SESSION_REVOKED`, không có dòng `account` mới.
- [ ] `DeleteAccountIT` — hai `DELETE` song song ⇒ cả hai `200`, một dòng `deletion_log`, IdP xoá ≥ 1 lần.
- [ ] `DeleteAccountIT` — lỗi CSDL khi ghi `deletion_log` (trigger thử) ⇒ `500`, tài khoản và chuyến đi còn nguyên, IdP không bị gọi.
- [ ] `DeleteAccountIT` — xoá khi job đang chạy (runner bị giữ) ⇒ `200`; thả runner ⇒ không còn dòng `plan_job`/`plan_option`.
- [ ] `DeleteAccountIT` — danh tính chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`.
- [ ] `AccountCleanupJobTest`/IT — dòng `revoked_token`, `deletion_log` quá hạn bị xoá, còn hạn giữ nguyên.
- [ ] `FirebaseIdentityProviderMappingTest` — `USER_NOT_FOUND` khi xoá ⇒ xong; lỗi khác ⇒ `IdentityUnavailableException`.

## 11. Giả định & Câu hỏi mở
- **OQ-BE-11** (cách thu hồi) — chọn dấu băm token theo đúng contract §2.6; `sessions_valid_after` giữ nguyên, chưa dùng.
- **Hạn `revoked_token`** = lúc đăng xuất + 1 giờ thay vì đọc `exp` của token — ID token Firebase sống tối đa 1 giờ nên không ngắn hơn `exp`; đổi IdP thì xem lại.
- **CQ-AC-04** — không bắt xác thực lại (đường 1, contract §2.9).
- **CQ-AC-02** — danh tính IdP chưa đăng ký không xoá được qua endpoint này.
- **OQ-27** — dữ liệu đã gửi nhà cung cấp AI: ngoài phạm vi (chưa có AI thật).
- `account_hash` là SHA-256 không muối của `sub` — đủ để tra lại khi gọi lại, không chứa email; `sub` Firebase là mã ngẫu nhiên, không phải dữ liệu cá nhân trực tiếp.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V9__account_deletion_sign_out.sql` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/AccountController.java` — sửa (sign-out, delete)
- `src/main/java/com/aitravelplanner/account/api/dto/SignOutResponse.java`, `AccountDeletedResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/AccountDeletionService.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/SignOutService.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/AccountSessionGuard.java` — tạo mới (implement `SessionGuard`)
- `src/main/java/com/aitravelplanner/account/application/AccountCleanupJob.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/RevokedTokenRepository.java`, `DeletionLogEntity.java`, `DeletionLogRepository.java`, `RevokedTokenEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/AccountRepository.java` — sửa (khoá, xoá)
- `src/main/java/com/aitravelplanner/common/security/SessionGuard.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/security/BearerTokenAuthenticationFilter.java`, `SecurityConfig.java`, `ApiAuthenticationEntryPoint.java` — sửa
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyService.java` (hoặc repository) — sửa (xoá theo scope)
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityProvider.java`, `FirebaseIdentityProvider.java`, `MockIdentityProvider.java`, `IdentityVerificationException.java` — sửa; `IdentityUnavailableException.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/test/java/com/aitravelplanner/account/api/SignOutIT.java`, `DeleteAccountIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/application/AccountCleanupJobIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProviderMappingTest.java` — sửa
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa
- `docs/db/MIGRATIONS.md` — sửa (V9)
- `docs/progress/journal/2026-12-02-task-017-account-deletion-sign-out.md` — tạo mới
