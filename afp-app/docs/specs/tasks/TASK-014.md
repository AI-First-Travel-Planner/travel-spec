# TASK-014: RD-73 Hồ sơ du lịch đọc và lưu qua backend staging, phương tiện chọn một

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~7h · **Session**: 1 Claude Code session (cùng phiên TASK-016, Sang chốt 22/12, `00-authority` §C)
**Chain**: none
**Dependencies**: TASK-016 (file) — cùng `lib/core/di/data_overrides.dart`, `test/settings_screen_test.dart`; phiếu này thêm override và một dòng repository giả sau phần của TASK-016 (nhánh `app/feat/task-016`, PR #26) · TASK-020 (file) — cùng `lib/core/di/data_overrides.dart`, đang làm ở phiên khác; mỗi phiếu thêm override riêng · `account-api.md` v1.2 (contract, đã pin, `signed`, `impl` trên staging) — test chạy bằng repository giả
**Parallel**: no — đụng `lib/core/di/data_overrides.dart` với TASK-004, TASK-016, TASK-019 · `test/settings_screen_test.dart` với TASK-012, TASK-015, TASK-016, TASK-018 (đã kiểm bằng `task-collision.sh`, kết quả ở cuối phiếu; TASK-020 khác nhóm việc nhưng cũng sửa `data_overrides.dart`). Chỉ thêm dòng override và một repository giả vào hai file dùng chung; làm nối tiếp trên nhánh TASK-016

## 1. Mục đích & Phạm vi

Sang chốt ngày 22/12/2026: nối RD-73 Hồ sơ du lịch với backend, đổi phương tiện yêu thích thành chọn một để khớp contract.

Hiện hồ sơ du lịch chỉ nằm trong bộ nhớ (`AppState.profile`): tắt app là mất, và AI không đọc được hồ sơ khi tạo phương án. Phiếu này cho RD-73 đọc hồ sơ của tài khoản đang đăng nhập từ máy chủ, lưu lên máy chủ khi bấm "Lưu hồ sơ", và đổi tấm phương tiện từ chọn nhiều sang chọn một.

**Trong phạm vi**
- Mở RD-73 đọc `GET /account/me/travel-profile`; đủ trạng thái đang tải, lỗi, mất mạng.
- "Lưu hồ sơ" gửi `PUT` cùng đường dẫn với toàn bộ hồ sơ; lỗi theo trường hiện đúng mục.
- Tấm phương tiện chọn một (design page RD-73, commit `design(rd-73)` 0293095).
- Đọc hoặc lưu xong thì chép hồ sơ sang `AppState.profile`, để RD-31 vẫn ghi "Theo hồ sơ: …" như hiện nay.

**Ngoài phạm vi**
- RD-31 tự đọc hồ sơ từ máy chủ khi chưa mở RD-73 trong phiên: thuộc luồng tạo chuyến (TASK-020 hoặc phiếu sau). Xem A2.
- Model `TravelProfile` ở `lib/core/models/travel_profile.dart` và bản nháp phương tiện từng chuyến ở `trip_info_screen` (chọn nhiều, `far`/`near`): không đổi. Chuyến đi có `preferredTransport` và `intercityTransport` riêng (`trip-api.md` v0.2).
- Phương tiện liên tỉnh riêng trong hồ sơ: contract chưa có field. Xem A3.
- Dọn hồ sơ trong `AppState` khi đăng xuất: đi theo đường dọn phiên của TASK-015.

## 2. Truy vết

| Loại | Căn cứ |
|---|---|
| Nghiệp vụ | `docs/rd-spec/PRD.md` FR-TK-07 (dòng 173–186): AC-TK-07.1, 07.2, 07.3. AC-TK-07.4, 07.5 thuộc RD-31, phiếu này chỉ giữ đường `AppState.profile` cho RD-31 (§1). Priority **Must** |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-01, UF-04 · `FEATURE-LIST.md` F-07, SCR-EU-73 |
| Design | `specs/afp-design/app/pages/rd-73-ho-so-du-lich.md` (sửa ở 0293095) khung RD-73, 73b, 73c, 73d, 73e, 73f · export `exports/screens/rd-73-ho-so-du-lich.png`, `rd-73-ho-so-du-lich@states.png` (RD-73c vẽ chọn nhiều, theo chữ ở page) · trạng thái chung `MASTER.md` §6 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/account-api.md` **v1.2** (`signed`) §2.7, §2.8, §3.2, §3.3, §3.4, §4.1 · `registry.md` dòng 18–19 (`impl`) |
| Consumer | `afp-app` (`registry.md` cột Màn: Hồ sơ du lịch) |
| Kiến trúc | Rule 03 · khuôn `RemoteProfileRepository` + `CommunityProfileApi` của TASK-016 · `ApiClient.get/put` · điểm đổi `lib/core/di/data_overrides.dart`. Không thêm package, không quyết định kiến trúc mới |
| Master plan | `_MASTER-PLAN.md` dòng 99: TASK-014 RD-73, `account` GET/PUT travel-profile |
| Quyết định | `docs/progress/journal/2026-12-22-task-014-phuong-tien-chon-mot.md`: chọn một, Ô tô cá nhân sáng hai chip, tuổi 18–120, Type B một test |
| Chain | none |

## 3. Yêu cầu chức năng

- **FR-T014-1 · Đọc hồ sơ.** Mở RD-73 thì gọi `GET /account/me/travel-profile`. Field `null` hiện là chưa chọn (không ô sở thích nào sáng, dòng ghi "Chưa chọn"). Hồ sơ chưa từng lưu (mọi field `null`) là trạng thái "Chưa điền", không phải lỗi.
- **FR-T014-2 · Lưu hồ sơ.** "Lưu hồ sơ" gửi `PUT` cùng đường dẫn với đủ 5 field (`age`, `interests`, `travelStyle`, `usualBudgetVnd`, `preferredTransport`); mục bỏ trống gửi `null`; không chọn sở thích nào thì `interests: null`, không gửi mảng rỗng. Không gửi `updatedAt`, không gửi `Idempotency-Key`. Trong lúc lưu nút có vòng chờ, bấm lại không gửi lần hai.
- **FR-T014-3 · Sau khi lưu.** Thành công: snackbar "Đã lưu hồ sơ du lịch.", hồ sơ máy chủ trả về thành mốc so sánh mới, nút mờ lại. Lỗi: giữ nguyên lựa chọn đang sửa.
- **FR-T014-4 · Phương tiện chọn một.** Tấm phương tiện cho chọn tối đa một giá trị trên cả hai nhóm. Chọn chip khác thì chip cũ tắt; bấm lại chip đang chọn thì bỏ chọn; "Xoá" bỏ chọn. "Ô tô cá nhân" ở hai nhóm là `private_car`: chọn ở nhóm nào thì cả hai chip cùng sáng. Dòng "Phương tiện yêu thích" hiện tên một phương tiện.
- **FR-T014-5 · Giữ RD-31.** Đọc hoặc lưu thành công thì chép hồ sơ sang `AppState.profile` (map theo §5), để "Theo hồ sơ" ở RD-31 dùng giá trị máy chủ.

## 4. Giao diện & Trạng thái

Màn `ProfileScreen` (RD-73) và ba tấm (phương tiện, ngân sách, tuổi), page `rd-73-ho-so-du-lich.md`.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | `StateView.loading` thay phần thân; thanh trên và nút quay lại vẫn dùng được; nút "Lưu hồ sơ" ẩn | Quay lại |
| Rỗng | Không có trạng thái riêng: hồ sơ trống là "Chưa điền" (page RD-73) | Chọn, nhập |
| Lỗi tải | `StateView.failure` với "Thử lại" | Thử lại đọc lại |
| Mất mạng khi tải | `StateView.failure(OfflineFailure)` với "Thử lại" | Thử lại |
| Đang lưu | Nút "Lưu hồ sơ" có vòng chờ | Không có |
| Lỗi lưu 422 | Câu `messageVi` của fieldError hiện dưới đúng mục (map `field` ở §7); giữ lựa chọn | Sửa rồi lưu lại |
| Lỗi lưu khác, mất mạng khi lưu | Snackbar câu lỗi chung hoặc câu mất mạng của `StateView`; giữ lựa chọn, nút còn sáng | Lưu lại |
| Lưu xong | Snackbar "Đã lưu hồ sơ du lịch.", nút mờ | Không có |

Các trạng thái Chưa điền, Đã điền, Có thay đổi, Quay lại khi chưa lưu, Ngân sách hoặc Tuổi không hợp lệ giữ như page RD-73 và màn hiện tại.

## 5. Giao diện tích hợp & Dữ liệu

**`GET /api/app/v1/account/me/travel-profile`** (§2.7) · Bearer · Response `200` `{success, data: TravelProfile}`.

**`PUT /api/app/v1/account/me/travel-profile`** (§2.8) · Bearer · Request body = `TravelProfile` không có `updatedAt`, thay toàn bộ · Response `200` `TravelProfile` đã lưu.

`TravelProfile` (§3.2), app đọc và gửi đúng các field này:

| Field | Kiểu | Null | Ràng buộc / map |
|---|---|---|---|
| `age` | integer | ✔ | App chặn ngoài 18–120 trước khi gửi (A1) |
| `interests` | `Interest[]` | ✔ | 1–8, không trùng; rỗng ⇒ gửi `null`. Thứ tự ô = `food`, `nature`, `beach`, `culture_history`, `shopping`, `entertainment`, `photography`, `relaxation` (= chỉ số `TravelOptions.likes`) |
| `travelStyle` | `TravelStyle` | ✔ | `budget`, `balanced`, `comfort` (= chỉ số `TravelOptions.styles`) |
| `usualBudgetVnd` | integer | ✔ | > 0 |
| `preferredTransport` | `TransportMode` | ✔ | Nhóm xa: `plane`, `train`, `coach`, `private_car` (= `moveFar` 0–3). Nhóm gần: `walking`, `motorbike`, `taxi_ride_hailing`, `private_car` (= `moveNear` 0–3) |
| `updatedAt` | ISO UTC | ✔ | Chỉ trong response; app không dùng |

Giá trị enum lạ trong response: bỏ qua giá trị đó (coi như chưa chọn), không lỗi cả màn. Field ngoài bảng: không đọc.

Map sang `AppState.profile` (`core` `TravelProfile`): `likes` = chỉ số sở thích, `style` = chỉ số phong cách, `money` = `usualBudgetVnd`, `age` = `age`; phương tiện nhóm xa ⇒ `far = {i}`, nhóm gần ⇒ `near = {i}`, `private_car` ⇒ `far = {3}`.

## 5b. Data model & Migration

n/a — không lưu cục bộ; nguồn chân lý ở máy chủ, `AppState.profile` chỉ là bản chép trong bộ nhớ.

## 6. Quy tắc nghiệp vụ & Biên

- Mọi field bỏ trống được (AC-TK-07.1); lưu hồ sơ trống gửi 5 field `null`.
- So sánh "có thay đổi" với hồ sơ máy chủ trả về gần nhất, không với hồ sơ mặc định.
- Lưu không đổi chuyến đi hay lịch trình đã có (§2.8); app không làm gì thêm với chuyến đi.
- Rời màn rồi mở lại thì đọc lại từ máy chủ (controller `autoDispose`); thay đổi chưa lưu bị bỏ sau hộp thoại "Bỏ thay đổi chưa lưu?" như hiện nay.
- Hồ sơ của tài khoản trước không hiện cho tài khoản sau: đăng xuất gỡ RD-73 khỏi cây màn nên controller bị bỏ, lần mở sau đọc lại.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `ACCOUNT_PROFILE_INVALID` + fieldError | 422 | Hồ sơ có trường chưa hợp lệ. | Some profile fields are invalid. | `messageVi` của fieldError dưới mục: `age` ⇒ dòng Tuổi, `usualBudgetVnd` ⇒ dòng Ngân sách, `preferredTransport` ⇒ dòng Phương tiện, `interests` ⇒ mục Sở thích, `travelStyle` ⇒ mục Phong cách. Không field nào khớp ⇒ snackbar lỗi chung |
| `ACCOUNT_PROFILE_AGE_OUT_OF_RANGE` · `_BUDGET_NOT_POSITIVE` · `_ENUM_INVALID` · `_LIST_EMPTY` | 422 (fieldError) | theo §4.1 | theo §4.1 | Như dòng trên |
| `AUTH_TOKEN_EXPIRED` · `AUTH_SESSION_REVOKED` | 401 | theo §4.1 | theo §4.1 | `ApiClient` làm mới token một lần; vẫn 401 ⇒ đường phiên hết hạn hiện có |
| `ACCOUNT_NOT_REGISTERED` | 403 | theo §4.1 | theo §4.1 | Lỗi chung có Thử lại (đường riêng chỉ có ở bước đăng nhập, như TASK-016) |
| 5xx, sai dạng dữ liệu | — | — | — | `ServerFailure`: lỗi chung có Thử lại (tải) hoặc snackbar (lưu) |
| Mất mạng | — | — | — | `OfflineFailure`: câu mất mạng có Thử lại (tải) hoặc snackbar (lưu) |

## 8. NFR liên quan

- Rule 04: đủ 4 trạng thái; không log tuổi hay ngân sách; chữ 130% ở 360×800 không tràn (test sẵn có ở `profile_screen_test.dart` giữ nguyên).
- Không thêm package. Coverage nhóm "Hồ sơ và xoá tài khoản" giữ ≥85%.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN người dùng mở RD-73 THE SYSTEM SHALL gọi `GET /account/me/travel-profile` và hiện đúng sở thích, phong cách, phương tiện, ngân sách, tuổi máy chủ trả về; field `null` hiện là chưa chọn.
- **AC-02** WHILE đang đọc hồ sơ THE SYSTEM SHALL hiện trạng thái đang tải và ẩn nút "Lưu hồ sơ"; WHEN đọc lỗi hoặc mất mạng THE SYSTEM SHALL hiện câu tương ứng với "Thử lại", bấm thì đọc lại.
- **AC-03** WHEN người dùng bấm "Lưu hồ sơ" THE SYSTEM SHALL gửi `PUT` với đúng 5 field của §5, mục trống là `null`, sở thích trống là `null`, không có `updatedAt` và `Idempotency-Key`.
- **AC-04** WHEN máy chủ lưu thành công THE SYSTEM SHALL báo "Đã lưu hồ sơ du lịch.", làm mờ nút và chép hồ sơ sang `AppState.profile`.
- **AC-05** WHEN máy chủ trả `422 ACCOUNT_PROFILE_INVALID` THE SYSTEM SHALL hiện `messageVi` của từng fieldError dưới đúng mục và giữ lựa chọn đang sửa; WHEN lỗi khác hoặc mất mạng THE SYSTEM SHALL báo lỗi và giữ lựa chọn.
- **AC-06** WHEN người dùng chọn một phương tiện trong tấm THE SYSTEM SHALL tắt phương tiện đã chọn trước đó; WHEN chọn "Ô tô cá nhân" THE SYSTEM SHALL làm sáng cả hai chip "Ô tô cá nhân".
- **AC-07** WHEN người dùng nhập tuổi ngoài 18–120 rồi bấm "Xong" THE SYSTEM SHALL báo "Tuổi không hợp lệ." và giữ giá trị cũ (AC-TK-07.2).

## 10. Test Cases

| TC | Bước | Kỳ vọng | AC | SP |
|---|---|---|---|---|
| TC-01 | Repository thật đọc response đủ field | Map đúng 5 field sang domain; `updatedAt`, field lạ không lỗi | AC-01 | — |
| TC-02 | Response mọi field `null` | Hồ sơ trống, không lỗi | AC-01 | — |
| TC-03 | Response `preferredTransport` lạ (`boat`) | Phương tiện coi như chưa chọn, các field khác vẫn đọc | AC-01 | — |
| TC-04 | Repository thật lưu hồ sơ có sở thích trống, phương tiện `private_car` | Body đúng 5 key, `interests: null`, `preferredTransport: "private_car"`; không `updatedAt`, không header `Idempotency-Key` | AC-03 | — |
| TC-05 | `422` với fieldError `usualBudgetVnd` | `ApiFailure` mang fieldErrors | AC-05 | — |
| TC-06 | Màn: đọc chậm rồi xong | Đang tải, nút Lưu ẩn; xong thì hiện giá trị máy chủ | AC-01, AC-02 | SP-10 |
| TC-07 | Màn: đọc lỗi máy chủ, rồi mất mạng | Câu lỗi chung / mất mạng với Thử lại; Thử lại đọc lại | AC-02 | SP-10 |
| TC-08 | Màn: đổi phong cách rồi Lưu | Nút có vòng chờ; xong báo "Đã lưu hồ sơ du lịch.", nút mờ, `AppState.profile.style` đổi | AC-03, AC-04 | SP-10 |
| TC-09 | Màn: lưu nhận 422 `usualBudgetVnd` | Câu máy chủ dưới dòng Ngân sách; lựa chọn giữ nguyên | AC-05 | — |
| TC-10 | Màn: lưu lỗi máy chủ, mất mạng | Snackbar lỗi, nút còn sáng, lựa chọn giữ | AC-05 | — |
| TC-11 | Tấm phương tiện: chọn Máy bay rồi Xe máy, rồi Ô tô cá nhân ở nhóm gần, rồi Xoá (thay test cũ, Type B) | Chỉ còn Xe máy; Ô tô cá nhân sáng ở cả hai nhóm; Xoá về "Chưa chọn" | AC-06 | SP-10 |
| TC-12 | Tuổi 17 rồi 28 (test sẵn có, giữ) | 17 báo "Tuổi không hợp lệ.", 28 nhận | AC-07 | — |
| TC-13 | Staging: gọi chưa đăng nhập; có `STAGING_ID_TOKEN` thì lưu rồi đọc lại | `UnauthenticatedFailure`; đọc lại đúng giá trị vừa lưu | AC-01, AC-03 | SP-10 |

SP-10 thêm vào `TEST_PLAN.md`: mở Cài đặt → Hồ sơ du lịch (staging), chọn phương tiện, ngân sách, lưu, tắt app mở lại.

## 11. Giả định & Câu hỏi mở

- **A1** Tuổi: app chặn ngoài 18–120 (Sang chốt 22/12), chờ OQ-06 / CQ-AC-05. Backend nhận rộng hơn thì app vẫn chặt hơn.
- **A2** RD-31 chỉ thấy hồ sơ máy chủ khi RD-73 đã được mở trong phiên (qua `AppState.profile`). Đọc thẳng từ máy chủ ở RD-31 để cho phiếu tạo chuyến.
- **A3** PRD FR-TK-07 nói "phương tiện đi xa và đi gần"; `TravelProfile` chỉ có `preferredTransport` một giá trị. Sang chốt chọn một; muốn có phương tiện liên tỉnh riêng thì đi CR contract (như `trip-api` `intercityTransport`).
- **A4** Export RD-73c vẽ chọn nhiều; page đã sửa chọn một. Vẽ lại export khi có lượt design.
- **A5** Test cũ `phương tiện: chọn hai nhóm, gộp bỏ trùng, xoá từ tấm` viết lại theo chọn một (Sang phán Type B 22/12). Test `TravelOptions.moveNames` giữ vì model `core` không đổi.

## 12. Files to Create/Modify

- `lib/features/profile/domain/travel_preferences.dart` — tạo mới
- `lib/features/profile/domain/travel_profile_repository.dart` — tạo mới
- `lib/features/profile/data/dto/travel_profile_dto.dart` — tạo mới
- `lib/features/profile/data/dto/travel_profile_dto.freezed.dart` — tạo mới
- `lib/features/profile/data/dto/travel_profile_dto.g.dart` — tạo mới
- `lib/features/profile/data/travel_profile_api.dart` — tạo mới
- `lib/features/profile/data/remote_travel_profile_repository.dart` — tạo mới
- `lib/features/profile/data/fake_travel_profile_repository.dart` — tạo mới
- `lib/features/profile/state/travel_profile_controller.dart` — tạo mới
- `lib/features/profile/presentation/profile_screen.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `test/features/profile/data/remote_travel_profile_repository_test.dart` — tạo mới
- `test/features/profile/state/travel_profile_controller_test.dart` — tạo mới
- `test/features/profile/presentation/profile_screen_backend_test.dart` — tạo mới
- `test/profile_screen_test.dart` — sửa
- `test/settings_screen_test.dart` — sửa
- `test/staging/travel_profile_staging_test.dart` — tạo mới
- `specs/afp-app/docs/specs/TEST_PLAN.md` — sửa

**Kết quả `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Must còn lại" TASK-014`:**

```
# File TASK-014 đụng chung với task khác (nhóm việc Must còn lại)
- test/settings_screen_test.dart → TASK-012 TASK-014 TASK-015 TASK-018
- task-collision.sh → TASK-012 TASK-014 TASK-015 TASK-016
- lib/core/di/data_overrides.dart → TASK-004 TASK-014 TASK-016 TASK-019
```

Dòng `task-collision.sh` là tên lệnh trong phần kết quả, không phải file của phiếu.
