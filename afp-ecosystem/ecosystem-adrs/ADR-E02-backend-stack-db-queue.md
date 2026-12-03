# ADR-E02: Stack máy chủ, cơ sở dữ liệu, hàng đợi job, hạ tầng triển khai và scheme API

**Status**: Accepted (Sang duyệt 26/10/2026) · **Scope**: afp-backend · `travel-backend` · `api-contracts/_conventions.md` §2, §6 · trang web xoá tài khoản + chính sách · Data safety
**Người quyết**: Sang (`00-authority.md`) · **Đối trọng**: Thanh Bình (Backend TL) + agent `Backend Architect` · **Chặn**: mọi TASK afp-backend · `_conventions.md` §2 (đang `⏳ quyết-định-tạm`) · F-GD1-09, 36 (nhóm Nền)

> Soạn 24/10/2026 · sửa 25/10/2026: đổi kiến trúc từ TypeScript/NestJS sang **Java + Spring Boot** (DECISIONS 25/10 · ESC-001). Sửa tại chỗ vì ADR còn `Proposed`. Phần CSDL, hạ tầng, scheme API, quy tắc dữ liệu và sao lưu giữ nguyên. Liên quan: ADR-E03 (AI), E04 (dữ liệu địa điểm), E06 (xác thực), E07 (mock-first), E09 (quan sát), E10 (môi trường, CI/CD).

> Sửa 26/10/2026 (Sang chốt, theo `AI_Travel_Planner_TechStack_v1.1.docx`): job tạo lịch trình chạy bằng thread pool trong cùng tiến trình + bảng `plan_jobs` trong Postgres, **bỏ vai `worker` riêng và cơ chế `SKIP LOCKED`/ShedLock**; hạ tầng VPS + Docker Compose (Decision 4). Sửa tại chỗ vì ADR còn `Proposed`.

## Context

- Backend sở hữu tài khoản, chuyến đi, lập lịch, xếp hạng, chi phí, dữ liệu địa điểm, xoá dữ liệu và **trang web** xoá tài khoản + chính sách (`ECOSYSTEM-PRD.md` §1–2; DECISIONS 23/10/2026 "trang web xoá tài khoản thuộc lane backend").
- Tạo lịch trình p95 < 60 giây (NFR-ATP-11), thao tác thường p95 < 2 giây (NFR-ATP-10), sẵn sàng ≥99,5%/tháng sau khi công khai (NFR-ATP-12). Thao tác chạy lâu mặc định `202` + `jobId` (`_conventions.md` §6).
- Tính hợp lệ phương án do **bộ kiểm tất định** của Backend quyết (R-06; rule `07-ai-project.md`); dữ liệu địa điểm có toạ độ, giờ mở cửa nhiều ca, thời lượng có thể thiếu (PRD-GD1 §9; `_conventions.md` §4 "không dùng 0 thay cho không biết").
- Gửi lại không tạo bản trùng (R-04, NFR-GD1-06); sửa từ hai thiết bị báo xung đột, không ghi đè (OQ-25, AC-F28.9). Mỗi người chỉ thấy dữ liệu của mình (R-03, NFR-GD1-03).
- Xoá tài khoản: dữ liệu đang dùng xoá ngay; **bản sao lưu và nhật ký xoá trong tối đa 30 ngày** (NFR-GD1-05, Q-25 đóng 23/10/2026, BRULE-ATP-42); không khôi phục theo yêu cầu (OQ-11). Xoá qua web xử lý tay ≤7 ngày (DECISIONS v1.3, AC-F09.5).
- RPO/RTO, audit trail, giới hạn tải còn mở (OQ-16 → NFR-GD1-04, 07, 08).
- Đường dẫn `/api/{surface}/v1/{domain}/{resource}` đang là quyết định tạm, chờ ADR này (`_conventions.md` §2).
- Team 4 người + agent AI; backend gồm Thanh Bình (TL) và Bích Là (AI, dữ liệu) (`docs/specflow/ROLES-AND-AGENTS.md`). **Team backend quen Java**; repo `travel-backend` đã có khung Spring Boot 3.5.6 + Gradle (ESC-001). Nhóm Nền: scaffold 2 hệ chạy.

