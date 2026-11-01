# TASK-003: Tài khoản ATP lõi — `account`/`consent`, `GET /legal`, `POST /me`, `GET /me`, idempotency
**Complexity**: M · **Nhóm việc**: Nền · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-001-account-core (2/2)
**Dependencies**: TASK-002 (blocks) — cần envelope lỗi, `ErrorCode`, correlation id, guard kiểm ID token, `IdentityProvider` mock/real
**Parallel**: no — sửa `application.yaml`, thêm migration nối tiếp `V1`; TASK hồ sơ du lịch, đăng xuất, xoá tài khoản đều cần bảng `account` của task này

## 1. Mục đích & Phạm vi
Sau task này, App làm được trọn khung đăng nhập của nhóm Nền: lấy điều khoản → người dùng đồng ý 18+ → tạo tài khoản ATP → mỗi lần mở app hỏi `GET /me`. Đồng thời dựng cơ chế idempotency dùng chung cho mọi `POST` về sau.

**In-scope:**
- Migration `V2` bảng `account`, `consent`; `V3` bảng `idempotency_key`.
- `GET /api/app/v1/account/legal` (§2.1) — đọc từ cấu hình, không token.
- `POST /api/app/v1/account/me` (§2.2) — tạo tài khoản ATP kèm đồng ý 18+, idempotent theo `Idempotency-Key` và theo `sub`.
- `GET /api/app/v1/account/me` (§2.3) — trả `Account`; đồng bộ `emailVerification` và `signInMethods` từ token.
- Guard `ACCOUNT_NOT_REGISTERED`: token hợp lệ nhưng chưa có tài khoản ATP ⇒ `403` ở mọi endpoint cần đăng nhập trừ `POST /me`.
- Cung cấp `@CurrentAccount` cho controller các module sau lấy `account.id` từ token (R-03).
- Cơ chế idempotency dùng chung (R-BE-02): khoá, băm request, phát lại response, `IN_PROGRESS`, `MISMATCH`, dọn khoá quá 24 giờ.
- Bộ sinh UUIDv7 nội bộ (không thêm thư viện).
- Seed tài khoản mock (`user-a`, `user-b`, `user-unverified`) khi `INTEGRATION_IDENTITY=mock`, đúng id ở `account-api.md` §5.

**Out-of-scope:**
- Gửi email xác minh sau khi tạo tài khoản email/mật khẩu (AC-BE-03.5 phần gửi thư) → FR-BE-04, nhóm Hoàn thiện. Task này chỉ để chỗ gọi (`AccountCreatedEvent`) không có listener.
- Hồ sơ du lịch (§2.7, §2.8), đăng xuất + `AUTH_SESSION_REVOKED` (§2.6), xoá tài khoản (§2.9) → task riêng.
- Dọn danh tính IdP mồ côi khi không đồng ý (CQ-AC-02).
- Giới hạn tần suất `429` (OQ-16).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-01 · 03 · 04 · 36 · 39 · FL-01 | |
| BRD | FR-ATP-01, 02, 03 · NFR-ATP-01 · TR-ATP-04 · BRULE-ATP-41 | |
| PRD hệ | FR-BE-01 (AC-BE-01.1, 01.2, 01.5) · FR-BE-02 (AC-BE-02.1, 02.4) · FR-BE-03 (AC-BE-03.1 → 03.4, 03.5 phần trạng thái, 03.7) · R-03 · R-04 · R-BE-02 · R-BE-11 | AC-BE-02.2, 02.3 chờ trang chính sách (FR-BE-13) |
| ADR | ADR-E02 Decision 2, 6 (Accepted) · ADR-E06 (Proposed) · ADR-E07 (Proposed) | Xem §11 |
| Contract | `account-api.md` v0.2 §1.1, §2.1–2.3, §3.1, §4.1, §4.2, §5 · `_conventions.md` v0.1 §3–5 | |
| Design (consumer) | `afp-design/app/pages/auth-register.md` · `auth-google-consent.md` · `auth-welcome.md` | Màn đồng ý 18+ gọi `GET /legal` rồi `POST /me` |

