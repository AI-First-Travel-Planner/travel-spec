# TASK-118: Chặn build staging và prod bản release khi thiếu cấu hình Firebase

**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: none — sửa build và script kiểm đang có, không chờ contract, dữ liệu hay phiếu khác
**Parallel**: yes — `TASKS_DIR=<thư mục phiếu travel-spec e52db8f> task-collision.sh "Nền" TASK-118` (26/12) ra "không có". Soát tay các nhóm khác: `scripts/ci/check-android.sh` trùng TASK-035, TASK-044 (nhóm Hoàn thiện, chưa có commit trên `main`); `.claude/rules/05-commands.md` trùng TASK-031 (PR #114 đang mở). Các phiếu này sửa chỗ khác trong cùng file, nên phiếu nào merge sau thì rebase. `android/app/build.gradle.kts` và `.github/workflows/ci.yml` không phiếu nào khác nhận
**Trạng thái**: Nháp 26/12. Sang yêu cầu viết phiếu ngày 26/12, sau khi bản APK staging 1.0.0+11 ra tay người thử mà không có cấu hình Firebase. Quy trình cỡ L theo rule 11 vì chạm Gradle. Sang chốt Q1–Q3 ngày 26/12 (§11). **Chưa chấm `/task-review`** (cần phiên độc lập)

## 1. Mục đích & Phạm vi

Ngày 26/12/2026, bản APK staging 1.0.0+11 build trong worktree `tc-task-086` đã gửi tới nhóm người thử `test-app` mà không có cấu hình Firebase. Hậu quả: đăng nhập không chạy được.

Nguyên nhân: `android/app/google-services.json` không được commit (`android/.gitignore`). `android/app/build.gradle.kts` thấy thiếu file thì lặng lẽ bỏ plugin Google Services. Build vẫn xanh, và `scripts/ci/check-android.sh stagingRelease` cũng không bắt được lỗi. Bản đó phải build lại thành 1.0.0+12 (`docs/progress/DEPLOYS.md`, dòng 26/12).

Phiếu này biến lỗi lặng lẽ thành lỗi dừng build, ở hai lớp:
1. Build release của flavor `staging` hoặc `prod` dừng ngay khi thiếu file.
2. Script kiểm sau build đọc thẳng APK hoặc AAB vừa build, báo lỗi khi sản phẩm không có cấu hình Firebase.

**Trong phạm vi**
- Gradle chặn `stagingRelease`, `prodRelease` (APK và AAB) khi thiếu `android/app/google-services.json`.
- `check-android.sh` kiểm `google_app_id` trong sản phẩm của `stagingRelease`, `prodRelease`.
- Test tự động cho phần kiểm sản phẩm, chạy trong CI.
- Rule 05 ghi lệnh test mới và danh sách file phải có khi build bản phát cho người thử.

**Ngoài phạm vi**
- Bản `dev` (mọi kiểu build) và bản debug của mọi flavor: vẫn build được khi thiếu file, như hiện nay. CI `ci.yml` build `devDebug` không có file.
- Chép tự động file bí mật vào worktree.
- Kiểm `key.properties` và khoá ký: CD đã từ chối bản ký khoá debug (`cd-staging.yml`, journal `2026-12-22-cd-app-distribution.md` AC-4). Bản build tay xem §11 Q3.
- Tách dự án Firebase prod (ADR-E10 Decision, bảng môi trường).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD, FEATURE-LIST | Không có FR riêng. Việc vận hành phục vụ yêu cầu bắt buộc phát hành Google Play (`CLAUDE.md` Project) |
| ADR | ADR-E10 Decision: bảng môi trường (dòng staging, prod: mỗi môi trường một dự án Firebase), bảng CI/CD dòng "Merge `main`", mục khoá ký staging (APK ký khoá staging phải đăng ký SHA vào Firebase staging, nếu không đăng nhập Google hỏng) · ADR-E06 (đăng nhập qua Firebase) · ADR-E09 (Crashlytics) |
| Sự cố | `docs/progress/DEPLOYS.md` dòng 1.0.0+11 (hỏng) và 1.0.0+12 (26/12/2026) |
| CI/CD | `.github/workflows/cd-staging.yml` bước "Đặt google-services.json và khoá ký staging" và `check-android.sh stagingRelease` · `.github/workflows/ci.yml` build `devDebug` |
| Design | n/a: không có màn |
| Contract | n/a: không gọi API |
| Rule | 02 (đóng gói, flavor) · 05 (lệnh) · 11 (dấu hiệu L: Gradle, flavor) · 00 §D (Google Play) |

## 3. Yêu cầu chức năng

**FR-T118-1: Gradle chặn build release của staging, prod.**
- Khi một task build của biến thể `stagingRelease` hoặc `prodRelease` chạy (APK hoặc AAB) mà thiếu `android/app/google-services.json`: build dừng ở bước đầu của biến thể đó, trước khi biên dịch.
- Lời báo tiếng Việt nêu tên biến thể, đường dẫn file thiếu, và chỗ lấy file: dự án Firebase của môi trường, hoặc thư mục phát hành chính. Không in nội dung file nào.
- Chỉ kiểm khi biến thể đó được build. Cấu hình Gradle (lúc đọc `build.gradle.kts`) không được ném lỗi: `flutter build apk --flavor dev --debug` và `./gradlew :app:dependencies --configuration stagingReleaseRuntimeClasspath` (đang dùng trong `check-android.sh`) vẫn chạy khi thiếu file.
- Giữ cách áp plugin Google Services như hiện nay: có file thì áp, thiếu thì bỏ.

**FR-T118-2: Script kiểm cấu hình Firebase trong sản phẩm.**
- Script mới `scripts/ci/check-firebase-config.sh <đường dẫn APK hoặc AAB>` đọc chính file sản phẩm:
  - APK: tìm `google_app_id` trong `resources.arsc`.
  - AAB: tìm `google_app_id` trong `base/resources.pb`.
- Không đọc thư mục `build/app/generated/res/process*GoogleServices`, vì thư mục này có thể còn sót từ lần build trước có file.
- Có `google_app_id`: mã thoát 0, in một dòng đạt. Không có: mã thoát 1, báo sản phẩm thiếu cấu hình Firebase. File không tồn tại hoặc không đọc được: mã thoát 2.
- Chạy được trên Git Bash Windows và runner `ubuntu-latest`. Không dùng công cụ ngoài những thứ hai nơi đều có sẵn; nếu dùng `aapt2` thì phải tự tìm trong Android SDK.

**FR-T118-3: `check-android.sh` gọi bước kiểm ở biến thể phát hành.**
- `check-android.sh stagingRelease` gọi script ở FR-T118-2 với `build/app/outputs/flutter-apk/app-staging-release.apk`.
- `check-android.sh prodRelease` gọi script đó với `build/app/outputs/bundle/prodRelease/app-prod-release.aab`. Đường dẫn AAB kiểm lại khi thi công.
- Biến thể khác (`devDebug`…) giữ nguyên hành vi.
- Lỗi Firebase cộng vào kết quả chung, cùng kiểu với lỗi quyền và lỗi thư viện cấm. Script vẫn in đủ mọi lỗi trước khi thoát.

**FR-T118-4: Test và CI.**
- `scripts/ci/check-firebase-config.test.sh` tự tạo trong thư mục tạm bốn file zip nhỏ: APK có và không có `google_app_id`, AAB có và không có `google_app_id`. Script kiểm mã thoát 0, 1, 1, 0 tương ứng, cộng ca đường dẫn không tồn tại ra mã 2. Không cần build Flutter.
- `ci.yml` chạy test này trong job đang có, trước bước build.

**FR-T118-5: Rule 05.**
- Thêm dòng lệnh test của FR-T118-4.
- Ghi chú dưới bảng: build `stagingRelease` hoặc `prodRelease` cần `android/app/google-services.json`, `android/key.properties` và keystore. Các file này không commit; build trong worktree khác thư mục phát hành chính thì chép sang trước.

## 4. Giao diện & Trạng thái

n/a: không có màn. Thứ người dùng thấy là lời báo trong terminal hoặc log CI:

| Tình huống | Hiện gì | Mã thoát |
|---|---|---|
| Build `stagingRelease`/`prodRelease` thiếu file | Lời báo FR-T118-1, build dừng | khác 0 (Gradle) |
| `check-android.sh stagingRelease`, sản phẩm thiếu `google_app_id` | "… thiếu cấu hình Firebase …", kèm lỗi khác nếu có | 1 |
| `check-firebase-config.sh`, file không có | "Không thấy …" | 2 |
| Đủ cấu hình | Dòng đạt như hiện nay | 0 |

## 5. Giao diện tích hợp & Dữ liệu

n/a: không gọi API. Dữ liệu đọc: `android/app/google-services.json` (chỉ kiểm có hay không, không đọc nội dung), APK hoặc AAB vừa build.

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Plugin Google Services vốn đã dừng build khi file có mà không có client trùng tên gói ("No matching client found…"). Vì vậy phiếu này chỉ cần kiểm file có hay không, không so `applicationId`.
2. CD (`cd-staging.yml`) ghi file từ secret trước khi build. Secret rỗng hoặc sai thì CD đỏ ngay ở bước build. Hiện nay CD sẽ build xong một bản thiếu Firebase rồi tải lên.
3. Lời báo và log không in nội dung `google-services.json`, khoá API, mật khẩu keystore (00 §D).
4. Không thêm cờ bỏ qua kiểm. Cần build thử release khi không có file thì dùng bản `dev` hoặc bản debug (§11 Q2).
5. Thư mục `build/app/generated` còn sót từ lần build có file không được làm bước kiểm báo đạt sai (FR-T118-2).

## 7. Xử lý lỗi

n/a: không có mã lỗi API. Mã thoát ở §4.

## 8. NFR liên quan

- Build `devDebug` không chậm thêm đáng kể: bước kiểm chỉ đăng ký cho hai biến thể release.
- `check-firebase-config.test.sh` chạy dưới 10 giây, không cần mạng.

## 9. Acceptance Criteria (EARS)

- AC-1: IF `android/app/google-services.json` không có WHEN build `stagingRelease` hoặc `prodRelease` (APK hoặc AAB) THE SYSTEM SHALL dừng build trước khi biên dịch, và báo thiếu file kèm đường dẫn.
- AC-2: IF `android/app/google-services.json` không có WHEN build bản `dev` hoặc bất kỳ bản debug nào THE SYSTEM SHALL build như hiện nay.
- AC-3: WHEN có `android/app/google-services.json` và build `stagingRelease` THE SYSTEM SHALL build đạt, và `check-android.sh stagingRelease` đạt.
- AC-4: IF APK `stagingRelease` hoặc AAB `prodRelease` không có `google_app_id` THEN `check-android.sh` SHALL thoát mã khác 0 và báo thiếu cấu hình Firebase, kể cả khi `build/app/generated` còn sót tài nguyên của lần build trước.
- AC-5: WHEN chạy `check-android.sh devDebug` THE SYSTEM SHALL không kiểm cấu hình Firebase.
- AC-6: WHILE báo lỗi thiếu cấu hình THE SYSTEM SHALL không in nội dung `google-services.json`, khoá hay mật khẩu.

## 10. Test Cases

Quy trình cỡ L: `test(TASK-118)` đỏ trước `feat(TASK-118)`. TC-05 là test tự động. Các TC còn lại là lệnh chạy tay trên máy build, dán log vào PR.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Tạm bỏ `android/app/google-services.json` → `flutter build apk --flavor staging --release --dart-define-from-file=config/staging.json` | Build dừng; log có "google-services.json" và "stagingRelease"; không có dòng nào của nội dung file | — |
| TC-02 | Như TC-01 → `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info=build/symbols` | Build dừng; log có "google-services.json" và "prodRelease" | — |
| TC-03 | Như TC-01 → `flutter build apk --flavor dev --debug` rồi `bash scripts/ci/check-android.sh devDebug` | Cả hai đạt như trước phiếu (AC-2, AC-5) | — |
| TC-04 | Như TC-01 → `cd android && ./gradlew -q :app:dependencies --configuration stagingReleaseRuntimeClasspath` | Chạy đạt: cấu hình Gradle không ném lỗi | — |
| TC-05 | `bash scripts/ci/check-firebase-config.test.sh` | APK có `google_app_id` → 0 · APK không có → 1 · AAB không có → 1 · AAB có → 0 · đường dẫn không tồn tại → 2 | — |
| TC-06 | `bash scripts/ci/check-firebase-config.sh build/deploys/app-staging-1.0.0+11-26eaad6.apk` và `…+12-26eaad6.apk` (APK thật của sự cố, còn trên máy build) | +11 → 1 · +12 → 0 | — |
| TC-07 | Có file → `flutter build apk --flavor staging --release --dart-define-from-file=config/staging.json` rồi `bash scripts/ci/check-android.sh stagingRelease` | Cả hai đạt (AC-3) | SP-01 trên APK này: đăng nhập được |
| TC-08 | Sau TC-07 (thư mục `build/app/generated/res/processStagingReleaseGoogleServices` có `google_app_id`), chép APK +11 đè lên `build/app/outputs/flutter-apk/app-staging-release.apk`, rồi chạy `bash scripts/ci/check-android.sh stagingRelease` | Thoát 1, báo thiếu cấu hình Firebase (AC-4) | — |
| TC-09 | CI `ci.yml` trên PR | Xanh; log có bước chạy TC-05 | — |

## 11. Giả định & Câu hỏi mở

**Sang chốt 26/12/2026** (chọn đúng phương án đề xuất ở cả ba câu):
- Q1: (a) chặn cả Gradle và `check-android.sh`.
- Q2: không có cờ bỏ qua.
- Q3: kiểm khoá ký của bản build tay viết thành phiếu riêng, cấp số lúc viết. Phiếu này không làm.

**Còn chờ Sang:** không còn.

**Các câu đã hỏi (giữ để tra)**
- **Q1, chặn ở đâu:**
  - (a) Chặn cả hai lớp, Gradle và `check-android.sh`, như phiếu này. Đề xuất: Gradle dừng sớm ở mọi máy; script kiểm sản phẩm thật nên bắt cả trường hợp Gradle bị lách.
  - (b) Chỉ Gradle: ít file hơn, nhưng không kiểm sản phẩm.
  - (c) Chỉ script: không chạm Gradle nên có thể đi cỡ M, nhưng người quên chạy script thì vẫn lọt. Ngày 26/12, script đã chạy mà không bắt được lỗi.
- **Q2, cờ bỏ qua:** phiếu không cho cờ bỏ qua kiểm (§6.4). Cần build thử release khi không có file thì dùng bản `dev`. Sang muốn có cờ (ví dụ `-PskipFirebaseCheck`) thì ghi lại.
- **Q3, khoá ký bản build tay:** release staging thiếu `key.properties` hiện ký khoá debug (`build.gradle.kts`, `buildTypes.release`). CD chặn được, nhưng bản build tay thì không. Có gộp kiểm "APK staging không ký khoá debug" vào `check-android.sh` ở phiếu này không? Đề xuất: không, viết phiếu riêng để phiếu này giữ đúng một nguyên nhân.

**Giả định**
- A1: Tên đường dẫn sản phẩm theo bản Flutter đang ghim (`.fvmrc`): APK `build/app/outputs/flutter-apk/app-staging-release.apk`, AAB `build/app/outputs/bundle/prodRelease/app-prod-release.aab`. Khác thì sửa theo thực tế khi thi công, ghi journal.
- A2: Byte `google_app_id` xuất hiện trong `resources.arsc` của APK có cấu hình. Đã thử ngày 26/12: bản +12 có, bản +11 không có. Trong `base/resources.pb` của AAB chưa thử, kiểm ở TC-02 hoặc TC-05.

## 12. Files to Create/Modify

- `android/app/build.gradle.kts` — sửa
- `scripts/ci/check-android.sh` — sửa
- `scripts/ci/check-firebase-config.sh` — tạo mới
- `scripts/ci/check-firebase-config.test.sh` — tạo mới
- `.github/workflows/ci.yml` — sửa
- `.claude/rules/05-commands.md` — sửa
