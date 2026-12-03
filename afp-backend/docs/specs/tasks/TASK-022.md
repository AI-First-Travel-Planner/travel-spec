# TASK-022: Dựng staging backend trên Railway
**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~5h (code ~3h · dựng Railway và chạy thử ~2h) · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: DECISIONS 03/12/2026 (Railway cho staging) · ADR-E02 Decision 4, ADR-E10 §1, §3 sửa cùng PR spec của phiếu này
**Parallel**: yes — §12 rời hoàn toàn mọi task nhóm Nền (đã kiểm bằng task-collision.sh 03/12/2026); không code Java

> Viết 03/12/2026. Thay cho staging "VPS + Docker Compose" của ADR-E02 Decision 4 và ADR-E10 §1, §3 (sửa cùng PR). **GĐ1 không dựng prod** (Bình chốt 03/12/2026): staging là môi trường duy nhất người thử dùng.

## 1. Mục đích & Phạm vi
Có một backend staging chạy liên tục, HTTPS, để bản APK `staging` cài qua Firebase App Distribution gọi được (ADR-E10 §7, CR-001). Deploy tự động khi merge `main`.

**In-scope:**
- `Dockerfile` (build nhiều tầng, chạy JRE 21, không chạy bằng root) và `.dockerignore`.
- Nạp khoá Firebase Admin từ biến môi trường (Railway không gắn file như VPS) mà không đổi code Java.
- Cấu hình Railway trong repo (`railway.json`): build bằng `Dockerfile`, health check `/healthz`.
- Hướng dẫn dựng staging (`docs/deploy/staging-railway.md`): dịch vụ Postgres + PostGIS, biến môi trường, tên miền, cách rollback.
- Ghi lượt deploy đầu tiên vào `docs/progress/DEPLOYS.md`; chạy bộ Postman có sẵn lên staging.

**Out-of-scope:**
- Prod: GĐ1 không dựng (DECISIONS 03/12/2026).
- Sao lưu tự động staging (ADR-E02 Decision 7 viết cho VPS) — §11.
- Dữ liệu địa điểm thật trên staging → TASK-021 sau khi nạp Hà Nội.
- Tên miền riêng; dịch vụ email thật (ADR-E06 chưa chốt).
- Pipeline app (ADR-E10 §4) và dự án Firebase staging phía App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-37 (kênh thử, sau CR-001) · F-GD1-34 (AC-F34.4 "dữ liệu mẫu trên staging") | |
| BRD | NFR-ATP-03 (không log token, email) · NFR-GD1-10 (HTTPS) | |
| PRD hệ | FR-BE-44 (AC-BE-44.7 phần "có trên staging") · R-BE-09 | |
| ADR | ADR-E02 Decision 4, 7 · ADR-E10 §1, §3, §7 · ADR-E07 · ADR-E06 | E02, E10 sửa cùng PR spec |
| Quyết định | DECISIONS 03/12/2026 (Railway cho staging) · DECISIONS 17/11/2026 (CR-001) | |
| Contract | n/a | Không đổi API |
| Design (consumer) | n/a | |
| TEST_PLAN | SP-01 "staging + mock AI" | Lần đầu chạy được SP-01 trên staging |