## 3. Yêu cầu chức năng
- **FR-T003-1** — `GET /legal` trả `termsVersion`, `termsUrl`, `privacyPolicyUrl` lấy từ cấu hình `app.legal.*` (biến môi trường), không gọi CSDL.
- **FR-T003-2** — `POST /me` tạo đúng một tài khoản ATP cho mỗi `sub`; lưu một bản ghi `consent` (phiên bản + thời điểm UTC).
- **FR-T003-3** — `emailVerification` khi tạo: `google` ⇒ `not_required`; `email_password` ⇒ `verified` nếu claim `email_verified = true`, ngược lại `unverified`.
- **FR-T003-4** — `GET /me` trả `Account`; nếu token cho thấy email đã xác minh mà bản ghi còn `unverified` thì cập nhật thành `verified`; nếu `signInMethod` của token chưa có trong `signInMethods` thì thêm vào (gộp Google do IdP thực hiện, AC-F04.5).
- **FR-T003-5** — Mọi endpoint cần đăng nhập, trừ `POST /me`, yêu cầu `sub` đã có tài khoản ATP; controller nhận `account.id` qua `@CurrentAccount`, không từ tham số client.
- **FR-T003-6** — Endpoint được đánh dấu idempotent (`POST /me` ở task này) xử lý `Idempotency-Key` theo R-BE-02.

## 4. Giao diện & Trạng thái
n/a — không có trang web. Trạng thái App cần phân biệt khi mở app (`GET /me`): `200` (vào màn chính) · `403 ACCOUNT_NOT_REGISTERED` (sang màn đồng ý) · `401 AUTH_TOKEN_EXPIRED` (làm mới token rồi thử lại) · `401` khác (về màn đăng nhập).

## 5. Giao diện tích hợp & Dữ liệu
Tiền tố `/api/app/v1/account`. Trích `account-api.md` v0.2.

**`GET /legal`** — không auth. Response `200`:

| Field | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| `termsVersion` | string | — | ≤ 32 ký tự |
| `termsUrl` | string | — | URL HTTPS |
| `privacyPolicyUrl` | string | — | URL HTTPS |

**`POST /me`** — Bearer (chưa cần tài khoản ATP) · header `Idempotency-Key` bắt buộc. Request:

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `consent.accepted` | boolean | ✔ | Phải `true` |
| `consent.termsVersion` | string | ✔ | Bằng `termsVersion` hiện hành |

Response `201` (tạo mới) hoặc `200` (đã có) — `Account`.

**`GET /me`** — Bearer. Response `200` — `Account`.

**`Account`** (§3.1):

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `email` | string | — | PII — không log |
| `signInMethods` | `("email_password"\|"google")[]` | — | ≥ 1 phần tử |
| `emailVerification` | `verified`\|`unverified`\|`not_required` | — | |
| `consent.termsVersion` | string | — | Bản ghi `consent` mới nhất |
| `consent.acceptedAt` | ISO UTC | — | |
| `createdAt` | ISO UTC | — | |

**Mock** (§5, chỉ khi `INTEGRATION_IDENTITY=mock`): `GET /legal` ⇒ `termsVersion = "mock-1"` (cấu hình profile dev/test) · `mock:user-a` ⇒ tài khoản `01900000-0000-7000-8000-0000000a0001` đã xác minh · `mock:user-b` ⇒ `…0000000a0002` · `mock:user-unverified` ⇒ đã đăng ký, `unverified` · `mock:google-new` ⇒ chưa có tài khoản: `GET /me` 403, `POST /me` 201 với `signInMethods = ["google"]`, `not_required` · `POST /me` với `termsVersion = "old"` ⇒ 409.

## 5b. Data model & Migration
`src/main/resources/db/migration/V2__account_consent.sql`:

| Bảng | Cột | Kiểu | Ràng buộc |
|---|---|---|---|
| `account` | `id` | `uuid` | PK, sinh ở ứng dụng (UUIDv7) |
| | `firebase_uid` | `varchar(128)` | NOT NULL, UNIQUE |
| | `email` | `varchar(254)` | NOT NULL (không UNIQUE — xoá rồi đăng ký lại cùng email là tài khoản mới, AC-F08.4) |
| | `email_verification` | `varchar(16)` | NOT NULL, CHECK ∈ `verified`, `unverified`, `not_required` |
| | `sign_in_methods` | `varchar(32)[]` | NOT NULL, CHECK `cardinality ≥ 1` |
| | `sessions_valid_after` | `timestamptz` | NULL — dành cho task đăng xuất |
| | `created_at`, `updated_at` | `timestamptz` | NOT NULL |
| `consent` | `id` | `uuid` | PK |
| | `account_id` | `uuid` | NOT NULL, FK → `account.id` `ON DELETE CASCADE`, index |
| | `terms_version` | `varchar(32)` | NOT NULL |
| | `accepted_at` | `timestamptz` | NOT NULL |

