# ADR-E01: Stack ứng dụng Android

**Status**: Proposed · **Scope**: afp-app · contract (header, thao tác chạy lâu) · Data safety
**Người quyết**: Nhi (P3) · **Đối trọng**: Bình (P2) + agent `Mobile App Builder` · **Chặn**: mọi TASK afp-app · NFR-GD1-09 · khung đăng nhập S0 · closed testing 26/10/2026

> Soạn 24/10/2026. Chủ dự án Sang duyệt thành `Accepted` (cổng thi công, `docs/specflow/WORKFLOW.md` §4 điều kiện 2). Liên quan: ADR-E05 (bản đồ), ADR-E06 (đăng nhập), ADR-E09 (crash), ADR-E10 (build, ký).

## Context

- Sản phẩm chỉ có **ứng dụng Android**, phát hành Google Play; iOS ngoài phạm vi (PRD-GD1 §5). App là bề mặt của F-GD1-01 → 08, 10, 11, 16, 26 → 33, 35, 39, 40 (`ECOSYSTEM-PRD.md` §2).
- Lịch: khung đăng nhập + tạo chuyến đi chạy được trước **26/10/2026** để mở closed testing (PRD-GD1 §13 G1–G2, F-GD1-37); toàn GĐ1 kết thúc 12/11/2026. Team 4 người + agent AI (DECISIONS 23/10/2026); Mobile TL là Nhi (P3).
- NFR-GD1-09: giao diện tiếng Việt; **phiên bản Android tối thiểu và target API chốt ở ADR này** (OQ-14 đã đóng phần ngôn ngữ, chuyển phần Android tối thiểu sang đây).
- NFR-ATP-03 / AC-F03.3: không lưu thông tin đăng nhập ở vùng dùng chung khi chưa bảo vệ, đo bằng quét APK + MASVS-STORAGE. Rule `afp-app/.claude/rules/02-tech-stack.md`: token chỉ ở kho Keystore-backed.
- AC-F37.7: bản build đạt target API Play yêu cầu tại ngày nộp (09/11/2026). Rule 02 app: đóng gói **AAB**, Play App Signing.
- App **không** gọi dịch vụ ngoài trừ đăng nhập Google và bản đồ hiển thị (`ECOSYSTEM-PRD.md` §1, PRD-GD1 §8.3). Tuyến đường lấy ở Backend (AC-F32.4).
- GĐ1 không offline, không đồng bộ thời gian thực (PRD-GD1 §5, OQ-05); máy chủ là nguồn dữ liệu. Lưu cục bộ là việc của GĐ2 (FL-22).
- GĐ1 không thu analytics (DECISIONS 23/10/2026 v1.6, AC-F37.5) — mọi SDK thêm vào phải khai Data safety.
- Kỹ năng thực tế của team (Kotlin, Dart, TypeScript) **chưa có nguồn xác nhận** (`.scratch/sprint-plan/02-architecture.md` §9 câu 4 — tham khảo).

## Options

| Tiêu chí | A. Kotlin + Jetpack Compose (native) | B. Flutter | C. React Native (Expo) |
|---|---|---|---|
| Đáp ứng FL/NFR | Đủ. Credential Manager (đăng nhập Google), Maps Compose, Keystore dùng trực tiếp, không lớp cầu nối | Đủ, qua plugin cho Google Sign-In, Maps, lưu trữ bảo mật; thêm một lớp cần kiểm khi Play đổi target API | Đủ, qua thư viện cộng đồng; build native Android hay phát sinh lỗi khi nâng target API |
| Kịp lịch S0–S3 | Kịp nếu có ≥1 người quen Android; mẫu dự án chuẩn của Google | Kịp nếu team đã quen Flutter | Kịp nếu team mạnh React; rủi ro build cao nhất |
| Team đã quen | Chưa xác nhận | Chưa xác nhận | Chưa xác nhận |
| Rủi ro khoá nhà cung cấp | Thấp — nền tảng chính thức | Trung bình — phụ thuộc framework + plugin | Trung bình — phụ thuộc framework + thư viện cộng đồng |
| Quyền riêng tư / Data safety | Ít SDK trung gian nhất ⇒ khai Data safety dễ đối chiếu | Plugin có thể kéo thêm quyền/SDK — phải soi merged manifest | Như B, nhiều phụ thuộc gián tiếp hơn |
| Cách thử nhanh (spike ≤4h) | Dựng mẫu Compose + Navigation + 1 màn gọi API mock + Credential Manager trên máy thật | Tương tự bằng Flutter | Tương tự bằng Expo dev build |
| Lợi thế cho agent AI | Tài liệu chính thức dày, mẫu kiến trúc Google (UDF, ViewModel) ổn định | Tốt | Tốt |

Đa nền tảng (B, C) chỉ có giá trị khi làm iOS — ngoài phạm vi cả 3 giai đoạn (PRD-GD1 §5).

## Decision

Chọn **A — Kotlin + Jetpack Compose**, áp cho toàn GĐ1:

