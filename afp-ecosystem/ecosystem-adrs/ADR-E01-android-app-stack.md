# ADR-E01: Stack ứng dụng Android

**Status**: Accepted (Sang duyệt 26/10/2026) · **Scope**: afp-app · `travel-connect` · contract (header, thao tác chạy lâu) · Data safety
**Người quyết**: Sang (`00-authority.md`) · **Đối trọng**: Yến Nhi (Mobile TL) + agent `Mobile App Builder` · **Chặn**: mọi TASK afp-app · NFR-GD1-09 · khung đăng nhập (nhóm Nền) · mở closed testing

> Soạn 24/10/2026 · sửa 25/10/2026: chủ dự án chọn **Flutter** thay Kotlin + Jetpack Compose (DECISIONS 25/10). Sửa tại chỗ vì ADR còn `Proposed`. Thư viện cụ thể trong bảng Decision là đề xuất, Mobile TL ghim ở rule 02 khi scaffold. Liên quan: ADR-E05 (bản đồ), ADR-E06 (đăng nhập), ADR-E09 (crash), ADR-E10 (build, ký).

## Context

- Sản phẩm chỉ có **ứng dụng Android**, phát hành Google Play; iOS ngoài phạm vi (PRD-GD1 §5). App là bề mặt của F-GD1-01 → 08, 10, 11, 16, 26 → 33, 35, 39, 40 (`ECOSYSTEM-PRD.md` §2).
- Lịch: khung đăng nhập + tạo chuyến đi chạy được để mở closed testing — muộn nhất M1 − 14 ngày (WORKFLOW §16, DECISIONS 25/10); toàn GĐ1 kết thúc ở cổng M1. Team app: Sang + Yến Nhi (Mobile TL) (`ROLES-AND-AGENTS.md` §1).
- NFR-GD1-09: giao diện tiếng Việt; **phiên bản Android tối thiểu và target API chốt ở ADR này** (OQ-14 đã đóng phần ngôn ngữ, chuyển phần Android tối thiểu sang đây).
- NFR-ATP-03 / AC-F03.3: không lưu thông tin đăng nhập ở vùng dùng chung khi chưa bảo vệ, đo bằng quét APK + MASVS-STORAGE. Rule `afp-app/.claude/rules/02-tech-stack.md`: token chỉ ở kho Keystore-backed.
- AC-F37.7: bản build đạt target API Play yêu cầu tại thời điểm nộp xin production. Rule 02 app: đóng gói **AAB**, Play App Signing.
- App **không** gọi dịch vụ ngoài trừ đăng nhập Google và bản đồ hiển thị (`ECOSYSTEM-PRD.md` §1, PRD-GD1 §8.3). Tuyến đường lấy ở Backend (AC-F32.4).
- GĐ1 không offline, không đồng bộ thời gian thực (PRD-GD1 §5, OQ-05); máy chủ là nguồn dữ liệu. Lưu cục bộ là việc của GĐ2 (FL-22).
- GĐ1 không thu analytics (DECISIONS 23/10/2026 v1.6, AC-F37.5) — mọi SDK hay plugin thêm vào phải khai Data safety.

## Options

| Tiêu chí | A. Kotlin + Jetpack Compose (native) | B. Flutter | C. React Native (Expo) |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ. Credential Manager, Maps Compose, Keystore dùng trực tiếp | Đủ, qua plugin chính thức của Google/Firebase cho đăng nhập Google, bản đồ, crash; lưu trữ bảo mật qua plugin dùng Keystore | Đủ, qua thư viện cộng đồng; build native hay lỗi khi nâng target API |
| Kịp lịch GĐ1 | Kịp nếu có người quen Android | Kịp — **chủ dự án chọn**; hot reload rút vòng sửa giao diện | Kịp nếu team mạnh React; rủi ro build cao nhất |
| Rủi ro khoá nhà cung cấp | Thấp — nền tảng chính thức | Trung bình — phụ thuộc framework + plugin | Trung bình — phụ thuộc framework + thư viện cộng đồng |
| Quyền riêng tư / Data safety | Ít SDK trung gian nhất | Plugin có thể kéo thêm quyền/SDK — phải soi merged manifest (ADR-E10 đã có bước kiểm) | Như B, nhiều phụ thuộc gián tiếp hơn |
| Cách thử nhanh (spike ≤4h) | Mẫu Compose + 1 màn gọi API mock trên máy thật | Mẫu Flutter + go_router + 1 màn gọi API mock + bản release đã obfuscate trên máy thật | Tương tự bằng Expo dev build |
| Mở rộng sau | Chỉ Android | Cùng mã cho iOS nếu phạm vi đổi (cần CR L1) | Cùng mã cho iOS |