`V3__idempotency_key.sql`:

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | `uuid` | PK |
| `scope` | `varchar(160)` | NOT NULL — `sub:<firebase_uid>` (task này) hoặc `ip:<địa chỉ>` (endpoint không đăng nhập, sau này) |
| `method`, `path` | `varchar(8)`, `varchar(255)` | NOT NULL |
| `idem_key` | `varchar(64)` | NOT NULL |
| `request_hash` | `varchar(64)` | NOT NULL — SHA-256 (hex) của body chuẩn hoá |
| `state` | `varchar(16)` | NOT NULL, CHECK ∈ `in_progress`, `completed` |
| `response_status` | `integer` | NULL khi `in_progress` |
| `response_body` | `text` | NULL khi `in_progress` — lưu nguyên văn JSON để phát lại đúng từng byte |
| `created_at`, `expires_at` | `timestamptz` | NOT NULL; `expires_at = created_at + 24h` |

UNIQUE (`scope`, `method`, `path`, `idem_key`); index `expires_at`.

Ghi chú: `idempotency_key` cố ý **không** có FK về `account` vì `POST /me` chạy trước khi có tài khoản; scope theo `sub`. Hibernate chỉ `validate` (ADR-E02 Decision 2). Không cột nào lưu mật khẩu (AC-BE-03.7).

## 6. Quy tắc nghiệp vụ & Biên
- **Thứ tự kiểm `POST /me`:** token (TASK-002) → `Idempotency-Key` có mặt → body hợp lệ (`consent` thiếu hoặc `termsVersion` rỗng ⇒ `422 COMMON_VALIDATION_FAILED` + `fieldErrors`) → `consent.accepted != true` ⇒ `422 ACCOUNT_CONSENT_REQUIRED` → `termsVersion` khác hiện hành ⇒ `409 ACCOUNT_TERMS_VERSION_OUTDATED` → `sub` đã có tài khoản ⇒ `200` tài khoản sẵn có (không tạo `consent` mới) → tạo mới `201`.
- **Hai request đồng thời, khác key, cùng `sub`:** bản ghi thứ hai vướng UNIQUE `firebase_uid` ⇒ bắt lỗi, đọc lại, trả `200` tài khoản sẵn có (AC-F01.6).
- **Idempotency (R-BE-02):**
  - Thiếu header ⇒ `400 COMMON_IDEMPOTENCY_KEY_REQUIRED`; dài > 64 ký tự ⇒ `400 COMMON_BAD_REQUEST`.
  - Chèn bản ghi `in_progress` trước khi chạy handler; vướng UNIQUE ⇒ đọc bản ghi: `in_progress` ⇒ `409 COMMON_IDEMPOTENCY_IN_PROGRESS`; `completed` + cùng `request_hash` ⇒ trả lại `response_status` + `response_body`, header `Idempotent-Replayed: true`, không chạy handler; khác hash ⇒ `422 COMMON_IDEMPOTENCY_KEY_MISMATCH`.
  - Handler trả 2xx hoặc 4xx ⇒ lưu `completed`. Handler trả 5xx hoặc ném lỗi không lường trước ⇒ **xoá** bản ghi để client thử lại cùng key.
  - Khoá quá hạn (`expires_at < now`) coi như không có; `@Scheduled` mỗi giờ xoá bản ghi quá hạn (ADR-E02 Decision 1, 6).
  - `correlationId` trong `response_body` được phát lại nguyên văn từ lần đầu (đúng "cùng body").
