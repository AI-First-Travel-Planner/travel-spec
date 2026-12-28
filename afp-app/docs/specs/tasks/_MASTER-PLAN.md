# Master plan — code màn app theo tính năng, dữ liệu giả trước, đổi sang backend bằng provider

> Ngày: 20/12/2026 · Người chốt: Sang · Ledger: `travel-connect/docs/progress/journal/2026-12-20-master-plan-ui-mock.md`
> Nguồn duy nhất: `travel-connect/docs/rd-spec/` ở commit `9c3e46d` (nhánh `app/feat/ui-nen-mock`): PRD v0.8, FEATURE-LIST v1.6, USERFLOW v1.1, TECH-ARCHITECTURE v0.3, `api-contracts/` v0.1-draft. Design: `specs/afp-design/app/pages/rd-*.md` + prototype `spikes/design/man-NN.js`.
> Không căn cứ ADR, không lấy PRD/contract/registry của travel-spec làm nguồn (Sang chốt 20/12). Cổng WORKFLOW §5 "ADR `Accepted`" treo cho các phiếu dưới đây.

## 1. Hiện trạng

- Nhánh `app/feat/ui-nen-mock` có UI của `ui-v2` (16.654 dòng Dart, 248 test xanh, `flutter analyze` sạch, build debug được).
- UI đã có cho RD-01, 11, 31, 61, 62, 63, 70, 71, 72, 73, 36, 39 và vài sheet. Chỉ có tầng `presentation`; dữ liệu giả viết cứng trong code (`lib/core/data/destination_catalog.dart`, `lib/features/itinerary_options/data/mock_planner.dart`, `lib/features/auth/data/account_service.dart`, `lib/core/models/*`); state bằng `setState` và `lib/app/app_state.dart` (`InheritedNotifier`).
- `pubspec.yaml` chưa có package ngoài Flutter.

**Hướng làm:** giữ nguyên giao diện. Mỗi phiếu tính năng thay chỗ đọc dữ liệu cứng bằng repository qua Riverpod, thêm 4 trạng thái màn, rồi bổ sung phần màn còn thiếu so với page spec. Màn chưa có UI thì dựng mới theo page spec.

## 2. Kiến trúc dữ liệu giả → backend (mọi phiếu theo đúng khuôn này)

```
lib/
  main.dart                         # bản thật: bootstrap(remoteOverrides)
  main_dev.dart                     # bản dev: bootstrap(fakeOverrides)
  bootstrap.dart                    # ProviderScope + chạy App
  core/
    di/data_overrides.dart          # ĐIỂM ĐỔI DUY NHẤT: fakeOverrides, remoteOverrides
    network/api_client.dart         # dio, baseUrl theo flavor
    network/api_interceptors.dart   # Authorization, X-Correlation-Id, Accept-Language, Idempotency-Key
    network/api_envelope.dart       # {success,data} · {success:false,error{code,messageVi,messageEn,details}}
    network/uuid_v7.dart            # sinh UUIDv7 cho Idempotency-Key, X-Correlation-Id
    result/failure.dart             # sealed Failure: offline · network · api(code, messageVi, fieldErrors) · server · unauthenticated
    result/result.dart              # Result<T> = Ok | Err(Failure); repository không throw
    mock/fixture_loader.dart        # đọc assets/fixtures/**.json, độ trễ giả
    mock/mock_scenario.dart         # công tắc kịch bản: bình thường · rỗng · lỗi · mất mạng · hết lượt AI
    jobs/job_poller.dart            # 202 + jobId, hỏi 2 giây/lần, huỷ được (TASK-007)
    widgets/state_view.dart         # 4 trạng thái chung SCR-EU-S02 (TASK-003)
  features/<feature>/
    domain/<x>.dart                 # entity thuần Dart
    domain/<x>_repository.dart      # abstract class, trả Future<Result<T>>
    data/dto/<x>_dto.dart           # freezed + json_serializable, đúng field của contract nháp
    data/<x>_mapper.dart            # dto → entity; null ⇒ trạng thái thiếu, không thành 0
    data/fake_<x>_repository.dart   # đọc fixture → CÙNG dto → mapper; giữ trạng thái trong bộ nhớ
    data/<x>_repository_provider.dart  # Provider<XRepository>, mặc định throw UnimplementedError
    state/<x>_controller.dart       # Notifier/AsyncNotifier, chỉ biết interface repository
    presentation/...                # widget, chỉ watch state, không gọi API, không parse JSON
assets/fixtures/<domain>/*.json     # chép từ ví dụ JSON trong docs/rd-spec/api-contracts/<domain>.md
test/fixtures_contract_test.dart    # mỗi fixture parse qua dto + mapper không lỗi
```

