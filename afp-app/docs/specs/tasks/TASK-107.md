# TASK-107: RD-18 — Thêm vào lịch: ghim vị trí trên bản đồ

**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-032-them-vao-lich (3/4) — TASK-032 tấm tìm và thêm nơi có sẵn → TASK-033 nhập thủ công → **TASK-107 ghim vị trí** · TASK-088 mục "Chưa xếp giờ" (chỉ cần TASK-032)
**Dependencies**: TASK-033 (blocks) — tấm "Nhập thủ công", `CustomActivityRepository` · TASK-031 (blocks, chưa có mã) — seam `lib/core/map/`, bản giả `test/support/recording_app_map.dart` · travel-backend issue #117 mục 2, tức dòng 3 của bảng handoff 24/12 (contract, **chưa ký**, staging chưa có) — `source = pinned`; test chạy bằng adapter HTTP giả trong `test/`
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-107` (26/12, trên `travel-spec` `91eaa4c` cộng hai nháp này) ra, với phiếu chưa có mã ở `main`: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (031, 033, 035–039, 043, 044, 086–088) · `lib/core/map/app_map.dart`, `lib/core/map/vietmap_app_map.dart`, `lib/core/map/map_types.dart`, `test/support/recording_app_map.dart`, `test/core/map/app_map_test.dart` (031) · `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` (033, 034, 088) · `lib/features/itinerary/presentation/day_plan_view.dart` (030, 033, 034, 039, 086, 088) · `lib/features/itinerary/data/itinerary_mapper.dart` (033, 088) · `lib/features/itinerary/domain/itinerary_save.dart`, `test/staging/itinerary_staging_test.dart`, `test/features/itinerary/add_to_itinerary_data_test.dart`, `test/features/itinerary/add_to_itinerary_sheet_test.dart`, `test/features/itinerary/manual_entry_sheet_test.dart`, `lib/features/itinerary/presentation/manual_entry_sheet.dart`, `lib/features/itinerary/state/add_to_itinerary_controller.dart` (033). Làm sau 031 và 033 nên các file này xếp lượt
**Trạng thái**: Viết 26/12, tách từ TASK-033, Sang duyệt 26/12 cùng §11. Cỡ L (chạm contract).

## 1. Mục đích & Phạm vi

Sau TASK-033, nơi tự nhập có trong lịch nhưng không có trên bản đồ. Phiếu này cho người dùng kéo bản đồ để ghim đúng chỗ, và lưu toạ độ đó cùng nơi tự nhập.

**Trong phạm vi**
1. Màn "Ghim vị trí" (RD-18h), mở từ nút chân RD-18 hoặc từ tấm "Nhập thủ công".
2. Dòng "Ghim vị trí trên bản đồ" ở tấm "Nhập thủ công".
3. Mở rộng seam bản đồ: mở ở một toạ độ, đọc tâm camera.
4. Lưu với `source = pinned`.

**Ngoài phạm vi**
- Vị trí thiết bị, xin quyền vị trí; tìm địa chỉ; lấy địa chỉ từ toạ độ.
- Hiện nơi đã ghim ở RD-56: TASK-086 đọc `coordinates` như nơi thường.
- Đổi vị trí của nơi đã lưu trong lịch.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`) | FR-LT-30: AC-LT-30.3 (phần lối ghim vị trí), AC-LT-30.5 · BR-01 |
| NFR | NFR-02, NFR-07, NFR-10, NFR-13 |
| Feature List v1.7 | F-30 (Must) · SCR-EU-18 |
| USERFLOW v1.2 | UF-05 |
| Design | `specs/afp-design/app/pages/rd-18-them-vao-lich.md` (màn "Ghim vị trí", khung RD-18h) · export `specs/afp-design/app/exports/screens/rd-18-them-vao-lich@states.png` · prototype `spikes/design/man-18.js` (`OVER.pin18`) · `MASTER.md` §4 `MapView`, §6 |
| Contract CONSUME | **Nháp, chưa ký:** `docs/rd-spec/api-contracts/itinerary.md` §2.3, §3.3, §4 |
| ADR | ADR-E05 (seam bản đồ, không quyền vị trí, ghi công Vietmap, S24), ADR-E07 |
| Consumer | `afp-app` |
| Chain | TASK-033: tấm nhập tay, đường lưu. TASK-107: toạ độ |

## 3. Yêu cầu chức năng

