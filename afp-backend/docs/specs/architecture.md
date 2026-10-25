# architecture.md — afp-backend · v0.2 (bản nháp) · 24/10/2026

> **Bản nháp ghép** từ ADR-E02/E03/E04/E05/E06/E07/E10 (cùng `Proposed`) và `docs/AI_Travel_Planner_TechStack_v1.1.docx` (tham khảo, không phải nguồn đã ký). Không có mục nào ở đây là quyết định cho tới khi ADR tương ứng `Accepted`.
> Nhãn: ⏳ = chờ ADR `Accepted` hoặc chờ spike · `[docx]` = ý lấy từ Tech Stack v1.1, cần Backend TL xác nhận · `[ĐX]` = đề xuất của bản nháp này.
> Thứ tự nguồn khi mâu thuẫn: `DECISIONS.md` > `Docs-BA/` > PRD giai đoạn > contract > PRD hệ > TASK. Quyết định riêng của backend ghi ADR-BE-xx ở §6.

## 1. Stack ⏳

Tóm tắt từ ADR-E02; bản ghim chi tiết sẽ ở `.claude/rules/02-tech-stack.md` (hiện trống, hard rule #5: chưa thêm package).

| Hạng mục | Mặc định theo ADR | Ghi chú |
|---|---|---|
| Kiến trúc | Modular monolith, một image, hai vai: `api` và `worker` | E02 §1 |
| Ngôn ngữ, framework | **Java (LTS) + Spring Boot** `[ĐX]`, ghim phiên bản khi scaffold | ⏳ **Lệch ADR-E02** (đang ghi Node 24 + TypeScript + NestJS). Xác nhận trong phiên làm việc: team quen Java (chưa có xác nhận của Bình, người quyết E02). Cần sửa E02 hoặc mở ADR mới trước khi dựng scaffold (ADR-BE-01, §6) |
| Validation | Bean Validation cho request; Jackson + record cho đầu ra AI, kiểm schema trước khi dùng `[ĐX]` | Thay Zod của E02/E03 |
| CSDL | PostgreSQL 16+ với PostGIS | E02 §2 (không đổi) |
| ORM, migration | Spring Data JPA/Hibernate + Hibernate Spatial (JTS) cho kiểu không gian; Flyway forward-only `[ĐX]` `[docx]` | Thay Drizzle + drizzle-kit |
| ID | UUIDv7; tiền VND số nguyên (`long`); thiếu dữ liệu = `NULL` + cờ trạng thái | `_conventions.md` §4 (không đổi) |
| Hàng đợi job | Bảng job trong Postgres, worker nhận việc bằng `SELECT … FOR UPDATE SKIP LOCKED` `[ĐX]`; spike so với JobRunr/db-scheduler | Thay pg-boss. Ít phụ thuộc nhất (hard rule #5); khớp bảng `plan_jobs` của `[docx]` |
| API | REST + JSON, `/api/{surface}/v1/{domain}/{resource}`, `/internal/**`, `/healthz` | E02 §5, `_conventions.md` §2–3 |
| Danh tính | Firebase Authentication làm kho danh tính; backend là cổng duy nhất (Firebase Admin SDK for Java) | E06 ⏳ chờ spike; kiểm SDK Java hỗ trợ đủ 6 điểm của spike |
| AI | Qua adapter `PlannerModel`; **nhà cung cấp chưa chọn** (chờ spike chọn nhà cung cấp) | E03 |
| Bản đồ, tuyến | Google Routes API gọi từ backend; app dùng `google_maps_flutter` | E05 |
| Email | Adapter `Mailer`; dịch vụ chưa chọn | E06 §2 |
| Hạ tầng | Google Cloud, `asia-southeast1`: Cloud Run, Cloud SQL (PostGIS), Secret Manager, Artifact Registry | E02 §4 ⏳ điều kiện pháp lý (Q-19, OQ mới) |
| CI/CD | GitHub Actions → Cloud Run; Workload Identity Federation | E10 |
| API docs | springdoc OpenAPI `[docx]`; contract trong `afp-ecosystem/api-contracts/` vẫn là nguồn chính | |
| Test | JUnit + Spring Boot Test; integration với Postgres+PostGIS qua Testcontainers `[docx]`; eval tất định | E10 §3, rule 07 |

## 2. Module và luồng phụ thuộc

Ranh giới module theo rule 03 (đề xuất lúc scaffold, TL xác nhận ở audit nhóm Nền).

| Module | Sở hữu | Feature |
|---|---|---|
| `account` | Người dùng, đăng nhập, hồ sơ, đồng ý 18+, xoá tài khoản | FL-01, 02, 03 |
| `trip` | Chuyến đi, danh mục điểm đến, phân tích yêu cầu | FL-04, 05, 06 |
| `planner` | Sinh ứng viên (gọi AI), bộ xếp giờ, bộ kiểm ràng buộc, xếp hạng, phương án thay thế, tạo lại | FL-07, 08, 14, 20 |
| `costing` | Ước tính chi phí, dự phòng, phần vượt ngân sách | FL-13 |
| `place` | Dữ liệu 6 điểm đến, giờ mở cửa, thời lượng, giá, liên kết nhà cung cấp, lệnh `validate`/`load` | FL-10, 11, 12, 30, 35 |
| `routing` | Tuyến, thời gian, khoảng cách, thứ tự điểm đến | FL-09, 17, 18 |
| `itinerary` | Lưu, mở lại, chỉnh sửa thủ công | FL-15, 16 |
| `web` | Trang xác minh email, đặt lại mật khẩu, xoá tài khoản, chính sách | FL-03, 34 |
| `integrations` | Adapter duy nhất tới dịch vụ ngoài | — |

```mermaid
flowchart LR
  App[afp-app Android] -->|HTTPS /api/app/v1| API
  Browser[Trình duyệt] -->|/api/web/v1| API
  subgraph Backend[afp-backend: một image]
    API[api] --> account & trip & planner & itinerary & web
    planner --> place & routing & costing
    Worker[worker] --> planner
    API -. job .-> Q[(bảng job Postgres)]
    Q --> Worker
  end
  account & planner & place & routing & web --> INT[integrations: interface + thật/mock]
  INT --> Firebase[Firebase Auth] & AI[Nhà cung cấp AI] & GRoutes[Google Routes] & Mail[Dịch vụ email]
  Backend --> PG[(PostgreSQL + PostGIS)]
```

Luật lớp (rule 03): chỉ `integrations/` gọi dịch vụ ngoài; logic quyết định (kiểm ràng buộc, chi phí, xếp hạng, xếp giờ) là hàm thuần; AI chỉ chọn từ dữ liệu đã cấp; module không đọc thẳng bảng của module khác; controller không chứa nghiệp vụ.

## 3. Luồng chính: tạo lịch trình

Nguồn: E03 Decision §1, §4–5; `_conventions.md` §6 (`202` + `jobId`).

```mermaid
sequenceDiagram
  participant A as App
  participant API as api
  participant Q as bảng job
  participant W as worker
  participant P as place/routing
  participant M as PlannerModel (AI)
  A->>API: POST tạo lịch trình + Idempotency-Key
  API->>API: kiểm đầu vào (F-GD1-11, 12); mỗi chuyến tối đa 1 job đang chạy
  API->>Q: tạo job (cùng giao dịch với chuyến đi)
  API-->>A: 202 { jobId }
  loop mỗi 2 giây
    A->>API: GET trạng thái job
  end
  Q->>W: nhận job
  W->>P: lấy ứng viên (PostGIS, chỉ địa điểm có toạ độ)
  W->>M: ID + thuộc tính tối thiểu → structured output
  M-->>W: ngày → buổi → danh sách ID
  W->>W: kiểm schema; loại ID ngoài danh sách
  W->>P: thời gian chặng (Routes, cache)
  W->>W: bộ xếp giờ tất định → bộ kiểm → [sửa 1 lần nếu vi phạm]
  W->>W: chi phí → xếp hạng → tối đa 3 phương án
  W->>API: lưu phương án chờ chọn + generation_run
  A->>API: GET job → COMPLETED
```

Điểm chốt và điểm còn mở:

- Ba phương án sinh song song theo ba hướng, hoặc một lần gọi trả ba: chọn theo kết quả spike chọn nhà cung cấp (E03 §2).
- Thời gian chờ **đề xuất, chưa chốt (OQ-22)**: 25 giây mỗi lần gọi AI, thử lại 1 lần, 55 giây cho cả job.
- Không có phương án hợp lệ: trả đúng 1 phương án thay thế (ít vi phạm giờ mở cửa nhất, rồi ít trùng giờ nhất) kèm danh sách vi phạm (F-GD1-17, `AT-RISK`).
- Lỗi AI: báo lỗi, giữ lịch trình đã lưu; **không** có đường lui bằng heuristic không-AI ở GĐ1 (E03).
- Trạng thái job `[docx]` `[ĐX]`: `queued`, `running`, `completed`, `partial` (ít hơn 3 phương án hoặc dùng thay thế), `failed`. Khi backend khởi động lại, job đang chạy phải được nhận lại hoặc đánh dấu lỗi. Hành vi cụ thể chốt trong `itinerary-api.md`.
- Chỉ phương án người dùng chọn mới thành lịch trình (BRULE-ATP-18).

## 4. Data model ⏳

Danh sách thực thể mức khái niệm, **chốt khi viết task**. Mọi bảng dữ liệu người dùng có khoá ngoại về `account.id` với `ON DELETE CASCADE` (E02 §6).

| Nhóm | Thực thể | Ghi chú |
|---|---|---|
| Tài khoản | `account` (`firebaseUid`, trạng thái xác minh, `sessionsValidAfter`, bộ đếm sai + khoá đến), `consent` (phiên bản điều khoản, thời điểm), `user_profile`, `deletion_request`, `deletion_log` (mã băm, không PII, ≤30 ngày) | E06 |
| Chuyến đi | `trip`, `trip_destination` (có thứ tự), `destination` (6 bản ghi) | `trip.version` cho khoá lạc quan, lệch ⇒ 409 (AC-F28.9) |
| Sinh lịch trình | `plan_job` (bảng job), `itinerary_option` (chờ chọn), `generation_run` (version prompt, mã mô hình ghim, ID ứng viên, đầu ra thô, vi phạm, độ trễ từng bước) | `generation_run` xoá cùng tài khoản, ≤30 ngày (E03 §3) |
| Lịch trình | `itinerary`, `itinerary_day`, `activity` (giờ bắt đầu/kết thúc `NULL` nếu chưa xếp giờ, cờ cố định), `leg` (mode, `durationMin`, `distanceM`, `polyline`, `source`, `isEstimate`) | Thiếu dữ liệu = `NULL` + trạng thái, không dùng 0 |
| Địa điểm | `place` (toạ độ `geography`), `place_opening_hours` (nhiều ca), `place_closure`, `place_field_source` (nguồn, URL, thời điểm, người nhập/xác minh), `intercity_leg` | E04 §3 |
| Vận hành | `route_cache`, `idempotency_key` (giữ 24 giờ), `rate_limit_counter` (Postgres, theo tài khoản và IP), `ai_report` (F-GD1-40) | `[ĐX]` `ai_report` chưa có trong ADR, tên thực thể tạm |

Quy tắc dữ liệu cắt ngang: truy vấn dữ liệu người dùng luôn lọc theo `account.id` lấy từ token ở tầng repository (R-03); giờ lưu `Asia/Ho_Chi_Minh`, thời điểm lưu UTC.

Cảnh báo `[docx]` `[ĐX]` (mã dùng chung giữa backend và app, **phải đưa vào contract trước khi dùng**): `MISSING_TRAVELERS`, `MISSING_OPENING_HOURS`, `MISSING_VISIT_DURATION`, `MISSING_PRICE`, `TRAVEL_TIME_UNKNOWN`, `OVER_BUDGET`, `FALLBACK_PLAN`. Quy ước repo là enum snake_case (`_conventions.md` §4), nên mã thực tế có thể là dạng thường.

## 5. Tích hợp ngoài (mock-first, ADR-E07)

Chọn bằng biến môi trường theo từng dịch vụ. dev và CI: tất cả `mock` (trừ danh tính dùng Firebase Auth Emulator hoặc mock); staging: `real`, bật `mock` từng dịch vụ khi QA cần; prod: `real`, **khởi động thất bại nếu có dịch vụ nào là** `mock`.

| Dịch vụ | Adapter | Bản thật | Mock (magic value) | Bật thật bằng |
|---|---|---|---|---|
| AI sinh phương án | `PlannerModel` | ⏳ chọn sau spike | Đọc kịch bản từ `evals/fixtures/`; magic value: sai schema, hết thời gian, không có phương án hợp lệ — ⏳ đối chiếu `itinerary-api.md` §5 | `INTEGRATION_AI=real` |
| Dữ liệu địa điểm | `PlaceSource` | ⏳ spike điều khoản (E04) | ⏳ đối chiếu `place-api.md` §5 | `INTEGRATION_PLACES=real` |
| Tuyến đường | `RouteProvider` | Google Routes API | Cặp địa điểm đặc biệt ⇒ không có tuyến — ⏳ đối chiếu `route-api.md` §5 | `INTEGRATION_ROUTES=real` |
| Email | `Mailer` | ⏳ dịch vụ chưa chọn (hạn trước khi dựng khung gửi thư) | Email có hậu tố đặc biệt ⇒ gửi lỗi — ⏳ đối chiếu `account-api.md` §5 | `INTEGRATION_MAIL=real` |
| Danh tính | `IdentityProvider` | Firebase Admin SDK | Token `mock:user-a`, `mock:user-b`, `mock:google-new`, `mock:expired`… (PRD hệ, INT-05) | `INTEGRATION_IDENTITY=real` |

Mock chỉ có tác dụng khi dịch vụ đó là `mock`. PR đổi contract phải cập nhật mock và magic value cùng PR. Dịch vụ chưa `real` trên staging vào cuối nhóm Luồng AI ghi `BLOCKERS.md`.

## 6. ADR-BE

Chưa có quyết định riêng của backend. Các mục sau là **ứng viên** để Backend TL cân nhắc ghi ADR-BE khi scaffold:

| ADR | Quyết định (đề xuất) | Status |
|---|---|---|
| ADR-BE-01 | Đổi ngôn ngữ/framework backend từ NestJS (E02) sang Java + Spring Boot vì team quen Java; kèm ORM, migration, hàng đợi job. **Ưu tiên cao: cần chốt trước khi dựng scaffold** để rule 02/03/04/05 và `foundation` không dựng sai stack. Nếu E02 được sửa trực tiếp trước khi `Accepted` thì không cần ADR-BE riêng | ⏳ chưa mở |
| ADR-BE-02 | Mã cảnh báo và trạng thái job dùng chung backend–app (xem §3, §4) | ⏳ chưa mở |
| ADR-BE-03 | Cách xử lý job đang chạy khi backend khởi động lại | ⏳ chưa mở |

## 7. Cascade dependencies

| Contract | Provider | Consumer | Tình trạng |
|---|---|---|---|
| `_conventions.md` | afp-backend | afp-app | `signed` v0.1; §2 còn `⏳ quyết-định-tạm`, bỏ nhãn khi E02 `Accepted` (bump v0.2 + `CASC-E`) |
| `account-api.md` | afp-backend | afp-app, web | `signed` v0.1; đối chiếu lại với E06 khi Accepted |
| `trip-api.md`, `place-api.md`, `route-api.md`, `itinerary-api.md` | afp-backend | afp-app | `signed` v0.1; `itinerary-api.md` chốt tham số job và mock sau E03 |
| `web-account-deletion.md` | afp-backend | web | `signed` v0.1 |

Đổi contract = bump version + changelog + `CASC-E`; hệ bị ảnh hưởng ACK trong 24 giờ, thay đổi breaking ACK trước khi merge.

## 8. Môi trường và triển khai ⏳

Theo E10 §1 (E10 vẫn `Proposed`).

| Môi trường | Backend | Dịch vụ ngoài | Dữ liệu |
|---|---|---|---|
| dev | Máy dev: Docker Compose (Postgres + PostGIS) + Firebase Auth Emulator | `mock` | Giả + dữ liệu địa điểm mẫu |
| staging | Cloud Run + Cloud SQL, dự án Google Cloud riêng | `real` (khoá staging) | 6 điểm đến, tài khoản thử, đo p95 (OQ-15) |
| prod | Cloud Run + Cloud SQL, dự án riêng | `real`, không `mock` | Người dùng thật, không sao ra môi trường khác |

- `api` tự co giãn; `worker` luôn có ≥1 instance và CPU luôn cấp (E02 §4). `[ĐX]` Với JVM, `api` nên đặt ≥1 instance tối thiểu để tránh cold start chậm; đo ở spike nhóm Nền và ghi cấu hình bộ nhớ vào ADR.
- Pipeline: PR → lint, kiểm kiểu, unit, integration, eval tất định, build image; merge `main` → migration staging → deploy staging; tag `be-vX.Y.Z` → duyệt tay → migration prod → deploy prod (E10 §3).
- Sao lưu: Cloud SQL hằng ngày, giữ 7 bản + khôi phục theo thời điểm 7 ngày (**đề xuất**, chốt cùng RPO/RTO ở OQ-16). Khi khôi phục phải chạy lại danh sách xoá từ `deletion_log`.
- Vùng dữ liệu: Singapore. ⏳ Phụ thuộc kết luận về lưu dữ liệu trong nước (Q-19 và OQ mới ở E02); nếu bắt buộc, chuyển đám mây đặt trong nước bằng ADR mới, mã nguồn không đổi vì chạy container.
- Nơi đặt trang web xoá tài khoản và chính sách: dịch vụ `api` (surface `web`); tên miền chính thức ⏳ OQ mới (E06).

## 9. Câu hỏi mở chặn bản nháp này

1. **Đổi stack sang Java** (E02): team quen Java (xác nhận trong phiên làm việc). Cần: sửa E02 (hoặc ADR-BE-01), rule 02 (ghim Java và Spring Boot), rule 03 (cây thư mục Java/Spring thay NestJS), rule 05 (lệnh Maven hoặc Gradle, Flyway, eval) và cập nhật `ONBOARDING-GUIDE.md` nếu có nhắc NestJS. Còn mở: Maven hay Gradle, phiên bản Java và Spring Boot cụ thể, thư viện job (bảng tự viết hay JobRunr/db-scheduler), và xác nhận người quyết E02 là Bình (P2) đồng ý.
2. **Nhà cung cấp AI** (E03, OQ-01 đề nghị dời hạn sang sau spike): quyết sau spike chọn nhà cung cấp.
3. **Lưu dữ liệu trong nước** (E02, Q-19): ảnh hưởng hạ tầng, nhà cung cấp AI và email.
4. **OQ-22** (timeout AI, số lần thử lại), **OQ-15** (cách đo p95), **OQ-16** (RPO/RTO, ngưỡng tải), **OQ-27** (thời gian nhà cung cấp lưu dữ liệu).
5. Dịch vụ email và tên miền gửi thư (hạn trước khi dựng khung gửi thư).
