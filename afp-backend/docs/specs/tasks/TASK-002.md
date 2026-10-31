# TASK-002: Nền API chung — envelope lỗi, correlation id, guard kiểm ID token
**Complexity**: M · **Nhóm việc**: Nền · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-001-account-core (1/2) — phiếu 2/2 là TASK-003 (bảng `account`/`consent`, `GET /legal`, `POST /me`, `GET /me`, idempotency)
**Dependencies**: TASK-001 (blocks) — khung backend chạy được local: `docker compose up`, `bootRun`, Flyway, `/healthz`, `./gradlew test` xanh (journal 2026-10-26 chưa đạt DoD)
**Parallel**: no — sửa `TravelBackendApplication.java`, `application.yaml`, `SecurityConfig`; mọi task backend khác phụ thuộc phần này

## 1. Mục đích & Phạm vi
Dựng phần hạ tầng mọi module dùng chung, để TASK-003 trở đi chỉ việc viết nghiệp vụ.

**In-scope:**
- Dời class main lên package gốc `com.aitravelplanner` để component scan, JPA repository và entity scan phủ mọi module (`account`, `trip`, `integrations`…).
- Envelope thành công / lỗi theo `_conventions.md` §3; bảng mã lỗi chung §4.1 `account-api.md` (nhóm `AUTH_*`, `COMMON_*`); `fieldErrors` theo §3.4.
- `@RestControllerAdvice` ánh xạ mọi lỗi về envelope: validation, JSON hỏng, route không có, lỗi không lường trước.
- Filter `X-Correlation-Id`: nhận từ client hoặc tự sinh, trả lại trong header và `error.details.correlationId`, đặt vào MDC để log.
- Adapter `IdentityProvider` trong `integrations/identity`: bản thật (Firebase Admin SDK, chạy được với Firebase Auth Emulator) và bản mock (magic token `account-api.md` §5), chọn bằng `INTEGRATION_IDENTITY=real|mock`.
- Spring Security stateless: filter đọc `Authorization: Bearer`, gọi `IdentityProvider.verify`, đặt `AuthenticatedIdentity` vào SecurityContext; lỗi ⇒ `401 AUTH_TOKEN_MISSING | AUTH_TOKEN_INVALID | AUTH_TOKEN_EXPIRED` đúng envelope.
- Danh sách đường dẫn công khai: `/healthz`, `/v3/api-docs/**`, `/swagger-ui/**`, `GET /api/app/v1/account/legal`, `/api/web/**`.
- Prod khởi động thất bại nếu `INTEGRATION_IDENTITY=mock` (R-BE-09).

**Out-of-scope:**
- Bảng `account`, `consent` và mọi endpoint account → TASK-003.
- `403 ACCOUNT_NOT_REGISTERED` (cần bảng `account`) → TASK-003.
- `401 AUTH_SESSION_REVOKED` và đăng xuất (cần `sessions_valid_after`) → task đăng xuất (FR-BE-06).
- Idempotency (`Idempotency-Key`) → TASK-003, cùng `POST /me` là endpoint đầu tiên cần.
- Giới hạn tần suất `429` (ngưỡng chờ OQ-16).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-03 · FL-01 | Kiểm token trên mọi endpoint, hết phiên |
| BRD | FR-ATP-02 · NFR-ATP-03 | |
| PRD hệ | FR-BE-01 (AC-BE-01.3) · R-BE-07 · R-BE-09 · R-BE-11 | AC-BE-01.1, 01.2, 01.4 thuộc TASK-003 và task đăng xuất |
| ADR | ADR-E02 (Accepted) · ADR-E06 (Proposed — theo phương án app đăng nhập thẳng IdP, chờ duyệt) · ADR-E07 (Proposed) | Xem §11 |
| Contract | `_conventions.md` v0.1 §2, §3, §5 · `account-api.md` v0.2 §1.1, §3.4, §4.1, §5 | |
| Design (consumer) | n/a | |