## Options

**Kiến trúc và ngôn ngữ**

| Tiêu chí | A. Modular monolith Java + Spring Boot (API + worker cùng mã) | A2. Modular monolith TypeScript + NestJS | B. Microservices | C. Serverless + kho tài liệu (Firestore) |
|---|---|---|---|---|
| Đáp ứng FL/NFR | Đủ: module = package theo rule 03; job dài chạy nền trong cùng tiến trình; Hibernate Spatial cho PostGIS | Đủ | Đủ nhưng thừa | Job dài, truy vấn không gian, bộ kiểm phức tạp khó; giới hạn thời gian hàm |
| Kịp lịch GĐ1 | Kịp — team quen, khung đã có | Phải học lại stack, bỏ khung đã dựng | Không kịp với 2 người backend | Nhanh lúc đầu, chậm ở pipeline AI |
| Team đã quen | **Có** (Java) | Chưa xác nhận | — | — |
| Rủi ro khoá nhà cung cấp | Thấp — container chạy được ở nhiều nơi | Thấp | Thấp | Cao |
| Quyền riêng tư / Data safety | Một kho dữ liệu, xoá theo một khoá tài khoản | Như A | Dữ liệu rải nhiều kho, xoá khó | Thêm một bên xử lý |
| Điểm yếu | JVM khởi động chậm hơn Node khi Cloud Run co về 0 | — | — | — |

**Hàng đợi job**

| Tiêu chí | A. Bảng job tự viết trên Postgres (`SELECT … FOR UPDATE SKIP LOCKED`) | B. JobRunr (lưu job trên Postgres) | C. Redis + hàng đợi | D. Cloud Tasks / Pub/Sub |
|---|---|---|---|---|
| Đáp ứng | Đủ cho tải GĐ1; ghi job cùng giao dịch với chuyến đi; bảng job chính là nơi trả trạng thái cho `jobId` | Đủ; có dashboard, thử lại sẵn | Đủ, thông lượng cao hơn | Đủ; đẩy HTTP vào worker |
| Thành phần thêm | Không — chỉ một bảng + vài chục dòng mã | Một thư viện (LGPL cho bản mở) | Thêm Redis phải vận hành, sao lưu | Thêm dịch vụ đám mây, khoá nền tảng |
| Ràng buộc AC-F14.6 (≤1 job/chuyến đi) | Unique index một phần ở CSDL | Phải tự kiểm thêm | Phải tự kiểm thêm | Phải tự kiểm thêm |

**Hạ tầng triển khai**

| Tiêu chí | A. Google Cloud: Cloud Run + Cloud SQL PostgreSQL (PostGIS) | B. Một VPS + Docker Compose | C. PaaS khác (Render, Railway, Fly…) | D. Đám mây đặt tại Việt Nam |
|---|---|---|---|---|
| 99,5%/tháng | Dịch vụ quản lý, tự khởi động lại, sao lưu tự động | Tự lo HA, sao lưu, vá OS | Tuỳ nhà cung cấp | Tuỳ nhà cung cấp |
| Chung nền với Firebase (ADR-E06, E09) | Cùng dự án Google ⇒ IAM, bí mật một chỗ | Không | Không | Không |
| Vùng dữ liệu | Gần nhất là Singapore (`asia-southeast1`) — dữ liệu ra nước ngoài | Tuỳ chọn | Tuỳ chọn | Trong nước |
| Thử nhanh | Deploy image mẫu lên Cloud Run staging | — | — | — |

## Decision