## Decision

Chọn **B — Flutter**, áp cho toàn GĐ1:

| Hạng mục | Chốt |
|---|---|
| Ngôn ngữ, SDK | Dart 3.x · Flutter kênh stable, ghim phiên bản cho cả team và CI bằng FVM (`.fvmrc`) — bản cụ thể ở rule 02 khi scaffold |
| UI | Widget Material 3 · chuỗi hiển thị tiếng Việt qua `flutter_localizations` + tệp ARB (một locale `vi`) (NFR-GD1-09, rule 03 luật 5) |
| Điều hướng | `go_router`. GĐ1 **không** dùng App Links: liên kết trong email mở trang web của Backend (AC-F02.7, AC-F05.6, ADR-E06) |
| State, DI | Riverpod (`flutter_riverpod`) — vừa giữ state vừa cấp phụ thuộc; lớp presentation → state → domain → data (rule 03 app). Repository giả và thật đổi bằng override provider (ADR-E07) |
| Mạng | `dio`; một client typed theo contract; interceptor gắn `Authorization`, `X-Correlation-Id`, `Accept-Language`, `Idempotency-Key` (`_conventions.md` §5). Model JSON sinh bằng `freezed` + `json_serializable` |
| Thao tác chạy lâu | Gửi tạo lịch trình → nhận `202` + `jobId` → hỏi trạng thái định kỳ (`_conventions.md` §6). GĐ1 không dùng thông báo đẩy (FL-29 là GĐ2). Mở lại chuyến đi đọc trạng thái job từ máy chủ (AC-F14.8) |
| Lưu cục bộ | `shared_preferences` chỉ cho cờ không nhạy cảm (đã xem hướng dẫn F-GD1-35). Dữ liệu nhạy cảm do app tự giữ (nếu có) ở `flutter_secure_storage` (Keystore-backed). **Không** CSDL cục bộ ở GĐ1 (offline là FL-22, GĐ2) |
| Phiên đăng nhập | Theo ADR-E06; tắt sao lưu tự động cho vùng chứa phiên (`dataExtractionRules` trong `AndroidManifest.xml`) |
| Plugin phía app | Đăng nhập Google: `google_sign_in` + `firebase_auth` (chỉ custom token, ADR-E06) · Bản đồ: `mapbox_maps_flutter` (ADR-E05, sửa 26/10/2026; thay bằng `vietmap_flutter_gl` ở ADR-E05 sửa 26/12/2026 lần 3) · Crash: `firebase_crashlytics` (ADR-E09). **Không** plugin analytics, quảng cáo |
| minSdk | **26** (Android 8.0) — tester closed testing cần máy ≥ Android 8 |
| targetSdk / compileSdk | **36** (Android 16) — mức Play dự kiến áp cho app mới từ 31/08/2026; Mobile TL kiểm lại trên Play Console trước khi mở closed testing và trước khi nộp xin production (AC-F37.7) rồi ghim |
| Đóng gói | AAB: `flutter build appbundle --release --obfuscate --split-debug-info`; R8 cho phần Android; Play App Signing (ADR-E10) |
| Test | `flutter_test` (unit + widget) + `mocktail`; `integration_test` cho luồng chính; coverage `flutter test --coverage` (ngưỡng ở rule 02); ảnh chụp máy thật cho thay đổi UI (rule 08) |
| Lint | `flutter_lints`; `flutter analyze` không cảnh báo mới là điều kiện CI |