Luật:
1. Đổi sang backend = viết `remote_<x>_repository.dart` (dio, cùng dto) rồi sửa **một dòng** trong `remoteOverrides`. State và UI không đổi. Domain nào chưa có bản thật thì `remoteOverrides` tạm trỏ bản giả, có comment `// chưa có backend`.
2. Bản giả và bản thật parse cùng dto, nên fixture sai contract thì test đỏ ngay ở bản giả.
3. Fixture chỉ dùng cho bản dev: `main_dev.dart` gắn bản giả đọc `assets/fixtures/`; `main.dart` không đọc fixture.
4. Field màn cần mà contract nháp chưa có: không tự chế. Ghi §11 của phiếu, màn hiện nhãn thiếu theo rule 04.
5. Dùng chung giữa feature (vd danh sách chuyến ở RD-01 và RD-11) đặt ở `lib/core/shared/<x>/`, không import chéo feature (rule 03).
6. Giữ test cũ: mỗi phiếu chạy lại toàn bộ suite; 248 test hiện có phải xanh. Test cũ đỏ vì đổi cách lấy dữ liệu thì sửa phần dựng test (pump với `ProviderScope` + fake), **không sửa giá trị kỳ vọng** (hard rule #3).

## 3. Quy trình mỗi phiếu và ai làm

| Bước | Lệnh / skill | Model · effort |
|---|---|---|
| Viết phiếu FRS 12 mục | `/task-write` (khuôn `_TEMPLATE.md`) | Opus · medium |
| Tự chấm | `/task-review` (đối chiếu `docs/rd-spec/`, xem journal 20/12) | Opus · medium |
| Duyệt phiếu, commit `spec(TASK-NNN)` | Sang hoặc Nhi | người |
| Code | `/implement-task` · skill `ecc:dart-flutter-patterns`, `flutter-expert`, `superpowers:test-driven-development`, `ecc:flutter-test` | Sonnet · high |
| Review | agent `reviewer` + `ecc:flutter-reviewer` · `ecc:comment-analyzer` · `unslop:audit` cho phần UI | Sonnet · high |
| Ảnh máy thật, đối chiếu export | `adb exec-out screencap -p` (rule 08) | người + agent |
| Đóng phiếu, PR `(app)` | `/finish-task` | Sonnet · high |

**Comment trong mã:** tiếng Việt có dấu, ngắn, nói *vì sao* chứ không kể lại code. Chỉ comment chỗ có luật nghiệp vụ, giới hạn, hoặc cách làm không hiển nhiên; dẫn mã yêu cầu khi có (`// AC-AI-19.3: quá 60 giây thì trả lượt`). Không comment kiểu "Hàm này dùng để…", không câu mở đầu thừa, không ghi công AI (rule 10).

## 4. Sóng và phiếu

Ngân sách một phiếu: ≤8h · ≤24 file · ≤6 FR-T · ≤3 endpoint · ≤2 màn. `Nhóm việc` của mọi phiếu dưới đây: **Nền** (sóng 0) hoặc **Must còn lại** (sóng 1–2).

### Sóng 0 — Nền (chặn mọi phiếu sau)

| Phiếu | Việc | Truy vết | Endpoint | Phụ thuộc |
|---|---|---|---|---|
| TASK-002 | Nền dữ liệu giả và điểm đổi provider: ghim `flutter_riverpod`, `dio`, `freezed`, `json_serializable`, `build_runner`, `mocktail`; `core/network`, `core/result`, `core/mock`, `core/di`, `bootstrap.dart`, `main_dev.dart`; bọc app hiện có trong `ProviderScope`, UI không đổi | NFR mục 4 PRD (envelope, header, Idempotency), quy ước ở `api-contracts/README.md` §1 | 0 (client chung) | none |
| TASK-003 | Trạng thái chung SCR-EU-S02 (`StateView`: đang tải, rỗng, lỗi có thử lại, mất mạng) nối `Failure`; dựng ARB `vi` + `flutter_localizations`, chuyển chuỗi của `app/shell` và `StateView` sang ARB | SCR-EU-S02, rule 04, FR-TK-13 (báo mất mạng) | 0 | TASK-002 (blocks) |

### Sóng 1 — Luồng lõi lên lịch (UI đã có, tách data)

| Phiếu | Màn | Feature | Mã F · FR | Endpoint (contract nháp) | Phụ thuộc |
|---|---|---|---|---|---|
| TASK-004 | RD-11 Chuyến đi của tôi | `trips` + `core/shared/trip_list` | F-40, F-41 · FR-CD-40, 41 | `trip-manage` 2.1 GET trips · 2.2 deletion-preview · 2.3 DELETE | 002, 003 (blocks) |
| TASK-005 | RD-01 Trang chủ | `trip_create` (home) | F-16, F-40 · FR-AI-16 | `trip` 2.3 from-narrative · `plan` 2.7 quota (danh sách chuyến dùng lại `core/shared/trip_list`) | 004 (blocks: dùng `core/shared/trip_list`) |
| TASK-006 | RD-31 Thông tin chuyến | `trip_create` | F-17, F-23 · FR-AI-17, 23 | `trip` 2.1 destinations · 2.2 POST trips · 2.5 PATCH | 002, 003 (blocks) |
| TASK-007 | RD-61 AI đang lên lịch + `core/jobs/job_poller.dart` | `itinerary_options` | F-19 · FR-AI-19 | `plan` 2.1 plan-jobs · 2.2 GET job · 2.3 cancel | 002, 003 (blocks) |
| TASK-008 | RD-62 So sánh 3 phương án | `itinerary_options` | F-20, F-21 · FR-AI-20, 21 | `plan` 2.4 options · 2.5 report · 2.6 selection | 007 (blocks: cùng repository planner) |
| TASK-009 | RD-63 Lịch từng ngày (xem) | `itinerary` | F-24, F-27 · FR-LT-24, 27 | `itinerary` 2.1 GET itinerary · 2.2 places | 002, 003 (blocks) |
| TASK-010 | RD-63 sửa hoạt động (thêm, đổi giờ, xoá, cố định) | `itinerary` | F-25 · FR-LT-25 | `itinerary` 2.3 POST · 2.4 PATCH · 2.5 DELETE activity | 009 (blocks: cùng repository itinerary) |

### Sóng 2 — Tài khoản và hồ sơ (UI đã có, tách data)

| Phiếu | Màn | Feature | Mã F · FR | Endpoint | Phụ thuộc |
|---|---|---|---|---|---|
| TASK-011 | RD-71 Đăng ký, đăng nhập email (+ RD-71e/f khoá, phiên hết hạn) | `auth` | F-01, F-05 · FR-TK-01, 05 | `account` 2.1 legal · 2.2 registrations · 2.3 sessions | 002, 003 |
| TASK-012 | RD-72 Xác minh email, quên mật khẩu | `auth` | F-03, F-04 · FR-TK-03, 04 | `account` 2.6 GET me · 2.7 email-verification · 2.8 password-reset | 011 (blocks: cùng repository account) |
| TASK-013 | RD-74 Xoá tài khoản | `profile` | F-08 · FR-TK-08 | `account` 2.13 deletion-preview · 2.14 DELETE me | 011 (blocks: phiên đăng nhập) |
| TASK-014 | RD-73 Hồ sơ du lịch | `profile` | F-07 · FR-TK-07 | `account` 2.11 GET · 2.12 PUT travel-profile | 002, 003 |
| TASK-015 | RD-39 Cài đặt + đăng xuất | `profile` | F-09, F-11, F-12 · FR-TK-09, 11, 12 | `account` 2.10 GET/PATCH settings · 2.9 sign-out | 011 (blocks: đăng xuất xoá phiên) |
| TASK-016 | RD-36 Trang cá nhân | `profile` | F-68 · FR-KP-68 | `profile` 2.1 GET · 2.2 PATCH · 2.6 visited-cities | 002, 003 |
| TASK-017 | RD-70 Hướng dẫn lần đầu (cờ đã xem lưu `shared_preferences`) | `onboarding` | F-06 · FR-TK-06 | 0 | 002 |
| TASK-018 | RD-72d Dải nhắc xác minh email ở RD-11 và RD-39 (mang AC-02, AC-03 của TASK-012), sau Bước 0 gộp ui-v2 | `app` (`AccountScope`) + `core/widgets` | F-03 · FR-TK-03 | `account` v1.2 §2.3 GET me · §2.4 email-verification | Bước 0 (blocks) · 011 (blocks, commit `cd6f94f`, `f2dbfa6`, `eae0598`) · 012 (file) · 019 (file, `trips_screen.dart`; 019 đã vào trước ở `7880d2e`, 018 làm trên kết quả đó) — đã duyệt 22/12 |

Đăng nhập Google (F-02, `account` 2.4) để sau: PRD gắn `[AT-RISK — E-01]`.

### Sóng 3a — Nhóm Chuyến đi, UI dữ liệu giả (phiếu viết 22/12)

Sang chốt 22/12: viết phiếu cho 10 màn chưa code của nhóm Chuyến đi (`travel-connect/docs/progress/MAN-CHUA-CODE.md`). Chỉ UI và repository giả, chưa nối staging: `remoteOverrides` tạm trỏ bản giả. Package được gật ngay trong phiếu, treo hard rule #5 theo `00-authority` §C. Phiếu viết xong commit luôn. Ledger: `travel-connect/docs/progress/journal/2026-12-22-phieu-nhom-chuyen-di.md`. `Nhóm việc`: **Hoàn thiện**.

Ngoại lệ ngân sách (Sang chốt 22/12, lúc task-review TASK-030): phiếu sóng 3a chạy dữ liệu giả không áp trần "≤3 endpoint" của gate L; các trần khác (≤8h, ≤24 file, ≤6 FR-T, ≤2 màn) giữ nguyên. Phiếu nối backend sau này tách theo endpoint.

| Phiếu | Màn · khung | Feature | Package thêm (ghim 22/12) | Phụ thuộc chính |
|---|---|---|---|---|
| TASK-028 | RD-57 xem, trùng giờ, chọn giờ, chuyển ngày, tuỳ chọn, thiếu thông tin | `itinerary` | — | — |
| TASK-029 | RD-57c, f, h: dự phòng, ngân sách, ghi chú, chi tiêu | `itinerary` | — | 028 |
| TASK-030 | RD-58: xem chặng, đọc `Day.legs` thật (viết lại 28/12, không dữ liệu giả; đổi phương tiện, chặng tự nhập chờ route) | `itinerary` | — | 051, 052 |
| TASK-031 | RD-56 phần 1: seam `lib/core/map/` và Vietmap trên Android (viết lại 24/12, đổi sang Vietmap 26/12, không dữ liệu giả) | `core/map` | `vietmap_flutter_gl` 4.1.3 | — |
| TASK-086 | RD-56, 56b, 56d: bản đồ chuyến đi đọc staging | `map` | — | 031, 026 (file), 032 (file) |
| TASK-087 | RD-56c, 56e: danh sách chặng, nơi không định vị được | `map` | — | 086 |
| TASK-032 | RD-18 thêm nơi, quán, chỗ ở, tìm | `itinerary` | — | xem phiếu |
| TASK-033 | RD-18g: nhập thủ công (viết lại 26/12, nối backend) | `itinerary` | — | 032 · travel-backend #117 mục 2 |
| TASK-107 | RD-18h: ghim vị trí (tách từ TASK-033, 26/12) | `itinerary` | — | 033, 031 · travel-backend #117 mục 2 |
| TASK-034 | RD-19 tour + RD-18d | `tour` | — | 032 |
| TASK-035 | RD-66 nơi kế, thời tiết, gần bạn, quyền vị trí + seam `lib/core/location/` | `on_trip` | `geolocator` 14.2.0 | — |
| TASK-036 | RD-66d, e, f: trễ giờ, đổi khi mưa | `on_trip` | — | 035 |
| TASK-037 | RD-13 thành viên, mời, xin vào bằng mã, rời chuyến | `trip_collab` | — | — |
| TASK-038 | RD-13e–h: bình chọn | `trip_collab` | — | 037 |
| TASK-039 | RD-13i, m: hoạt động, hai người cùng sửa | `trip_collab` | — | 037 |
| TASK-040 | RD-54 quét hoá đơn + seam `lib/core/media/` | `expense` | `image_picker` 1.2.4 | — |
| TASK-041 | RD-16 bảng lịch trình PDF, gửi + seam `lib/core/export/` | `trip_export` | `pdf` 3.14.0, `share_plus` 13.3.1, `path_provider` 2.1.7 | — |
| TASK-042 | RD-16d–f: lịch trình xin visa | `trip_export` | `printing` 6.0.0 | 041 |
| TASK-043 | RD-15 phim trên bản đồ | `trip_recap` | — | 031 |
| TASK-044 | RD-15e–h: xuất video + seam `lib/core/video/` | `trip_recap` | Biến thể ffmpeg chờ Sang chọn (bản 6.0.0 là GPL, đề xuất `_min` 5.0.0 LGPL) · `gal` 3.0.2 | 043, 041 |

Phụ thuộc đầy đủ và kết quả `task-collision.sh` ghi ở header từng phiếu. F-49, F-50, F-51, F-57 trong FEATURE-LIST là "Could · Cần CR".

### Nối backend luồng chuyến đi (23/12)

Plan ở `travel-connect` `docs/progress/journal/2026-12-23-plan-noi-backend-luong-chuyen.md`.

| Phiếu | Màn | Feature | Endpoint | Phụ thuộc chính |
|---|---|---|---|---|
| TASK-051 | RD-63, RD-57 đọc lịch trình thật | `itinerary` | `itinerary-api` v0.11 §2.7 GET itinerary | 028, 029, 022 (đã merge) |
| TASK-120 (2/2) | RD-57 sửa hoạt động trên lịch thật: đổi giờ, chuyển ngày, xoá, cố định, hoàn tác | `itinerary` | `itinerary-api` v0.13 §2.8 PUT activities, §2.9 PATCH activity | 051, 028, 029, 032, 033 (đã merge) · 107 (file) |

### Màn theo artboard (24/12)

Ledger ở `travel-connect` `docs/progress/journal/2026-12-23-rd-61-man-cho-theo-artboard.md`. Số 082 cấp sau TASK-081 của backend để không trùng.

| Phiếu | Màn | Feature | Endpoint | Phụ thuộc chính |
|---|---|---|---|---|
| TASK-082 | RD-61 màn chờ AI theo artboard | `itinerary_options` | Không gọi mới (đọc `PlanJob` qua TASK-021) | 021 (đã merge) · RD-62 cỡ S (file `place_image.dart`) |

### Chi phí, chỗ ở, quán ăn (25/12)

Ledger ở `travel-connect` `docs/progress/journal/2026-12-25-phieu-chi-phi-cho-o-quan-an.md`. Số 089–094 đã cấp cho nhóm cộng đồng.

| Phiếu | Màn | Feature | Endpoint | Phụ thuộc chính |
|---|---|---|---|---|
| TASK-095 | RD-64 chi phí ước tính của lịch đã lưu | `itinerary` | `itinerary-api` v0.11 §2.7 (đã nối) | 088, 086, 085 (file) |
| TASK-096 | RD-63 chỗ ở, quán ăn của lịch đã lưu, chỉ xem | `itinerary` | §2.7 (đã nối) | 095, 088, 086, 085 (file) |
| TASK-097 | RD-63e, RD-64 cho phương án đang xem | `itinerary_options`, `itinerary` | §2.4 (đã nối) | 095, 096 · 085 (file) |

### Thông tin chuyến: giờ đi và về, hỏi số người (25/12)

Ledger ở `travel-connect` `docs/progress/journal/2026-12-25-gio-di-ve-so-nguoi.md`.

| Phiếu | Màn | Feature | Endpoint | Phụ thuộc chính |
|---|---|---|---|---|
| TASK-099 | RD-31 dòng và tấm "Giờ đi và về" | `trip_create`, `itinerary` (bảng giờ dùng chung) | `trip-api` v0.2 §2.2, 2.4, 2.5 (đã nối) | — |
| TASK-100 | RD-31m hỏi số người trước khi lên lịch | `trip_create` | §2.2, 2.5 (đã nối) | 099 (file) |

### Cài đặt nối backend (25/12)

Ledger ở `travel-connect` `docs/progress/journal/2026-12-25-noi-backend-cai-dat.md`.

| Phiếu | Màn | Feature | Endpoint | Phụ thuộc chính |
|---|---|---|---|---|
| TASK-101 | RD-47e, 47f người đã chặn | `profile` | `community-api` v0.1.3 §2.3 GET me/blocks, PUT, DELETE blocks | — |
| TASK-102 | RD-39e loại thông báo, nhãn ở RD-47 | `profile` | `notification-api` v0.1 §2.6 GET, PATCH settings | 101 (file) |
| TASK-103 | RD-39, RD-47 văn bản pháp lý, gỡ dòng chưa có máy chủ | `profile` | `account-api` v1.2 §2.1 GET legal (đã nối ở `auth`) | 102 (file) |

### Cộng đồng nối backend (26/12) · CH-108-noi-cong-dong

Ledger ở `travel-connect` `docs/progress/journal/2026-12-26-task-108-noi-cong-dong.md`. Thay dữ liệu mẫu của TASK-089 đến 094 (BLOCKERS B-17).

| Phiếu | Màn | Feature | Endpoint | Phụ thuộc chính |
|---|---|---|---|---|
| TASK-108 | Nền: DTO, mapper, tách cổng bình luận và an toàn | `core/shared/community` | `community-api` v0.1.3 §2.6 GET shared-trips/{id} | — |
| TASK-109 | RD-60 bảng tin, thích, lưu chuyến | `core/shared/community` | §2.7 GET feed · §2.8 PUT, DELETE like · §2.10 PUT, DELETE saved/shared-trips | 108 |
| TASK-110 | RD-09 bình luận | `core/shared/community` | §2.8 GET, POST comments · DELETE comment · PUT, DELETE comment like | 108 |
| TASK-111 | RD-08 hồ sơ người khác, chuyến của họ, theo dõi | `core/shared/community` | §2.1 GET profiles/{id} · §2.6 GET profiles/{id}/shared-trips · §2.2 PUT, DELETE follow | 108 |
| TASK-112 | Ẩn bài, ẩn người, chặn, báo cáo | `core/shared/community` | §2.3 hidden-posts, hidden-authors, blocks · §2.4 POST reports | 108 |
| TASK-113 | RD-10 chuyến được chia sẻ, chép chuyến | `core/shared/community`, `shared_trip`, `app` | §2.9 POST copies · `place-api` v0.2 §2.2 GET places/{id} | 108 (blocks, file) |

### Sóng 3 trở đi — chưa viết phiếu (viết khi xong sóng 2, cùng khuôn)

| Nhóm | Màn (ưu tiên trước) | Ghi chú |
|---|---|---|
| Lịch trình còn lại | (RD-57, RD-58, RD-18 đã có phiếu ở sóng 3a) · (RD-64 đã có phiếu TASK-095, 097) · RD-63 quản lý ngày, hoàn tác · RD-31 so thứ tự điểm đến (F-18) · RD-62d lên lịch lại (F-22) | Must/Should, contract `itinerary`, `trip` 2.6, `plan` |
| Bản đồ | (RD-56 đã có phiếu TASK-031, 086, 087 ở sóng 3a) | Seam `lib/core/map/` dựng ở TASK-031 |
| Tối ưu, trợ lý | RD-65 tối ưu · RD-28 La Cà · S05 hết hạn mức AI | `optimize`, `assistant` |
| Địa điểm | RD-06 chi tiết địa điểm · RD-36m/n đã lưu | `place`, `saved` |
| Thông báo, riêng tư | RD-05 hộp thông báo · RD-47 quyền riêng tư (F-71 chặn, báo cáo là Must) | `notification`, `safety` |
| Chuyến chung | (RD-13 đã có phiếu ở sóng 3a) · RD-14 chia sẻ · RD-22 chi tiêu | `share`, `expense` |
| Cộng đồng | RD-60 khám phá · RD-09 bài đăng · RD-08 trang người khác · RD-10 chuyến được chia sẻ · RD-04 tìm · RD-03 trò chuyện | `feed`, `search`, `chat` |
| Chờ duyệt package | RD-50 check-in, RD-02 bản đồ khám phá (RD-54, RD-66, RD-15, RD-16 đã có phiếu, package gật 22/12) | Rule 02 mục "Hạng mục cần ADR-AP": hard rule #5 vẫn chặn phần còn lại |
| Nối backend | Mỗi file contract một phiếu `remote_<x>_repository.dart` + sửa một dòng `remoteOverrides` | Sau khi Sang đọc backend và chốt contract |

## 5. Thứ tự chạy song song

```
TASK-002 → TASK-003 ─┬→ 004 → 005
                     ├→ 006
                     ├→ 007 → 008
                     ├→ 009 → 010
                     ├→ 011 ─┬→ 012
                     │       ├→ 013
                     │       └→ 015
                     ├→ 014
                     ├→ 016
                     └→ 017 (chỉ cần 002)
```

**Cách chạy (Sang chốt 20/12): tuần tự từng phiếu** — viết xong, code xong một phiếu mới viết phiếu kế tiếp. Sơ đồ trên chỉ là thứ tự phụ thuộc. Phiếu cùng feature đụng chung file repository nên xếp nối tiếp; khác feature chạy song song được, kiểm bằng `bash .claude/skills/_shared/task-collision.sh "<Nhóm việc>" TASK-NNN`.

## 6. Rủi ro

- Contract còn nháp: dto có thể đổi khi Sang đọc backend. Chỉ sửa `data/dto`, fixture và mapper; state, UI không đổi.
- Phiếu tài khoản dựa luồng đăng nhập qua Backend (`api-contracts/README.md` §1.2), phần này chưa chốt với backend.
- File UI lớn (`trip_info_screen.dart` 1.169 dòng, `day_plan_view.dart` 1.036 dòng) dễ làm vượt 24 file khi tách widget: phiếu nào vượt thì tách tiếp theo màn con.
- Chưa chạy trên máy thật; ảnh rule 08 cần điện thoại cắm USB.
