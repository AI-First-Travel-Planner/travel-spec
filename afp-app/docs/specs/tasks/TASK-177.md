# TASK-177: RD-36 Xin quyền máy ảnh trước khi chụp

**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-177-quyen-anh (1/2)
**Dependencies**: ADR-AP-03 sửa 30/12/2026, ADR-E10 sửa 30/12/2026 (cùng PR spec này) · TASK-151 (blocks, đã vào `main`) — lõi tải ảnh, seam `image_picker` · TASK-169 (blocks, đã vào `main`) — tấm "Ảnh đại diện"
**Parallel**: no — TASK-178 chờ phiếu này; trùng `android/app/src/main/AndroidManifest.xml`, `scripts/ci/check-android.sh` với TASK-035, 044, 152, 178; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 087, 094, 107, 162, 164, 165, 178; `test/me_screen_test.dart` với TASK-178; `.claude/rules/02-tech-stack.md` với TASK-034, 035, 040, 044, 152, 178; `docs/tech-stack-deps.md` với TASK-152, 178; sáu file ở `lib/core/shared/media/`, `lib/features/profile/`, `test/` với TASK-178 (đã kiểm bằng `task-collision.sh` 30/12/2026, chỉ kể phiếu chưa có mã ở `main`). File chung chỉ thêm dòng: phiếu vào sau rebase, sinh lại l10n
**Trạng thái**: Sang duyệt mockup và cách tách phiếu 30/12/2026 (journal `travel-connect/docs/progress/journal/2026-12-30-quyen-may-anh-thu-vien.md`). `/task-review` độc lập: lượt một NEEDS-FIX, đã sửa; lượt hai PASS. Chưa build, chưa chạy máy thật. Quy trình cỡ L (rule 11): `AndroidManifest.xml`, quyền máy.

## 1. Mục đích & Phạm vi

Bấm "Chụp ảnh" hiện mở thẳng ứng dụng máy ảnh, app không hỏi gì. Sang chốt app phải xin quyền trước khi mở máy ảnh. Phiếu này thêm bước giải thích, hộp xin quyền của Android và lối đi khi người dùng từ chối.

**Trong phạm vi**
- Khai quyền `CAMERA`, nới danh sách quyền của `check-android.sh`.
- Tấm "Cho phép dùng máy ảnh" hiện trước hộp của Android, chỉ khi chưa có quyền.
- Câu báo và nút "Mở Cài đặt" khi bị từ chối.
- Cập nhật rule 02 và `docs/tech-stack-deps.md`.

**Ngoài phạm vi**
- Quyền xem ảnh, lưới ảnh trong app: TASK-178.
- Khung ngắm trong app (RD-50, RD-54b): vẫn dùng ứng dụng máy ảnh của điện thoại.
- Nút "Chụp ảnh" ở RD-63 (`itinerary_screen.dart`): đang là câu "sẽ nối sau", không đổi.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-68: AC-KP-68.5 (đổi ảnh đại diện) · FR-NN-87 (ảnh tải lên) |
| FEATURE-LIST | F-68 (Should), F-87 |
| NFR | NFR-06 (xin quyền lúc bấm, kèm giải thích, từ chối vẫn dùng được phần khác), NFR-02, NFR-11 |
| ADR | ADR-AP-03 sửa 30/12/2026 phần (1) · ADR-E10 sửa 30/12/2026. Không có quyết định mới |
| Design | `afp-design/app/pages/rd-36-trang-ca-nhan.md` (RD-36h, Δ 30/12 TASK-177) · export `rd-36-trang-ca-nhan.png` (nền màn) · mockup Sang duyệt `travel-connect/spikes/design/rd-36-quyen-anh.html`, hàng "Chụp ảnh" |
| Contract CONSUME | Không gọi thêm endpoint nào |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-41, SP-35 |
| **Chain** | TASK-177 quyền máy ảnh → TASK-178 quyền xem ảnh, lưới ảnh. Phiếu này phát hành riêng được |

## 3. Yêu cầu chức năng

