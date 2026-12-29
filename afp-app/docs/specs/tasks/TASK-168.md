# TASK-168: RD-08 bản đồ "Đã tới N thành phố" dựng từ chuyến công khai

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11: hơn 12 file và đổi giá trị kỳ vọng của test cũ, xem §11 A1; 1 màn, 1 endpoint có sẵn, không chạm contract) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-111 (data) — đã merge; danh sách chuyến của một người đọc từ staging
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-168` (29/12), tính với phiếu chưa vào `main`: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-133 (PR #216), TASK-134, TASK-135, TASK-162, TASK-164, TASK-165, TASK-166, TASK-167; `lib/core/shared/community/domain/community_repository.dart`, `lib/core/shared/community/data/mock_community_repository.dart` với TASK-162, TASK-164; sổ `scripts/dashboard/data.mjs` với TASK-142. Phiếu chỉ xoá một hàm và thêm một khoá, nên làm trên worktree riêng được; ai merge sau thì rebase và sinh lại l10n. Trùng với phiếu đã merge (089, 092, 108, 111, 161…) không chặn
**Trạng thái**: Sang duyệt 29/12/2026. Sang chốt 29/12: chuyển `VisitedMap` lên `core`, viết phiếu dựng bản đồ từ các chuyến công khai (trả lời TASK-092 §11 Q1). `/task-review` (review độc lập): lượt một NEEDS-FIX (bản đồ lớn lệch ghim, Type B sót một ca, TC-T168-5 và 8 chưa chặt), đã sửa; lượt hai NEEDS-FIX nhẹ (bản đồ nhỏ hơn khung, SP-32, nhãn đọc màn hình của ghim), đã sửa theo đề xuất và đối chiếu lại từng dòng. Sang chốt 29/12: duyệt thay đổi test ở §11 A1, sửa bản đồ lớn trong phiếu này (§11 Q2). Đổi số từ TASK-166 sang TASK-168 (29/12) vì TASK-166 trên `main` là phiếu đổi chỗ ở; nội dung giữ nguyên.

## 1. Mục đích & Phạm vi

Trang người khác hiện bản đồ Việt Nam có ghim ở các thành phố người đó đã tới, đúng prototype RD-08. Dữ liệu lấy từ các chuyến người đó đã chia sẻ, màn đang tải sẵn, nên không chờ backend.

Trang cá nhân (RD-36) đã có bản đồ này. Phiếu chuyển bản đồ lên `core` để hai màn dùng chung; RD-36 giữ nguyên, trừ hai chỗ: nhãn đọc màn hình của nút mở bản đồ lớn, và bản đồ lớn được sửa lỗi lệch ghim (FR-T168-6).

**Ngoài phạm vi:**
- Thành phố lấy từ bài check-in: staging chưa có bài check-in của một người.
- Thẻ "Đi cùng bạn", thẻ "Check-in N", ảnh bìa trên vé chuyến, ảnh đại diện: staging chưa có dữ liệu.
- Màu nền ảnh đại diện theo người: MASTER chưa có token, cần sửa design trước (rule 08).
- Đổi giao diện bản đồ nhỏ, thêm thành phố vào danh mục toạ độ (§11 Q1).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-70 AC-KP-70.1 (chỉ dựng từ chuyến người đó cho mình xem) · FR-KP-68 AC-KP-68.3 (nơi không có vị trí thì không lên bản đồ; áp cùng cách cho RD-08) |
| Feature List | F-70 |
| Design | `specs/afp-design/app/pages/rd-08-trang-nguoi-khac.md` (Bố cục; khung RD-08, RD-08f) · `rd-36-trang-ca-nhan.md` (Bản đồ lớn, tấm thành phố) · export `rd-08-trang-nguoi-khac.png`, `@states.png` · prototype `man-08.js`, `man-36.js` |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 §2.6, §3.4, §3.5 (signed). Không đổi |
| NFR | NFR-02 · NFR-10 |
| Consumer | Người dùng cuối (EU) |
| Phiếu trước | TASK-092 (§1 ngoài phạm vi, §11 Q1) · TASK-111 (FR-T111-4, AC-T111-5, TC-T111-9) |

Phần thay phiếu đã xong:

| Phiếu cũ | Bản cũ | Bản đang chạy sau phiếu này |
|---|---|---|
| TASK-092 §11 Q1 | Hiện tên thành phố dạng nhãn, chưa có bản đồ | Hiện bản đồ, bỏ các nhãn |
| TASK-111 FR-T111-4, AC-T111-5, TC-T111-9 | `fetchVisitedCities` trả `UnsupportedFailure`, ẩn mục thành phố | Bỏ `fetchVisitedCities`; thành phố suy ra từ chuyến. Bốn hàm còn lại giữ nguyên |

## 3. Yêu cầu chức năng

- **FR-T168-1 — Chuyển bản đồ lên `core`.** Tạo `lib/core/shared/visited_map/`: `VisitedCity` ở `domain`, `vietnam_outline.dart` ở `data`, `VisitedMap`, `groupPins` và `BigMapScreen` ở `presentation`. Dùng `git mv`, giữ nguyên chuỗi đường biên và cách gộp ghim; cách vẽ chỉ đổi theo FR-T168-6. `features/profile` đổi import, không giữ bản sao.
- **FR-T168-2 — Suy ra thành phố.** Hàm thuần `personVisitedCities(List<FeedPost> posts)` trong `person_controller.dart`:
  - Chỉ đọc `SharedTripPost`, lấy `trip.destinationNames` theo thứ tự bài đang hiện (mới trước).
  - Tra toạ độ bằng `DestinationCatalog.find`. Không có trong danh mục hoặc không có toạ độ thì bỏ qua.
  - Gộp trùng theo tên trong danh mục ("TP.HCM" và "Hồ Chí Minh" là một). Tên hiển thị là tên máy chủ trả ở lần gặp đầu.
  - Ảnh ghim là `DestinationCatalog.coverFor`; không có thì ghim biểu tượng, như RD-36.
- **FR-T168-3 — Bản đồ trên trang.** Có ít nhất một thành phố thì hiện tiêu đề "Đã tới {n} thành phố" (khoá `personVisited`) và `VisitedMap` cao 320, cùng khung với RD-36, đặt trên hàng thẻ. {n} là số thành phố có trên bản đồ. Bỏ `_Cities`, `personCitiesProvider` và `fetchVisitedCities` ở interface cùng hai bản hiện thực.
- **FR-T168-4 — Bản đồ lớn.** Nút góc phải, nhãn đọc màn hình "Mở bản đồ lớn" (`L10n.meOpenBigMap`), mở `BigMapScreen`. `BigMapScreen` nhận thêm `title` tuỳ chọn; RD-08 truyền "{tên} · {n} thành phố", RD-36 không truyền và giữ "Đã tới {n} thành phố".
- **FR-T168-5 — Chạm ghim.** Ở bản đồ nhỏ và lớn, chạm ghim mở tấm trượt: tiêu đề là các thành phố của ghim, dòng phụ "{n} chuyến đi" (`L10n.meTripsInCity`), rồi mỗi chuyến đi qua một trong các thành phố đó một dòng gồm ảnh, tên chuyến, ngày chia sẻ `dd/MM/yyyy` (như `SharedTripTile`). Khớp chuyến với thành phố theo tên trong danh mục, như FR-T168-2, để chuyến ghi "TP.HCM" và "Hồ Chí Minh" cùng hiện. Ảnh là ảnh thành phố đầu tiên của chuyến có trong ghim. Một chuyến đi qua hai thành phố của ghim chỉ hiện một dòng. Chạm dòng thì đóng tấm và gọi `openSharedTrip`.
- **FR-T168-6 — Sửa bản đồ lớn lệch ghim.** Hiện `_MapPainter` vẽ đường biên theo `scale`, còn ghim và nhãn biển theo `zoom * scale`, nên phóng to thì ghim rời khỏi đất liền. Sửa theo prototype (`map36`, `to36`, `fit36`, `zoom36` trong `man-36.js`):
  - Đường biên, ghim và nhãn biển dùng chung một mức phóng và một độ dời.
  - Mở bản đồ lớn thì canh giữa theo trung bình vị trí các thành phố.
  - Phóng to, thu nhỏ quanh tâm màn; kéo tới mép bản đồ thì dừng (`fit36`).
  - Chiều nào bản đồ nhỏ hơn khung (máy xoay ngang, khung cao) thì canh giữa chiều đó và không kéo được theo chiều đó.
  - Mỗi ghim là một nút riêng cho trình đọc màn hình, vùng 48 × 48, không gộp với nhãn biển.
  Bản đồ nhỏ (`zoom` = 1) vẽ như cũ.

## 4. Giao diện & Trạng thái

Màn RD-08, page spec `rd-08-trang-nguoi-khac.md`; khung RD-08 và RD-08f. Bản đồ dùng danh sách chuyến màn đang tải, không có vòng tải riêng.

| Trạng thái | Bản đồ | Phần còn lại của trang |
|---|---|---|
| Đang tải chuyến | Không hiện | Như hiện có |
| Có thành phố có toạ độ | Hiện | Như hiện có |
| Rỗng: chưa có chuyến, hoặc không nơi nào có toạ độ | Không hiện, không ghi "Đã tới 0" | "Chưa có bài công khai", hoặc danh sách chuyến |
| Lỗi, mất mạng | Không hiện | `StateView` có Thử lại ở vùng chuyến; thử lại được thì bản đồ hiện |
| Hồ sơ riêng tư (403) | Không hiện | "Tài khoản này đang riêng tư." |
| Đang chặn người này | Không hiện | RD-08k |

Vùng chạm của ghim và nút giữ 48dp. Cỡ chữ 130% không vỡ tiêu đề và tấm trượt. Tên dài ở thanh trên bản đồ lớn cắt bằng dấu ba chấm.

## 5. Giao diện tích hợp & Dữ liệu

Không thêm lời gọi. Dùng lại kết quả của route TASK-111 đã nối:

| Method · Path | Request | Response `200` |
|---|---|---|
| `GET /api/app/v1/community/profiles/{accountId}/shared-trips` | Query: `limit` int, tuỳ chọn, 1–50 (đang gửi 50) · `offset` int, tuỳ chọn (đang gửi 0) | `{ success, data: SharedTripSummary[], pagination }` |

Field của `SharedTripSummary` mà phiếu dùng:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `id` | uuid | — | Mở chuyến |
| `destinations` | `{ id, name }[]` | — | Tên thành phố, tên chuyến |
| `publishedAt` | datetime | ✔ (thiếu thì `updatedAt`, cách hiện có) | Ngày trên dòng |

Contract không có toạ độ điểm đến. Toạ độ lấy từ `lib/core/data/destination_catalog.dart`, cùng nguồn với RD-36.

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Chỉ dựng từ danh sách chuyến máy chủ cho mình xem. Không suy từ nguồn khác.
2. Bài mình đã ẩn riêng lẻ không tính vào bản đồ: đầu vào là kết quả `personVisiblePosts`.
3. Đổi thẻ "Tất cả" và "Chuyến đi" không làm bản đồ đổi.
4. Hai thành phố gần nhau chung một ghim có số (`groupPins`). {n} vẫn đếm từng thành phố.
5. Màn tải 50 chuyến đầu nên số thành phố tính trên 50 chuyến đó (TASK-111 §11 A1).
6. Bản đồ vẽ sẵn, không gọi dịch vụ bản đồ, có nhãn Hoàng Sa và Trường Sa ghi "Việt Nam".

## 7. Xử lý lỗi

Không thêm mã lỗi. Lỗi của route ở §5 giữ cách xử lý của TASK-111:

| Mã (HTTP) · messageVi · messageEn | UX |
|---|---|
| `COMMUNITY_PROFILE_PRIVATE` (403) · Tài khoản này đang riêng tư. · This account is private. | Câu cố định, không bản đồ, không Thử lại |
| `COMMUNITY_PROFILE_NOT_FOUND` (404) · Không tìm thấy người dùng. · User not found. | Vùng chuyến báo lỗi như hiện có, không bản đồ |
| Mất mạng, lỗi máy chủ | `StateView` có Thử lại, không bản đồ |

## 8. NFR liên quan

NFR-02 (không log tên người, thành phố đã tới) · NFR-10 (đủ trạng thái màn).

## 9. Acceptance Criteria (EARS)

- **AC-T168-1** — WHEN mở trang một người có chuyến công khai tới nơi có toạ độ, THE SYSTEM SHALL hiện "Đã tới {n} thành phố" và bản đồ có ghim, không gọi thêm route nào.
- **AC-T168-2** — WHEN nhiều chuyến cùng tới một thành phố, THE SYSTEM SHALL đếm thành phố đó một lần, kể cả khi máy chủ ghi "TP.HCM" và danh mục ghi "Hồ Chí Minh".
- **AC-T168-3** — IF không nơi nào có toạ độ, hoặc danh sách chuyến rỗng, lỗi hay riêng tư, THEN THE SYSTEM SHALL ẩn cả tiêu đề và bản đồ.
- **AC-T168-4** — WHEN bấm "Mở bản đồ lớn", THE SYSTEM SHALL mở bản đồ lớn có tiêu đề "{tên} · {n} thành phố".
- **AC-T168-5** — WHEN chạm một ghim, THE SYSTEM SHALL mở tấm ghi tên thành phố và các chuyến đi qua đó; WHEN chạm một chuyến, THE SYSTEM SHALL mở chuyến được chia sẻ đó.
- **AC-T168-6** — WHEN mở Trang cá nhân, THE SYSTEM SHALL hiện bản đồ nhỏ và tấm thành phố như trước khi chuyển mã; bản đồ lớn chỉ khác ở phần sửa của FR-T168-6.
- **AC-T168-7** — WHEN mở, phóng to, thu nhỏ hoặc kéo bản đồ lớn ở RD-08 hay RD-36, THE SYSTEM SHALL giữ ghim đúng vị trí thành phố trên đường biên; lúc vừa mở, ghim của người chỉ tới một thành phố nằm trong khung và chạm được.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T168-1 | `personVisitedCities`: hai chuyến `["Đà Nẵng", "Hội An"]`, `["Đà Nẵng"]` | 2 thành phố, thứ tự Đà Nẵng, Hội An |
| TC-T168-2 | Hai chuyến `["TP.HCM"]`, `["Hồ Chí Minh"]` | 1 thành phố, tên "TP.HCM", ảnh `hcm`, lat 10.78, lng 106.7 |
| TC-T168-3 | Một chuyến `["Phú Quốc", "Nơi lạ"]` | Rỗng |
| TC-T168-4 | Danh sách chỉ có `CheckinPost` | Rỗng |
| TC-T168-5 | Widget: mở `u-minh-anh` (dữ liệu mẫu) | "Đã tới 2 thành phố", một `VisitedMap`, một ghim. Tìm nhãn theo mẫu "Đà Nẵng, Hội An" trong phạm vi `VisitedMap` (nhãn thật kèm số gộp); `fetchPosts` được gọi đúng một lần |
| TC-T168-6 | Widget: hồ sơ riêng tư (403); chuyến lỗi mạng | Không có `VisitedMap`, không có chữ "Đã tới". Lỗi mạng rồi Thử lại được thì có `VisitedMap` |
| TC-T168-7 | Widget: bấm nút có nhãn "Mở bản đồ lớn" ở trang Minh Anh | `BigMapScreen` có "Minh Anh · 2 thành phố" |
| TC-T168-8 | Widget: chạm ghim ở bản đồ nhỏ, rồi chạm dòng chuyến; làm lại từ bản đồ lớn, khung 360 × 800 | Trong phạm vi tấm: tiêu đề "Đà Nẵng, Hội An", "1 chuyến đi", đúng một dòng (đếm bằng key theo id chuyến); chạm dòng thì navigator nhận `openSharedTrip` đúng id |
| TC-T168-9 | Widget: ẩn bài chuyến duy nhất của Minh Anh | Bản đồ mất |
| TC-T168-10 | `me_screen_test.dart` chỉ đổi import | Mọi ca xanh, không đổi kỳ vọng |
| TC-T168-11 | Widget: cỡ chữ 130%, khung 360 × 800, mở trang, bản đồ lớn, tấm thành phố | Không có lỗi tràn khung |
| TC-T168-12 | Quét `lib/`: `features/people` | Không import `features/profile` |
| TC-T168-13 | Tấm thành phố với hai chuyến `["TP.HCM"]`, `["Hồ Chí Minh"]` | "2 chuyến đi", hai dòng |
| TC-T168-14 | `VisitedMap` ở `zoom` 1 và 2.1, có độ dời: so toạ độ tâm ghim Hà Nội với điểm Hà Nội tính từ lệnh `translate`, `scale` bắt được trên canvas khi vẽ đường biên (không tính lại công thức trong test) | Trùng nhau, sai số dưới 1 điểm ảnh |
| TC-T168-15 | `BigMapScreen` khung 360 × 800, lần lượt chỉ Hà Nội, chỉ Đà Nẵng, chỉ Hồ Chí Minh | Vừa mở, tâm ghim nằm trong khung và chạm được. Phóng to rồi thu nhỏ hết cỡ, kéo quá mép: bản đồ vẫn phủ kín khung, không lộ mép. Vùng nhãn đọc màn hình của ghim là 48 × 48 |
| TC-T168-16 | `BigMapScreen` khung 844 × 390 và 400 × 1200: mở, kéo, phóng to, thu nhỏ | Không ném lỗi; ở mức nhỏ nhất, chiều bản đồ nhỏ hơn khung nằm giữa |

Smoke: SP-32 (TEST_PLAN), trên máy thật với staging.

## 11. Giả định & Câu hỏi mở

- **A1 — Type B, Sang phán 29/12** (treo hard rule #3 cho đúng các dòng dưới). Chỉ đổi đúng hai kỳ vọng dưới; ca khác đỏ thì dừng, báo Sang.

  | File · ca | Cũ | Mới | Vì sao |
  |---|---|---|---|
  | `test/features/people/person_screen_test.dart` · "TC-T092-1: đầu trang, chuyến chung và thành phố của Minh Anh" | `expect(find.text('Hội An'), findsOneWidget)` | Có một `VisitedMap`; trong đó một ghim có nhãn khớp mẫu "Đà Nẵng, Hội An" | Nhãn tên thành phố được thay bằng ghim |
  | `test/core/shared/community/remote_people_repository_test.dart` · "TC-T111-9, AC-T111-5…" | `fetchVisitedCities` trả `UnsupportedFailure` | Bỏ dòng này, bốn kỳ vọng còn lại giữ nguyên | Hàm không còn |

  `_PartialRepo` trong `person_screen_test.dart` bỏ phần ghi đè `fetchVisitedCities`; đây là mã dựng test, không phải kỳ vọng.

  Ca "mở trang người đang bị chặn, bỏ chặn thì tải lại đủ hồ sơ và bài" trong `person_sheets_test.dart` đỏ vì bản đồ cao 320 đẩy hàng thẻ ra ngoài khung 390 × 844. Chỉ đổi khung dựng của ca này sang 390 × 2400, giữ nguyên mọi kỳ vọng.
- A2: ảnh trên ghim là ảnh thành phố có sẵn trong app, không phải ảnh của người đó. Prototype dùng ảnh của bài, staging chưa trả ảnh chuyến. RD-36 đang làm cùng cách.
- A3: prototype chạm ghim ở bản đồ nhỏ thì mở bản đồ lớn rồi mới mở tấm. Phiếu mở thẳng tấm, giống RD-36 trong app và page spec RD-36.
- A4: page spec RD-08 chỉ ghi "bản đồ lớn như RD-36". Tiêu đề "{tên} · {n} thành phố" lấy từ prototype (`man-36.js`, `SCREEN.map36`), để không nhầm với bản đồ của mình.
- **Q1**: danh mục trong app có 17 nơi, Phú Quốc và Lý Sơn chưa có toạ độ nên không lên bản đồ và không được đếm, ở cả RD-36. Phiếu theo AC-KP-68.3. Muốn đủ mọi nơi ở Việt Nam thì cần toạ độ điểm đến trong contract (đề nghị backend) hoặc bổ sung danh mục. Không chặn phiếu.
- **Q2 — đã chốt (Sang 29/12): sửa trong phiếu này.** Lỗi lệch ghim ở bản đồ lớn có sẵn ở RD-36, chưa có BUG nào ghi. Sửa ở FR-T168-6, vì hai màn dùng chung mã vừa chuyển và RD-08 không dùng được bản đồ lớn nếu chưa sửa.

## 12. Files to Create/Modify

- `lib/core/shared/visited_map/domain/visited_city.dart` — tạo mới (tách từ `visited_map.dart`)
- `lib/core/shared/visited_map/data/vietnam_outline.dart` — tạo mới (`git mv`)
- `lib/core/shared/visited_map/presentation/visited_map.dart` — tạo mới (`git mv`; nhãn cho nút, FR-T168-6)
- `lib/core/shared/visited_map/presentation/big_map_screen.dart` — tạo mới (`git mv`; `title`, FR-T168-6)
- `lib/features/profile/data/vietnam_outline.dart` — xoá (đã chuyển)
- `lib/features/profile/presentation/widgets/visited_map.dart` — xoá (đã chuyển)
- `lib/features/profile/presentation/big_map_screen.dart` — xoá (đã chuyển)
- `lib/features/profile/presentation/me_screen.dart` — sửa (import)
- `lib/features/profile/presentation/sheets/city_sheet.dart` — sửa (import)
- `lib/features/people/state/person_controller.dart` — sửa (`personVisitedCities`, bỏ `personCitiesProvider`)
- `lib/features/people/presentation/person_screen.dart` — sửa (bản đồ thay `_Cities`)
- `lib/features/people/presentation/widgets/person_city_sheet.dart` — tạo mới
- `lib/core/shared/community/domain/community_repository.dart` — sửa (bỏ `fetchVisitedCities`)
- `lib/core/shared/community/data/remote_people_repository.dart` — sửa (như trên)
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa (như trên)
- `lib/core/l10n/arb/app_vi.arb` — sửa (khoá `personMapTitle`)
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh lại)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh lại)
- `test/features/people/person_visited_cities_test.dart` — tạo mới (TC-T168-1 đến 4, 12)
- `test/features/people/person_screen_test.dart` — sửa (TC-T168-5 đến 9, 11, 13; Type B §11 A1)
- `test/features/people/person_sheets_test.dart` — sửa (khung dựng của một ca, §11 A1)
- `test/core/shared/visited_map/visited_map_test.dart` — tạo mới (TC-T168-14 đến 16)
- `test/core/shared/community/remote_people_repository_test.dart` — sửa (Type B §11 A1)
- `test/me_screen_test.dart` — sửa (import)

Sổ cập nhật cùng PR theo rule 13, không tính vào 24 file: `scripts/dashboard/data.mjs`, `docs/progress/CHECKLIST-TINH-NANG.md`, journal của phiếu.