Điều kiện áp dụng: spike ≤4h trước khi Accepted — dựng mẫu Flutter + go_router + một màn gọi API mock, chạy bản release đã obfuscate trên một máy Android 8 và một máy Android 15/16, soi merged manifest xem plugin có kéo thêm quyền không. Không đạt ⇒ ghi lý do, cân nhắc A bằng ADR mới.

## Consequences

- Tốt: một bộ mã giao diện, hot reload rút vòng sửa màn; tên feature dạng `trip_create`, `itinerary_options` (rule 03) dùng được nguyên vì Dart đặt tên tệp kiểu snake_case; nếu sau này phạm vi thêm iOS thì tái dùng được mã (cần CR L1).
- Phải chấp nhận: thêm một tầng plugin giữa app và Android ⇒ mỗi lần Play nâng target API phải kiểm plugin còn hỗ trợ; merged manifest phải soi mỗi khi thêm plugin (ADR-E10 kiểm tự động).
- Phải chấp nhận: kích thước AAB lớn hơn app native vài MB vì kèm engine Flutter.
- Phải chấp nhận: giải mã stack crash cần tải **cả** mapping R8 **và** tệp symbol Dart lên Crashlytics mỗi bản release (ADR-E09, E10).
- Phải chấp nhận: minSdk 26 loại máy Android 7 trở xuống — chấp nhận vì không có nguồn yêu cầu hỗ trợ.

| Hệ / mục | Hệ quả |
|---|---|
| App | Điền rule 02 (Nền tảng: Flutter/Dart + FVM; Kiến trúc: Riverpod, go_router, dio; Test), rule 03 (cây `lib/` theo feature: `lib/core/`, `lib/features/<feature>/{presentation,state,domain,data}/`), rule 04 (hiện thực quy ước bằng dio + freezed), rule 05 (lệnh `flutter analyze`, `flutter test --coverage`, `dart run build_runner build`, `flutter build appbundle --flavor`), `architecture.md` §1–4 |
| ADR-E05 | Maps Compose ⇒ `mapbox_maps_flutter` (sửa 26/10/2026, trước đó `google_maps_flutter`; từ 26/12/2026 là `vietmap_flutter_gl`, ADR-E05 sửa lần 3) |
| ADR-E06 | Credential Manager ⇒ plugin `google_sign_in`; Firebase Auth SDK ⇒ `firebase_auth` |
| ADR-E09 | Thêm tải symbol Dart (`--split-debug-info`) bên cạnh mapping R8 |
| ADR-E10 | Pipeline app: `flutter analyze` → `flutter test --coverage` → `flutter build apk --flavor dev --debug` → kiểm merged manifest + phụ thuộc cấm; flavor `dev`/`staging`/`prod` bằng `--flavor` + `--dart-define` |
| Backend | Không đổi; app chỉ tiêu thụ contract |
| Contract | Giữ `_conventions.md` §5–6; xác nhận cơ chế hỏi trạng thái định kỳ cho job tạo lịch trình (chốt tham số ở `itinerary-api.md` theo ADR-E03) |
| Data safety | Chỉ các plugin ở bảng trên; mỗi plugin thêm sau = cập nhật Data safety trước bản phát hành đó |

- Việc phát sinh: TASK `foundation` scaffold app trong `travel-connect` (ngoại lệ có tên, WORKFLOW §5); cập nhật `afp-app/.claude/rules/02,03,04,05`; ghi dòng DECISIONS khi Accepted.

## Câu hỏi mở

- Tên gói (`applicationId`) bản phát hành — không đổi được sau khi tạo app trên Play Console. **Cần OQ mới** (chủ: Sang, hạn trước khi tạo app trên Play Console); chi tiết ở ADR-E08.

## Revisit khi

- Spike không đạt (plugin không chạy trên Android 8 hoặc kéo quyền bị cấm).
- Phạm vi thêm iOS (cần CR ở nấc L1) — khi đó thêm cấu hình iOS cho các plugin trên.
- Play nâng target API mà một plugin trong bảng chưa hỗ trợ trước hạn nộp xin production.
- GĐ2 cần lưu cục bộ (FL-22) ⇒ ADR-AP bổ sung CSDL cục bộ (vd `drift`).