## 3. Yêu cầu chức năng
- **FR-T002-1** — Mọi response JSON của surface `app` dùng envelope `{ "success": true, "data": … }` hoặc `{ "success": false, "error": { code, messageVi, messageEn, details } }`.
- **FR-T002-2** — Mã lỗi khai báo một chỗ (enum `ErrorCode` gồm HTTP status, `messageVi`, `messageEn`); code không tự chế mã ngoài contract.
- **FR-T002-3** — Mỗi request có một correlation id; có trong header response `X-Correlation-Id`, trong `error.details.correlationId` khi lỗi, và trong MDC key `correlationId`.
- **FR-T002-4** — Endpoint không nằm trong danh sách công khai bắt buộc có ID token hợp lệ; thông tin danh tính đã kiểm (`sub`, `email`, `emailVerified`, `signInMethod`) lấy được qua SecurityContext.
- **FR-T002-5** — `IdentityProvider` là interface duy nhất module khác dùng để kiểm token; chỉ `integrations/identity` gọi Firebase (R-BE-07).
- **FR-T002-6** — Ánh xạ phương thức đăng nhập từ claim `firebase.sign_in_provider`: `password` → `email_password`, `google.com` → `google`; giá trị khác ⇒ `401 AUTH_TOKEN_INVALID`.

## 4. Giao diện & Trạng thái
n/a — không có màn hình. Consumer (afp-app) nhận được 4 trạng thái lỗi xác thực: thiếu token, token sai, token hết hạn, thành công.

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint nghiệp vụ. Trích contract:

**Envelope lỗi** (`_conventions.md` §3, `account-api.md` §3.4):

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `success` | boolean | — | `false` |
| `error.code` | string | — | UPPER_SNAKE, có trong §4 contract |
| `error.messageVi` | string | — | |
| `error.messageEn` | string | ✔ | |
| `error.details.correlationId` | string | — | |
| `error.details.fieldErrors[]` | `{ field, code, messageVi }` | ✔ | Chỉ có với `422 *_INVALID` / `*_VALIDATION_FAILED` |

**Header** (`_conventions.md` §5): `Authorization: Bearer <idToken>` · `X-Correlation-Id` (client gửi hoặc server sinh, dạng `c-<uuid>`, client gửi > 64 ký tự hoặc ký tự lạ ⇒ server sinh mới) · `Accept-Language` (mặc định `vi`).

**Mock** (`account-api.md` §5, chỉ khi `INTEGRATION_IDENTITY=mock`): `mock:user-a`, `mock:user-b`, `mock:user-unverified`, `mock:google-new`, `mock:expired`, `mock:mail-down` ⇒ danh tính tương ứng; `mock:expired` ⇒ `401 AUTH_TOKEN_EXPIRED`; chuỗi khác bắt đầu bằng `mock:` ⇒ `401 AUTH_TOKEN_INVALID`.

## 5b. Data model & Migration
n/a — không tạo bảng. Bảng `account`, `consent`, `idempotency_key` thuộc TASK-003.

## 6. Quy tắc nghiệp vụ & Biên
- Không ghi log header `Authorization`, giá trị token, email (`_conventions.md` §8, NFR-ATP-03).
- `500 COMMON_INTERNAL_ERROR` không lộ stack trace, tên class hay câu SQL trong response; chi tiết chỉ ở log kèm correlation id.
- Đường dẫn API gom thành hằng số một chỗ (`ApiPaths`), không hardcode rải rác (R-BE-11).
- Profile `prod` + `INTEGRATION_IDENTITY=mock` ⇒ ứng dụng dừng lúc khởi động với thông báo rõ (R-BE-09).
- Chế độ `real` với Firebase Auth Emulator: đặt `FIREBASE_AUTH_EMULATOR_HOST=localhost:9099` và project id `demo-travel`, không cần service account. Chế độ `real` thật: đọc service account từ `FIREBASE_CONFIG_PATH`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `AUTH_TOKEN_MISSING` | 401 | Vui lòng đăng nhập. | Please sign in. | Thiếu header hoặc không phải `Bearer` |
| `AUTH_TOKEN_INVALID` | 401 | Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại. | Invalid session. Please sign in again. | Sai chữ ký, `iss`, `aud`, sai định dạng, `sign_in_provider` lạ |
| `AUTH_TOKEN_EXPIRED` | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. | Session expired. Please sign in again. | `exp` đã qua |
| `COMMON_BAD_REQUEST` | 400 | Yêu cầu không hợp lệ. | Malformed request. | JSON hỏng, sai kiểu |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Bean Validation lỗi, có `fieldErrors` |
| `COMMON_NOT_FOUND` | 404 | Không tìm thấy. | Not found. | Route không tồn tại |
| `COMMON_INTERNAL_ERROR` | 500 | Có lỗi xảy ra, vui lòng thử lại. | Something went wrong, please retry. | Exception không lường trước |
| `COMMON_SERVICE_UNAVAILABLE` | 503 | Dịch vụ tạm thời gián đoạn, vui lòng thử lại. | Service temporarily unavailable. | Không gọi được IdP để kiểm token (lấy khoá công khai lỗi) |