1. **Kiến trúc A — modular monolith Java + Spring Boot.** **Java 21 LTS**, **Spring Boot 3.5.x** (khung hiện có 3.5.6), build **Gradle** (wrapper đã có trong repo). Module = package `com.aitravelplanner.<module>` theo rule 03 backend: `account`, `trip`, `planner`, `costing`, `place`, `routing`, `itinerary`, `web`, `integrations`. Ranh giới module kiểm bằng test kiến trúc (ArchUnit). Đổi adapter thật/mock theo ADR-E07 bằng Spring profile + bean điều kiện. Validation request bằng **Bean Validation** (`spring-boot-starter-validation`); đầu ra AI parse vào `record` Java bằng Jackson, kiểm schema trước khi dùng (thay Zod ở ADR-E03 §Decision 4). Một jar, một tiến trình, hai nhóm việc:
   - HTTP: surface `app` và `web` (trang web dựng phía máy chủ bằng Thymeleaf, HTML tối giản, tiếng Việt — F-GD1-09, 36; trang xác minh email và đặt lại mật khẩu — AC-F02.7, AC-F05.6).
   - Việc nền chạy trong cùng tiến trình qua `ThreadPoolTaskExecutor` và `@Scheduled`: job tạo lịch trình, gửi email, việc định kỳ (hết hạn yêu cầu xoá qua web, dọn phương án chờ chọn, dọn bản ghi khoá idempotency). Cách tách thành vai `worker` riêng chỉ xét lại khi chạy ≥2 instance (mục Revisit).
2. **CSDL: PostgreSQL 16+ với PostGIS**, truy cập bằng **Spring Data JPA / Hibernate + Hibernate Spatial** (JTS) cho kiểu `geometry`/`geography`. Migration **Flyway**, forward-only; Hibernate chỉ `validate`, **không** tự sinh hay sửa schema (`ddl-auto: update` bị cấm). ID UUIDv7 sinh ở ứng dụng (`_conventions.md` §4; thư viện chốt ở rule 02). Tiền VND là số nguyên `long`. Dữ liệu thiếu lưu `NULL` + cột trạng thái, không lưu 0.
3. **Job nền — thread pool trong tiến trình + bảng `plan_jobs` trong Postgres** (theo doc v1.1, mục 5.6; không message broker, không Redis). API ghi job `queued` cùng giao dịch với chuyến đi rồi giao cho `ThreadPoolTaskExecutor`; trạng thái `queued → running → done | failed` (doc v1.1 còn `partial` cho ít hơn 3 phương án hoặc dùng fallback) lưu bền để mở lại thấy được (AC-F14.8) và để trả trạng thái cho `jobId`. Unique index một phần trên `trip_id` khi trạng thái `queued`/`running` ⇒ một chuyến đi tối đa một job tạo lịch trình đang chạy (AC-F14.6). Việc định kỳ dùng `@Scheduled`; chỉ một instance nên không cần ShedLock. Khi backend khởi động lại, job đang `running` được đánh dấu `failed` và client được tạo lại (doc v1.1); chi tiết ở ADR-BE-03.
4. **Hạ tầng B — một VPS + Docker Compose** (Sang chốt 26/10/2026, thay cho A — Google Cloud). **Sửa 03/12/2026 (DECISIONS 03/12, Sang đồng ý): riêng staging chạy trên Railway** (một dịch vụ backend dựng từ `Dockerfile` + một dịch vụ `postgis/postgis:16-3.4` có volume; chi tiết TASK-022). **GĐ1 không dựng prod** (Bình chốt 03/12/2026, chờ Sang duyệt): không phát hành cửa hàng (CR-001), người thử cài APK qua Firebase App Distribution trỏ vào staging; phần VPS còn lại của mục này chỉ áp khi sau này cần prod. Compose chạy reverse proxy HTTPS, `api` (một service Spring Boot, đã gồm job nền), PostgreSQL + PostGIS có volume, và sao lưu `pg_dump` định kỳ. Secret qua biến môi trường/file `.env` không commit. Nhà cung cấp VPS **chưa chọn**; vị trí đặt máy chủ **tự do chọn** (Sang chốt 26/10/2026: không bị ràng buộc phải lưu dữ liệu trong nước), nên ưu tiên vùng có độ trễ thấp tới người dùng Việt Nam (ví dụ Singapore hoặc Việt Nam). **Lộ trình:** chuyển sang Google Cloud (A: Cloud Run + Cloud SQL, vùng `asia-southeast1`) sau, bằng ADR mới khi cần. Để chuyển nhẹ, giữ từ đầu: mọi cấu hình đọc từ biến môi trường; app không ghi file ra đĩa local; có `/healthz`; build thành image; base URL theo môi trường (ADR-E10). Bảng job và bộ đếm giới hạn tần suất nằm trong Postgres; khi chạy nhiều instance trên Cloud Run thì cần tách việc nền (xem Revisit).
5. **Scheme API:** REST + JSON. **Chốt** đường dẫn `/api/{surface}/v1/{domain}/{resource}` (`surface` ∈ `app`, `web`), `/internal/**`, `/healthz` đúng như `_conventions.md` §2; envelope §3; tạo lịch trình `202` + `jobId` + hỏi trạng thái định kỳ (§6, tham số ở ADR-E03). springdoc OpenAPI chỉ để đối chiếu; nguồn chính vẫn là `afp-ecosystem/api-contracts/`.
6. **Quy tắc dữ liệu cắt ngang:**
   - Mọi bảng dữ liệu người dùng có khoá ngoại về `account.id`, `ON DELETE CASCADE`; test tự động đối chiếu danh sách bảng sau khi xoá (AC-F08.1, AC-F09.1).
   - Truy vấn dữ liệu người dùng luôn lọc theo `account.id` lấy từ token, kiểm ở tầng repository (R-03).
   - `Idempotency-Key`: bảng lưu khoá + tài khoản + băm request + response, giữ 24 giờ (R-04).
   - Sửa lịch trình: khoá lạc quan bằng cột `version` (`@Version`); lệch ⇒ HTTP 409 + mã lỗi xung đột (AC-F28.9).
   - Giới hạn tần suất: bộ đếm trong Postgres theo tài khoản và theo IP (không đếm trong bộ nhớ để về sau chạy nhiều instance trên Cloud Run vẫn đúng); ngưỡng chờ OQ-16.