**FR-T107-1: Mở rộng seam.** `AppMap` thêm tham số tuỳ chọn `initialCamera` (tâm `MapLatLng` và mức phóng) và `onCameraMoved` (gọi khi người dùng kéo hoặc phóng, không gọi khi app tự đặt camera). `AppMapController` thêm `center()` trả `Future<MapLatLng>`. Chỉ `vietmap_app_map.dart` gọi SDK. Không truyền tham số mới thì hành vi như TASK-031. Bản giả `recording_app_map.dart` trong `test/support/` ghi được `initialCamera` và cho test đặt tâm.

**FR-T107-2: Màn "Ghim vị trí".**
- Toàn màn: `AppMap`; ghim cố định, **mũi ghim** đúng tâm vùng bản đồ; thanh trên có "Quay lại" và tên điểm đến (thiếu thì "điểm đến này"); chân có "Kéo bản đồ để đưa ghim tới đúng chỗ" và nút "Ghim ở đây".
- Bản đồ chiếm vùng giữa thanh trên và chân màn, không nằm dưới chúng, nên tâm camera trùng mũi ghim mà không phải bù.
- Vị trí mở, theo thứ tự: toạ độ đã ghim → toạ độ điểm đến trong `DestinationCatalog` (danh mục máy chủ không có toạ độ) → khung nhìn cả nước.
- Mở ở khung nhìn cả nước thì "Ghim ở đây" khoá tới khi người dùng kéo hoặc phóng bản đồ, để không lưu một điểm không ai chọn.
- "Ghim ở đây" khoá tới khi `onReady`, và khoá trong lúc đọc tâm. Đọc xong thì về tấm "Nhập thủ công" với toạ độ mới.
- "Quay lại" và nút quay lại của máy về tấm "Nhập thủ công", giữ toạ độ cũ nếu có.

**FR-T107-3: Lối vào.** Nút chân "Ghim vị trí" ở RD-18 mở thẳng màn ghim, tên điền sẵn theo FR-T033-1; ghim xong hoặc quay lại đều về tấm "Nhập thủ công". Trong tấm có dòng "Ghim vị trí trên bản đồ", phụ "Chưa ghim thì nơi này không hiện trên bản đồ"; đã ghim thì "Đã ghim vị trí", phụ "Chạm để ghim lại". Bỏ câu "Chưa ghim vị trí được. Tính năng sẽ có ở bản sau."

**FR-T107-4: Lưu.**
- Có toạ độ thì gửi `source = pinned`, `custom.coordinates = {lat, lng}`; không có thì như TASK-033. Đổi toạ độ là thân mới, `Idempotency-Key` mới. Đối chiếu lần lưu chưa rõ nhận thêm `origin = user_pinned`; vẫn so tên, ngày, giờ, không so toạ độ máy chủ trả vì có thể bị làm tròn.
- Bản ghi lần gửi giữ toạ độ **đã gửi** (hoặc không có). Đối chiếu thấy đã lưu mà toạ độ đã gửi khác toạ độ đang chọn thì không gửi lần hai, và báo "{tên} đã được thêm vào {ngày} lúc {giờ}. Vị trí vừa ghim chưa được lưu." thay cho "Đã thêm vào {ngày}". So hai giá trị trong app nên không vướng làm tròn. `AddDone` mang thêm dấu "vị trí đã gửi khác vị trí đang chọn" để `_addActivity` ở RD-63 chọn câu.
- Mở màn ghim tính như mở một tấm mới (tăng `_opened`): lần đối chiếu đang chạy từ trước không được đóng màn ghim hay tấm RD-18. Lần lưu đã vào vẫn nằm trong câu chờ báo, nên lần bấm "Thêm vào chuyến đi" sau báo đã thêm và không gửi lại. Đọc lại lỗi khi màn ghim đang mở thì câu "Chưa rõ {tên} đã được thêm hay chưa." kèm "Tải lại" hiện lúc về "Nhập thủ công".
- "Tải lại" trên câu "Chưa rõ…" so với toạ độ đang chọn **lúc bấm**, không dùng lựa chọn cũ.

## 4. Giao diện & Trạng thái