- **FR-T177-1 — Khai quyền.** Manifest thêm `CAMERA`, kèm `uses-feature` `android.hardware.camera` và `android.hardware.camera.autofocus` với `required="false"`. Thiếu hai dòng này thì Google Play coi máy ảnh là bắt buộc và ẩn app trên máy không có máy ảnh. `check-android.sh` cho phép đúng `CAMERA`.
- **FR-T177-2 — Biết đã có quyền chưa.** `ImageSourceClient` thêm `hasCameraPermission()`, chỉ đọc, không mở hộp nào. Bản thật hỏi `checkSelfPermission(CAMERA)` qua kênh `vn.travelconnect.app/camera_permission`, hàm `isGranted`, ở `MainActivity`. Kênh lỗi thì coi như chưa có quyền.
- **FR-T177-3 — Giải thích trước.** Bấm "Chụp ảnh" khi chưa có quyền thì hiện tấm "Cho phép dùng máy ảnh". "Tiếp tục" mở hộp của Android (do `image_picker` tự gọi khi manifest có `CAMERA`), được phép thì vào máy ảnh. "Để sau" về tấm "Ảnh đại diện". Đóng tấm thì về màn. Đã có quyền thì bỏ qua tấm này.
- **FR-T177-4 — Từ chối.** `image_picker` trả mã `camera_access_denied` thì seam trả kết quả "bị từ chối", tách khỏi "không mở được". Dưới ảnh hiện "Chưa có quyền dùng máy ảnh." và nút "Mở Cài đặt". Ảnh cũ giữ nguyên, "Chọn từ thư viện" vẫn chạy.
- **FR-T177-5 — Mở Cài đặt.** Dùng lại `LocationService.openAppSettings()` để mở trang cài đặt của app. Khi app trở lại màn, đọc lại quyền: đã có thì xoá câu báo, chưa có thì giữ tới khi người dùng mở lại tấm chọn hoặc rời màn. App không tự mở máy ảnh.

## 4. Giao diện & Trạng thái

Theo mockup đã duyệt. Component: `BottomSheet` (`showAppSheet`), `Button` chính và chữ, dòng lỗi dưới ảnh của TASK-169 (`AvatarStatusLine`). Tấm giải thích đặt ở `lib/core/shared/media/presentation/` để RD-50, RD-54 dùng lại.

| Trạng thái | Hiển thị |
|---|---|
| Chưa có quyền, bấm "Chụp ảnh" | Tấm "Cho phép dùng máy ảnh": câu giải thích, "Tiếp tục", "Để sau" |
| Hộp của Android | Android vẽ, chữ do Android đặt |
| Đã có quyền | Vào thẳng máy ảnh |
| Từ chối | "Chưa có quyền dùng máy ảnh." và "Mở Cài đặt", ở trang và trong tấm Sửa hồ sơ |
| Từ Cài đặt quay lại, đã cho phép | Câu từ chối mất, không báo gì thêm |
| Huỷ trong máy ảnh | Không đổi gì, không báo gì (TASK-169) |
| Đang tải, rỗng, lỗi, mất mạng của ảnh | Như TASK-169 §4, không đổi |

Câu giải thích: "Travel Connect cần quyền máy ảnh để bạn chụp ảnh. App chỉ mở máy ảnh khi bạn bấm “Chụp ảnh”."

Vùng chạm ≥ 48dp. Chữ 130%: tấm cao lên và cuộn được, nút không bị cắt. Câu từ chối là vùng đọc tự động (`liveRegion`).

## 5. Giao diện tích hợp & Dữ liệu

n/a: không gọi API mới. Ảnh chụp xong đi tiếp qua lõi TASK-151 như cũ.

Kênh nền tảng trong app (không phải contract):

| Kênh | Hàm | Tham số | Trả |
|---|---|---|---|
| `vn.travelconnect.app/camera_permission` | `isGranted` | Không | `bool` |

## 5b. Data model & Migration

n/a: không lưu gì xuống máy. Trạng thái quyền luôn hỏi Android, không nhớ lại, vì người dùng đổi được trong Cài đặt và mức "Chỉ lần này" tự hết.

## 6. Quy tắc nghiệp vụ & Biên