7. **Sao lưu và giữ dữ liệu:** trên VPS, `pg_dump` tự động hằng ngày, **giữ 7 bản**, lưu bản sao ở nơi khác VPS (đề xuất); không có khôi phục theo thời điểm (muốn có thì thêm lưu trữ WAL, chốt cùng RPO/RTO ở OQ-16) ⇒ dữ liệu đã xoá rời khỏi sao lưu ≤8 ngày (trong hạn 30 ngày của NFR-GD1-05). Khi chuyển sang Cloud SQL: sao lưu tự động hằng ngày giữ 7 bản + khôi phục theo thời điểm 7 ngày. Nhật ký xoá (mã băm tài khoản, thời điểm, không PII) giữ ≤30 ngày; khi khôi phục từ sao lưu phải chạy lại danh sách xoá từ nhật ký này. Log ứng dụng giữ 30 ngày (ADR-E09). Con số 7 ngày là **đề xuất**, chốt cùng RPO/RTO ở OQ-16.
8. **Thư viện trong khung `travel-backend`** (hard rule #5 — mọi thư viện cần ADR; DECISIONS 25/10 Q10, Q18):

   | Nhóm | Thư viện | Lý do |
   |---|---|---|
   | Giữ | `spring-boot-starter-web`, `-validation`, `-data-jpa`, `-security`, driver `postgresql`, `springdoc-openapi`, Lombok, `spring-ai-bom` (chỉ quản lý phiên bản) | Nền của Decision 1, 2, 5 |
   | Giữ | `firebase-admin` | Danh tính theo ADR-E06 A' (tạo user, kiểm ID token, sinh liên kết, xoá user). **Không** dùng Firebase Cloud Messaging tới khi FL-29 vào GĐ2 |
   | Thêm | Flyway (`flyway-core`, `flyway-database-postgresql`), `hibernate-spatial`, `spring-boot-starter-thymeleaf`, `spring-boot-starter-actuator` (map `/healthz`) + Micrometer, ArchUnit + Testcontainers (test), plugin JaCoCo | Decision 1–3, CI (DECISIONS 25/10 Q6) |
   | Gỡ | `spring-boot-starter-websocket` | FL-21 chatbot thuộc GĐ2; tạo lịch trình đã dùng `202` + `jobId` |
   | Gỡ | `spring-ai-starter-vector-store-pgvector`, `-model-google-genai-embedding`, `spring-ai-pdf-document-reader` + cấu hình `vectorstore` | Không FL/ADR nào cần tìm kiếm ngữ nghĩa; ADR-E03: AI chỉ chọn ID từ danh sách Backend đưa |
   | Gỡ tạm | `spring-ai-starter-model-google-genai` + cấu hình `ai.google` | Chưa chọn nhà cung cấp AI; spike ADR-E03 thêm lại starter của nhà cung cấp thắng, chỉ dùng trong `integrations/ai` sau adapter `PlannerModel` |
   | Gỡ | `google-maps-services` | ADR-E05 (sửa 26/10/2026) chọn Mapbox: gọi REST Mapbox bằng HTTP client của Spring, không thêm thư viện |

   Thư viện email (E06 §2) và lưu trữ tệp (`app.storage` trong cấu hình hiện có — chưa FL nào cần ở GĐ1) thêm khi ADR liên quan `Accepted`.

Spike ≤4h (nhóm Nền, trước Accepted): trên khung `travel-backend` — Flyway tạo bảng có cột PostGIS, một truy vấn bán kính qua Hibernate Spatial, một job đi hết vòng `queued → done` bằng thread pool, `/healthz`, và `docker compose up` chạy được `api` + Postgres/PostGIS trên một VPS. Đo thời gian khởi động nguội trên Cloud Run để dành cho lúc chuyển sang Google Cloud.

## Consequences

- Tốt: team viết bằng ngôn ngữ đã quen, giữ được khung đã dựng; một repo, một image, một CSDL ⇒ ít thành phần nhất cho 2 người backend; job dài tách khỏi API nên NFR-ATP-10 không bị kéo theo NFR-ATP-11; xoá dữ liệu theo một khoá tài khoản.
- Tốt: Postgres vừa là kho quan hệ, không gian, hàng đợi, bộ đếm giới hạn ⇒ sao lưu một chỗ, khớp chu kỳ xoá Q-25.
- Phải chấp nhận: team tự lo vận hành VPS (vá OS, HTTPS, khởi động lại, sao lưu, chuyển dự phòng); một VPS là một điểm lỗi, mục tiêu 99,5%/tháng (NFR-ATP-12) khó đảm bảo bằng một máy ⇒ xem lại trước khi công khai, là lý do chính để chuyển sang Google Cloud sau. Không tự co giãn.
- Phải chấp nhận (khi chuyển sang Cloud Run): JVM khởi động nguội vài giây khi co `api` về 0 ⇒ yêu cầu đầu tiên có thể vượt 2 giây; đặt `api` tối thiểu 1 instance nếu số đo vượt NFR-ATP-10.
- Phải chấp nhận: tự lo thử lại, timeout, job treo (ADR-BE-03); số job chạy song song bị giới hạn bởi thread pool của một tiến trình — đủ cho GĐ1, xem lại khi tải tăng.
- Phải chấp nhận: khởi động lại backend làm mất job đang chạy (đánh dấu `failed`, client tạo lại); việc nền chung tiến trình với API nên job nặng có thể tranh CPU với request thường (đo ở NFR-ATP-10).
- Phải chấp nhận: vùng dữ liệu theo nơi đặt VPS, chọn tự do (Sang chốt 26/10/2026). Nếu sau này chuyển sang Google Cloud thì dữ liệu ở Singapore. Tài khoản người dùng vẫn nằm trên Firebase Auth (hạ tầng Google); Sang xác nhận điều này không vướng ràng buộc dữ liệu trong nước.

| Hệ / mục | Hệ quả |
|---|---|
| Backend | Điền rule 02 (Java 21, Spring Boot 3.5.x, Gradle, Flyway, thư viện ở Decision 8), 03 (cây package Java thay NestJS), 04 (hiện thực quy ước), 05 (lệnh `./gradlew` build/test/bootRun, Flyway, eval); `architecture.md` §1 (bỏ ghi chú "Lệch ADR-E02"), §6 (ADR-BE-01 không cần mở), §9 mục 1; `PRD.md` chỗ còn nhắc pg-boss, Zod |
| ADR-E03 | §Decision 4 "kiểm schema bằng Zod" ⇒ Jackson + record; tiêu chí L4 "SDK từ Node.js/TypeScript" ⇒ "SDK hoặc REST dùng được từ Java" |
| `travel-backend` | Task khung backend (DECISIONS 25/10 Q18): sửa `build.gradle` theo Decision 8; `ddl-auto: validate`; bỏ cấu hình `vectorstore`, `ai.google`, `google-maps`, `storage`; `docker-compose.yml` đổi ảnh Postgres sang ảnh có PostGIS |
| App | Không đổi; dùng base URL theo môi trường (ADR-E10) |
| Contract | Bỏ nhãn `⏳ quyết-định-tạm` ở `_conventions.md` §2 (Backend TL làm, bump v0.2 + `CASC-E`, consumer ACK) — ADR này **không** sửa contract |
| Data safety | Nơi lưu: VPS (nhà cung cấp chưa chọn; vị trí tự do chọn); mã hoá khi truyền (NFR-GD1-10, HTTPS qua reverse proxy, cần cấu hình chứng chỉ); xoá theo yêu cầu |

- Việc phát sinh: task `foundation` khung backend (chạy thử trọn vòng WORKFLOW §7) + môi trường staging; cập nhật rule 02/03/04/05 backend cùng PR với ADR khi Accepted; DECISIONS một dòng; đóng ESC-001.

## Câu hỏi mở

- **Hoãn chốt hosting (Sang, 26/10/2026):** nhà cung cấp VPS, tên miền, dịch vụ kiểm uptime và lưu trữ WAL chốt **sau** khi test local xong (chạy app bằng Gradle, Postgres/PostGIS + Mailpit + Firebase Auth Emulator trong Docker Compose).
- OQ-16 (mở): RPO/RTO, audit trail, ngưỡng giới hạn tải — ADR này chỉ đề xuất mức sao lưu.
- Q-19 (mở, nhưng **không còn chặn** việc chọn vị trí VPS — Sang chốt 26/10/2026): nghị định hướng dẫn Luật 91/2025/QH15 — có thể đặt điều kiện cho chuyển dữ liệu cá nhân ra nước ngoài. Chỉ theo dõi; nếu sau này có điều kiện bắt buộc thì mở ADR mới.
- **Cần OQ mới:** dự án có thuộc diện phải lưu dữ liệu người dùng tại Việt Nam (Luật An ninh mạng 2018 và văn bản hướng dẫn) và phải lập hồ sơ chuyển dữ liệu ra nước ngoài (Luật 91/2025/QH15) khi máy chủ, nhà cung cấp AI đặt ngoài Việt Nam không? Chặn: điều kiện ở Decision mục 4; ảnh hưởng ADR-E03, E06, E09. Chủ đề xuất: Sang, hạn trước khi nộp production.

## Revisit khi

- Kết luận pháp lý yêu cầu dữ liệu ở Việt Nam ⇒ phương án D.
- Thread pool trong tiến trình làm p95 tạo lịch trình vượt ngưỡng khi đo ở nhóm Hoàn thiện (NFR-ATP-11), cần chạy ≥2 instance (ví dụ lên Cloud Run), hoặc tự lo thử lại/job treo tốn công hơn dự kiến ⇒ tách vai `worker` nhận việc bằng `SKIP LOCKED` (phương án A) hoặc chuyển JobRunr (phương án B).
- Khởi động nguội của JVM làm p95 vượt NFR-ATP-10 kể cả khi giữ 1 instance ⇒ xem CDS/AOT hoặc native image.
- GĐ2/GĐ3 thêm chatbot, thông báo đẩy, lưu ảnh (FL-21, 25, 29) — đánh giá lại WebSocket, FCM, lưu trữ tệp.