Màn RD-18h theo page spec và export ở §2. Ghim cố định giữa màn chưa có trong MASTER: dùng `Stack` và icon ghim của bộ icon đang dùng, không thêm token.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | Trước `onReady` | Vùng bản đồ theo seam, chưa hiện ghim; "Ghim ở đây" khoá | Quay lại |
| Có bản đồ (RD-18h) | Sau `onReady` | Bản đồ, ghim giữa | Kéo, "Ghim ở đây" |
| Rỗng: không biết toạ độ điểm đến | Không có trong danh mục, hoặc có mà thiếu toạ độ (Phú Quốc, Lý Sơn) | Khung nhìn cả nước, "Ghim ở đây" khoá | Kéo hoặc phóng thì mở |
| Lỗi, mất mạng | Seam báo lỗi trước khi nạp xong | "Không tải được bản đồ." và "Thử lại" của seam, "Ghim ở đây" khoá. Ghim chỉ hiện sau `onReady` nên không cần seam báo lỗi ra ngoài | "Thử lại", quay lại |
| Thiếu khoá bản đồ hoặc khoá bị từ chối | Bản build không có khoá, hoặc Vietmap trả 401, 403 | "Không tải được bản đồ.", không có "Thử lại" (TASK-031), không có ghim | Quay lại, thêm không ghim |

## 5. Giao diện tích hợp & Dữ liệu

`POST /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`: thân, phản hồi và cảnh báo chưa ký như TASK-033 §5.1. Khác:

| Field | Kiểu | Bắt buộc | App gửi |
|---|---|---|---|
| `source` | enum | ✔ | `pinned` |
| `custom.coordinates` | `{ lat, lng }`, hai số, không null | ✔ khi `pinned` | Tâm bản đồ lúc "Ghim ở đây" |

Phản hồi: hoạt động mới có `place.origin = user_pinned`. §2.3 không ghi kiểu con của `coordinates`; `{lat, lng}` lấy theo `place.md` và schema `Coordinates` trên staging (kiểm 26/12), chờ backend xác nhận (handoff H4).

Bản đồ nền gọi thẳng Vietmap qua seam (ngoại lệ ADR-E05). Không gửi tên nơi, `tripId` cho Vietmap.

## 5b. Data model & Migration

n/a: không lưu cục bộ, không thêm package.

## 6. Quy tắc nghiệp vụ & Biên

1. Toạ độ là chỗ người dùng chọn, không đọc GPS, không xin quyền.
2. Không log toạ độ, tên nơi.
3. Không ghim được thì người dùng vẫn thêm nơi không ghim; không gán toạ độ điểm đến thay.
4. Logo Vietmap và nút ghi công không bị chân màn che (ADR-E05 S24).
5. Không chặn toạ độ xa điểm đến: contract không có luật này.

## 7. Xử lý lỗi

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `ITINERARY_VALIDATION_FAILED` + `ITINERARY_CUSTOM_PLACE_INVALID` | 422 | Cần nhập tên nơi; nơi ghim cần có vị trí. | A name is required; a pinned place needs a location. | Như TASK-033, giữ tên và toạ độ |
| Mã khác của §5 | — | — | — | Như TASK-033 §7 |
| Bản đồ không tải được | — | Không tải được bản đồ. | — (app một ngôn ngữ) | §4 |
| Đọc tâm lỗi | — | Không tải được bản đồ. | — | Snackbar, ở lại màn, không đổi toạ độ |

## 8. NFR liên quan

- NFR-07: không thu vị trí thiết bị. Toạ độ ghim là nội dung người dùng nhập, khai Data safety khi phát hành.
- NFR-02: không log vị trí. Manifest không thêm quyền.
- Vùng chạm ≥48dp; nhãn trợ năng "Bản đồ, kéo để chọn chỗ"; cỡ chữ 130% không đè chân màn lên ghim.
- Kéo bản đồ cần thao tác tay: người dùng trình đọc màn hình vẫn thêm được nơi không ghim.

## 9. Acceptance Criteria (EARS)

Giữ nguyên văn từ TASK-033 bản 22/12, giữ số cũ:

- AC-4: WHEN người dùng kéo bản đồ ở màn "Ghim vị trí" rồi chạm "Ghim ở đây" THE SYSTEM SHALL lấy toạ độ tâm bản đồ làm toạ độ của nơi và về tấm "Nhập thủ công" với dòng "Đã ghim vị trí" (AC-LT-30.5).
- AC-5 (vế "đã ghim"; nguyên văn cả câu ở TASK-033 §9): WHEN đã ghim THE SYSTEM SHALL thêm với `source = pinned` và toạ độ đã ghim.
- AC-7: IF bản đồ không tải được THEN THE SYSTEM SHALL hiện lỗi hoặc mất mạng kèm "Thử lại" và vẫn cho quay lại. *(Thiếu token thì không có "Thử lại", theo TASK-031 FR-T031-6; xem §10.1.)*

Thêm mới:

- AC-13: WHILE bản đồ chưa sẵn sàng hoặc đang lỗi THE SYSTEM SHALL khoá "Ghim ở đây".
- AC-14: IF không biết toạ độ điểm đến THEN THE SYSTEM SHALL mở khung nhìn cả nước và khoá "Ghim ở đây" tới khi người dùng kéo hoặc phóng bản đồ.
- AC-15: WHEN người dùng quay lại từ màn ghim mà không ghim THE SYSTEM SHALL giữ nguyên toạ độ đã có.
- AC-17: IF lần thêm trước đã vào lịch với vị trí khác vị trí đang chọn THEN THE SYSTEM SHALL không gửi lần nữa và báo vị trí vừa ghim chưa được lưu.
- AC-16: THE SYSTEM SHALL không xin quyền vị trí và không ghi toạ độ vào log.

## 10. Test Cases

`test(TASK-107)` đỏ trước `feat(TASK-107)` (cỡ L). Bản đồ giả chỉ ở `test/support/`.

Giữ nguyên văn từ TASK-033 bản 22/12, giữ số cũ:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-10 | Widget: đã ghim → mở lại màn ghim → quay lại | Toạ độ giữ nguyên | — |
| TC-12 | Widget: đã ghim, chip Ăn uống lúc mở → thêm | `addActivity` nhận `source = pinned`, `custom.kind = dining`, toạ độ đã ghim | SP-24 |

Thêm mới:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-27 | Widget: bản đồ giả đặt tâm B (16.061, 108.247) → "Ghim ở đây" | Về tấm "Nhập thủ công", "Đã ghim vị trí", phụ "Chạm để ghim lại"; mở lại màn ghim thì `initialCamera` ở B | SP-24 |
| TC-28 | Widget: chưa `onReady` · seam báo lỗi `STYLE` · token rỗng | Cả ba: "Ghim ở đây" khoá, "Quay lại" chạm được · ca 2 có "Thử lại" · ca 3 không có "Thử lại" | — |
| TC-29 | Widget: điểm đến "Đà Nẵng" · "TP.HCM" · "Phú Quốc" · nơi không có trong danh mục | Mở ở (16.05, 108.2) · mở ở (10.78, 106.7) · hai ca cuối: khung nhìn cả nước, nút khoá, kéo rồi thì mở | — |
| TC-30 | Seam: `AppMap` không truyền tham số mới | Test của TASK-031 vẫn xanh, không sửa | — |
| TC-31 | Adapter HTTP: thêm nơi đã ghim ở B | Thân có `source: "pinned"`, `custom.coordinates: {"lat": 16.061, "lng": 108.247}` | — |
| TC-32 | Hết giờ chờ, máy chủ đã lưu `origin: "user_pinned"` với toạ độ làm tròn, bấm thêm lại | Đọc lại, báo đã thêm, không gửi lần hai | — |
| TC-39 | Ghim ở A, hết giờ chờ, máy chủ đã lưu → ghim lại ở B, giữ tên và giờ → thêm · lần đầu không ghim, lần sau ghim ở B | Cả hai: một `POST`, báo "Vị trí vừa ghim chưa được lưu." | — |
| TC-40 | Hết giờ chờ → đóng RD-63m → mở màn ghim khi đang đọc lại → đọc xong, lịch đã có · đọc lại lỗi | Màn ghim còn mở; ghim xong về "Nhập thủ công"; bấm thêm thì báo đã thêm, không có `POST` thứ hai · về "Nhập thủ công" thấy câu "Chưa rõ…" kèm "Tải lại" | — |
| TC-41 | Đọc lại lỗi, có câu "Chưa rõ…" → ghim lại ở B → "Tải lại", lịch đã có với A | Báo "Vị trí vừa ghim chưa được lưu.", không báo "Đã thêm vào {ngày}" | — |
| TC-33 | RD-18 gõ "zzz" → nút chân "Ghim vị trí" → "Ghim ở đây" | Tấm "Nhập thủ công", tên "zzz", "Đã ghim vị trí" | — |
| TC-34 | Chữ 1.3 trên 360×640 | Không tràn; ghim, nút chân, logo Vietmap không đè nhau | — |
| TC-35 | Staging, như TC-26 của TASK-033 | Thêm nơi đã ghim, đọc lại có `origin = user_pinned` | SP-24 |

**Kiểm trên máy thật (ghi journal):** ghim một chỗ dễ nhận ra ở hai mức phóng; toạ độ `center()` lệch mũi ghim không quá 5 px màn hình.

### 10.1 Test cũ phải thay (Type B, Sang duyệt 26/12)