## 3. Yêu cầu chức năng
- **FR-T022-1 — Image.** `Dockerfile` build bằng Gradle wrapper của repo (`bootJar`, bỏ test vì CI đã chạy), chạy bằng JRE 21 với user không phải root, lắng nghe `SERVER_PORT` (Railway cấp qua `PORT`). Image không chứa `.env`, `secrets/`, `specs/`, `build/`.
- **FR-T022-2 — Khoá Firebase.** Khi có biến `FIREBASE_SERVICE_ACCOUNT_B64`, script khởi động giải mã ra một file chỉ user chạy app đọc được, rồi đặt `FIREBASE_CONFIG_PATH=file:<đường dẫn>`. Không in nội dung khoá ra log. Không có biến ⇒ chạy như hiện nay.
- **FR-T022-3 — Deploy.** Railway build lại khi có commit mới trên `main` của `travel-backend`; đổi sang bản mới chỉ khi `/healthz` trả 200. Migration Flyway chạy lúc khởi động (một instance), forward-only.
- **FR-T022-4 — Cơ sở dữ liệu.** Một dịch vụ Postgres 16 + PostGIS 3.4 (image `postgis/postgis:16-3.4`, cùng bản với local và Testcontainers) có volume; backend nối qua mạng riêng của Railway, không mở cổng CSDL ra ngoài.
- **FR-T022-5 — Cấu hình staging.** Bảng biến §5; mọi bí mật chỉ nằm trong biến của Railway. Không đặt profile `prod` (staging được chạy mock theo ADR-E10 §1).
- **FR-T022-6 — Kiểm sau deploy.** `GET /healthz` qua HTTPS trả 200; bộ Postman `postman/` chạy bằng newman trên staging; ghi kết quả vào `DEPLOYS.md`.

## 4. Giao diện & Trạng thái
n/a — không đổi màn, không đổi API. App bản `staging` đổi base URL sang tên miền Railway (việc của afp-app).

## 5. Giao diện tích hợp & Dữ liệu
Biến môi trường staging (giá trị bí mật không ghi vào repo):

