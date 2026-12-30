# ADR-E10: Môi trường, CI/CD và ký ứng dụng

**Status**: Accepted (Sang duyệt 26/10/2026) · **Scope**: afp-app (flavor, build, ký, phát hành) · afp-backend (deploy, migration, bí mật) · khoá dịch vụ ngoài · Data safety (kiểm manifest)
**Người quyết**: Nhi (P3) + Bình (P2) · **Đối trọng**: Sang (P1) + agent `Mobile Release Engineer` · **Chặn**: bản đầu lên closed testing · mọi TASK cần deploy · F-GD1-37

> Soạn 24/10/2026 · sửa 26/10/2026: hạ tầng backend đổi từ Cloud Run + Cloud SQL sang VPS + Docker Compose theo ADR-E02 Decision 4 (Sang chốt); sửa tại chỗ vì ADR còn `Proposed`. Cùng ngày: thêm mục 7 kênh thử ngoài Google Play (APK bản staging; TestFlight ghi nhận cho giai đoạn sau). Chủ dự án Sang duyệt thành `Accepted`. Tham khảo (chưa phải nguồn đã ký): `.scratch/sprint-plan/04-release-plan.md` §2–3. Liên quan: ADR-E01, E02, E05, E06, E07, E08, E09.

## Context

- Bản khung lên closed testing **sớm**, cập nhật dần tới khi nộp production (PRD-GD1 §13; ADR-E08) ⇒ pipeline tối thiểu build–ký–tải lên phải xong trước khi mở closed testing.
- Rule 02 app: đóng gói AAB, ký bằng Play App Signing; targetSdk theo yêu cầu Play tại ngày nộp (AC-F37.7). Rule 02 backend: môi trường `dev` · `staging` · `prod`; bí mật qua kho bí mật, không commit `.env`.
- Hard rule #8 (cả hai hệ): không push thẳng nhánh protected; mọi thay đổi qua PR. CLAUDE.md gốc: tiêu đề PR có tiền tố hệ; repo dùng GitHub (`CODEOWNERS`).
- Eval tất định chạy trong CI (rule 07); test trước code (hard rule #2).
- Đăng nhập Google và khoá bản đồ trên app phụ thuộc **chứng chỉ ký** (ADR-E05, E06): thiếu SHA-1 của khoá ký Play ⇒ đăng nhập Google hỏng trên bản tải từ Play.
- GĐ1 không dùng vị trí, không thông báo đẩy, không analytics (NFR-ATP-02 là GĐ3; FL-29 là GĐ2; DECISIONS v1.6) ⇒ merged manifest không được có các quyền đó.
- Dữ liệu người dùng thật không sao về môi trường thử (`.scratch/sprint-plan/04-release-plan.md` §2 — đề xuất; khớp NFR-GD1-01).

## Options

| Tiêu chí | A. GitHub Actions + Gradle Play Publisher (app) + deploy lên VPS bằng Docker Compose (backend) | B. A nhưng dùng fastlane cho app | C. Build và tải lên thủ công |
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

| Môi trường | Backend | Firebase | App (flavor · `applicationId`) | Dịch vụ ngoài (ADR-E07) | Dữ liệu |
|---|---|---|---|---|---|
| dev | Máy dev: Docker Compose (Postgres + PostGIS) + Firebase Auth Emulator | — | `dev` · `<gói>.dev`, cài tay, có repository giả | mock | Giả + dữ liệu địa điểm mẫu |
| staging | Railway (sửa 03/12/2026, DECISIONS 03/12; TASK-022), tách khỏi prod | Dự án Firebase staging | `staging` · `<gói>.staging`, phân phối qua Firebase App Distribution cho đội; thêm APK `release` ký bằng khoá staging riêng, gửi file/link cho người thử ngoài Google Play (mục 7) | real (khoá staging), bật mock từng dịch vụ khi QA cần | 6 điểm đến; tài khoản thử; eval, đo p95 (OQ-15) |
| prod | **Không dựng ở GĐ1** (Bình chốt 03/12/2026, chờ Sang duyệt; CR-001). Khi cần: VPS + Docker Compose | Dự án Firebase prod | `prod` · `<gói>` — internal, closed testing, production | real; khởi động lỗi nếu có mock | Người dùng thật; không sao ra môi trường khác |

Người thử closed testing trên Google Play dùng **bản prod** trỏ backend prod, để thử đúng bản sẽ phát hành. Người thử ngoài Play (APK, sau này TestFlight) dùng **bản staging** trỏ backend staging (Sang chốt 26/10/2026). `<gói>` là tên gói chốt ở ADR-E08.

**2. Nhánh và PR:** nhánh tính năng → PR vào `main` (tiêu đề `(backend)` / `(app)` …) → review theo WORKFLOW §5 → merge. Không push thẳng `main`.

**3. Pipeline backend** (chạy khi PR/merge chạm `afp-backend/**`):

| Kích hoạt | Bước |
|---|---|
| PR | cài đặt → lint + kiểm kiểu → unit test → integration test với Postgres + PostGIS dựng trong CI → eval tất định (rule 07) → build image |
| Merge `main` | Staging (sửa 03/12/2026): Railway tự build từ `Dockerfile` khi `main` có commit mới; Flyway chạy lúc khởi động (một instance, forward-only); chỉ chuyển bản khi `/healthz` trả 200. Prod không dùng lại image staging: dòng dưới build image từ commit của tag (thay cho "cùng digest đã chạy staging") |
| Tag `be-vX.Y.Z` | cùng digest đã chạy staging → duyệt tay (GitHub environment `prod`, người duyệt P2 hoặc P1) → chạy `pg_dump` ngay trước migration prod → migration prod → deploy prod → `/healthz` |

"Deploy" nghĩa là CI đẩy image (kèm digest) lên registry (GitHub Container Registry), rồi vào VPS qua SSH chạy `docker compose pull && docker compose up -d`. CI dùng một khoá SSH riêng cho việc deploy (quyền tối thiểu, chỉ chạy lệnh deploy), cất trong GitHub environment secret của `staging`/`prod`. Bí mật runtime (khoá AI, Routes, email) nằm trong file `.env` trên VPS, quyền đọc chỉ cho tài khoản chạy Compose, không commit. Firebase Admin trên VPS cần **khoá service account** dạng file (không có danh tính dịch vụ như Cloud Run): giữ file ngoài image, gắn vào container dạng read-only, xoay vòng định kỳ. Khi chuyển sang Google Cloud (ADR mới) thì thay bằng Workload Identity Federation và Secret Manager.

**4. Pipeline app** (chạy khi chạm `afp-app/**`):

| Kích hoạt | Bước |
|---|---|
| PR | `flutter analyze` → `flutter test --coverage` → `flutter build apk --flavor dev --debug` → **kiểm merged manifest** + **kiểm phụ thuộc cấm** |
| Merge `main` | `flutter build appbundle --flavor staging` → Firebase App Distribution cho đội; thêm `flutter build apk --flavor staging --release` ký khoá staging, lưu APK làm artifact CI (mục 7) |
| Tag `app-vX.Y.Z` | `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info` ký khoá upload → tải mapping R8 + symbol Dart lên Crashlytics → tải AAB lên **internal testing**; Nhi (P3) chuyển sang closed testing sau smoke test trên máy thật |
| Nộp production | thủ công trên Play Console bởi P3 sau khi P1 duyệt checklist (`RELEASE-GOOGLE-PLAY.md`) |

- **Kiểm manifest:** quyền cho phép ở GĐ1 chỉ `INTERNET`, `ACCESS_NETWORK_STATE` (cộng quyền nội bộ do thư viện đã duyệt cần, liệt kê trong rule 02 app). Fail nếu có `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`, `com.google.android.gms.permission.AD_ID`.
  **Sửa 28/12/2026 (Sang duyệt ADR-E12):** cho phép thêm `POST_NOTIFICATIONS` (xin lúc người dùng bấm "Bật thông báo", R-13.1) và các quyền nội bộ mà package nhận FCM của ADR-AP-02 thêm vào manifest gộp; danh sách đo trên manifest gộp ở app TASK-153 và ghi vào rule 02 app. Data safety khai "Mã thiết bị hoặc mã khác" chia sẻ với Google (`notification-api.md` §3.6).
  **Sửa 28/12/2026 (Sang duyệt ADR-AP-04, CR-018):** cho phép thêm `ACCESS_COARSE_LOCATION` (tab "nơi đang ở" RD-60) và `ACCESS_FINE_LOCATION` khi app TASK-035 (RD-66) lên, chỉ khi app đang mở. Vẫn fail nếu có `ACCESS_BACKGROUND_LOCATION` hoặc `FOREGROUND_SERVICE_LOCATION` (AC-TK-10.3). App gỡ service `com.baseflow.geolocator.GeolocatorLocationService` mà `geolocator_android` khai bằng `tools:node="remove"`; fail nếu service này còn trong manifest gộp (Sang chốt 28/12/2026). `play-services-location` do plugin kéo theo được phép.
  **Sửa 30/12/2026 (Sang chốt, ADR-AP-03 sửa 30/12):** cho phép thêm `CAMERA` khi app TASK-177 lên; `READ_MEDIA_IMAGES`, `READ_MEDIA_VISUAL_USER_SELECTED` và `READ_EXTERNAL_STORAGE` có `maxSdkVersion="32"` khi app TASK-178 lên. Vẫn fail nếu có `READ_MEDIA_VIDEO`, `READ_MEDIA_AUDIO`, `ACCESS_MEDIA_LOCATION`, `MANAGE_EXTERNAL_STORAGE`, hoặc `WRITE_EXTERNAL_STORAGE` (trừ bản có app TASK-044, chỉ với `maxSdkVersion="28"` để lưu video). Bản có TASK-178 chỉ lên Play sau khi khai quyền ảnh trên Play Console.
  **Sửa 30/12/2026 (Sang chốt, CR-017):** cho phép thêm `VIBRATE` khi app TASK-152 lên, do `flutter_local_notifications` (ADR-AP-02) khai. Quyền thường, không hỏi người dùng, không thu dữ liệu nên không đổi Data safety.
- **Kiểm phụ thuộc cấm:** plugin `firebase_analytics` trong `pubspec.lock`; `firebase-analytics`, `play-services-measurement*`, SDK quảng cáo trong cây phụ thuộc Android (ADR-E09).
- **Phiên bản:** `versionName` SemVer theo tag; `versionCode` số nguyên tăng đơn điệu do CI sinh (`--build-number`), không sửa tay, không dùng lại. Mỗi tag lưu AAB + `mapping.txt` + thư mục symbol Dart làm artifact. Flavor `dev`/`staging`/`prod` khai trong Gradle của thư mục `android/`, chọn bằng `--flavor` + `--dart-define`.
- Tải lên Play dùng service account riêng, quyền tối thiểu (chỉ app này, chỉ kênh thử); khoá JSON nằm trong GitHub secret, xoay vòng sau khi công khai.

**5. Ký ứng dụng**

- Bật **Play App Signing**: Google giữ khoá ký ứng dụng; đội giữ **khoá upload**.
- Khoá upload do Nhi (P3) tạo; keystore (base64) + mật khẩu lưu ở GitHub encrypted secrets; một bản sao mã hoá cất ngoại tuyến do **2 người** giữ (P1, P3). Không commit, không gửi qua chat, không để trên máy cá nhân sau khi tạo. Quy trình đặt lại khoá upload qua Play Console ghi vào `RELEASE-GOOGLE-PLAY.md`.
- **Khoá ký APK staging:** keystore riêng cho flavor `staging`, **không** dùng khoá upload của prod; lưu base64 + mật khẩu ở GitHub encrypted secrets của environment `staging`. APK cài ngoài Play không đi qua Play App Signing nên SHA-1/SHA-256 của khoá này phải đăng ký vào dự án Firebase **staging** và OAuth client Android của staging, nếu không đăng nhập Google hỏng trên APK.
- **Đăng ký SHA-1/SHA-256** của: khoá ký Play (lấy trên Play Console), khoá upload, khoá debug của từng flavor vào (a) OAuth client Android / Firebase của môi trường tương ứng — cho đăng nhập Google (ADR-E06); (b) ~~giới hạn khoá Maps SDK theo tên gói + SHA-1~~ — bản đồ chuyển sang Mapbox (ADR-E05, sửa 26/10/2026): token công khai giới hạn theo ứng dụng/URL khi Mapbox hỗ trợ, không dùng SHA-1 (từ 26/12/2026 là khoá `public tile` của Vietmap theo từng môi trường, ADR-E05 S20). Smoke test đăng nhập Google trên **bản tải từ Play** trước khi mời người thử.

**6. Trang web công khai:** chính sách quyền riêng tư và xoá tài khoản do `api` prod phục vụ ở đường dẫn ổn định; dùng tên miền riêng khi có (Câu hỏi mở). Trên VPS cần có một tên miền để reverse proxy cấp chứng chỉ HTTPS (Play yêu cầu URL chính sách là HTTPS); nếu tên miền chính thức chưa sẵn khi mở closed testing thì tạm dùng tên miền phụ do nhà cung cấp VPS hoặc DNS động cấp, rồi cập nhật Play Console sau.

**7. Kênh thử ngoài Google Play** (Sang chốt 26/10/2026; môi trường thử là **Staging**):

- **Android — APK cài trực tiếp:** người thử nhận file `.apk` bản `staging` (qua Firebase App Distribution hoặc tải từ artifact CI) và cài ngoài Google Play; máy cần bật cho phép cài từ nguồn ngoài. Bản này trỏ backend staging và dùng dự án Firebase staging. Người thử này **không** tính vào 12 người × 14 ngày của closed testing (ADR-E08), vì bộ đếm của Google chỉ tính người opt-in trên Play.
- **iOS — TestFlight:** ghi nhận làm kênh thử iOS, **chưa thuộc GĐ1** vì BRD chốt "Android trước" (ADR-E01 là stack Android). Khi đưa iOS vào phạm vi cần: tài khoản Apple Developer Program, runner macOS trên CI, cấu hình Firebase iOS và OAuth client iOS cho đăng nhập Google, kiểm lại plugin `mapbox_maps_flutter` trên iOS. Việc này mở bằng ADR mới và cập nhật BRD/PRD, không làm trong ADR này.
- Smoke test đăng nhập Google vẫn phải chạy trên **bản tải từ Play** (mục 5) vì APK staging không kiểm được chữ ký Play App Signing.

## Consequences

- Tốt: một lệnh tag ra một AAB đã ký, có mapping, kiểm quyền tự động ⇒ Data safety không lệch vì thư viện tự chèn quyền; backend build một lần chạy nhiều môi trường.
- Tốt: bí mật không nằm trong repo hay trong app (trừ khoá Maps đã giới hạn theo chữ ký).
- Phải chấp nhận: hai dự án Firebase (staging, prod) phải cấu hình song song; SHA-1 đăng ký đủ cả ba loại khoá.
- Phải chấp nhận: deploy qua SSH vào VPS nên khoá deploy và khoá service account Firebase Admin là bí mật dài hạn phải bảo vệ và xoay vòng; không có deploy không downtime tự động (`docker compose up -d` khởi động lại container, có vài giây gián đoạn).
- Phải chấp nhận: closed testing chạy trên backend prod ngay từ lúc mở ⇒ prod phải ổn định sớm, migration prod cần sao lưu trước.
- Phải chấp nhận: APK cài ngoài Play phải cập nhật thủ công (gửi lại file/link mỗi bản), và người thử phải bật cài từ nguồn ngoài; staging phải sống ổn định và có HTTPS cho người thử ngoài đội.
- Phải chấp nhận: hai nhóm người thử dùng hai bản khác nhau (Play = prod, APK = staging), nên lỗi chỉ xảy ra ở một bản cần ghi rõ bản nào khi báo.

| Hệ / mục | Hệ quả |
|---|---|
| App | Rule 02 (Đóng gói, flavor), rule 05 (lệnh Gradle, phát hành), `architecture.md` §8, `RELEASE-GOOGLE-PLAY.md` (mục ký, SHA-1, đặt lại khoá upload) |
| Backend | Rule 05 (lệnh migration, deploy), `architecture.md` §8 (URL theo môi trường), `docs/progress/DEPLOYS.md` ghi mỗi lần deploy prod (ledger-first) |
| Contract | Base URL theo môi trường ghi ở `api-contracts/README.md` khi Backend TL cập nhật (không sửa ở ADR này) |
| Data safety | Kiểm manifest + phụ thuộc là bằng chứng cho khai báo; mỗi thay đổi danh sách cho phép = cập nhật Data safety trước bản đó |

- Việc phát sinh: TASK `foundation` CI app (nhóm Nền, trước khi mở closed testing); TASK `foundation` CI backend + staging (nhóm Nền); tạo dự án Firebase staging + prod; thuê VPS staging + prod (nhà cung cấp, vị trí: ADR-E02 Decision 4); tạo khoá SSH deploy; người duyệt deploy prod.

## Câu hỏi mở

- **Cần OQ mới** (đã nêu ở ADR-E06): tên miền chính thức — dùng cho trang công khai và địa chỉ gửi thư.
- **Cần OQ mới** (đã nêu ở ADR-E08): tên gói bản phát hành.
- **Cần OQ mới:** iOS/TestFlight có vào phạm vi giai đoạn nào không, và ai giữ tài khoản Apple Developer — chủ P1; chặn mọi việc iOS.
- OQ-15 (mở): cấu hình môi trường demo để đo p95 — đề xuất dùng staging cấu hình giống prod.

## Revisit khi

- Chủ dự án đưa iOS vào phạm vi ⇒ ADR mới cho pipeline iOS, ký, TestFlight và cấu hình Firebase iOS.
- Play đổi yêu cầu ký hoặc định dạng gói trước khi nộp production.
- Thời gian CI làm chậm vòng sửa lỗi trong closed testing.
- Chuyển backend sang Google Cloud (ADR-E02 lộ trình) ⇒ viết lại mục 3 (deploy, xác thực CI, bí mật) bằng ADR mới.
- GĐ2 thêm thông báo đẩy (FL-29) ⇒ mở `POST_NOTIFICATIONS` trong danh sách cho phép cùng cập nhật Data safety. **Đã làm 28/12/2026** (mục 4 "Kiểm manifest", ADR-E12).
- Vị trí lúc dùng (RD-60 ADR-AP-04, RD-66 TASK-035) ⇒ mở `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` trong danh sách cho phép, vẫn cấm quyền nền và service vị trí của plugin. **Sửa 28/12/2026** (mục 4 "Kiểm manifest", CR-018); áp vào `check-android.sh` và gỡ service ở phiếu app đầu tiên dùng vị trí (RD-60 hoặc TASK-035).