1. Không xin quyền lúc mở app, mở Trang cá nhân hay mở tấm "Ảnh đại diện".
2. "Chỉ lần này": lần chụp sau, nếu Android đã thu quyền thì tấm giải thích hiện lại.
3. Đã từ chối nhiều lần, Android không hiện hộp nữa và trả từ chối ngay: vẫn ra câu báo kèm "Mở Cài đặt".
4. Bấm "Chụp ảnh" lại sau khi từ chối: tấm giải thích hiện lại rồi mới tới hộp của Android.
5. Trong lúc đọc trạng thái quyền, chạm đúp không mở hai tấm. Màn đóng trước khi đọc xong thì dừng, không mở tấm.
6. Đang tải, gắn hoặc bỏ ảnh thì không mở tấm chọn (TASK-169 §6 mục 4), nên cũng không hỏi quyền.
7. Đổi quyền trong Cài đặt có thể khiến Android khởi động lại app: người dùng mở lại Trang cá nhân, không khôi phục bước đang dở.
8. Không log kết quả xin quyền kèm mã tài khoản.

## 7. Xử lý lỗi

Không có mã lỗi mới của Backend. Lỗi tải và gắn ảnh giữ bảng ở TASK-169 §7.

| Nguồn | HTTP | Câu hiện | Nút |
|---|---|---|---|
| `image_picker`: `camera_access_denied` | — | "Chưa có quyền dùng máy ảnh." | Mở Cài đặt |
| `image_picker`: lỗi khác (vd không có ứng dụng máy ảnh) | — | "Không mở được thư viện hoặc máy ảnh." | Chọn ảnh khác |
| Không mở được Cài đặt | — | Câu từ chối giữ nguyên | Mở Cài đặt |

## 8. NFR liên quan

- NFR-06: xin đúng lúc bấm, có giải thích, từ chối thì phần khác vẫn chạy.
- NFR-02: §6 mục 8. NFR-11: vùng chạm, chữ 130%, trình đọc màn hình.
- Google Play: quyền `CAMERA` không thêm loại dữ liệu vào Data safety so với TASK-169 (ảnh đã khai). Soát lại khi nộp.

## 9. Acceptance Criteria (EARS)

- **AC-T177-1** — WHEN người dùng bấm "Chụp ảnh" và app chưa có quyền máy ảnh, THE SYSTEM SHALL hiện tấm "Cho phép dùng máy ảnh" trước khi Android hỏi.
- **AC-T177-2** — WHEN người dùng bấm "Tiếp tục" và cho phép, THE SYSTEM SHALL mở máy ảnh và dùng ảnh vừa chụp như TASK-169.
- **AC-T177-3** — WHEN app đã có quyền, THE SYSTEM SHALL mở thẳng máy ảnh, không hiện tấm giải thích.
- **AC-T177-4** — IF người dùng từ chối, THEN THE SYSTEM SHALL giữ ảnh cũ, hiện "Chưa có quyền dùng máy ảnh." kèm "Mở Cài đặt", và vẫn cho chọn từ thư viện.
- **AC-T177-7** — WHEN app trở lại màn sau khi người dùng đã cho quyền trong Cài đặt, THE SYSTEM SHALL xoá câu "Chưa có quyền dùng máy ảnh.".
- **AC-T177-5** — WHEN người dùng bấm "Để sau", THE SYSTEM SHALL về tấm "Ảnh đại diện" và không xin quyền.
- **AC-T177-6** — THE SYSTEM SHALL khai máy ảnh là không bắt buộc, và manifest gộp chỉ thêm đúng quyền `CAMERA`.

## 10. Test Cases