| Biến | Giá trị staging | Ghi chú |
|---|---|---|
| `SERVER_PORT` | `${{PORT}}` của Railway | |
| `APP_BASE_URL` | URL HTTPS Railway cấp | |
| `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | tham chiếu biến của dịch vụ CSDL | |
| `INTEGRATION_IDENTITY` | `real` | Bình chốt 03/12/2026 |
| `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT_B64` | `ai-planner-g14` · khoá service account của dự án này | Dự án Firebase Bình đã tạo, đang dùng ở local; làm dự án staging của ADR-E10 §1 |
| `INTEGRATION_AI` | `mock` | DECISIONS 01/12: chưa có billing thì giữ mock |
| `GEMINI_API_KEY` | trống | |
| `INTEGRATION_PLACES` | `mock` | `real` sau TASK-021 + dữ liệu Hà Nội |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | ⏳ | `application.yaml` cần có giá trị; dịch vụ email chưa chốt (ADR-E06) |
| `APP_LEGAL_TERMS_VERSION`, `APP_LEGAL_TERMS_URL`, `APP_LEGAL_PRIVACY_URL` | giá trị mẫu như `.env.example` | URL thật khi có tên miền |

## 5b. Data model & Migration
n/a — không đổi schema. Migration V1 → hiện tại chạy từ đầu trên CSDL staging trống.

## 6. Quy tắc nghiệp vụ & Biên
- Staging bắt đầu với CSDL trống. Đổi `INTEGRATION_PLACES` từ `mock` sang `real` sau này làm lịch trình cũ không mở được (TASK-021 §6) ⇒ lúc đổi phải xoá dữ liệu chuyến đi trên staging.
- Một instance duy nhất: job nền chạy trong tiến trình, `PlanJobRecovery` coi mọi job dở là lỗi khi khởi động lại (ADR-E02 Decision 3) ⇒ không bật nhiều replica.
- Mỗi lần deploy khởi động lại tiến trình ⇒ job đang chạy thành `failed PLANNER_INTERNAL_ERROR`, App cho tạo lại.
- Staging dùng Firebase thật nên magic token `mock:*` không đăng nhập được; tài khoản thử tạo bằng đăng nhập thật.
- Log không chứa khoá, token, email (rule 04); script khởi động không bật `set -x`.

## 7. Xử lý lỗi
Không thêm mã lỗi API.

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| n/a | n/a | n/a | n/a | `/healthz` không 200 ⇒ Railway giữ bản cũ; migration lỗi ⇒ tiến trình dừng, bản cũ vẫn chạy |

## 8. NFR liên quan
- NFR-GD1-10: HTTPS (tên miền Railway có chứng chỉ).
- NFR-ATP-03: không log bí mật.
- OQ-15: đo p95 trên staging cần cấu hình giống prod — Railway khác VPS, số đo chỉ tham khảo.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T022-1** — WHEN build `Dockerfile` THE SYSTEM SHALL ra image chạy bằng user không phải root, không chứa `.env`, `secrets/`, `specs/`.
- [ ] **AC-T022-2** — WHEN container khởi động với CSDL PostGIS trống THE SYSTEM SHALL chạy hết migration và `/healthz` trả 200.
- [ ] **AC-T022-3** — WHEN có `FIREBASE_SERVICE_ACCOUNT_B64` THE SYSTEM SHALL dùng khoá đó cho Firebase Admin và không ghi nội dung khoá ra log.
- [ ] **AC-T022-4** — WHEN merge vào `main` THE SYSTEM SHALL deploy bản mới lên staging, chỉ chuyển khi `/healthz` trả 200.
- [ ] **AC-T022-5** — WHEN bộ Postman chạy trên staging THE SYSTEM SHALL qua hết, kết quả ghi trong `DEPLOYS.md`.

## 10. Test Cases (≥3)
- [ ] Chạy tay: `docker build` rồi `docker run` với Postgres `postgis/postgis:16-3.4` trống ⇒ migration chạy hết, `/healthz` 200; `docker run … id -u` khác 0; liệt kê file trong image không có `.env`, `secrets/`, `specs/` (AC-T022-1, 2).
- [ ] Chạy tay: container với `FIREBASE_SERVICE_ACCOUNT_B64` là khoá giả hợp lệ dạng JSON, `INTEGRATION_IDENTITY=real` ⇒ khởi động qua bước tạo Firebase; log không chứa chuỗi trong khoá (AC-T022-3).
- [ ] Chạy tay trên staging: merge một commit nhỏ ⇒ Railway deploy, `/healthz` 200 qua HTTPS; newman chạy `postman/travel-backend.postman_collection.json` với môi trường staging (AC-T022-4, 5).
- [ ] `./gradlew build` vẫn xanh (không đổi code Java).

**Map TEST_PLAN:** SP-01 (staging + mock AI).

## 11. Giả định & Câu hỏi mở
- **Dự án Firebase staging** (Bình chốt 03/12/2026): dùng `ai-planner-g14`, dự án đã tạo. App bản `staging` phải dùng cùng dự án này (Bích Là xác nhận). Dự án prod của ADR-E10 §1 tạo sau, khi có môi trường prod. Máy local đang dùng cùng dự án nên tài khoản thử local và staging nằm chung một danh sách người dùng Firebase, nhưng hai CSDL riêng.
- **Email trên staging** (⏳): chưa có dịch vụ email (ADR-E06). Tạm đặt giá trị giả cho `MAIL_*`; luồng gửi thư không dùng được trên staging.
- **Vùng, giá, giới hạn gói Railway:** chưa kiểm; Bình chọn lúc tạo dự án và ghi vào `docs/deploy/staging-railway.md`. Dữ liệu staging nằm ở vùng đã chọn (Data safety chỉ khai cho prod).
- **Sao lưu staging:** không làm; mất dữ liệu staging chấp nhận được vì chỉ có dữ liệu thử.
- **Gói PostGIS có sẵn của Railway** dùng Postgres 18 (đọc 02/12/2026, chưa kiểm lại) ⇒ chọn image `postgis/postgis:16-3.4` để khớp bản đang ghim.

## 12. Files to Create/Modify
- `Dockerfile` — tạo mới
- `.dockerignore` — tạo mới
- `scripts/docker-entrypoint.sh` — tạo mới
- `railway.json` — tạo mới
- `docs/deploy/staging-railway.md` — tạo mới
- `postman/staging.postman_environment.json` — tạo mới
- `docs/progress/DEPLOYS.md` — sửa
- `.env.example` — sửa
- `.claude/rules/05-commands.md` — sửa
- `.claude/rules/02-tech-stack.md` — sửa
- `README.md` — sửa
