# TASK-119: RD-06 hiện loại quán ăn và số điện thoại (F-58, CR-014 đợt 1)

**Complexity**: L · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: none. Nối tiếp TASK-114 (đã merge, PR #120). Phiếu sau, chưa cấp số: ảnh địa điểm (`place-api.md` v0.4 `coverPhoto`, `photos`, CASC-E-037) · liên kết ngoài và bấm gọi `tel:` (`url_launcher`, BLOCKERS B-23)
**Dependencies**: none. TASK-114 đã có ở `main` (`lib/features/place/`) · `place-api.md` v0.4 (contract, signed; hai field dùng ở đây có từ v0.3, CASC-E-036). OpenAPI staging đọc 27/12 có `PlaceResponse.diningCategory` và `PlaceDetailResponse.phone`
**Parallel**: yes — `TASKS_DIR=<thư mục phiếu travel-spec, nhánh app/spec/task-119> task-collision.sh "Hoàn thiện" TASK-119` (27/12) báo trùng. Từng chỗ trùng:
- Mười file của `lib/features/place/` và `test/`: chỉ trùng TASK-114, đã merge (PR #120).
- `lib/core/design_system/tokens/app_icons.dart`: TASK-052 (PR #73), 089 (PR #90), 099 (PR #100) đã merge vào `main`. TASK-086 (PR #121) merge vào nhánh `app/feat/task-031-vietmap`, chưa lên `main`; 27/12 file này ở hai nhánh như nhau. Phiếu này chỉ thêm sáu hằng mới, ở cuối nhóm hằng.
- `lib/core/l10n/arb/app_vi.arb` và hai file sinh mã `lib/core/l10n/gen/`: trùng hầu hết phiếu nhóm Hoàn thiện. Phiếu này chỉ thêm khoá tiền tố `placeDetail` và thêm nhánh vào select `placeDetailKind`. Ai merge sau thì rebase rồi sinh lại mã l10n.
**Trạng thái**: Sang duyệt 27/12. `/task-review` 27/12: vòng 1 NEEDS-FIX (nhãn trên thẻ nơi gần lệch page spec, `Complexity`), đã sửa; vòng 2 **PASS**, một lệch nhẹ về chữ trình đọc đã sửa cùng lượt. Quy trình cỡ L (rule 11): 15 file, vượt trần 12 file của cỡ M (cùng cách tính với TASK-114). Không có dấu hiệu L khác: không chạm contract, không thêm package, không chạm manifest. Sang chốt 27/12 nhãn sáu loại quán, dòng điện thoại có nút sao chép, luật nhóm số (journal `2026-12-27-task-119-loai-quan-dien-thoai.md`).

## 1. Mục đích & Phạm vi

Trang chi tiết địa điểm (RD-06) đã chạy từ TASK-114. Lúc đó staging chưa có hai field của `place-api.md` v0.3, nên mọi quán ăn hiện chung nhãn "Ăn uống" và trang không có số điện thoại (TASK-114 §11 A9). Staging nay đã trả hai field. Phiếu này nối chúng vào màn:

- Quán ăn hiện nhãn và biểu tượng theo loại quán (`Place.diningCategory`) ở đầu trang. Thẻ nơi gần đó chỉ đổi biểu tượng, vì theo page spec RD-06 thẻ không có nhãn loại.
- Trang chi tiết có dòng "Điện thoại" khi `PlaceDetail.phone` có giá trị. Dòng này có nút sao chép số.

**Trong phạm vi:**
- Đọc `Place.diningCategory` ở cả chi tiết và nơi gần đó (cùng `PlaceDto`).
- Đọc `PlaceDetail.phone`.
- Nhãn loại theo `diningCategory` ở đầu trang. Biểu tượng ở khung ảnh theo loại, cả ở đầu trang lẫn thẻ nơi gần đó.
- Dòng "Điện thoại" trong bảng thông tin: số nhóm cho dễ đọc, nút sao chép, snackbar báo đã sao chép.

**Ngoài phạm vi:**
- Bấm số để gọi (`tel:`): cần `url_launcher`, nằm ở phiếu liên kết ngoài (B-23).
- Ảnh `coverPhoto`, `photos` và tác giả, giấy phép ảnh: `place-api.md` v0.4 đã có nhưng cần mở được `licenseUrl`, `sourceUrl` (§3.7), nên cũng phụ thuộc `url_launcher`. Để phiếu riêng (§11 A5).
- Biểu tượng ghim theo loại quán trên bản đồ khám phá (RD-02, CR-014 §2): thuộc phiếu của màn đó.
- `introduction.sourceUrl`, `providerUrl`: giữ nguyên như TASK-114.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-58 (Must, SCR-EU-06: 06, 06e) |
| PRD | `docs/rd-spec/PRD.md` FR-KP-58 (mô tả màn chi tiết), AC-KP-58.1 (thiếu thì không hiện 0) |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11 (Khám phá: địa điểm) |
| Business rule | BR-01 · BRULE-ATP-50 (CR-014: số điện thoại, loại quán) |
| NFR | NFR-02 (không log nội dung) |
| CR | `afp-ecosystem/cr/CR-014-anh-dien-thoai-loai-quan.md` đợt 1 (§5.1 sáu loại quán, §5.2 cách chọn loại) |
| Design | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` mục Dữ liệu hiển thị: "Loại quán ăn … null hoặc lạ: nhãn Ăn uống"; "Số điện thoại (bố cục chưa vẽ, CR-014) … null: ẩn dòng". Export `afp-design/app/exports/screens/rd-06-chi-tiet-dia-diem.png` (RD-06e quán ăn). MASTER §3.5 (icon Phosphor), §4 (`PlaceDetail`, `ListRow`, `IconButton`, `Snackbar`) |
| Contract | `afp-ecosystem/api-contracts/place-api.md` v0.4 (signed) §2.2, §3.1 `diningCategory`, §3.5 `phone`, §5 mẫu `…e0109`. `registry.md`: chi tiết địa điểm `impl`, "số điện thoại (TASK-108)" |
| Consumer | Người dùng cuối (EU) |
| Chain | Không. Mở rộng TASK-114: cùng feature `lib/features/place/`, không đổi hành vi đã nghiệm thu |

## 3. Yêu cầu chức năng

- **FR-T119-1 — Đọc hai field.**
  - `PlaceDto` thêm `String? diningCategory`.
  - `PlaceDetailDto` thêm `String? phone`.
  - Mapper đổi `diningCategory` sang enum domain `DiningCategory`. Giá trị lạ, hoặc nơi không phải `dining`, cho ra `null`, không trả `ServerFailure` (contract §3.1: "giá trị App chưa biết ⇒ dùng biểu tượng và nhãn chung").
  - Mapper cắt khoảng trắng hai đầu của `phone` (`trim()`); sau khi cắt mà rỗng thì coi như `null`. Từ đây "chuỗi gốc" nghĩa là chuỗi đã cắt này.
  - `PlaceInfo` thêm `diningCategory`; `PlaceDetail` thêm `phone`.
- **FR-T119-2 — Nhãn và biểu tượng loại quán.**
  - `placeKindLabel` và `placeKindIcon` (`place_info_table.dart`) rẽ theo `diningCategory` khi `kind == dining`, theo bảng §6.1.
  - `diningCategory == null` thì giữ "Ăn uống" và `AppIcons.forkKnife` như TASK-114.
  - `placeKindLabel` chỉ dùng ở đầu trang. `placeKindIcon` dùng ở khung ảnh đầu trang và thẻ nơi gần đó (`nearby_place_strip.dart:89`), nên thẻ tự đổi biểu tượng mà không phải sửa file đó.
  - Thẻ nơi gần **không** thêm nhãn loại (page spec RD-06; TASK-114 §4). Câu trình đọc của thẻ giữ nguyên (TC-T114-16).
- **FR-T119-3 — Dòng Điện thoại.**
  - `PlaceDetail.phone` khác `null` thì bảng thông tin có thêm dòng: icon `AppIcons.phone`, nhãn "Điện thoại", giá trị `formatPlacePhone(phone)` (§6.2). Bên phải là nút sao chép.
  - `phone == null` thì không có dòng (page spec RD-06).
  - Dòng này hiện với mọi loại nơi (`attraction`, `lodging`, `dining`), vì contract đặt `phone` ở `PlaceDetail`, không giới hạn theo loại.
  - Vị trí: ngay sau dòng chi phí, trước dòng "Chi phí là ước tính…".
  - `PlaceInfoTable` nhận thêm tham số `phone`. `place_detail_screen.dart` truyền `detail.phone`.
- **FR-T119-4 — Sao chép số.**
  - Bấm nút sao chép thì gọi `Clipboard.setData(ClipboardData(text: phone))`, với **chuỗi gốc** máy chủ trả (không có dấu cách), để dán vào trình gọi được ngay.
  - Sau đó hiện snackbar "Đã chép số điện thoại", không có Hoàn tác.
  - `Clipboard` thuộc `package:flutter/services.dart`, không phải package mới.

## 4. Giao diện & Trạng thái

Màn `PlaceDetailScreen` (RD-06). Không đổi bố cục đã có, chỉ thêm như sau:

- **Nhãn loại ở đầu trang:** chữ theo §6.1, cùng kiểu chip như TASK-114. Thẻ nơi gần đó vẫn không có nhãn loại.
- **Khung ảnh theo loại** (đầu trang 48, thẻ nơi gần 32): biểu tượng theo §6.1.
- **Dòng "Điện thoại"** dùng `_InfoRow` của bảng, thêm vùng nút ở cuối dòng:
  - `IconButton` icon `AppIcons.copy`, vùng chạm ≥ 48dp, tooltip và nhãn đọc "Chép số điện thoại".
  - Màu, khoảng cách lấy ở `lib/core/design_system/tokens/` (rule 08 luật 2).
  - Page spec ghi "bố cục chưa vẽ". Sang chốt 27/12 dựng dòng này theo kiểu dòng sẵn có của bảng, ghi vết ở journal (rule 08 luật 1).
- **Trình đọc màn hình:** nhãn và số gộp thành một nút ngữ nghĩa (`MergeSemantics` quanh cột chữ, không gộp nút sao chép), trình đọc đọc nhãn rồi tới số. Nhãn ngữ nghĩa gộp là `"Điện thoại\n{số đã nhóm}"` (`MergeSemantics` nối bằng xuống dòng, không thêm dấu phẩy; TC-T119-12). Nút sao chép đọc nhãn riêng.
- **Cỡ chữ 130%, màn 360dp:** số dài nhất ("+84 24 1234 5678") cùng nút không tràn dòng.

Chữ mới (khoá ARB, tiền tố `placeDetail`):

| Chỗ | Chữ |
|---|---|
| Nhãn loại quán | §6.1 (thêm nhánh vào select `placeDetailKind`) |
| Nhãn dòng | "Điện thoại" |
| Nút sao chép (tooltip, nhãn đọc) | "Chép số điện thoại" |
| Snackbar | "Đã chép số điện thoại" |

| Trạng thái | Hiển thị |
|---|---|
| Đang tải, lỗi, mất mạng | Như TASK-114, không đổi |
| Rỗng | Không áp dụng (như TASK-114) |
| Quán có `diningCategory` | Nhãn, biểu tượng theo loại |
| Quán `diningCategory` null hoặc lạ | "Ăn uống", `forkKnife` |
| `phone` có giá trị | Dòng "Điện thoại" kèm nút sao chép |
| `phone` null | Không có dòng |

## 5. Giao diện tích hợp & Dữ liệu

Không thêm route. Hai route của TASK-114 giữ nguyên request: `GET /api/app/v1/place/places/{placeId}` và `GET /api/app/v1/place/places/{placeId}/nearby`.

Field đọc thêm (trích `place-api.md` v0.4; không thêm field):

| Kiểu | Field · kiểu · null | Ràng buộc |
|---|---|---|
| `Place` | `diningCategory` enum? | `restaurant` · `cafe` · `street_food` · `seafood` · `dessert_drinks` · `bar`. Chỉ cho `dining`, loại khác luôn `null`. Giá trị lạ ⇒ nhãn, biểu tượng chung của `dining` |
| `PlaceDetail` | `phone` string? | Chỉ có chữ số và dấu `+`: `+84…` hoặc tổng đài `1800…`, `1900…`. `null` ⇒ ẩn dòng |

Vẫn không đọc: `coverPhoto`, `photos` (v0.4), `introduction.sourceUrl`, `providerUrl`, `destinationId`, `interestTags`, `source`, `isEstimate`.

Mẫu contract §5: `…e0109` có `diningCategory = restaurant`, `phone = "+842412345678"`. Các nơi mẫu khác `null` cả hai.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Hai field nằm trong state của màn như TASK-114.

## 6. Quy tắc nghiệp vụ & Biên

1. **Nhãn và biểu tượng loại quán** (Sang chốt 27/12; mô tả từng loại theo CR-014 §5.1). Mã Phosphor lấy từ `phosphor_flutter` 2.1.0, cùng nguồn với `app_icons.dart`:

   | `diningCategory` | Nhãn | Biểu tượng (`AppIcons`, mã) |
   |---|---|---|
   | `restaurant` | "Quán ăn" | `forkKnife` (có sẵn) |
   | `cafe` | "Cà phê" | `coffee` (0xe1c2) |
   | `street_food` | "Quán vỉa hè" | `bowlSteam` (0xe8e4) |
   | `seafood` | "Hải sản" | `fishSimple` (0xe72a) |
   | `dessert_drinks` | "Kem, chè, đồ uống" | `iceCream` (0xe804) |
   | `bar` | "Quán bar" | `beerStein` (0xeb62) |
   | `null` hoặc lạ | "Ăn uống" | `forkKnife` |

   Thêm năm hằng `AppIcons` mới cùng `AppIcons.phone` (0xe3b8), nét Regular. Font Phosphor đã chép đủ bộ ở `assets/fonts/phosphor/`, nên không thêm asset.
   `diningCategory` có giá trị mà `type` khác `dining` (sai contract) ⇒ bỏ qua `diningCategory`, theo `type`.
2. **Nhóm số điện thoại** (`formatPlacePhone`, hàm cấp file công khai ở `place_info_table.dart`, theo cách của TASK-114 §11 A8). Sang chốt 27/12. Đầu vào đúng dạng contract (chỉ có chữ số, `+` ở đầu nếu có). Xét theo thứ tự, gặp luật đầu tiên khớp thì dùng:

   | Dạng vào | Ví dụ vào | Ra |
   |---|---|---|
   | `+84` + 9 chữ số, chữ số đầu là 3, 5, 7, 8 hoặc 9 (di động) | `+84912345678` | `+84 912 345 678` |
   | `+84` + 10 chữ số, bắt đầu `24` hoặc `28` (cố định Hà Nội, TP.HCM) | `+842412345678` | `+84 24 1234 5678` |
   | `+84` + 10 chữ số, bắt đầu `2` (cố định tỉnh khác, mã vùng 3 số) | `+842363821234` | `+84 236 382 1234` |
   | `1800` hoặc `1900` + 4 chữ số (8 số) | `19001234` | `1900 1234` |
   | `1800` hoặc `1900` + 6 chữ số (10 số) | `1800123456` | `1800 123 456` |
   | Mọi dạng khác (số lạ, có ký tự ngoài chữ số và `+` đầu) | `+6591234567` | nguyên chuỗi |

   - Không đoán, không thêm, bỏ chữ số nào. Hiện sai còn tệ hơn hiện nguyên chuỗi.
   - Nút sao chép luôn chép chuỗi gốc (FR-T119-4).
3. **Không log** số điện thoại, tên nơi, `placeId` (NFR-02). Số điện thoại là của cơ sở, công khai, nhưng không log để giữ quy ước chung.
4. **Không đổi hành vi TASK-114.** Mọi TC-T114-* vẫn xanh, không sửa giá trị kỳ vọng nào. Ca quán `diningCategory = null` vẫn ra "Ăn uống", nên TC-T114-9 giữ nguyên.

## 7. Xử lý lỗi

Không thêm mã lỗi. Bảng lỗi của TASK-114 §7 giữ nguyên.

| Tình huống | Xử lý |
|---|---|
| `diningCategory` giá trị lạ | Coi như `null`, không lỗi |
| `phone` rỗng, chỉ khoảng trắng | Coi như `null`, ẩn dòng |
| `phone` sai dạng contract (có chữ cái, dấu cách ở giữa) | Hiện nguyên chuỗi đã cắt (FR-T119-1); sao chép cũng chuỗi đó. Không trả `ServerFailure` cho cả trang |
| `Clipboard.setData` lỗi (hiếm) | Không hiện snackbar, không văng lỗi |

## 8. NFR liên quan

- NFR-02: không log số, tên, id.
- Accessibility: nút sao chép ≥ 48dp, có nhãn đọc; cỡ chữ 130% không vỡ dòng.
- Rule 04: field lạ bỏ qua an toàn.
- Coverage ≥ 70% toàn hệ (rule 02).

## 9. Acceptance Criteria (EARS)

- **AC-T119-1** — WHEN quán ăn có `diningCategory` là một trong sáu giá trị của contract, THE SYSTEM SHALL hiện nhãn và biểu tượng của loại đó theo §6.1 ở đầu trang, và biểu tượng của loại đó trên thẻ nơi gần đó.
- **AC-T119-2** — WHEN `diningCategory` là `null` hoặc giá trị app chưa biết, THE SYSTEM SHALL hiện "Ăn uống" và biểu tượng `forkKnife`, không báo lỗi.
- **AC-T119-3** — WHEN `PlaceDetail.phone` có giá trị, THE SYSTEM SHALL hiện dòng "Điện thoại" với số đã nhóm theo §6.2 và nút "Chép số điện thoại".
- **AC-T119-4** — WHEN `PlaceDetail.phone` là `null`, THE SYSTEM SHALL không hiện dòng "Điện thoại".
- **AC-T119-5** — WHEN người dùng bấm nút sao chép, THE SYSTEM SHALL đưa chuỗi gốc (đã cắt khoảng trắng hai đầu) vào bộ nhớ tạm và hiện snackbar "Đã chép số điện thoại".
- **AC-T119-6** — WHEN số điện thoại không khớp luật nào ở §6.2, THE SYSTEM SHALL hiện nguyên chuỗi.

## 10. Test Cases

| Mã | Tầng | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T119-1 | data | `fetchDetail`, máy chủ trả mẫu `…e0109` (`type: dining`, `diningCategory: "restaurant"`, `phone: "+842412345678"`) | `place.diningCategory == DiningCategory.restaurant`, `phone == "+842412345678"` |
| TC-T119-2 | data | Chi tiết có `diningCategory: "food_truck"` (giá trị lạ) | `Ok`, `place.diningCategory == null` |
| TC-T119-3 | data | Chi tiết không có hai field (dạng phản hồi của TASK-114) | `Ok`, `diningCategory == null`, `phone == null` |
| TC-T119-4 | data | `phone: "   "`; ca thứ hai `phone: " +842412345678 "` | Ca một `phone == null`; ca hai `phone == "+842412345678"` |
| TC-T119-5 | data | Nơi gần có một mục `type: dining`, `diningCategory: "cafe"` | Mục đó `diningCategory == DiningCategory.cafe` |
| TC-T119-6 | data | `type: attraction`, `diningCategory: "bar"` (sai contract) | `diningCategory == null` |
| TC-T119-7 | unit | `formatPlacePhone` với `+84912345678`, `+842412345678`, `+842838223652`, `+842363821234`, `19001234`, `1800123456` | Lần lượt `+84 912 345 678`, `+84 24 1234 5678`, `+84 28 3822 3652`, `+84 236 382 1234`, `1900 1234`, `1800 123 456` |
| TC-T119-8 | unit | `formatPlacePhone` với `+6591234567`, `+8491234567` (thiếu một số), `0912345678`, `19001234567`, `+84 912 345 678`, `+84412345678` (di động đầu 4), `+84212345678` (đầu 2, 9 số), `+849123456789` (10 số không bắt đầu 2), `190012345` (tổng đài 9 số), `18011234` (8 số không phải 1800, 1900) | Trả nguyên chuỗi vào cho cả mười ca |
| TC-T119-9 | widget | Sáu quán lần lượt có sáu giá trị `diningCategory` | Đầu trang lần lượt thấy "Quán ăn", "Cà phê", "Quán vỉa hè", "Hải sản", "Kem, chè, đồ uống", "Quán bar"; khung ảnh đầu trang có đúng `IconData` theo §6.1. Tìm icon trong khung ảnh (`find.descendant` từ khung), vì dòng "Món" cũng dùng `forkKnife` |
| TC-T119-10 | widget | Quán `diningCategory = null` | Thấy "Ăn uống"; khung ảnh đầu trang có icon `AppIcons.forkKnife` (tìm trong khung, như TC-T119-9) (AC-T119-2) |
| TC-T119-11 | widget | Dải "Ăn uống gần đây" có thẻ `diningCategory = seafood` | Khung ảnh của thẻ có icon `AppIcons.fishSimple`; thẻ không có chữ "Hải sản"; nhãn trình đọc của thẻ vẫn là "{tên}, cách {khoảng cách}" |
| TC-T119-12 | widget | `phone = "+842412345678"` | Thấy "Điện thoại", "+84 24 1234 5678" và nút có tooltip "Chép số điện thoại"; nút cao, rộng ≥ 48; có nút ngữ nghĩa nhãn "Điện thoại\n+84 24 1234 5678" (nhãn và số gộp), tách khỏi nút sao chép |
| TC-T119-13 | widget | `phone = null`, nơi tham quan và quán ăn | Không thấy "Điện thoại" |
| TC-T119-14 | widget | Bấm nút sao chép với `phone = "+842412345678"` (giả kênh `SystemChannels.platform` bắt `Clipboard.setData`) | Bộ nhớ tạm nhận `"+842412345678"` (không có dấu cách); thấy snackbar "Đã chép số điện thoại" |
| TC-T119-15 | widget | Chỗ ở (`lodging`) có `phone` | Dòng "Điện thoại" vẫn hiện, ngay sau dòng "Phòng mỗi đêm" |
| TC-T119-16 | widget | Chữ hệ thống 130%, màn 360dp, quán `dessert_drinks`, `phone = "+842412345678"` | Không tràn (`tester.takeException() == null`) |
| TC-T119-17 | widget | Chạy lại toàn bộ `test/features/place/` | Mọi TC-T114-* xanh, không sửa giá trị kỳ vọng (§6.4) |
| TC-T119-18 | widget | Giả kênh `SystemChannels.platform` ném lỗi khi `Clipboard.setData`, bấm nút sao chép | Không có snackbar, `tester.takeException() == null` (§7) |

TEST_PLAN: chưa có SP-* riêng cho RD-06. Không có AI, nên không cần eval case (rule 07). Không thêm ca staging: dữ liệu thật mới có số ở vài nơi (CR-014 §5.4), không chắc chọn được nơi có số. Ca staging TC-T114-22 vẫn kiểm đọc chi tiết không lỗi khi có hai field mới.

## 11. Giả định & Câu hỏi mở

- **A1 — Chữ nhãn sáu loại quán.** Page spec RD-06 chỉ có chữ cho ca thiếu. Sang chốt 27/12 bộ nhãn ở §6.1. Đổi chữ chỉ cần sửa một nhánh của select `placeDetailKind`. Design nên bổ sung bảng nhãn vào page spec RD-06 (đổi chữ là L4, rule 08).
- **A2 — Biểu tượng loại quán.** CR-014 Q2 (§6: "sáu loại đã khớp biểu tượng ghim App định vẽ chưa?") còn mở; dòng chia đợt ở cuối CR-014 ghi "Q2 tạm dùng sáu loại ở §5.1". Biểu tượng ở §6.1 là chọn trong bộ Phosphor đang dùng. Ghim trên bản đồ RD-02 sau này nên dùng cùng `AppIcons` để thống nhất.
- **A3 — Dòng điện thoại chưa có bố cục.** Page spec ghi "bố cục chưa vẽ, CR-014". Sang chốt 27/12 dựng theo kiểu dòng sẵn có của bảng, thêm nút sao chép (rule 08 luật 1, có ghi vết). Design vẽ lại thì chỉ sửa `place_info_table.dart`.
- **A4 — Chữ "chép".** Theo câu Sang chốt 27/12: nút "Chép số điện thoại", snackbar "Đã chép số điện thoại". Cùng cách với `postCopyLink` "Chép link" và "Đã chép link" ở RD-14. Một chỗ khác trong app dùng "Sao chép đường dẫn" (`authCopyLegalLink`); phiếu này không đổi chỗ đó.
- **A5 — Ảnh (v0.4) để phiếu riêng.** `place-api.md` v0.4 (CASC-E-037, 26/12) đã có `coverPhoto`, `photos`. Contract buộc app hiện `author`, `license` và **mở được** `licenseUrl`, `sourceUrl` (§3.7). Việc mở được cần `url_launcher` (B-23), nên ảnh đi cùng hoặc sau phiếu liên kết ngoài. Khi đó gỡ được BLOCKERS B-06. OpenAPI staging 27/12 đã có `coverPhoto`, `photos`; `registry.md` ghi "ảnh (TASK-115, chưa lên)".
- **A6 — ACK CASC-E-036, 037.** Sang chốt 27/12 ACK CASC-E-036 (v0.3, phần phiếu này dùng) trong cùng PR spec với phiếu này. CASC-E-037 (ảnh, v0.4) chưa ACK, sẽ ACK khi viết phiếu ảnh.
- **A7 — Bấm gọi.** Contract ghi "App gọi bằng `tel:`". Phiếu này chưa gọi được vì thiếu `url_launcher`. Phiếu liên kết ngoài đổi nút sao chép thành bấm gọi, hoặc thêm nút gọi, và soi `<queries>` cho intent `DIAL` trong merged manifest (dấu hiệu L).

## 12. Files to Create/Modify

- `lib/features/place/domain/place_detail.dart` — sửa
- `lib/features/place/data/dto/place_dto.dart` — sửa
- `lib/features/place/data/dto/place_dto.freezed.dart` — sửa (sinh mã)
- `lib/features/place/data/dto/place_dto.g.dart` — sửa (sinh mã)
- `lib/features/place/data/place_mapper.dart` — sửa
- `lib/features/place/presentation/place_detail_screen.dart` — sửa
- `lib/features/place/presentation/widgets/place_info_table.dart` — sửa
- `lib/core/design_system/tokens/app_icons.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/support/fake_place_repository.dart` — sửa
- `test/features/place/data/remote_place_repository_test.dart` — sửa
- `test/features/place/presentation/place_detail_screen_test.dart` — sửa
- `test/features/place/presentation/place_phone_format_test.dart` — tạo mới
