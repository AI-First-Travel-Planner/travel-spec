# TASK-118: Chặn build staging và prod bản release khi thiếu cấu hình Firebase

**Complexity**: S (ngân sách task-write) · quy trình cỡ L (rule 11: Gradle, flavor) · **Nhóm việc**: Nền · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: none — sửa build và script kiểm đang có, không chờ contract, dữ liệu hay phiếu khác
**Parallel**: yes — `TASKS_DIR=<thư mục phiếu travel-spec, nhánh app/spec/task-118-chan-build-thieu-firebase> task-collision.sh "Nền" TASK-118` (26/12, chạy lại sau mỗi lần sửa phiếu) ra "không có". Soát tay các nhóm khác:
- `scripts/ci/check-android.sh` trùng TASK-035, TASK-044 (nhóm Hoàn thiện, chưa có commit trên `main`).
- `.claude/rules/05-commands.md` trùng TASK-031 (PR #114 đang mở, PR #121 của TASK-086 xếp chồng lên và mang theo cùng thay đổi) và TASK-019 (đã merge).
- Các phiếu này sửa chỗ khác trong cùng file, nên phiếu nào merge sau thì rebase.
- `android/app/build.gradle.kts` và `.github/workflows/ci.yml` không phiếu nào khác nhận.

**Trạng thái**: Nháp 26/12, Sang yêu cầu viết ngày 26/12 sau khi bản APK staging 1.0.0+11 tới tay người thử mà không có cấu hình Firebase. Sang chốt Q1–Q3 ngày 26/12 (§11). `/task-review` lần 1, 2, 3 (26/12): NEEDS-FIX. Lần 4 (26/12, trên `6dad3c8`): **PASS**; sửa thêm bốn mục Minor của lần 4 (§11)

## 1. Mục đích & Phạm vi

Ngày 26/12/2026, bản APK staging 1.0.0+11 build trong worktree `tc-task-086` đã gửi tới nhóm người thử `test-app` mà không có cấu hình Firebase. Hậu quả: đăng nhập không chạy được.

Nguyên nhân: `android/app/google-services.json` không được commit (`android/.gitignore`). `android/app/build.gradle.kts` thấy thiếu file thì lặng lẽ bỏ plugin Google Services. Build vẫn xanh, và `scripts/ci/check-android.sh stagingRelease` cũng không bắt được lỗi. Bản đó phải build lại thành 1.0.0+12. Hai dòng +11, +12 ghi ở `docs/progress/DEPLOYS.md` trên nhánh `app/feat/task-086` (PR #121, chưa merge). Dòng 1.0.0+13 trên `main` ghi "bỏ số 12" cho một bản thử khác; hai dòng +11, +12 chỉ tới `main` khi PR #121 (base là nhánh của PR #114) và PR #114 cùng merge. Số 12 bị dùng hai nghĩa ở hai sổ; việc gộp sổ nằm ngoài phiếu này.

Phiếu này biến lỗi lặng lẽ thành lỗi dừng build, ở hai lớp:
1. Build release của flavor `staging` hoặc `prod` dừng trước khi biên dịch Dart, nếu thiếu file.
2. Script kiểm sau build đọc thẳng APK hoặc AAB vừa build, báo lỗi khi sản phẩm không có cấu hình Firebase.

**Giới hạn:** phiếu chỉ kiểm có cấu hình Firebase hay không, **không kiểm cấu hình đó thuộc đúng môi trường**. Hiện `google-services.json` có client cho cả ba gói `vn.travelconnect.app`, `.dev`, `.staging` trong cùng một dự án Firebase. Vì vậy build `prodRelease` sẽ qua mọi lớp kiểm của phiếu này, trong khi bản đó mang cấu hình của dự án đang dùng cho staging. Phần này thuộc việc tách dự án Firebase prod (ngoài phạm vi, dưới đây).

**Trong phạm vi**
- Gradle chặn `stagingRelease`, `prodRelease` (APK và AAB) khi thiếu `android/app/google-services.json`.
- `check-android.sh` kiểm `google_app_id` trong sản phẩm của `stagingRelease`, `prodRelease`.
- Test tự động cho phần kiểm sản phẩm, chạy trong CI.
- Rule 05 ghi lệnh test mới và danh sách file phải có khi build bản phát cho người thử.

**Ngoài phạm vi**
- Bản `dev` (mọi kiểu build), bản debug của mọi flavor, và kiểu build `profile` (`android/app/src/profile`): vẫn build được khi thiếu file, như hiện nay. Lý do: không phát cho người thử, và CI `ci.yml` build `devDebug` không có file.
- Kiểm cấu hình Firebase thuộc đúng môi trường, và tách dự án Firebase prod (ADR-E10 Decision, bảng môi trường).
- Chép tự động file bí mật vào worktree.
- Kiểm `key.properties` và khoá ký của bản build tay: phiếu riêng (§11 Q3).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD, FEATURE-LIST | Không có FR riêng. Việc vận hành phục vụ yêu cầu bắt buộc phát hành Google Play (`CLAUDE.md` Project) |
| ADR | ADR-E10 Decision: bảng môi trường (dòng staging, prod: mỗi môi trường một dự án Firebase), bảng CI/CD của App dòng "Merge `main`" (ghi CD build `appbundle --flavor staging`; `cd-staging.yml` thật chỉ build APK staging, phiếu theo workflow thật), mục khoá ký staging (APK ký khoá staging phải đăng ký SHA vào Firebase staging, nếu không đăng nhập Google hỏng) · ADR-E06 (đăng nhập qua Firebase) · ADR-E09 (Crashlytics) |
| Sự cố | `docs/progress/DEPLOYS.md` trên nhánh `app/feat/task-086` (PR #121): dòng 1.0.0+11 (hỏng) và 1.0.0+12 (26/12/2026) |
| CI/CD | `.github/workflows/cd-staging.yml` trên `main`: bước kiểm đủ secret (dừng khi thiếu), bước "Đặt google-services.json và khoá ký staging", build `flutter build apk --flavor staging --release -t lib/main_staging.dart …`, `check-android.sh stagingRelease` · `.github/workflows/ci.yml`: build `devDebug` |
| Flutter | Task biên dịch Dart của từng biến thể tên `compileFlutterBuild<Variant>` (`packages/flutter_tools/gradle/src/main/kotlin/FlutterPlugin.kt:542`, Flutter 3.47.9 theo `.fvmrc`) |
| Design | n/a: không có màn |
| Contract | n/a: không gọi API |
| Rule | 02 (đóng gói, flavor) · 05 (lệnh) · 11 (dấu hiệu L: Gradle, flavor) · 00 §D (quyền riêng tư, Google Play) |

## 3. Yêu cầu chức năng

**FR-T118-1: Gradle chặn build release của staging, prod.**
- Đăng ký một task kiểm cho mỗi biến thể `stagingRelease`, `prodRelease`. Task kiểm báo lỗi nếu không có `android/app/google-services.json`.
- `pre<Variant>Build` và `compileFlutterBuild<Variant>` của hai biến thể đó phụ thuộc vào task kiểm. Nhờ vậy build dừng trước khi biên dịch Dart, ở cả APK lẫn AAB.
- Lời báo tiếng Việt nêu tên biến thể, đường dẫn file thiếu, và chỗ lấy file: dự án Firebase của môi trường, hoặc thư mục phát hành chính. Không in nội dung file nào.
- Chỉ kiểm khi biến thể đó được build. Lúc cấu hình (đọc `build.gradle.kts`) không được ném lỗi. Hai lệnh sau vẫn chạy khi thiếu file:
  - `flutter build apk --flavor dev --debug`
  - `./gradlew :app:dependencies --configuration stagingReleaseRuntimeClasspath` (đang dùng trong `check-android.sh`)
- Đăng ký và nối task theo kiểu lazy (`tasks.register`, `tasks.matching { … }.configureEach`). Đường dẫn file bắt sẵn thành `File` trong khối `tasks.register { … }` (không đặt `val` ở cấp đầu script, vì lambda sẽ kéo theo đối tượng script), không gọi `project.file()` lúc task chạy. Mục đích: không vỡ khi sau này bật configuration cache. Hiện `android/gradle.properties` chưa bật nên không có TC.
- Giữ cách áp plugin Google Services như hiện nay: có file thì áp, thiếu thì bỏ.

**FR-T118-2: Script kiểm cấu hình Firebase trong sản phẩm.**
- Script mới `scripts/ci/check-firebase-config.sh <đường dẫn APK hoặc AAB>` đọc chính file sản phẩm, bằng `unzip -p` (có sẵn trên Git Bash Windows và runner `ubuntu-latest`):
  - APK: tìm byte `google_app_id` trong mục `resources.arsc`.
  - AAB: tìm byte `google_app_id` trong mục `base/resources.pb`. Mục này bị nén nên phải giải nén ra luồng trước, không tìm thẳng trong file zip.
- Không đọc thư mục `build/app/generated/res/process*GoogleServices`, vì thư mục này có thể còn sót từ lần build trước có file.
- Nhận loại sản phẩm theo đuôi file: `.apk` đọc `resources.arsc`, `.aab` đọc `base/resources.pb`. Đuôi khác: mã 2.
- Script chạy với `set -euo pipefail` như các script khác trong `scripts/ci/`. Đếm bằng `grep -a -c google_app_id`, kèm `|| true` vì `grep -c` thoát 1 khi đếm ra 0. **Cấm `grep -q` trong ống dẫn:** `grep -q` thoát ngay khi gặp chuỗi, `unzip` đang ghi thì nhận SIGPIPE, và `pipefail` làm cả ống trả 141. Đo 26/12 trên APK +12: `grep -q` trả 141, tức báo sai là thiếu cấu hình; `grep -c` ra 1. Cũng được giải nén mục ra file tạm rồi đếm.
- Mã 2 tách khỏi mã 1 như sau: kiểm file tồn tại trước; rồi `unzip -l` xác nhận có mục cần đọc (`unzip` trả 9 khi file không phải zip, 11 khi thiếu mục) trước khi đếm. Chỉ khi mục có mà đếm ra 0 mới là mã 1.
- Không bao giờ in phần khớp: pool chuỗi trong `resources.arsc` có cả khoá API (`AIza…`). Chặn stderr của `unzip` (`2>/dev/null`) để không lọt dòng như "caution: filename not matched". Script chỉ in câu của chính nó.
- Mã thoát:
  - Có `google_app_id`: 0, in một dòng đạt.
  - Không có: 1, in một dòng báo sản phẩm thiếu cấu hình Firebase.
  - Không tìm thấy file, không đọc được, hoặc thiếu mục `resources.arsc` hay `base/resources.pb`: 2.
- Không dùng công cụ ngoài những thứ cả hai nơi đều có sẵn.

**FR-T118-3: `check-android.sh` gọi bước kiểm ở biến thể phát hành.**
- Gọi script ở FR-T118-2:
  - `check-android.sh stagingRelease`: với `build/app/outputs/flutter-apk/app-staging-release.apk`.
  - `check-android.sh prodRelease`: với `build/app/outputs/bundle/prodRelease/app-prod-release.aab`.
- Biến thể khác (`devDebug`…) giữ nguyên hành vi.
- Mã thoát:
  - Script con trả 1: cộng vào `fail` chung như lỗi quyền và lỗi thư viện cấm. Script chạy tiếp, in đủ các lỗi loại này rồi thoát 1.
  - Script con trả 2 (không thấy sản phẩm), hoặc **bất kỳ mã nào khác 0 và 1** (127 khi thiếu script, 141, lỗi `set -u`…): `check-android.sh` in câu báo rồi thoát 2 ngay, như hai chỗ `exit 2` đang có (không thấy manifest gộp, không lấy được cây phụ thuộc). Không có mã lạ nào được bỏ qua lặng lẽ.
- `check-android.sh` chạy với `set -euo pipefail`. Phải lấy mã thoát của script con mà không để `set -e` cắt ngang, ví dụ `rc=0; bash scripts/ci/check-firebase-config.sh "$artifact" || rc=$?`.

**FR-T118-4: Test và CI.**
- `scripts/ci/check-firebase-config.test.sh` tạo trong thư mục tạm các file zip nhỏ bằng `jar cfM` (JDK 17+ đã bắt buộc cho `gradlew` theo rule 05, CI cài JDK 21 bằng `actions/setup-java`). Tìm `jar` trên PATH, không có thì dùng `"$JAVA_HOME/bin/jar"`, cả hai đều không có thì báo và thoát 2. Không cần build Flutter, không cần mạng.
- Kiểm các ca:

  | Ca | Mã thoát mong đợi |
  |---|---|
  | APK có `google_app_id` | 0 |
  | APK không có `google_app_id` | 1 |
  | AAB có `google_app_id` | 0 |
  | AAB không có `google_app_id` | 1 |
  | Đường dẫn không tồn tại | 2 |
  | Zip thiếu mục `resources.arsc` | 2 |
  | File đuôi khác `.apk`, `.aab` | 2 |

- Ca APK có `google_app_id`: mục `resources.arsc` giả chứa thêm chuỗi `AIzaFAKE`. Test kiểm output của script đúng một dòng và không chứa `AIza`.
- `ci.yml` chạy test này trong job đang có, trước bước build.

**FR-T118-5: Rule 05.**
- Thêm dòng lệnh test của FR-T118-4.
- Thêm ghi chú dưới bảng: build `stagingRelease` hoặc `prodRelease` để phát cho người thử cần `android/app/google-services.json` (thiếu thì build dừng), `android/key.properties` và keystore (thiếu thì bản ký khoá debug, đăng nhập Google hỏng). Các file này không commit; build trong worktree khác thư mục phát hành chính thì chép sang trước.

## 4. Giao diện & Trạng thái

n/a: không có màn. Thứ người dùng thấy là lời báo trong terminal hoặc log CI:

| Tình huống | Hiện gì | Mã thoát |
|---|---|---|
| Build `stagingRelease`/`prodRelease` thiếu file | Lời báo FR-T118-1, build dừng trước `compileFlutterBuild<Variant>` | khác 0 (Gradle) |
| `check-firebase-config.sh`, sản phẩm có `google_app_id` | Một dòng đạt | 0 |
| `check-firebase-config.sh`, sản phẩm thiếu `google_app_id` | Một dòng "… thiếu cấu hình Firebase …" | 1 |
| `check-firebase-config.sh`, không thấy hoặc không đọc được file | "Không thấy …" | 2 |
| `check-android.sh stagingRelease`/`prodRelease`, sản phẩm thiếu `google_app_id` | Câu thiếu cấu hình Firebase, kèm lỗi quyền, lỗi thư viện nếu có | 1 |
| `check-android.sh stagingRelease`/`prodRelease`, không thấy hoặc không đọc được APK/AAB | "Không thấy hoặc không đọc được … build lại trước đã."; mã lạ thì câu báo nêu mã thoát của script con | 2 |
| Đủ cấu hình | Dòng đạt như hiện nay | 0 |

## 5. Giao diện tích hợp & Dữ liệu

n/a: không gọi API. Dữ liệu đọc: `android/app/google-services.json` (chỉ kiểm có hay không, không đọc nội dung), APK hoặc AAB vừa build.

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Chỉ kiểm có hay không, không kiểm đúng môi trường (§1 "Giới hạn"). Khi có file, plugin Google Services tự dừng build nếu file hỏng, thiếu trường, hoặc không có client trùng tên gói ("No matching client found…"). Các lỗi đó không bảo vệ trường hợp file chứa client của mọi gói trong cùng một dự án, như file hiện nay.
2. CD (`cd-staging.yml`) đã dừng khi secret `STAGING_GOOGLE_SERVICES_JSON_BASE64` rỗng, và luôn ghi file trước khi build. Secret giải mã ra file hỏng thì plugin Google Services đã dừng build (§6.1). Lớp kiểm mới chủ yếu bảo vệ bản build tay. Ở CD, nó chỉ thêm một lần kiểm trên sản phẩm thật.
3. Lời báo và log không in nội dung `google-services.json`, khoá API, mật khẩu keystore, kể cả khi kiểm đạt (00 §D).
4. Không có cờ bỏ qua kiểm. Cần build thử release khi không có file thì dùng bản `dev` hoặc bản debug (§11 Q2).
5. Thư mục `build/app/generated` còn sót từ lần build có file không được làm bước kiểm báo đạt sai (FR-T118-2).

## 7. Xử lý lỗi

n/a: không có mã lỗi API. Mã thoát ở §4.

## 8. NFR liên quan

- Build `devDebug` không chậm thêm đáng kể: task kiểm chỉ đăng ký cho hai biến thể release.
- `check-firebase-config.test.sh` chạy dưới 10 giây, không cần mạng.

## 9. Acceptance Criteria (EARS)

- AC-1: IF `android/app/google-services.json` không có WHEN build `stagingRelease` hoặc `prodRelease` (APK hoặc AAB) THE SYSTEM SHALL dừng build trước khi chạy `compileFlutterBuild<Variant>`, và báo thiếu file kèm đường dẫn.
- AC-2: IF `android/app/google-services.json` không có WHEN build bản `dev` (mọi kiểu build), bản debug của mọi flavor, hoặc kiểu build `profile` THE SYSTEM SHALL build như hiện nay.
- AC-3: WHEN có `android/app/google-services.json` và build `stagingRelease` hoặc `prodRelease` THE SYSTEM SHALL build đạt, và `check-android.sh` của biến thể đó đạt.
- AC-4: IF APK `stagingRelease` hoặc AAB `prodRelease` không có `google_app_id` THEN `check-android.sh` SHALL thoát mã 1 và báo thiếu cấu hình Firebase, kể cả khi `build/app/generated` còn sót tài nguyên của lần build trước.
- AC-5: WHEN chạy `check-android.sh devDebug` THE SYSTEM SHALL không kiểm cấu hình Firebase.
- AC-6: THE SYSTEM SHALL không in nội dung `google-services.json`, khoá API hay mật khẩu ở mọi output của task kiểm Gradle, `check-firebase-config.sh` và `check-android.sh`, cả khi kiểm đạt lẫn khi báo lỗi.

## 10. Test Cases

Quy trình cỡ L: `test(TASK-118)` đỏ trước `feat(TASK-118)`. TC-05 là test tự động, TC-09 chạy trên CI. Các TC còn lại là lệnh chạy tay trên máy build, dán log vào PR.

Lệnh build theo `main` (rule 05, `cd-staging.yml`): bản staging build với `-t lib/main_staging.dart`. Nhánh thi công phải tách từ `main` có `lib/main_staging.dart`.

`android/gradlew` không commit (gitignore), chỉ có sau một lần `flutter build` trong worktree. Chạy TC-04, TC-10 sau TC-03 hoặc TC-07.

"Tạm bỏ file" nghĩa là đổi tên `android/app/google-services.json` sang chỗ khác, chạy xong thì trả lại. Hai APK của sự cố nằm ở `C:/Users/SF/project/tc-task-086/build/deploys/`. Chép sang `build/deploys/` của worktree thi công trước khi chạy TC-06, TC-08, TC-11.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Tạm bỏ file → `flutter build apk --flavor staging --release -t lib/main_staging.dart --dart-define-from-file=config/staging.json` | Build dừng; log có "google-services.json" và "stagingRelease" | — |
| TC-02 | Tạm bỏ file → `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info=build/symbols` | Build dừng; log có "google-services.json" và "prodRelease" | — |
| TC-03 | Tạm bỏ file → `flutter build apk --flavor dev --debug` rồi `bash scripts/ci/check-android.sh devDebug` | Cả hai đạt như trước phiếu (AC-2, AC-5) | — |
| TC-04 | Tạm bỏ file → `cd android && ./gradlew -q :app:dependencies --configuration stagingReleaseRuntimeClasspath` | Chạy đạt: cấu hình Gradle không ném lỗi | — |
| TC-05 | `bash scripts/ci/check-firebase-config.test.sh` | Đủ bảy ca ở FR-T118-4 đúng mã thoát; ca có `AIzaFAKE` ra đúng một dòng, không chứa `AIza` | — |
| TC-06 | `bash scripts/ci/check-firebase-config.sh build/deploys/app-staging-1.0.0+11-26eaad6.apk`, rồi chạy với `build/deploys/app-staging-1.0.0+12-26eaad6.apk` (APK thật của sự cố) | +11 → 1 · +12 → 0 | — |
| TC-07 | Có file, có `android/key.properties` và keystore staging (SHA phải khớp Firebase để SP-01 đăng nhập Google được) → `flutter build apk --flavor staging --release -t lib/main_staging.dart --dart-define-from-file=config/staging.json` rồi `bash scripts/ci/check-android.sh stagingRelease` | Cả hai đạt (AC-3) | SP-01 trên APK này: đăng nhập được |
| TC-08 | Sau TC-07 (thư mục `build/app/generated/res/processStagingReleaseGoogleServices` có `google_app_id`), chép `build/deploys/app-staging-1.0.0+11-26eaad6.apk` đè lên `build/app/outputs/flutter-apk/app-staging-release.apk`, rồi chạy `bash scripts/ci/check-android.sh stagingRelease` | Thoát 1, báo thiếu cấu hình Firebase (AC-4); output của `check-android.sh` không khớp `AIza` (AC-6) | — |
| TC-09 | CI `ci.yml` trên PR | Xanh; log có bước chạy TC-05. GitHub Actions đang tắt vì lỗi thanh toán (dòng 1.0.0+13 của `DEPLOYS.md` trên `main`): ô "CI xanh" trong PR để trống, ghi "chờ CI" (rule 06), dán log TC-05 chạy tay; TC-09 đóng khi Actions chạy lại | — |
| TC-10 | Tạm bỏ file → `cd android && ./gradlew :app:assembleStagingRelease --console=plain` | Build dừng; log không có dòng `> Task :app:compileFlutterBuildStagingRelease` (AC-1) | — |
| TC-11 | `bash scripts/ci/check-firebase-config.sh build/deploys/app-staging-1.0.0+12-26eaad6.apk`, ghi output ra file | Output đúng một dòng; không khớp `AIza` và không khớp regex `1:[0-9]+:android:[0-9a-f]+` (AC-6) | — |
| TC-12 | Có file → `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info=build/symbols` rồi `bash scripts/ci/check-android.sh prodRelease` | Build đạt, AAB nằm đúng `build/app/outputs/bundle/prodRelease/app-prod-release.aab`, thư mục `build/app/intermediates/merged_manifests/prodRelease` có; `check-android.sh prodRelease` đạt (AC-3, A1, A2) | — |
| TC-13 | Tạm bỏ file → `flutter build apk --flavor staging --debug -t lib/main_staging.dart`, `flutter build apk --flavor prod --debug`, `flutter build apk --flavor dev --release`, `flutter build apk --flavor staging --profile -t lib/main_staging.dart` | Cả bốn build đạt (AC-2) | — |
| TC-14 | Sau TC-12, chép AAB giả không có `google_app_id` (tạo như ca AAB của TC-05) đè lên `build/app/outputs/bundle/prodRelease/app-prod-release.aab`, rồi chạy `bash scripts/ci/check-android.sh prodRelease` | Thoát 1, báo thiếu cấu hình Firebase (AC-4 nhánh AAB); output không khớp `AIza` (AC-6) | — |

## 11. Giả định & Câu hỏi mở

**Sang chốt 26/12/2026** (chọn đúng phương án đề xuất ở cả ba câu):
- Q1: (a) chặn cả Gradle và `check-android.sh`.
- Q2: không có cờ bỏ qua.
- Q3: kiểm khoá ký của bản build tay viết thành phiếu riêng, cấp số lúc viết. Phiếu này không làm.

**Sửa sau `/task-review` lần 1 (26/12/2026, NEEDS-FIX).** Sang yêu cầu nguyên văn: "sửa TASK-118 theo review rồi chấm lại". Báo cáo review có hai chỗ nêu hai đường; phiếu theo đường đã đề xuất trong báo cáo:
- AC-1: giữ ý "dừng trước khi biên dịch". `compileFlutterBuild<Variant>` phụ thuộc task kiểm, kèm TC-10. Không đổi chữ thành "trước khi đóng gói".
- Kiểu build `profile`: xếp ngoài phạm vi, vì không phát cho người thử.

Các chỗ khác đã sửa:
- §1, §6.1: nêu giới hạn "không kiểm đúng môi trường".
- §6.2: viết lại cho đúng `cd-staging.yml`.
- FR-T118-2, AC-6: bắt `grep -q`/`-c`, phủ mọi output; thêm TC-11 và ca `AIzaFAKE` trong TC-05.
- FR-T118-3, §4: ghi mã thoát khi không thấy sản phẩm, cách gọi dưới `set -e`.
- FR-T118-4: dùng `jar cfM` tạo zip; thêm ca zip thiếu mục.
- TC-12: AAB prod thật. TC-13: AC-2.
- TC-06, TC-08: nêu chỗ lấy hai APK.
- Header ghi rõ cỡ. `Parallel` thêm TASK-019.

**Sửa sau `/task-review` lần 2 (26/12/2026, NEEDS-FIX).** Sang yêu cầu như trên:
- FR-T118-2: dùng `grep -a -c`, cấm `grep -q` trong ống dẫn dưới `pipefail` (đã đo rc 141); nhận loại theo đuôi file; chặn stderr của `unzip`; cách tách mã 2 với mã 1.
- TC-01, TC-07, TC-13: lệnh staging thêm `-t lib/main_staging.dart` theo `main`. Ghi điều kiện `android/gradlew` cho TC-04, TC-10.
- FR-T118-4: dự phòng `"$JAVA_HOME/bin/jar"`; thêm ca đuôi file khác.
- §6.1, §6.2, regex TC-11, câu trích ADR-E10, A3 theo cây `android/app/src/` trên `main`, header `Parallel`.

**Sửa sau `/task-review` lần 3 (26/12/2026, NEEDS-FIX).** Sang yêu cầu như trên:
- §1, §2: dẫn `DEPLOYS.md` trên nhánh `app/feat/task-086`, ghi chú dòng +13 trên `main`.
- TC-05 "sáu" thành "bảy". TC-09: cách làm khi Actions đang tắt. TC-07: điều kiện khoá ký staging.
- TC-13 thêm `--profile`. Thêm TC-14 cho AC-4 nhánh AAB.
- §4 câu mã 2, FR-T118-1 chỗ đặt `val`, FR-T118-5 chữ, header `Parallel` thêm PR #121.

**Sau `/task-review` lần 4 (26/12/2026, PASS)**, sửa bốn mục Minor, không đổi thiết kế:
- FR-T118-3: mã lạ khác 0 và 1 của script con cũng ra mã 2.
- §1: nói đúng đường đi của dòng DEPLOYS +11, +12 tới `main`.
- TC-08, TC-14: thêm kiểm output không khớp `AIza`.
- Câu mở đầu §10: TC-09 chạy trên CI.

Không sửa (Minor còn lại của lần 4): `tasks.named { … }` thay `tasks.matching` (chỉ ảnh hưởng tốc độ cấu hình, Flutter plugin cũng dùng `matching`); TC cho APK `prodRelease`, AAB `stagingRelease` (nối chung qua `pre<Variant>Build`); dẫn thêm NFR-AP-05.

AC-1, AC-2, AC-3, AC-6 và TC-01, TC-05, TC-07, TC-08, TC-09, TC-11, TC-13, TC-14 đổi chữ ở bản nháp chưa duyệt. Các chữ này đổi trước khi có mã, nên đây không phải đổi giá trị kỳ vọng của test đã chạy (hard rule #3).

**Còn chờ Sang:** không còn.

**Các câu đã hỏi (giữ để tra)**
- **Q1, chặn ở đâu:**
  - (a) Chặn cả hai lớp, Gradle và `check-android.sh`, như phiếu này. Đề xuất: Gradle dừng sớm ở mọi máy; script kiểm sản phẩm thật nên bắt cả trường hợp Gradle bị lách.
  - (b) Chỉ Gradle: ít file hơn, nhưng không kiểm sản phẩm.
  - (c) Chỉ script: không chạm Gradle nên có thể đi cỡ M, nhưng người quên chạy script thì vẫn lọt. Ngày 26/12, script đã chạy mà không bắt được lỗi.
- **Q2, cờ bỏ qua:** phiếu không cho cờ bỏ qua kiểm (§6.4). Cần build thử release khi không có file thì dùng bản `dev`. Sang muốn có cờ (ví dụ `-PskipFirebaseCheck`) thì ghi lại.
- **Q3, khoá ký bản build tay:** release staging thiếu `key.properties` hiện ký khoá debug (`build.gradle.kts`, `buildTypes.release`). CD chặn được, nhưng bản build tay thì không. Có gộp kiểm "APK staging không ký khoá debug" vào `check-android.sh` ở phiếu này không? Đề xuất: không, viết phiếu riêng để phiếu này giữ đúng một nguyên nhân.

**Giả định**
- A1: Đường dẫn sản phẩm theo bản Flutter đang ghim (`.fvmrc`): APK `build/app/outputs/flutter-apk/app-staging-release.apk`, AAB `build/app/outputs/bundle/prodRelease/app-prod-release.aab`. TC-12 kiểm đường dẫn AAB; khác thì sửa theo thực tế, ghi journal.
- A2: Byte `google_app_id` xuất hiện trong `resources.arsc` của APK có cấu hình: đã đo 26/12, bản +12 có, bản +11 không. Trong `base/resources.pb` của AAB, tên tài nguyên là chuỗi UTF-8 trong protobuf; TC-12 (AAB thật) và TC-05 (AAB giả) kiểm. Nếu pool chuỗi ở dạng khác thì chỉ ra âm tính sai, tức chặn nhầm, không lọt bản hỏng.
- A3: Plugin Google Services còn tìm file ở `android/app/src/<flavor>/` và `src/<flavor><BuildType>/`. Trên `main` (26/12), `android/app/src/` có `debug`, `debugTools`, `main`, `noDebugTools`, `profile`; không thư mục nào chứa `google-services.json`, nên task kiểm chỉ xét `android/app/google-services.json`. Sau này đặt file theo flavor (ví dụ khi tách prod) thì phải sửa task kiểm cùng lúc, nếu không sẽ chặn nhầm.

## 12. Files to Create/Modify

- `android/app/build.gradle.kts` — sửa
- `scripts/ci/check-android.sh` — sửa
- `scripts/ci/check-firebase-config.sh` — tạo mới
- `scripts/ci/check-firebase-config.test.sh` — tạo mới
- `.github/workflows/ci.yml` — sửa
- `.claude/rules/05-commands.md` — sửa