| Ca cũ | Vì sao | Thay bằng |
|---|---|---|
| TASK-033 TC-01, TC-02 (vế `pinned`) | Kiểm bản giả trong `lib/` | TC-31, TASK-033 TC-13 |
| TASK-033 TC-07, TC-09 | Dựa vào `PlaceholderAppMap` trong `lib/`, TASK-031 không làm | TC-27, TC-30, kiểm máy thật |
| TASK-033 TC-08 | Đòi khung xương và `StateView`; seam TASK-031 tự hiện trạng thái | TC-28 |
| AC-7, vế "kèm Thử lại" khi bản build thiếu token | TASK-031 chốt không có nút, vì thử lại không đổi được kết quả | TC-28 ca 3. Lỗi và mất mạng vẫn theo AC-7 |
| TASK-032 TC-26, dòng "Ghim vị trí" báo chưa hỗ trợ | Nút nay mở màn ghim | TC-33 |

Nguyên văn các ca cũ, giữ để tra, không thi công:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-07 | Widget màn ghim (`PlaceholderAppMap`): kéo bản đồ để tâm sang toạ độ B → "Ghim ở đây" | Về tấm "Nhập thủ công", dòng "Đã ghim vị trí", phụ "Chạm để ghim lại"; controller giữ toạ độ B | — |
| TC-08 | Widget màn ghim: bản thay thế chưa gọi `onReady` · dựng bản đồ lỗi | Khung xương · `StateView` lỗi + "Thử lại"; nút quay lại luôn chạm được | — |
| TC-09 | Seam: `AppMap(initialCenter: A)` rồi `controller.center()` ở `PlaceholderAppMap` · kéo 50 px | Trả A · trả toạ độ khác A; widget RD-56 cũ (test TASK-031) vẫn xanh | — |

TC-01, TC-02 nguyên văn ở TASK-033 §10.1.

Không gọi AI, không cần eval case (rule 07). SP-24 thêm vào `TEST_PLAN.md` cùng PR spec này.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 26/12):** tách khỏi TASK-033, làm sau TASK-033 và TASK-031.

**Sang chốt 26/12: "theo đề xuất" cho Q1, Q2 (a), Q3.** Code trước, chỉ merge khi staging có route, như TASK-033 Q1 (a)
- **Q1.** Bảng Type B ở §10.1. Đề xuất duyệt cả bảng.
- **Q2.** Điểm đến không có toạ độ trong app (vd Phú Quốc, nơi máy chủ thêm sau): (a) mở khung nhìn cả nước, bắt kéo rồi mới ghim; (b) ẩn lối ghim cho các nơi đó. **Đề xuất (a)**, vì người dùng vẫn ghim được. Handoff nháp xin backend trả toạ độ điểm đến; có rồi thì bỏ bước tra theo tên.
- **Q3.** Câu mới, design chưa có: "Vị trí vừa ghim chưa được lưu." Đề xuất dùng câu này.

**Chờ backend (handoff, Sang duyệt 26/12):** H1 `source = pinned`; H4 kiểu của `coordinates`; H5 toạ độ của điểm đến.

**Giả định**
- A1: `lib/core/data/destination_catalog.dart` là dữ liệu tra cứu thật đang dùng cho RD-31, không phải dữ liệu giả.
- A2: ước tính 6h (mã 3h, test và kiểm máy thật 3h), chưa đo. Mức phóng mặc định chọn khi thi công trên máy thật.
- A3: tên tham số ở FR-T107-1 theo seam ghi trong phiếu TASK-031; mã TASK-031 khác thì theo mã.

## 12. Files to Create/Modify

- `lib/core/map/app_map.dart` — sửa
- `lib/core/map/vietmap_app_map.dart` — sửa
- `lib/core/map/map_types.dart` — sửa
- `lib/features/itinerary/domain/itinerary_save.dart` — sửa
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/state/add_to_itinerary_controller.dart` — sửa
- `lib/features/itinerary/presentation/pin_location_screen.dart` — tạo mới
- `lib/features/itinerary/presentation/manual_entry_sheet.dart` — sửa
- `lib/features/itinerary/presentation/add_to_itinerary_sheet.dart` — sửa
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa (câu báo sau khi thêm)
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/support/recording_app_map.dart` — sửa
- `test/core/map/app_map_test.dart` — sửa
- `test/features/itinerary/pin_location_screen_test.dart` — tạo mới
- `test/features/itinerary/manual_entry_sheet_test.dart` — sửa
- `test/features/itinerary/add_to_itinerary_data_test.dart` — sửa
- `test/features/itinerary/add_to_itinerary_sheet_test.dart` — sửa
- `test/staging/itinerary_staging_test.dart` — sửa

Tổng 20 file, 4 FR, không thêm route (dùng route của TASK-033), 1 màn.
