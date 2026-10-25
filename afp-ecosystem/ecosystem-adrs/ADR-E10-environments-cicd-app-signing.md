# ADR-E10: Môi trường, CI/CD và ký ứng dụng

**Status**: Proposed · **Scope**: afp-app (flavor, build, ký, phát hành) · afp-backend (deploy, migration, bí mật) · khoá dịch vụ ngoài · Data safety (kiểm manifest)
**Người quyết**: Nhi (P3) + Bình (P2) · **Đối trọng**: Sang (P1) + agent `Mobile Release Engineer` · **Chặn**: bản đầu lên closed testing · mọi TASK cần deploy · F-GD1-37

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted`. Tham khảo (chưa phải nguồn đã ký): `.scratch/sprint-plan/04-release-plan.md` §2–3. Liên quan: ADR-E01, E02, E05, E06, E07, E08, E09.

## Context

- Bản khung lên closed testing **sớm**, cập nhật dần tới khi nộp production (PRD-GD1 §13; ADR-E08) ⇒ pipeline tối thiểu build–ký–tải lên phải xong trước khi mở closed testing.
- Rule 02 app: đóng gói AAB, ký bằng Play App Signing; targetSdk theo yêu cầu Play tại ngày nộp (AC-F37.7). Rule 02 backend: môi trường `dev` · `staging` · `prod`; bí mật qua kho bí mật, không commit `.env`.
- Hard rule #8 (cả hai hệ): không push thẳng nhánh protected; mọi thay đổi qua PR. CLAUDE.md gốc: tiêu đề PR có tiền tố hệ; repo dùng GitHub (`CODEOWNERS`).
- Eval tất định chạy trong CI (rule 07); test trước code (hard rule #2).
- Đăng nhập Google và khoá bản đồ trên app phụ thuộc **chứng chỉ ký** (ADR-E05, E06): thiếu SHA-1 của khoá ký Play ⇒ đăng nhập Google hỏng trên bản tải từ Play.
- GĐ1 không dùng vị trí, không thông báo đẩy, không analytics (NFR-ATP-02 là GĐ3; FL-29 là GĐ2; DECISIONS v1.6) ⇒ merged manifest không được có các quyền đó.
- Dữ liệu người dùng thật không sao về môi trường thử (`.scratch/sprint-plan/04-release-plan.md` §2 — đề xuất; khớp NFR-GD1-01).

## Options

| Tiêu chí | A. GitHub Actions + Gradle Play Publisher (app) + Cloud Run deploy (backend) | B. A nhưng dùng fastlane cho app | C. Build và tải lên thủ công |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ; một nơi chạy test, eval, build, deploy | Đủ; thêm Ruby vào chuỗi công cụ | Không lặp lại được, dễ ký nhầm khoá |
| Kịp lịch GĐ1 | Kịp — plugin Gradle cấu hình trong project | Kịp | Nhanh ngày đầu, chậm về sau |
| Team đã quen | GitHub sẵn có | — | — |
| Rủi ro khoá nhà cung cấp | Thấp | Thấp | — |
| Quyền riêng tư / Data safety | Kiểm manifest + phụ thuộc tự động mỗi PR | Như A | Không kiểm |
| Cách thử nhanh (spike ≤4h) | Workflow build AAB staging + tải lên internal testing | Tương tự | — |

## Decision

Chọn **A**.

**1. Môi trường**

| Môi trường | Backend | Firebase / Google Cloud | App (flavor · `applicationId`) | Dịch vụ ngoài (ADR-E07) | Dữ liệu |
|---|---|---|---|---|---|
| dev | Máy dev: Docker Compose (Postgres + PostGIS) + Firebase Auth Emulator | — | `dev` · `<gói>.dev`, cài tay, có repository giả | mock | Giả + dữ liệu địa điểm mẫu |
| staging | Cloud Run + Cloud SQL, dự án Google Cloud riêng | Dự án Firebase staging | `staging` · `<gói>.staging`, phân phối qua Firebase App Distribution cho đội | real (khoá staging), bật mock từng dịch vụ khi QA cần | 6 điểm đến; tài khoản thử; eval, đo p95 (OQ-15) |
| prod | Cloud Run + Cloud SQL, dự án Google Cloud riêng | Dự án Firebase prod | `prod` · `<gói>` — internal, closed testing, production | real; khởi động lỗi nếu có mock | Người dùng thật; không sao ra môi trường khác |

Người thử closed testing dùng **bản prod** trỏ backend prod, để thử đúng bản sẽ phát hành. `<gói>` là tên gói chốt ở ADR-E08.

**2. Nhánh và PR:** nhánh tính năng → PR vào `main` (tiêu đề `(backend)` / `(app)` …) → review theo WORKFLOW §5 → merge. Không push thẳng `main`.

**3. Pipeline backend** (chạy khi PR/merge chạm `afp-backend/**`):

| Kích hoạt | Bước |
|---|---|
| PR | cài đặt → lint + kiểm kiểu → unit test → integration test với Postgres + PostGIS dựng trong CI → eval tất định (rule 07) → build image |
| Merge `main` | build image một lần, gắn digest → chạy migration staging (job riêng, forward-only) → deploy staging → `/healthz` |
| Tag `be-vX.Y.Z` | cùng digest đã chạy staging → duyệt tay (GitHub environment `prod`, người duyệt P2 hoặc P1) → sao lưu Cloud SQL theo yêu cầu → migration prod → deploy prod → `/healthz` |

CI xác thực vào Google Cloud bằng Workload Identity Federation (không khoá JSON dài hạn). Bí mật runtime (khoá AI, Routes, email) trong Secret Manager theo từng dự án; Firebase Admin dùng danh tính dịch vụ của Cloud Run, không file khoá.

**4. Pipeline app** (chạy khi chạm `afp-app/**`):

| Kích hoạt | Bước |
|---|---|
| PR | `flutter analyze` → `flutter test --coverage` → `flutter build apk --flavor dev --debug` → **kiểm merged manifest** + **kiểm phụ thuộc cấm** |
| Merge `main` | `flutter build appbundle --flavor staging` → Firebase App Distribution cho đội |
| Tag `app-vX.Y.Z` | `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info` ký khoá upload → tải mapping R8 + symbol Dart lên Crashlytics → tải AAB lên **internal testing**; Nhi (P3) chuyển sang closed testing sau smoke test trên máy thật |
| Nộp production | thủ công trên Play Console bởi P3 sau khi P1 duyệt checklist (`RELEASE-GOOGLE-PLAY.md`) |

- **Kiểm manifest:** quyền cho phép ở GĐ1 chỉ `INTERNET`, `ACCESS_NETWORK_STATE` (cộng quyền nội bộ do thư viện đã duyệt cần, liệt kê trong rule 02 app). Fail nếu có `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`, `POST_NOTIFICATIONS`, `com.google.android.gms.permission.AD_ID`.
- **Kiểm phụ thuộc cấm:** plugin `firebase_analytics` trong `pubspec.lock`; `firebase-analytics`, `play-services-measurement*`, SDK quảng cáo trong cây phụ thuộc Android (ADR-E09).
- **Phiên bản:** `versionName` SemVer theo tag; `versionCode` số nguyên tăng đơn điệu do CI sinh (`--build-number`), không sửa tay, không dùng lại. Mỗi tag lưu AAB + `mapping.txt` + thư mục symbol Dart làm artifact. Flavor `dev`/`staging`/`prod` khai trong Gradle của thư mục `android/`, chọn bằng `--flavor` + `--dart-define`.
- Tải lên Play dùng service account riêng, quyền tối thiểu (chỉ app này, chỉ kênh thử); khoá JSON nằm trong GitHub secret, xoay vòng sau khi công khai.

**5. Ký ứng dụng**

- Bật **Play App Signing**: Google giữ khoá ký ứng dụng; đội giữ **khoá upload**.
- Khoá upload do Nhi (P3) tạo; keystore (base64) + mật khẩu lưu ở GitHub encrypted secrets; một bản sao mã hoá cất ngoại tuyến do **2 người** giữ (P1, P3). Không commit, không gửi qua chat, không để trên máy cá nhân sau khi tạo. Quy trình đặt lại khoá upload qua Play Console ghi vào `RELEASE-GOOGLE-PLAY.md`.
- **Đăng ký SHA-1/SHA-256** của: khoá ký Play (lấy trên Play Console), khoá upload, khoá debug của từng flavor vào (a) OAuth client Android / Firebase của môi trường tương ứng — cho đăng nhập Google (ADR-E06); (b) giới hạn khoá Maps SDK theo tên gói + SHA-1 (ADR-E05). Smoke test đăng nhập Google trên **bản tải từ Play** trước khi mời người thử.

**6. Trang web công khai:** chính sách quyền riêng tư và xoá tài khoản do `api` prod phục vụ ở đường dẫn ổn định; dùng tên miền riêng khi có (Câu hỏi mở), tạm dùng URL mặc định của Cloud Run nếu tên miền chưa sẵn khi mở closed testing rồi cập nhật Play Console sau.

## Consequences

- Tốt: một lệnh tag ra một AAB đã ký, có mapping, kiểm quyền tự động ⇒ Data safety không lệch vì thư viện tự chèn quyền; backend build một lần chạy nhiều môi trường.
- Tốt: bí mật không nằm trong repo hay trong app (trừ khoá Maps đã giới hạn theo chữ ký).
- Phải chấp nhận: hai dự án Firebase/Google Cloud (staging, prod) phải cấu hình song song; SHA-1 đăng ký đủ cả ba loại khoá.
- Phải chấp nhận: closed testing chạy trên backend prod ngay từ lúc mở ⇒ prod phải ổn định sớm, migration prod cần sao lưu trước.

| Hệ / mục | Hệ quả |
|---|---|
| App | Rule 02 (Đóng gói, flavor), rule 05 (lệnh Gradle, phát hành), `architecture.md` §8, `RELEASE-GOOGLE-PLAY.md` (mục ký, SHA-1, đặt lại khoá upload) |
| Backend | Rule 05 (lệnh migration, deploy), `architecture.md` §8 (URL theo môi trường), `docs/progress/DEPLOYS.md` ghi mỗi lần deploy prod (ledger-first) |
| Contract | Base URL theo môi trường ghi ở `api-contracts/README.md` khi Backend TL cập nhật (không sửa ở ADR này) |
| Data safety | Kiểm manifest + phụ thuộc là bằng chứng cho khai báo; mỗi thay đổi danh sách cho phép = cập nhật Data safety trước bản đó |

- Việc phát sinh: TASK `foundation` CI app (nhóm Nền, trước khi mở closed testing); TASK `foundation` CI backend + staging (nhóm Nền); tạo dự án Firebase/Google Cloud staging + prod; người duyệt deploy prod.

## Câu hỏi mở

- **Cần OQ mới** (đã nêu ở ADR-E06): tên miền chính thức — dùng cho trang công khai và địa chỉ gửi thư.
- **Cần OQ mới** (đã nêu ở ADR-E08): tên gói bản phát hành.
- OQ-15 (mở): cấu hình môi trường demo để đo p95 — đề xuất dùng staging cấu hình giống prod.

## Revisit khi

- Play đổi yêu cầu ký hoặc định dạng gói trước khi nộp production.
- Thời gian CI làm chậm vòng sửa lỗi trong closed testing.
- GĐ2 thêm thông báo đẩy (FL-29) ⇒ mở `POST_NOTIFICATIONS` trong danh sách cho phép cùng cập nhật Data safety.
