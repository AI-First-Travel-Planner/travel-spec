# TASK-160: Nền vị trí lúc dùng app: seam `geolocator`, quyền gần đúng, nút "Cho phép vị trí" ở RD-47

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11: thêm và ghim package, `AndroidManifest.xml`, Data safety, quyền vị trí; 1 màn, không endpoint, 24 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-160-noi-dang-o (1/3). TASK-160 làm nền vị trí. TASK-161 làm tab đầu RD-60 khi chưa có vị trí (theo chuyến đang đi, nút "Bật vị trí"). TASK-162 làm bảng tin theo toạ độ và tên nơi, chờ ghim contract CR-018
**Dependencies**: TASK-035 (file) — cùng tạo seam `lib/core/location/` và sửa manifest; phiếu nào lên sau thì dùng lại seam theo TASK-035 §11 khối "Theo ADR-AP-04". Package đã duyệt (`docs/tech-stack-deps.md:34`, ADR-AP-04 mục 1); không gọi API
**Parallel**: no — đụng thật với TASK-035 (seam, manifest, `check-android.sh`, TC-49): phiếu nào lên sau thì dùng lại seam theo TASK-035 §11 khối "Theo ADR-AP-04". Các file chung khác (`strings.dart`, `data_overrides.dart`, `app.dart`, `pubspec.yaml`) chỉ thêm dòng, xung đột merge là cơ học (xem "Kết quả `task-collision.sh`")
**Trạng thái**: Nháp 29/12/2026. `/task-review` (review độc lập): lượt một NEEDS-FIX, đã sửa; lượt hai còn số dòng design RD-47, đã sửa; lượt ba NEEDS-FIX (bản giả `FakeLocationService` chưa tả, chưa có TC bấm hai lần), đã sửa; lượt bốn PASS, sau đó thêm câu làm rõ bản giả (giá trị mặc định, giữ `check()`, `request()` chưa trả) và ý Đang tải ở TC-T160-4; lượt năm PASS (soát phần đổi). Sau `/implement-task`, Sang chốt đổi nhánh `deniedForever` (§11 A7): FR-T160-4, §4, §7, AC-T160-3, TC-T160-4, TC-T160-9. Spec ghim `49d136d` (travel-connect PR #199); bản sửa ở travel-spec PR #205, ghim lại sau khi PR đó merge, trước `/implement-task`. Chỉ đạt điều kiện `/implement-task` khi có lượt PASS. Sang chốt tách ba phiếu, gộp việc gỡ công tắc "Báo trễ khi không mở ứng dụng" vào phiếu này, dự phòng theo ADR-AP-04 mục 6 (journal `travel-connect/docs/progress/journal/2026-12-29-phieu-noi-dang-o.md`). Phần đổi ngày 29/12 về từ chối hẳn quyền vị trí (travel-spec PR #213): soát lượt đầu FAIL, đã sửa, lượt hai PASS (`358c220`)

## 1. Mục đích & Phạm vi

App có cách đọc vị trí máy dùng chung cho mọi màn, chỉ khi app đang mở, chỉ sau khi người dùng bấm cho phép. Nút "Cho phép vị trí" ở Quyền riêng tư (RD-47) mở hộp xin quyền thật của hệ điều hành, thay vì chỉ bật một cờ như bây giờ. "Ngừng dùng vị trí" làm mọi màn thôi đọc vị trí. Công tắc "Báo trễ khi không mở ứng dụng" bị gỡ vì app không xin vị trí nền (AC-TK-10.3).

**In-scope:**
- Ghim `geolocator: 14.2.0` và tạo seam `lib/core/location/` theo FR-T035-1 (TASK-035), cộng thêm tham số độ chính xác (ADR-AP-04 mục 8), cờ "đã cho dùng vị trí" (mục 7) và lối mở Cài đặt của app.
- `AndroidManifest.xml`: mở `ACCESS_COARSE_LOCATION`; gỡ `ACCESS_BACKGROUND_LOCATION` và service của plugin. `ACCESS_FINE_LOCATION` vẫn gỡ (TASK-035 mở).
- `scripts/ci/check-android.sh`: cho `COARSE`; báo lỗi nếu manifest gộp có quyền nền, `FOREGROUND_SERVICE_LOCATION` hoặc service của plugin.
- TC-49 của TASK-031 bỏ `COARSE` khỏi danh sách quyền phải gỡ (AC-25 sửa 28/12).
- RD-47: nút "Cho phép vị trí" gọi seam; gỡ công tắc nền, nhãn "Cả khi không mở", field `LaunchStore.locationBackground`.

**Out-of-scope:**
- Mọi thay đổi ở Khám phá (RD-60): TASK-161, TASK-162.
- `ACCESS_FINE_LOCATION`, RD-66 "Hôm nay": TASK-035.
- Hoàn tác sau "Ngừng dùng vị trí" (bảng Phản hồi của `rd-47-quyen-rieng-tu.md`): hiện chưa có ở mã, không thuộc phiếu này.
- Khai Data safety trên Play Console: việc của người phát hành khi mở track. Checklist `RELEASE-GOOGLE-PLAY.md` sửa trong cùng PR spec của phiếu.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:218-225`) | FR-TK-10: AC-TK-10.2 ("Ngừng dùng vị trí" thì app ngừng dùng vị trí), AC-TK-10.3 (không dùng vị trí khi app không mở, không xin quyền nền) |
| PRD NFR | NFR-02 (không lưu toạ độ), NFR-06 (xin quyền đúng lúc, khi người dùng bấm) |
| FEATURE-LIST v1.6 | F-10 (Quyền riêng tư: quyền vị trí); nền cho F-61 (TASK-161, 162) và F-52 (TASK-035) |
| ADR | ADR-AP-04 (`architecture.md` §6; travel-connect `docs/progress/cr-drafts/ADR-AP-04-vi-tri-thiet-bi.md`) mục 1, 2, 4, 7, 8 và Hệ quả · ADR-E10 sửa 28/12 (`COARSE` khi phiếu đầu tiên dùng vị trí lên) |
| Design | `afp-design/app/pages/rd-47-quyen-rieng-tu.md` dòng 24, 29-31, 55-58, 81-82 (Δ 29/12: bỏ công tắc nền, cùng PR spec này) · export `rd-47-quyen-rieng-tu.png` |
| Contract CONSUME | Không gọi API |
| TEST_PLAN | SP-21 (Quyền riêng tư) không đổi; thử tay trên máy thật ở TC-T160-9 |
| Phiếu liên quan | TASK-035 §11 khối "Theo ADR-AP-04" (việc của phiếu đầu tiên dùng vị trí; phiếu này nhận, trừ `FINE`) · TASK-031 AC-25, TC-49 (sửa 28/12) |
| Rule | 02 (dependency, manifest) · 03 luật 4 (một file import package) · 04 (không log vị trí, xin quyền đúng lúc) · 00-authority §D (quyền riêng tư) |
| **Chain** | CH-160-noi-dang-o: **TASK-160** nền vị trí (phiếu này) → TASK-161 tab đầu khi chưa có vị trí → TASK-162 bảng tin theo toạ độ (chờ CR-018) |

## 3. Yêu cầu chức năng

- **FR-T160-1 — Package và seam.** Ghim `geolocator: 14.2.0` (không `^`) trong `pubspec.yaml`; `pubspec.lock` có `geolocator_android` `5.3.1` như `docs/tech-stack-deps.md:34`. Seam ở `lib/core/location/`:
  - `location_service.dart`: `enum LocationAccess { granted, denied, deniedForever, serviceDisabled }`; `enum LocationPrecision { low, high }` (không đặt tên `LocationAccuracy` để khỏi trùng enum của `package:geolocator` trong file cài đặt); `class GeoPoint { final double lat, lng; }` với `toString()` trả `GeoPoint(…)`, không in số; `abstract interface class LocationService { Future<LocationAccess> check(); Future<LocationAccess> request(); Future<GeoPoint?> current({required LocationPrecision precision}); Future<bool> openAppSettings(); }`; `locationServiceProvider` mặc định ném `UnimplementedError`.
  - `geolocator_location_service.dart`: **file duy nhất** trong `lib/` import `package:geolocator`. `check()` không mở hộp thoại. `request()` gọi `Geolocator.requestPermission()`. Quyền `whileInUse` và `always` thì trả `granted`. Định vị của máy tắt thì trả `serviceDisabled`. `current(precision: low)` đọc một lần ở mức gần đúng; `high` ở mức cao. Cả hai giới hạn 10 giây. Lỗi hoặc quá giờ thì trả `null`, không throw. `openAppSettings()` mở trang Cài đặt của app. Lớp nhận các hàm gọi plugin qua tham số dựng (mặc định gọi `Geolocator`) để test không cần máy.
  - `data_overrides.dart`: `devOverridesWith` và `remoteOverridesWith` đều gắn `GeolocatorLocationService`.
- **FR-T160-2 — Cờ "đã cho dùng vị trí" (ADR-AP-04 mục 7).** `lib/core/location/location_consent.dart`: `locationConsentProvider` là `NotifierProvider<LocationConsent, bool>`, mặc định `false`. Seam đọc và ghi cờ qua provider này, không import `lib/app/`:
  - Cờ `false`: `check()` trả `denied` dù hệ điều hành còn quyền, và `current()` trả `null` mà không gọi plugin. Khi cờ bật, `deniedForever` và `serviceDisabled` giữ nguyên.
  - `request()` được hệ điều hành cấp quyền thì đặt cờ `true`, cho mọi màn gọi nó (RD-47 ở phiếu này, RD-60 ở TASK-161, RD-66 ở TASK-035).
  - Nối cờ với `LaunchStore.locationOn` (giá trị lưu qua `LaunchPersistence`) bằng widget `LocationConsentSync` ở `lib/app/location_consent_sync.dart`, đặt ngay dưới `LaunchScope`. Widget đọc `LaunchScope`: khi dựng và khi `LaunchStore` đổi thì đặt provider theo `locationOn`; provider đổi thì ghi lại `locationOn` và gọi `onChanged` của `LaunchScope` để lưu. `app.dart` bọc cây bằng widget này. Harness test nào dựng `LaunchScope` riêng (vd `test/privacy_delete_test.dart:47-51, 83`) cũng bọc nó, nhờ vậy `store.locationOn` trong test vẫn đúng. Đăng xuất giữ cờ như mọi lựa chọn của máy (TC-03 ở `test/app/sign_out_test.dart`).
  - Bản giả cho test widget `test/support/fake_location_service.dart`: `FakeLocationService` nhận `Ref` và đọc, ghi `locationConsentProvider` như seam thật. Cờ tắt thì `check()` trả `denied` và `current()` trả `null`; cờ bật thì `check()` trả giá trị cài sẵn. `check()` và `request()` cài sẵn mặc định `granted` (ca "d" dùng mặc định này). `request()` trả giá trị cài sẵn và bật cờ khi là `granted`. `check()` và `request()` có thể giữ chưa trả bằng một `Completer` do test điều khiển (ca bấm hai lần, ca Đang tải ở TC-T160-4); test hoàn tất `Completer` rồi mới kiểm số lần gọi. `current()` trả giá trị cài sẵn (mặc định `null`). `openAppSettings()` trả giá trị cài sẵn (mặc định `true`). Có bộ đếm số lần gọi `check()`, `request()` và `openAppSettings()`. Nhờ vậy ca "d" của `test/privacy_delete_test.dart` (dòng 146, 160, 165) giữ nguyên giá trị kỳ vọng.
- **FR-T160-3 — Manifest và CI (ADR-AP-04 Hệ quả).**
  - `AndroidManifest.xml`: bỏ dòng `ACCESS_COARSE_LOCATION … tools:node="remove"` (`:10`). Thêm `<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />` để không phụ thuộc SDK Vietmap tự khai. Thêm `ACCESS_BACKGROUND_LOCATION` với `tools:node="remove"`. Trong `<application>`, thêm `<service android:name="com.baseflow.geolocator.GeolocatorLocationService" tools:node="remove" />`. Giữ dòng gỡ `ACCESS_FINE_LOCATION` (`:9`) và `ACCESS_WIFI_STATE` (`:11`). Sửa chú thích `:8`: vị trí lúc dùng, mức gần đúng, qua `geolocator` (ADR-AP-04); `FINE` mở ở TASK-035; Wi-Fi state vẫn gỡ.
  - `scripts/ci/check-android.sh`: thêm `android.permission.ACCESS_COARSE_LOCATION` vào danh sách cho phép. Báo lỗi (mã 1) nếu manifest gộp có `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE_LOCATION` hoặc `com.baseflow.geolocator.GeolocatorLocationService`.
  - `test/android/vietmap_config_test.dart` TC-49: danh sách quyền phải gỡ còn `ACCESS_FINE_LOCATION`, `ACCESS_WIFI_STATE`; đổi tên ca "manifest gỡ ba quyền" cho đúng. Căn cứ: TASK-031 AC-25 sửa 28/12 theo ADR-AP-04, Type B đã duyệt, không phải sửa để xanh. Thêm kiểm: manifest nguồn có `ACCESS_BACKGROUND_LOCATION` và service plugin với `tools:node="remove"`.
- **FR-T160-4 — Nút "Cho phép vị trí" ở RD-47.** Trong `_LocationSheet` (`privacy_screen.dart:231-240`), nút gọi `request()` của seam; bỏ `..locationOn = true`. Kết quả:
  - `granted`: cờ đã bật trong seam. Đóng tấm, snackbar "Sẽ báo khi bạn có thể trễ từ 15 phút" (`L10n.privacyLocationAllowed`, như hiện có), dòng Vị trí hiện "Khi dùng ứng dụng".
  - `denied`: đóng tấm, snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được.", dòng Vị trí giữ "Đang tắt".
  - `deniedForever` (sửa 29/12, §11 A7): đóng tấm, snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được." kèm nút "Mở Cài đặt", dòng giữ "Đang tắt". Chỉ khi bấm nút mới gọi `openAppSettings()`; app không tự rời sang Cài đặt.
  - `serviceDisabled`: đóng tấm, snackbar "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại.", dòng giữ "Đang tắt".
  - `openAppSettings()` trả `false`: snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được.", không kèm nút.
  - Bấm nhiều lần khi `request()` chưa xong: chỉ một lần gọi. Hệ điều hành huỷ hộp quyền thì plugin không trả kết quả; app quay lại trước mặt là bấm lại được.
- **FR-T160-5 — Trạng thái thật của quyền và nút "Ngừng dùng vị trí".**
  - Nhãn dòng Vị trí và trạng thái tấm đọc `check()` của seam (seam đã tính cờ, FR-T160-2): "Khi dùng ứng dụng" khi `granted`, còn lại "Đang tắt". Đọc lại khi mở màn và khi app quay lại trước mặt. Người dùng thu hồi quyền ở Cài đặt máy thì quay lại màn thấy "Đang tắt" và nút "Cho phép vị trí", không kẹt ở trạng thái bật. App không tự đổi cờ trong trường hợp này.
  - "Ngừng dùng vị trí" đặt cờ `false` qua `locationConsentProvider`, đóng tấm, snackbar "Đã ngừng dùng vị trí" như hiện có. Mở lại màn không tự gọi `request()` và không tự bật lại cờ.
- **FR-T160-6 — Gỡ công tắc nền.**
  - Bỏ `AppSwitchRow` "Báo trễ khi không mở ứng dụng" khỏi tấm. Bỏ nhãn "Cả khi không mở" và ba hằng `privacyLocationBackground`, `privacyLocationBackgroundSub`, `privacyLocationAlways` ở `strings.dart`.
  - Bỏ field `LaunchStore.locationBackground`. `fromJson` đọc bản lưu cũ có khoá `locationBackground` vẫn chạy, bỏ qua khoá đó; `toJson` không ghi nữa.
  - Sửa hai test đang kiểm công tắc này: `test/privacy_delete_test.dart` ca "d: bật, tắt rồi bật lại vị trí" và `test/app/sign_out_test.dart` TC-03. Đây là Type B theo quyết định gỡ công tắc của Sang ngày 29/12 (§11 A2), không phải sửa để xanh.

## 4. Giao diện & Trạng thái

Design: `afp-design/app/pages/rd-47-quyen-rieng-tu.md` (Δ 29/12 trong cùng PR spec: tấm "Vị trí" khi đang bật chỉ còn nút "Ngừng dùng vị trí"; dòng Vị trí ghi "Đang tắt" hoặc "Khi dùng ứng dụng"), export `rd-47-quyen-rieng-tu.png`. Hộp xin quyền là của hệ điều hành (SCR-EU-M05). Token, `AppButton`, snackbar lấy từ `MASTER.md`.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | `check()` chưa trả (thường dưới 100 ms) | Dòng Vị trí giữ nhãn lần trước; lần đầu mở màn thì theo cờ (`true` là "Khi dùng ứng dụng", `false` là "Đang tắt"); không khung xương | Không |
| Rỗng | Không áp dụng: dòng Vị trí luôn có nhãn | — | — |
| Lỗi | `check()` lỗi | Coi như "Đang tắt" (ADR-AP-04 mục 3) | Bấm "Cho phép vị trí" |
| Mất mạng | Không áp dụng: quyền vị trí không cần mạng | Như khi có mạng | — |
| Đang bật | `granted` | Nhãn "Khi dùng ứng dụng"; tấm có câu giải thích và nút "Ngừng dùng vị trí" | Ngừng |
| Đang tắt | Không `granted`, hoặc cờ tắt | Nhãn "Đang tắt"; tấm có nút "Cho phép vị trí" | Mở hộp quyền; đã từ chối hẳn thì snackbar có nút "Mở Cài đặt" |

Chữ mới (đổi chữ, mức L4 theo rule 08; ghi vào bảng Phản hồi của design RD-47 Δ 29/12 cùng PR spec; chốt khi Sang duyệt phiếu): "Chưa bật được vị trí. Các phần khác vẫn dùng được.", nút "Mở Cài đặt" (§11 A7) và "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại."

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API. Seam là giao diện nội bộ của app, chi tiết ở FR-T160-1, FR-T160-2.

## 5b. Data model & Migration

- **Module sở hữu**: `lib/app/` giữ `LaunchStore` (lưu bằng `FlagStore`, `shared_preferences`, khoá `launch.v1`, `lib/app/launch_persistence.dart:17`).
- **Diff với mã thật**: bỏ field `locationBackground` (`lib/app/launch_store.dart:25, 59, 86, 111, 149, 170`). Field `locationOn` giữ nguyên tên, kiểu `bool`, mặc định `false`.
- **Migration**: không đổi khoá `launch.v1`. Bản lưu cũ còn khoá `locationBackground` được đọc bình thường, khoá đó bị bỏ qua và mất ở lần lưu sau. Không cần bước chuyển.
- **Không lưu toạ độ**: seam không ghi `GeoPoint` vào `FlagStore`, tệp hay bộ nhớ dùng lâu (NFR-02, ADR-AP-04 mục 4).

## 6. Quy tắc nghiệp vụ & Biên

- Chỉ xin quyền khi người dùng bấm nút (NFR-06). Mở màn, mở tấm, quay lại app đều chỉ gọi `check()`.
- Cờ tắt thì mọi màn coi như chưa có quyền, kể cả khi hệ điều hành còn quyền (AC-TK-10.2).
- Không bao giờ có quyền nền trong manifest gộp, kể cả khi một SDK tự khai (AC-TK-10.3). CI chặn.
- `current()` không throw. Lỗi plugin, quá giờ hay định vị tắt thì trả `null`; màn gọi xử như chưa có vị trí.
- Người dùng chọn "Chỉ lần này" ở hộp quyền Android 11+: hệ điều hành trả `whileInUse`, seam trả `granted` và bật cờ. Khi hệ điều hành thu hồi quyền tạm, `check()` trả `denied`, nhãn "Đang tắt" (FR-T160-5).
- Không in toạ độ ở log, snackbar, lỗi, `toString()`.
- Test tự dựng `ProviderScope` mà mở RD-47 phải gắn `FakeLocationService` (provider mặc định ném `UnimplementedError`): bốn file test ở §12. Chỉ thêm override, không đổi giá trị kỳ vọng.

## 7. Xử lý lỗi

| Tình huống | Kết quả seam | UX |
|---|---|---|
| Hệ điều hành từ chối | `denied` | Snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được." |
| Đã từ chối hẳn | `deniedForever` | Snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được." kèm nút "Mở Cài đặt" |
| Định vị của máy tắt | `serviceDisabled` | Snackbar "Định vị của máy đang tắt. Bật trong Cài đặt của máy rồi thử lại." |
| Plugin ném lỗi ở `check()`, `request()` | `denied` | Như dòng đầu |
| `current()` lỗi hoặc quá giờ | `null` | Do màn gọi xử (TASK-161, 162, 035) |
| `openAppSettings()` không mở được | `false` | Snackbar "Chưa bật được vị trí. Các phần khác vẫn dùng được.", không kèm nút |

Không có mã lỗi API.

## 8. NFR liên quan

- NFR-02: không lưu, không log toạ độ (TC-T160-3, TC-T160-10).
- NFR-06: hộp quyền chỉ hiện sau khi bấm (TC-T160-4, TC-T160-5).
- AC-TK-10.3: merged manifest không có `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE_LOCATION`, service plugin (TC-T160-7, TC-T160-8).
- Trợ năng: nút ≥48dp, chữ 130% không vỡ tấm (rule 04).

## 9. Acceptance Criteria (EARS)

- **AC-T160-1** — WHEN người dùng bấm "Cho phép vị trí" ở RD-47 THE SYSTEM SHALL mở hộp xin quyền của hệ điều hành qua seam và chỉ bật cờ khi được cấp quyền.
- **AC-T160-2** — WHILE cờ "đã cho dùng vị trí" tắt THE SYSTEM SHALL trả `denied` ở `check()` và không đọc vị trí ở `current()`, dù hệ điều hành còn quyền.
- **AC-T160-3** — WHEN hệ điều hành báo đã từ chối hẳn THE SYSTEM SHALL hiện snackbar có nút "Mở Cài đặt" và chỉ mở Cài đặt của app khi người dùng bấm nút đó.
- **AC-T160-4** — WHEN người dùng bấm "Ngừng dùng vị trí" THE SYSTEM SHALL tắt cờ, lưu lựa chọn, và không tự xin lại quyền khi mở lại màn.
- **AC-T160-5** — THE SYSTEM SHALL build manifest gộp có `ACCESS_COARSE_LOCATION`, không có `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE_LOCATION`, `com.baseflow.geolocator.GeolocatorLocationService`; và `check-android.sh` báo lỗi khi một trong ba thứ đó xuất hiện.
- **AC-T160-6** — THE SYSTEM SHALL không còn công tắc "Báo trễ khi không mở ứng dụng" và nhãn "Cả khi không mở"; bản lưu cũ có `locationBackground` vẫn mở được app.
- **AC-T160-7** — THE SYSTEM SHALL chỉ import `package:geolocator` ở `lib/core/location/geolocator_location_service.dart`, và không đưa toạ độ vào `toString()`, log hay `FlagStore`.

## 10. Test Cases

| ID | Loại | Mô tả | Kỳ vọng | AC |
|---|---|---|---|---|
| TC-T160-1 | Unit | Seam với hàm plugin giả: quyền `whileInUse`, `always`, `denied`, `deniedForever`, định vị tắt; plugin ném lỗi | `granted`, `granted`, `denied`, `deniedForever`, `serviceDisabled`; lỗi → `denied` | AC-T160-1 |
| TC-T160-2 | Unit | Cờ tắt, plugin báo `whileInUse` | `check()` = `denied`; `current()` = `null`, hàm đọc vị trí của plugin không được gọi | AC-T160-2 |
| TC-T160-3 | Unit | `request()` được cấp → cờ bật; `current(low)`, `current(high)` truyền đúng mức; quá giờ → `null`; `GeoPoint(16.05, 108.2).toString()` | Cờ `true`; mức đúng; `null`; chuỗi không chứa `16.05`, `108.2` | AC-T160-1, 7 |
| TC-T160-4 | Widget | RD-47, `FakeLocationService` trả lần lượt `granted`, `denied`, `serviceDisabled`, `deniedForever` khi bấm "Cho phép vị trí"; `deniedForever` với `openAppSettings()` trả `false`; mở màn mà chưa bấm | Đúng snackbar và nhãn ở FR-T160-4; `deniedForever` hiện snackbar "Chưa bật được vị trí…" có nút "Mở Cài đặt" và chưa gọi `openAppSettings()`; bấm nút thì gọi 1 lần, trả `false` thì hiện lại snackbar đó không kèm nút; mở màn: `request()` không được gọi. Thêm: bấm "Cho phép vị trí" hai lần khi `request()` chưa trả thì `request()` chỉ được gọi 1 lần; lần đầu mở màn, `check()` chưa trả và cờ `true` thì dòng Vị trí hiện "Khi dùng ứng dụng" (cờ `false` thì "Đang tắt") | AC-T160-1, 3 |
| TC-T160-5 | Widget | Đang `granted` → "Ngừng dùng vị trí" → đóng rồi mở lại màn; rồi ca khác: đang `granted`, `check()` đổi sang `denied` (thu hồi ở Cài đặt máy) và gửi `AppLifecycleState.resumed` | Cờ `false`, `LaunchStore.locationOn = false` sau khi lưu; nhãn "Đang tắt"; `request()` không được gọi lại. Ca thu hồi: nhãn "Đang tắt", tấm có "Cho phép vị trí" | AC-T160-4 |
| TC-T160-6 | Widget + unit | Tấm đang bật không có "Báo trễ khi không mở ứng dụng" (`test/privacy_delete_test.dart`); `LaunchStore.fromJson({'locationOn': true, 'locationBackground': true})` (`test/core_logic_test.dart`, nhóm "LaunchStore và PlaceholderScreen") | Không thấy chữ đó; đọc được, `locationOn = true`, `toJson()` không có khoá `locationBackground` | AC-T160-6 |
| TC-T160-7 | Unit (đọc tệp) | TC-49 sửa: `FINE`, `WIFI_STATE` có `tools:node="remove"`; `COARSE` không bị gỡ; `ACCESS_BACKGROUND_LOCATION` và service plugin có `tools:node="remove"` | Đạt | AC-T160-5 |
| TC-T160-8 | CI | `flutter build apk --flavor dev --debug` rồi `bash scripts/ci/check-android.sh devDebug`; thêm tạm `FOREGROUND_SERVICE_LOCATION` vào manifest rồi chạy lại | Lần đầu mã 0 và manifest gộp có `ACCESS_COARSE_LOCATION`; lần sau mã 1 | AC-T160-5 |
| TC-T160-9 | Thử tay, máy thật Android 13+ | (a) Cài bản dev → Quyền riêng tư → Cho phép vị trí → "Khi dùng ứng dụng" → Ngừng → Cho phép. (b) Gỡ và cài lại bản dev → Cho phép vị trí → "Không cho phép" → Cho phép → "Không cho phép" → Cho phép → bấm "Mở Cài đặt" | (a) Nhãn đúng từng bước; lần Cho phép sau khi Ngừng bật lại ngay, không hiện hộp quyền vì hệ điều hành vẫn còn quyền. (b) Lần từ chối đầu: snackbar không có nút; lần từ chối thứ hai và lần Cho phép cuối: snackbar có nút "Mở Cài đặt", app không tự rời màn; bấm nút thì mở Cài đặt của app. Cấp quyền ở đó rồi quay lại: nhãn vẫn "Đang tắt" vì cờ còn tắt (FR-T160-2), bấm Cho phép lần nữa thì bật ngay, không có hộp quyền. Cả hai phần: không có thông báo dịch vụ chạy nền | AC-T160-1, 3, 4 |
| TC-T160-10 | Unit (quét mã, trong `test/core/location/geolocator_location_service_test.dart`) | Tìm `package:geolocator` trong `lib/` | Chỉ có `lib/core/location/geolocator_location_service.dart` | AC-T160-7 |
| TC-T160-11 | Widget | `LocationConsentSync` dưới `LaunchScope` với `LaunchStore(locationOn: true)`; rồi đổi provider sang `false` | Provider đọc `true`; sau khi đổi, `store.locationOn = false` và `onChanged` được gọi một lần | AC-T160-4 |

Smoke path: không thêm SP; kết quả TC-T160-9 ghi vào PR.

## 11. Giả định & Câu hỏi mở

- **A1 — Nối cờ qua provider ở `core`.** `LaunchStore` nằm ở `lib/app/` và được đưa xuống cây bằng `LaunchScope`, không phải provider. Seam ở `core` không import `lib/app/` (rule 03). Phiếu chọn `locationConsentProvider` ở `core`; `app.dart` đồng bộ hai chiều với `LaunchStore.locationOn` (FR-T160-2). Cách khác: màn tự đọc `LaunchScope` rồi truyền cờ vào từng lời gọi `check()`, `current()`. Cách này bị bỏ vì quên một chỗ là "Ngừng dùng vị trí" mất hiệu lực ở màn đó. ADR-AP-04 mục 7 để cách làm cho phiếu: Sang duyệt phiếu là chốt A1.
- **A2 — Type B ở hai test cũ.** Ca "d: bật, tắt rồi bật lại vị trí" (`test/privacy_delete_test.dart:143-167`) và TC-03 (`test/app/sign_out_test.dart:284, 321`) đang kiểm `locationBackground`. Phiếu bỏ các dòng đó. Ca "d" thêm `FakeLocationService` trả `granted` và bọc `LocationConsentSync` trong harness; giá trị kỳ vọng của `locationOn` (dòng 146, 149, 158, 165) giữ nguyên. Căn cứ: Sang chốt gỡ công tắc ngày 29/12 (journal của phiếu).
- **A3 — Chữ mới ở RD-47** (§4): Sang duyệt phiếu là chốt.
- **A4 — Data safety.** Phiếu này xin quyền nhưng không đọc hay gửi toạ độ đi đâu; phiếu đầu tiên gửi toạ độ (TASK-162 hoặc TASK-035) mới làm app "thu" vị trí. `RELEASE-GOOGLE-PLAY.md` dòng "Dữ liệu thu thập" sửa trong cùng PR spec theo hướng đó (ADR-E10 sửa 28/12). Khai trên Play Console là việc khi mở track (B-02).
- **A5 — Gói đi kèm.** `docs/tech-stack-deps.md:34` còn việc "xác nhận LICENSE trong pub cache khi thêm": phiếu đóng việc này và ghi các gói bắc cầu của `geolocator` có trong `pubspec.lock` (vd `geolocator_platform_interface`, `geolocator_android`) cùng license, như dòng `vietmap` (00-authority §C).
- **Rủi ro package**: bản `geolocator_android` khác `5.3.1` có thể đổi tên service. Chốt chặn là `check-android.sh` (FR-T160-3) và TC-T160-9.
- **A6 — Làm trước CR-018, chưa lên production một mình.** Sang chốt 29/12: TASK-160, 161 code trước khi CR-018 ký (sửa câu ADR-AP-04 dòng 3 và `architecture.md` §6); bản có hai phiếu này không lên track production tới khi TASK-162 hoặc TASK-035 lên (`RELEASE-GOOGLE-PLAY.md`, dòng Data safety).
- **A7 — Từ chối hẳn thì không tự mở Cài đặt (sửa 29/12, sau `/implement-task`).** Plugin `geolocator_android` 5.3.1 trả `deniedForever` ngay ở lần bấm "Không cho phép" thứ hai (`PermissionManager.onRequestPermissionsResult`), không phân biệt với đã từ chối từ trước. Mở Cài đặt ngay sẽ đẩy người vừa từ chối ra khỏi app. Sang chốt 29/12: snackbar kèm nút "Mở Cài đặt", cùng cách với FR-T165-4 (journal `travel-connect/docs/progress/journal/2026-12-29-task-160-trien-khai.md`). TASK-161 FR-T161-5 sửa theo ở nhánh `request()`.
- Không có câu hỏi chặn.

## 12. Files to Create/Modify

- `pubspec.yaml` — sửa (ghim `geolocator: 14.2.0`)
- `pubspec.lock` — sửa (sinh lại)
- `lib/core/location/location_service.dart` — tạo mới
- `lib/core/location/location_consent.dart` — tạo mới
- `lib/core/location/geolocator_location_service.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (gắn `GeolocatorLocationService`)
- `lib/app/location_consent_sync.dart` — tạo mới
- `lib/app/app.dart` — sửa (bọc `LocationConsentSync`)
- `lib/app/launch_store.dart` — sửa (bỏ `locationBackground`)
- `lib/features/profile/presentation/privacy_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa (bỏ ba hằng công tắc nền, thêm hai câu snackbar)
- `android/app/src/main/AndroidManifest.xml` — sửa
- `scripts/ci/check-android.sh` — sửa
- `test/android/vietmap_config_test.dart` — sửa (TC-49)
- `test/core/location/geolocator_location_service_test.dart` — tạo mới
- `test/support/fake_location_service.dart` — tạo mới (bản giả theo FR-T160-2, dùng chung với TASK-161)
- `test/app/location_consent_sync_test.dart` — tạo mới
- `test/core_logic_test.dart` — sửa (TC-T160-6 phần `fromJson`)
- `docs/tech-stack-deps.md` — sửa (A5)
- `test/privacy_delete_test.dart` — sửa
- `test/app/sign_out_test.dart` — sửa
- `test/settings_screen_test.dart` — sửa (gắn `FakeLocationService`)
- `test/features/profile/presentation/notifications_settings_screen_test.dart` — sửa (gắn `FakeLocationService`)
- `test/features/profile/presentation/settings_legal_documents_test.dart` — sửa (gắn `FakeLocationService`)

## Kết quả `task-collision.sh`

`TASKS_DIR=<travel-spec>/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-160`, 29/12/2026, nhánh `app/spec/task-160-162-noi-dang-o` (chạy lại trên `49d136d` ở `/task-review` lượt ba: giống hệt):

```
# File TASK-160 đụng chung với task khác (nhóm việc Hoàn thiện)
- lib/core/di/data_overrides.dart → TASK-028 TASK-029 TASK-032 TASK-033 TASK-034 TASK-035 TASK-037 TASK-038 TASK-039 TASK-040 TASK-043 TASK-051 TASK-083 TASK-086 TASK-089 TASK-094 TASK-101 TASK-102 TASK-103 TASK-108 TASK-109 TASK-110 TASK-111 TASK-112 TASK-113 TASK-114 TASK-121 TASK-123 TASK-145 TASK-148 TASK-149 TASK-151 TASK-152 TASK-153 TASK-160 TASK-161 TASK-162
- lib/core/l10n/strings.dart → TASK-028 TASK-029 TASK-034 TASK-040 TASK-042 TASK-082 TASK-083 TASK-084 TASK-085 TASK-099 TASK-100 TASK-101 TASK-102 TASK-103 TASK-120 TASK-123 TASK-149 TASK-152 TASK-153 TASK-155 TASK-156 TASK-160
- pubspec.yaml → TASK-028 TASK-029 TASK-031 TASK-034 TASK-035 TASK-037 TASK-038 TASK-039 TASK-040 TASK-041 TASK-042 TASK-043 TASK-044 TASK-052 TASK-082 TASK-138 TASK-151 TASK-152 TASK-153 TASK-160
- lib/app/app.dart → TASK-028 TASK-051 TASK-094 TASK-150 TASK-152 TASK-153 TASK-154 TASK-160
- docs/tech-stack-deps.md → TASK-031 TASK-041 TASK-082 TASK-138 TASK-151 TASK-152 TASK-153 TASK-160
- android/app/src/main/AndroidManifest.xml → TASK-031 TASK-035 TASK-044 TASK-152 TASK-153 TASK-160
- scripts/ci/check-android.sh → TASK-035 TASK-044 TASK-152 TASK-153 TASK-160
- test/settings_screen_test.dart → TASK-101 TASK-102 TASK-103 TASK-160
- test/privacy_delete_test.dart → TASK-101 TASK-102 TASK-103 TASK-160
- test/features/profile/presentation/notifications_settings_screen_test.dart → TASK-102 TASK-155 TASK-160
- test/app/sign_out_test.dart → TASK-150 TASK-153 TASK-160
- lib/features/profile/presentation/privacy_screen.dart → TASK-102 TASK-103 TASK-160
- test/features/profile/presentation/settings_legal_documents_test.dart → TASK-103 TASK-160
- test/core_logic_test.dart → TASK-085 TASK-160
- test/android/vietmap_config_test.dart → TASK-031 TASK-160
- lib/core/location/location_service.dart → TASK-035 TASK-160
- lib/core/location/geolocator_location_service.dart → TASK-035 TASK-160
```

Phiếu chưa có `feat(` hay `fix(` ở travel-connect `origin/main` (kiểm `git log origin/main -E --grep="(feat|fix)\(TASK-NNN"`, 29/12; `origin/main` = `bda29e1`, kiểm lại ở `b1f3fb7`), có đụng file với phiếu này: TASK-034, 035, 037, 038, 039, 040, 042, 043, 044, 094, 112, 113, 138, 150, 151, 152, 153, 154, 155. TASK-156 đã có mã ở `main` (#191).

- Đụng thật, phải xếp lượt: TASK-035 (`location_service.dart`, `geolocator_location_service.dart`, `AndroidManifest.xml`, `check-android.sh`, `vietmap_config_test.dart`, `pubspec.yaml`). Phiếu nào lên sau thì dùng lại seam theo TASK-035 §11 khối "Theo ADR-AP-04".
- TASK-044, 152, 153 cùng sửa `AndroidManifest.xml`, `check-android.sh`, `pubspec.yaml` (thêm quyền hoặc package khác): sửa ở dòng khác nhau, xung đột merge là cơ học.
- Còn lại chỉ đụng `strings.dart`, `data_overrides.dart`, `app.dart`, `sign_out_test.dart`, `notifications_settings_screen_test.dart` (thêm hằng, thêm override, thêm dòng): xung đột merge là cơ học.