Bảng enum `ErrorCode` khai đủ mọi mã §4.1 (kể cả `ACCOUNT_NOT_REGISTERED`, `COMMON_IDEMPOTENCY_*`, `COMMON_RATE_LIMITED`, `AUTH_SESSION_REVOKED`) để task sau dùng; task này chỉ phát các mã ở bảng trên.

## 8. NFR liên quan
- NFR-ATP-03 / `_conventions.md` §8: không log token, email.
- NFR-ATP-10: kiểm token không gọi mạng mỗi request (Admin SDK cache khoá công khai); không bật `checkRevoked` ở task này.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN client gọi endpoint cần đăng nhập không kèm `Authorization` THE SYSTEM SHALL trả `401` với `error.code = AUTH_TOKEN_MISSING` trong envelope lỗi.
- [ ] WHEN client gửi token sai chữ ký, sai `aud`/`iss` hoặc sai định dạng THE SYSTEM SHALL trả `401 AUTH_TOKEN_INVALID`.
- [ ] WHEN client gửi token đã hết hạn (`mock:expired` hoặc token emulator quá `exp`) THE SYSTEM SHALL trả `401 AUTH_TOKEN_EXPIRED`.
- [ ] WHEN client gửi token hợp lệ (`mock:user-a` hoặc token emulator) THE SYSTEM SHALL cho request đi tiếp và controller đọc được `sub`, `email`, `emailVerified`, `signInMethod` từ SecurityContext.
- [ ] WHEN token có `sign_in_provider = google.com` THE SYSTEM SHALL ánh xạ `signInMethod = google`; `password` ⇒ `email_password`.
- [ ] WHEN client gọi `/healthz`, `/swagger-ui/**`, `/v3/api-docs/**` hoặc `GET /api/app/v1/account/legal` không kèm token THE SYSTEM SHALL không trả `401`.
- [ ] WHEN client gửi `X-Correlation-Id` hợp lệ THE SYSTEM SHALL trả lại đúng giá trị đó trong header response; WHEN không gửi THE SYSTEM SHALL sinh mới dạng `c-<uuid>`.
- [ ] WHEN request lỗi bất kỳ THE SYSTEM SHALL đặt correlation id của request vào `error.details.correlationId`.
- [ ] WHEN body JSON hỏng THE SYSTEM SHALL trả `400 COMMON_BAD_REQUEST`; WHEN Bean Validation lỗi THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED` kèm `fieldErrors[].field` là đường dẫn JSON.
- [ ] WHEN xảy ra exception không lường trước THE SYSTEM SHALL trả `500 COMMON_INTERNAL_ERROR` không chứa stack trace.
- [ ] WHEN profile `prod` và `INTEGRATION_IDENTITY=mock` THE SYSTEM SHALL dừng khởi động.
- [ ] WHILE `INTEGRATION_IDENTITY=real` THE SYSTEM SHALL từ chối mọi token dạng `mock:*` với `401 AUTH_TOKEN_INVALID`.
- [ ] THE SYSTEM SHALL không ghi giá trị header `Authorization` vào log ở mọi mức log.

## 10. Test Cases (≥3)
- [ ] Write test: `AuthGuardIntegrationTest` (MockMvc, profile `test`, identity mock) — controller thử chỉ có ở `src/test` (`GET /api/app/v1/_test/whoami`): thiếu token → 401 MISSING; `Basic xxx` → 401 MISSING; `mock:expired` → 401 EXPIRED; `mock:unknown` → 401 INVALID; `mock:user-a` → 200 với `sub`, `signInMethod`; `mock:google-new` → `signInMethod = google`.
- [ ] Write test: `PublicPathsTest` — `/healthz`, `/v3/api-docs`, `GET /api/app/v1/account/legal` không kèm token không ra 401 (legal chưa có controller ⇒ chấp nhận 404 `COMMON_NOT_FOUND`, miễn không phải 401).
- [ ] Write test: `CorrelationIdFilterTest` — có header hợp lệ ⇒ giữ nguyên; không có ⇒ sinh `c-` + UUID; header dài 200 ký tự ⇒ sinh mới; lỗi 401 ⇒ `error.details.correlationId` trùng header response.
- [ ] Write test: `GlobalExceptionHandlerTest` — JSON hỏng ⇒ 400; record có `@NotNull` thiếu field ⇒ 422 + `fieldErrors[0].field`; controller thử ném `RuntimeException` ⇒ 500, body không chứa `Exception` hay `at com.`.
- [ ] Write test: `MockIdentityGuardTest` — khởi động context profile `prod` + `INTEGRATION_IDENTITY=mock` ⇒ context fail.
- [ ] Write test: `FirebaseIdentityProviderMappingTest` (unit) — ánh xạ `sign_in_provider` `password`/`google.com`/`anonymous`; ánh xạ `AuthErrorCode.EXPIRED_ID_TOKEN` ⇒ EXPIRED, lỗi khác ⇒ INVALID, lỗi mạng ⇒ SERVICE_UNAVAILABLE.
- [ ] Kiểm tay (ghi bằng chứng vào journal): lấy ID token từ Firebase Auth Emulator (tạo user + signIn qua REST emulator), gọi `whoami` với `INTEGRATION_IDENTITY=real` ⇒ 200.
- [ ] Kiểm log: chạy test xác thực, grep log không có chuỗi `Bearer ` hay `mock:user-a`.

**Map TEST_PLAN:** (c) Bảo mật và quyền riêng tư — "không có trong log".

## 11. Giả định & Câu hỏi mở
- **ADR-E06 và ADR-E07 còn `Proposed`.** WORKFLOW yêu cầu ADR `Accepted` trước TASK. Phần task này đúng với cả hai phương án của E06, trừ FR-T002-6: theo đề xuất đang chờ Sang duyệt (app đăng nhập thẳng Firebase, khớp `account-api.md` v0.2 §1.1), backend chấp nhận `password`/`google.com`. Nếu E06 giữ A' (chỉ nhận `custom`) ⇒ chỉ sửa hàm ánh xạ trong `FirebaseIdentityProvider`. Cần Sang chốt trước `/task-review`, hoặc ghi ngoại lệ có vết theo `00-authority.md`.
- Rule 03 (cây package Java) chưa được TL xác nhận (B-04). Task giả định: `com.aitravelplanner.common.{api,web,security}` cho phần dùng chung, `com.aitravelplanner.integrations.identity` cho adapter. Cần ghi vào rule 03 cùng PR.
- `GET /api/app/v1/account/legal` được khai công khai ngay ở task này dù controller thuộc TASK-003, để TASK-003 không phải sửa `SecurityConfig`.
- Không thêm thư viện mới: dùng `spring-boot-starter-security`, `-web`, `-validation`, `firebase-admin` đã có (ADR-E02 Decision 8).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/travel_backend/TravelBackendApplication.java` — xoá (dời lên package gốc)
- `src/main/java/com/aitravelplanner/TravelBackendApplication.java` — tạo mới
- `src/test/java/com/aitravelplanner/travel_backend/TravelBackendApplicationTests.java` — xoá (dời)
- `src/test/java/com/aitravelplanner/TravelBackendApplicationTests.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiError.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/FieldErrorItem.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ApiException.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorResponseWriter.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/GlobalExceptionHandler.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/web/CorrelationIdFilter.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/security/SecurityConfig.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/security/BearerTokenAuthenticationFilter.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/security/AuthenticatedIdentity.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/security/ApiAuthenticationEntryPoint.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityProvider.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/VerifiedIdentity.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/SignInMethod.java` — tạo mới (enum §3.3, TASK-003 dùng lại)
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityVerificationException.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProvider.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/MockIdentityProvider.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityProperties.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/identity/IdentityConfig.java` — tạo mới
- `src/main/resources/application.yaml` — sửa (`app.integration.identity.mode`, `app.integration.firebase.project-id`, `FIREBASE_CONFIG_PATH` có mặc định rỗng, pattern log có `correlationId`)
- `.env.example` — sửa (`POSTGRES_PORT=5433`, `INTEGRATION_IDENTITY`, `FIREBASE_PROJECT_ID`, ghi chú biến môi trường emulator)
- `docs/progress/journal/2026-10-31-task-002-api-foundation.md` — tạo mới
- `src/test/java/com/aitravelplanner/support/WebLayerTest.java` — tạo mới (MockMvc + Security thật, bỏ CSDL)
- `src/test/java/com/aitravelplanner/support/WhoAmITestController.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/security/AuthGuardIntegrationTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/security/PublicPathsTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/security/MockIdentityGuardTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/web/CorrelationIdFilterTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/common/api/GlobalExceptionHandlerTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/identity/FirebaseIdentityProviderMappingTest.java` — tạo mới