| Hạng mục | Chốt |
|---|---|
| Ngôn ngữ | Kotlin 2.x (ghim bản cụ thể ở rule 02 khi scaffold) · Gradle Kotlin DSL + version catalog |
| UI | Jetpack Compose + Material 3 · một Activity · chuỗi hiển thị ở resource `values` tiếng Việt (NFR-GD1-09, rule 03 luật 5) |
| Điều hướng | Navigation Compose, route type-safe. GĐ1 **không** dùng App Links: liên kết trong email mở trang web của Backend (AC-F02.7, AC-F05.6, ADR-E06) |
| State | MVVM/UDF: `ViewModel` + `StateFlow` theo lớp presentation → state → domain → data (rule 03 app) |
| DI | Hilt |
| Mạng | Retrofit + OkHttp + kotlinx.serialization; một client typed theo contract; interceptor gắn `Authorization`, `X-Correlation-Id`, `Accept-Language`, `Idempotency-Key` (`_conventions.md` §5) |
| Thao tác chạy lâu | Gửi tạo lịch trình → nhận `202` + `jobId` → hỏi trạng thái định kỳ (`_conventions.md` §6). GĐ1 không dùng thông báo đẩy (FL-29 là GĐ2). Mở lại chuyến đi đọc trạng thái job từ máy chủ (AC-F14.8) |
| Lưu cục bộ | DataStore cho cờ nhỏ (đã xem hướng dẫn F-GD1-35). **Không** Room ở GĐ1 (offline là FL-22, GĐ2) |
| Phiên đăng nhập | Theo ADR-E06; dữ liệu nhạy cảm do app tự giữ (nếu có) mã hoá bằng khoá Android Keystore; tắt sao lưu tự động cho vùng chứa phiên (`dataExtractionRules`) |
| SDK phía app | Đăng nhập Google: Credential Manager (ADR-E06) · Bản đồ: Maps Compose (ADR-E05) · Crash: Firebase Crashlytics (ADR-E09). **Không** SDK analytics, quảng cáo |
| minSdk | **26** (Android 8.0) — có `java.time`, Keystore ổn định, phủ phần lớn máy đang dùng; tester closed testing cần máy ≥ Android 8 |
| targetSdk / compileSdk | **36** (Android 16) — mức Play dự kiến áp cho app mới từ 31/08/2026; Mobile TL kiểm lại trên Play Console ngày 25/10 và 08/11 (AC-F37.7) rồi ghim |
| Đóng gói | AAB, R8 minify bản release, Play App Signing (ADR-E10) |
| Test | JUnit + coroutine test + Turbine cho ViewModel; Compose UI test cho luồng chính; ảnh chụp máy thật cho thay đổi UI (rule 08) |

Điều kiện áp dụng: spike ≤4h trước khi Accepted — dựng mẫu Compose + Navigation + một màn gọi API mock, chạy bản release đã minify trên một máy Android 8 và một máy Android 15/16. Không đạt ⇒ ghi lý do, cân nhắc B bằng ADR mới.

## Consequences

- Tốt: ít lớp trung gian nhất cho 3 tích hợp phía app (đăng nhập Google, bản đồ, crash); merged manifest dễ kiểm (ADR-E10); agent AI có tài liệu chính thức để bám.
- Phải chấp nhận: không dùng lại mã cho iOS; nếu team không ai quen Kotlin thì tốc độ S0–S1 chậm hơn — Revisit ngay.
- Phải chấp nhận: minSdk 26 loại máy Android 7 trở xuống — chấp nhận vì không có nguồn yêu cầu hỗ trợ.

| Hệ / mục | Hệ quả |
|---|---|
| App | Điền rule 02 (Nền tảng, Kiến trúc, Test), rule 03 (cây thư mục theo package Kotlin — tên feature `trip_create`, `itinerary_options` đổi sang dạng package hợp lệ, vd `tripcreate`), rule 05 (lệnh Gradle), `architecture.md` §1–4 |
| Backend | Không đổi; app chỉ tiêu thụ contract |
| Contract | Giữ `_conventions.md` §5–6; xác nhận cơ chế hỏi trạng thái định kỳ cho job tạo lịch trình (chốt tham số ở `itinerary-api.md` theo ADR-E03) |
| Data safety | Chỉ các SDK ở bảng trên; mỗi SDK thêm sau = cập nhật Data safety trước bản phát hành đó |

- Việc phát sinh: TASK `foundation` scaffold app (ngoại lệ có tên, WORKFLOW §4); cập nhật `afp-app/.claude/rules/02,03,05`; ghi dòng DECISIONS khi Accepted.

## Câu hỏi mở

- Tên gói (`applicationId`) bản phát hành — không đổi được sau khi tạo app trên Play Console. **Cần OQ mới** (chủ: P1, hạn 25/10/2026); chi tiết ở ADR-E08.
- Kỹ năng Kotlin của team — chưa có nguồn. **Cần OQ mới** hoặc Mobile TL xác nhận khi duyệt ADR.

## Revisit khi

- Spike không đạt hoặc team xác nhận không ai quen Kotlin/Compose.
- Phạm vi thêm iOS (cần CR ở L0).
- Play nâng target API buộc đổi thư viện trước 09/11/2026.
- GĐ2 cần lưu cục bộ (FL-22) ⇒ ADR-AP bổ sung Room hoặc tương đương.