- **Guard `ACCOUNT_NOT_REGISTERED`:** `HandlerInterceptor` của module `account` chạy sau guard token; tra `account` theo `sub`; không có ⇒ `403`; có ⇒ gắn `AccountRef(id)` vào request cho `@CurrentAccount`. Bỏ qua: `POST /me`, đường dẫn công khai của TASK-002.
- **UUIDv7:** lớp `UuidV7` trong `common` (48 bit thời gian ms + bit ngẫu nhiên từ `SecureRandom`, đúng version 7 / variant RFC 9562). Không thêm thư viện (hard rule #5).
- **Log:** không ghi `email`, `firebase_uid`, body của `/account/**`; log tạo tài khoản chỉ ghi `account.id` và correlation id.
- `GET /legal` URL lấy từ `APP_LEGAL_TERMS_URL`, `APP_LEGAL_PRIVACY_URL`; khởi động thất bại nếu không phải `https://` ở profile `prod`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `ACCOUNT_NOT_REGISTERED` | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. | Please confirm you are 18+ and accept the terms to continue. | App sang màn đồng ý rồi gọi `POST /me` |
| `ACCOUNT_CONSENT_REQUIRED` | 422 | Bạn cần xác nhận đủ 18 tuổi và đồng ý điều khoản để tạo tài khoản. | You must confirm you are 18+ and accept the terms. | Không tạo tài khoản |
| `ACCOUNT_TERMS_VERSION_OUTDATED` | 409 | Điều khoản đã được cập nhật, vui lòng xem lại. | The terms have been updated, please review them. | App gọi lại `GET /legal` |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | `fieldErrors` tại `consent`, `consent.termsVersion` |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | Thiếu mã chống gửi trùng. | Idempotency-Key header is required. | |
| `COMMON_IDEMPOTENCY_KEY_MISMATCH` | 422 | Mã chống gửi trùng đã dùng cho yêu cầu khác. | Idempotency-Key was used with a different request. | |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. | The previous request is still being processed. | |
| `AUTH_*` | 401 | (TASK-002) | | |
| `COMMON_INTERNAL_ERROR` | 500 | Có lỗi xảy ra, vui lòng thử lại. | Something went wrong, please retry. | Không lưu idempotency |

## 8. NFR liên quan
- NFR-ATP-01 / AC-F01.4: body, log, CSDL không có mật khẩu — task không nhận mật khẩu ở bất kỳ endpoint nào.
- NFR-ATP-10: `GET /me` p95 < 2 giây — một truy vấn theo `firebase_uid` (UNIQUE index).
- NFR-GD1-06 / R-04: gửi lại không tạo bản trùng.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN client gọi `GET /legal` không kèm token THE SYSTEM SHALL trả `200` có `termsVersion` ≤ 32 ký tự, `termsUrl`, `privacyPolicyUrl` (AC-BE-02.1).
- [ ] WHEN token hợp lệ của `sub` chưa có tài khoản, `consent.accepted = true`, `termsVersion` hiện hành gọi `POST /me` THE SYSTEM SHALL trả `201` với `Account`, lưu `consent.termsVersion` và `consent.acceptedAt` (AC-BE-03.1).
- [ ] WHEN `consent.accepted` khác `true` THE SYSTEM SHALL trả `422 ACCOUNT_CONSENT_REQUIRED` và không tạo bản ghi `account` nào (AC-BE-03.2).
- [ ] WHEN `consent.termsVersion` khác bản hiện hành THE SYSTEM SHALL trả `409 ACCOUNT_TERMS_VERSION_OUTDATED` (AC-BE-03.4).
- [ ] WHEN `sub` đã có tài khoản gọi `POST /me` với `Idempotency-Key` mới THE SYSTEM SHALL trả `200` tài khoản sẵn có và số bản ghi `account` của `sub` vẫn là 1 (AC-BE-03.3).
- [ ] WHEN gọi lại `POST /me` cùng key, cùng body THE SYSTEM SHALL trả đúng status và body lần đầu kèm header `Idempotent-Replayed: true` (AC-BE-03.3, R-BE-02).
- [ ] WHEN gọi lại cùng key, khác body THE SYSTEM SHALL trả `422 COMMON_IDEMPOTENCY_KEY_MISMATCH`; WHEN thiếu header THE SYSTEM SHALL trả `400 COMMON_IDEMPOTENCY_KEY_REQUIRED`.
- [ ] WHEN request đầu cùng key còn đang xử lý THE SYSTEM SHALL trả `409 COMMON_IDEMPOTENCY_IN_PROGRESS`.
- [ ] WHEN `signInMethod = google` tạo tài khoản THE SYSTEM SHALL đặt `emailVerification = not_required`; `email_password` với `email_verified = false` ⇒ `unverified` (AC-BE-03.5 phần trạng thái).
- [ ] WHEN token hợp lệ của `sub` đã có tài khoản gọi `GET /me` THE SYSTEM SHALL trả `200` với `Account` của đúng `sub` đó (AC-BE-01.1).
- [ ] WHEN token hợp lệ của `sub` chưa có tài khoản gọi `GET /me` hoặc bất kỳ endpoint cần đăng nhập trừ `POST /me` THE SYSTEM SHALL trả `403 ACCOUNT_NOT_REGISTERED` (AC-BE-01.2).
- [ ] WHEN token cho `email_verified = true` mà bản ghi đang `unverified` THE SYSTEM SHALL trả và lưu `emailVerification = verified` ở `GET /me`.
- [ ] WHEN token có `signInMethod` chưa nằm trong `signInMethods` của tài khoản THE SYSTEM SHALL thêm phương thức đó ở `GET /me`.
- [ ] WHERE controller cần mã tài khoản THE SYSTEM SHALL lấy từ `@CurrentAccount`, không từ path/query/body (AC-BE-01.5).
- [ ] THE SYSTEM SHALL không có mật khẩu trong body, log, CSDL của mọi request tạo tài khoản (AC-BE-03.7).

## 10. Test Cases (≥3)
Integration test dùng Testcontainers ảnh `postgis/postgis:16-3.4` (khai `asCompatibleSubstituteFor("postgres")`), Flyway chạy thật, identity mock.
- [ ] Write test: `LegalControllerIT` — không token ⇒ 200, `termsVersion = "mock-1"`, URL bắt đầu `https://`.
- [ ] Write test: `CreateAccountIT` — `mock:google-new`: `GET /me` 403 → `POST /me` 201 (`signInMethods = ["google"]`, `not_required`) → `GET /me` 200 cùng `id`; `accepted = false` ⇒ 422 CONSENT_REQUIRED và bảng `account` không đổi; `termsVersion = "old"` ⇒ 409; body thiếu `consent` ⇒ 422 VALIDATION_FAILED có `fieldErrors[0].field = "consent"`.
- [ ] Write test: `CreateAccountIdempotencyIT` — cùng key cùng body ×2 ⇒ lần 2 body giống hệt + `Idempotent-Replayed: true`; cùng key khác body ⇒ 422 MISMATCH; thiếu key ⇒ 400; key mới cho `sub` đã có ⇒ 200, `count(account where firebase_uid=…) = 1`.
- [ ] Write test: `CreateAccountConcurrencyIT` — 2 luồng `POST /me` cùng `sub`, khác key, chạy song song ⇒ một 201, một 200, đúng 1 bản ghi `account`.
- [ ] Write test: `IdempotencyServiceTest` (unit, repository giả) — bản ghi `in_progress` ⇒ 409; handler ném lỗi ⇒ bản ghi bị xoá; bản ghi quá hạn ⇒ coi như chưa có.
- [ ] Write test: `RegisteredAccountInterceptorIT` — controller thử ở `src/test` dùng `@CurrentAccount`: `mock:user-a` ⇒ nhận `…0a0001`; `mock:google-new` ⇒ 403; query `?accountId=…0a0002` bị bỏ qua.
- [ ] Write test: `MeSyncIT` — tài khoản `unverified` + token `email_verified = true` ⇒ `GET /me` trả và lưu `verified`; tài khoản `["email_password"]` + token google ⇒ `["email_password","google"]`.
- [ ] Write test: `UuidV7Test` — version nibble = 7, variant `10`, sinh liên tiếp 1.000 giá trị tăng dần theo thời gian.
- [ ] Write test: `NoPiiInLogsIT` — bắt log khi chạy `CreateAccountIT`, không có chuỗi email mock, không có `firebase_uid`.

**Map TEST_PLAN:** (c) Bảo mật và quyền riêng tư · app SP-01 (đăng ký → đăng nhập, phần backend).

## 11. Giả định & Câu hỏi mở
- **ADR-E06, E07 còn `Proposed`** (như TASK-002). Task này theo `account-api.md` v0.2 (app đăng nhập thẳng IdP), đúng đề xuất đang chờ Sang duyệt; bảng `account` vì vậy **không** có cột đếm sai và khoá đến như ADR-E06 A' liệt kê. Nếu E06 giữ A' ⇒ thêm migration cột đếm sai ở task đăng nhập, phần còn lại của task này không đổi.
- **CQ-AC-06** (giữ khoá 24 giờ hay 1 giờ) còn mở ở contract; task dùng 24 giờ theo ADR-E02 Decision 6 (Accepted). Thời hạn đặt bằng cấu hình `app.idempotency.ttl`.
- **CQ-AC-02** (danh tính IdP mồ côi khi không đồng ý) ngoài phạm vi.
- `GET /legal` URL thật phụ thuộc tên miền (OQ-BE-01); dev dùng URL mẫu `https://example.invalid/terms`, `/privacy`.
- Phát lại response: lưu nguyên body JSON đã serialize; header khác (trừ `X-Correlation-Id` của request hiện tại và `Idempotent-Replayed`) không phát lại.
- Package giả định theo rule 03 chưa xác nhận (B-04): `com.aitravelplanner.account.{api,application,domain,persistence}`, `com.aitravelplanner.common.{idempotency,id}`.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V2__account_consent.sql` — tạo mới
- `src/main/resources/db/migration/V3__idempotency_key.sql` — tạo mới
- `src/main/resources/application.yaml` — sửa (`app.legal.*` có mặc định dev `mock-1`, `app.idempotency.ttl`, `app.idempotency.cleanup-cron`)
- `.env.example` — sửa (`APP_LEGAL_TERMS_VERSION`, `APP_LEGAL_TERMS_URL`, `APP_LEGAL_PRIVACY_URL`)
- `docs/progress/journal/2026-10-31-task-003-account-core.md` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa (thêm `ACCOUNT_CONSENT_REQUIRED`, `ACCOUNT_TERMS_VERSION_OUTDATED` — §4.2)
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa (thêm `ACCOUNT_ME`)
- `src/main/java/com/aitravelplanner/integrations/identity/SignInMethod.java` — sửa (thêm `fromValue`)
- `src/main/java/com/aitravelplanner/common/id/UuidV7.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/Idempotent.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyRecord.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyService.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyInterceptor.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyFilter.java` — tạo mới (giữ body request để băm, body response để lưu/phát lại)
- `src/main/java/com/aitravelplanner/common/idempotency/CachedBodyHttpServletRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyWebConfig.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/idempotency/IdempotencyCleanupJob.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/AccountController.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/LegalController.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/AllowUnregistered.java` — tạo mới (miễn guard `ACCOUNT_NOT_REGISTERED`, dùng cho `POST /me`)
- `src/main/java/com/aitravelplanner/account/api/CurrentAccount.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/CurrentAccountArgumentResolver.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/RegisteredAccountInterceptor.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/AccountWebConfig.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/AccountResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/CreateAccountRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/LegalResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/AccountService.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/LegalProperties.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/AccountCreatedEvent.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/domain/AccountRef.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/domain/AccountSnapshot.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/domain/EmailVerification.java` — tạo mới (dùng lại `integrations.identity.SignInMethod` của TASK-002)
- `src/main/java/com/aitravelplanner/account/persistence/AccountEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/ConsentEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/AccountRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/ConsentRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/MockAccountSeeder.java` — tạo mới
- `src/test/java/com/aitravelplanner/support/WebLayerTest.java` — sửa (dùng Postgres/PostGIS Testcontainers thay vì loại CSDL)
- `src/test/java/com/aitravelplanner/support/WhoAmITestController.java` — sửa (thêm `@AllowUnregistered`, giữ test TASK-002 độc lập với bảng account)
- `src/test/java/com/aitravelplanner/common/security/PublicPathsTest.java` — sửa (`getLegal_isPublic` kiểm "không 401" đúng như TASK-002 §10)
- `src/test/java/com/aitravelplanner/support/PostgisContainerConfig.java` — tạo mới
- `src/test/java/com/aitravelplanner/support/TestData.java` — tạo mới
- `src/test/java/com/aitravelplanner/support/CurrentAccountTestController.java` — tạo mới
- `src/test/java/com/aitravelplanner/support/IdempotencyTestController.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/AccountApiTestSupport.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/LegalControllerIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/CreateAccountIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/CreateAccountIdempotencyIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/CreateAccountConcurrencyIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/RegisteredAccountInterceptorIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/MeSyncIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/application/InitialVerificationTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/idempotency/IdempotencyIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/id/UuidV7Test.java` — tạo mới