Cỡ L: `test(TASK-177)` đỏ trước `feat(TASK-177)`.

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T177-1 | core/media | Kênh trả `true`; `false`; ném lỗi; không có kênh | `true`; `false`; `false`; `false` |
| TC-T177-2 | core/media | `image_picker` ném `camera_access_denied`; ném mã khác; trả `null`; trả tệp | Bị từ chối; không mở được; huỷ; có ảnh |
| TC-T177-3 | state (lõi) | Seam trả bị từ chối | `MediaUploadStopped` với `MediaIssue(cameraDenied)`, không gọi API |
| TC-T177-4 | state (ảnh đại diện) | Lõi dừng vì `cameraDenied` | Câu từ chối, nút "Mở Cài đặt", ảnh cũ còn, chọn ảnh khác được ngay |
| TC-T177-5 | widget | Chưa có quyền, bấm "Chụp ảnh" | Hiện tấm giải thích; seam chưa được gọi `pick` |
| TC-T177-6 | widget | "Tiếp tục"; "Để sau"; nút đóng | `pick(camera)` đúng một lần; về tấm "Ảnh đại diện"; về màn. Hai ca sau không gọi `pick` |
| TC-T177-7 | widget | Đã có quyền, bấm "Chụp ảnh" | `pick(camera)` ngay, không có tấm giải thích |
| TC-T177-8 | widget | Từ chối, rồi bấm "Mở Cài đặt"; trở lại app khi vẫn chưa có quyền; trở lại khi đã có quyền | Câu hiện dưới ảnh, `openAppSettings()` được gọi một lần; câu còn đó; câu mất, không gọi `pick` |
| TC-T177-9 | widget | 360 × 780, chữ 130%: tấm giải thích và câu từ chối | Không tràn, nút không bị cắt, vùng chạm ≥ 48dp |
| TC-T177-12 | widget | Từ chối khi đang ở tấm Sửa hồ sơ | Câu và nút "Mở Cài đặt" hiện trong tấm, chữ đang sửa còn nguyên |
| TC-T177-10 | android | Đọc `AndroidManifest.xml` | Có `CAMERA`; hai `uses-feature` có `required="false"` |
| TC-T177-11 | build | `flutter build apk --flavor dev --debug` rồi `check-android.sh devDebug` | Đạt; danh sách cho phép chỉ thêm `CAMERA`; manifest gộp vẫn giữ `required="false"` ở hai `uses-feature` |

TC-1, 2 ở `image_source_client_test.dart`; TC-3 ở `media_upload_controller_test.dart`; TC-4 ở `avatar_controller_test.dart`; TC-5 → 9, 12 ở `me_screen_test.dart`; TC-10 ở `media_permissions_test.dart`. Bốn trạng thái của màn đã có test ở TASK-169, giữ nguyên.

Bản giả `FakeImageSource` mặc định là đã có quyền, nên các ca cũ giữ nguyên kỳ vọng.

SP-41 chạy trên máy thật, staging. SP-35 bỏ kỳ vọng "Không có hộp xin quyền" theo lời chốt của Sang 30/12/2026.

## 11. Giả định & Câu hỏi mở

- A1: `image_picker_android` 0.8.13+26 tự xin quyền khi manifest có `CAMERA` (đọc mã `ImagePickerDelegate.java:547`, `:679`). Nâng plugin thì kiểm lại.
- A2: mở Cài đặt mượn `LocationService` vì hàm này mở trang cài đặt chung của app, không riêng vị trí. Tách ra seam riêng khi có nơi thứ ba cần.
- A3: khai `CAMERA` rồi thì người từ chối không chụp được trong app, kể cả bằng ứng dụng máy ảnh của điện thoại. Đây là cách Android hoạt động, Sang đã biết khi chốt.
- A4: TASK-040 (quét hoá đơn, chưa code) ghi "không có hộp xin quyền". Khi làm phiếu đó phải đi qua tấm giải thích của phiếu này.

## 12. Files to Create/Modify

- `android/app/src/main/AndroidManifest.xml` — sửa
- `android/app/src/main/kotlin/vn/travelconnect/app/MainActivity.kt` — sửa
- `scripts/ci/check-android.sh` — sửa
- `lib/core/media/image_source_client.dart` — sửa
- `lib/core/shared/media/domain/media_object.dart` — sửa
- `lib/core/shared/media/state/media_upload_controller.dart` — sửa
- `lib/core/shared/media/presentation/media_permission_sheet.dart` — tạo mới
- `lib/features/profile/state/avatar_controller.dart` — sửa
- `lib/features/profile/presentation/sheets/photo_sheet.dart` — sửa
- `lib/features/profile/presentation/widgets/me_avatar.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/support/fake_image_source.dart` — sửa
- `test/core/media/image_source_client_test.dart` — tạo mới
- `test/core/shared/media/media_upload_controller_test.dart` — sửa (thêm ca)
- `test/features/profile/state/avatar_controller_test.dart` — sửa (thêm ca)
- `test/me_screen_test.dart` — sửa (thêm ca)
- `test/android/media_permissions_test.dart` — tạo mới
- `.claude/rules/02-tech-stack.md` — sửa
- `docs/tech-stack-deps.md` — sửa
