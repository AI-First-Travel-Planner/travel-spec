# TASK-083: RD-31 — Thứ tự điểm đến lấy từ máy chủ, gỡ MockPlanner khỏi màn Thông tin chuyến

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-083-go-mock-planner (1/3) — **TASK-083 RD-31** → TASK-084 RD-01, RD-61 → TASK-085 RD-62, xoá `MockPlanner` (084, 085 đã giữ mã, chưa viết phiếu)
**Dependencies**: TASK-026 (blocks) — sửa tiếp `trip_info_screen.dart` bản có `TripInfoScreen.server`; mã ở nhánh `app/feat/task-026` (72dd996), chưa vào `main` · `route-api.md` v0.2 (contract, đã ký, `impl`) — test chạy bằng repository giả, không chờ backend · TASK-028, TASK-029, TASK-030, TASK-031, TASK-032, TASK-033, TASK-034, TASK-035, TASK-037, TASK-038, TASK-039, TASK-040, TASK-041, TASK-042, TASK-043, TASK-051, TASK-082 (file) — cùng thêm dòng vào `data_overrides.dart`, `strings.dart` hoặc `data_overrides_test.dart`; phiếu nào vào `main` sau thì rebase, không phải thứ tự cứng
**Parallel**: no — còn dep `blocks` TASK-026 (trùng `lib/features/trip_create/presentation/trip_info_screen.dart`, `lib/core/l10n/strings.dart`, `lib/core/di/data_overrides.dart`, `test/core/di/data_overrides_test.dart`, `test/features/trip_create/trip_info_edit_remote_test.dart`). `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-083` (24/12): `lib/core/di/data_overrides.dart` (TASK-028, 029, 030, 031, 034, 035, 037, 038, 039, 040, 043, 051) · `lib/core/l10n/strings.dart` (TASK-028, 029, 030, 031, 032, 033, 034, 040, 041, 042, 082) · `test/core/di/data_overrides_test.dart` (TASK-028, 051)
**Trạng thái**: Chấm độc lập PASS (lần 2, 24/12). Sang duyệt phiếu và câu chữ A1, A2 ngày 24/12. Sang chốt 24/12: tách chuỗi 3 phiếu; chưa chọn phương tiện thì tính theo `private_car` và ghi là ước tính theo đường bộ, không có dữ liệu thì "chưa xác định"; ẩn thời gian từng chặng và ghi handoff cho backend.

> Cỡ L theo rule 11 (luồng tạo chuyến đi): test đỏ commit `test(TASK-083)` trước `feat(TASK-083)`.

## 1. Mục đích & Phạm vi

RD-31 đang tính giờ di chuyển và thứ tự đề xuất bằng `MockPlanner` ngay trong app. Điểm đến lấy từ máy chủ không có toạ độ nên người dùng luôn thấy "chưa xác định". Phiếu này thay phần tính giả bằng `GET /routing/destination-order` và bỏ `MockPlanner` khỏi `trip_info_screen.dart`.

**Trong phạm vi:**
- Dòng "Thứ tự điểm đến" ở RD-31, cho cả chuyến mới, chuyến trong phiên (`existingTrip`) và chuyến trên máy chủ (`TripInfoScreen.server`).
- Màn Thứ tự điểm đến (RD-31f, RD-31g): tổng thời gian hai tab, thứ tự đề xuất, câu ghi cách ước tính, trạng thái đang tính, lỗi, mất mạng.
- Ẩn thời gian từng chặng xen giữa hai nơi.

**Ngoài phạm vi:**
- `MockPlanner` ở RD-01, RD-61 (TASK-084), ở RD-62 và việc xoá tệp `mock_planner.dart` cùng test của nó (TASK-085). B-12 chỉ đóng khi xong TASK-085.
- Lưu thứ tự mới: giữ nguyên cách của TASK-025 (`POST`) và TASK-026 (`PATCH destinationIds`, cảnh báo lệch lịch, hỏi bỏ phương án, `409`).
- Lỗi "Chọn lịch này" ở RD-63e: BUG-024, worktree riêng.
- Hiện lại thời gian từng chặng: chờ backend (§13).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-AI-18 (F-18): AC-AI-18.1 đến 18.5; R-04.2, BR-01; NFR-02, NFR-10, NFR-11 |
| Bản cũ, tra nguồn của contract | `PRD-GD1.md` F-GD1-33, AC-F33.1 đến 33.5 (33.4: thiếu dữ liệu thì không đề xuất, không thay phương tiện) · FL-18 · FR-ATP-45 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-04, bước xem thứ tự điểm đến |
| Design | `specs/afp-design/app/pages/rd-31-thong-tin-chuyen.md`: phần "Thứ tự điểm đến", trạng thái "Thứ tự đã tối ưu", "Thiếu dữ liệu thứ tự", khung RD-31f, RD-31g. Export `specs/afp-design/app/exports/screens/rd-31-thong-tin-chuyen.png`, `rd-31-thong-tin-chuyen@states.png` |
| Contract (CONSUME) | `specs/afp-ecosystem/api-contracts/route-api.md` v0.2 §2.2, §3.2, §4, §5; `registry.md` dòng `destination-order` (`impl`); `account-api.md` §4.1 cho lỗi 401, 403 |
| ADR | ADR-E05 (dữ liệu tuyến đi qua backend) · ADR-E01 (Riverpod, `dio`) |
| Consumer | afp-app, màn Tạo / sửa chuyến đi |
| Chain | TASK-083: RD-31. TASK-084: RD-01 và RD-61, lượt AI giả. TASK-085: RD-62 và xoá `MockPlanner` |

## 3. Yêu cầu chức năng

- **FR-T083-1 — Client và repository.** Thêm `DestinationOrderApi` gọi `GET /api/app/v1/routing/destination-order`, DTO `freezed`, `DestinationOrderRepository.fetch(destinationIds, intercityTransport)` → `Result<DestinationOrder>`. `DestinationOrder` có hai dạng: có đề xuất (thứ tự `id`, tổng của thứ tự đang có, tổng của thứ tự đề xuất) và chưa đủ dữ liệu. Body sai ràng buộc ở §6 luật 7 thì trả `ServerFailure`. Provider nền ném `UnimplementedError`, gắn repository thật ở cả `devOverridesWith` và `remoteOverridesWith`.
- **FR-T083-2 — Điều kiện gọi và phương tiện.** Chỉ gọi khi có 2 đến 5 điểm đến và mọi nơi có `id` khác nhau. Phương tiện là lựa chọn "Đi giữa các thành phố" của nháp; chưa chọn thì `private_car`, chỉ dùng cho lần gọi này (§6 luật 13). Lựa chọn trong hồ sơ du lịch chỉ là gợi ý mờ, không tính là đã chọn. Nơi thiếu `id` (nháp từ câu kể) thì tìm theo tên trong `destinationCatalogProvider`; không khớp đúng một nơi thì không gọi và coi là chưa đủ dữ liệu.
- **FR-T083-3 — Dòng "Thứ tự điểm đến" ở RD-31.** Từ 2 nơi mới có dòng này. Giá trị là "Di chuyển {tổng}" của thứ tự đang có; đang tính thì "Di chuyển đang tính"; chưa đủ dữ liệu, lỗi hoặc mất mạng thì "Di chuyển chưa xác định". Đổi điểm đến, đổi thứ tự hoặc đổi phương tiện thì tính lại. Kết quả không ảnh hưởng nút "Lên lịch trình", "Lưu", "Lưu thay đổi".
- **FR-T083-4 — Màn Thứ tự điểm đến.** Nhận thứ tự và phương tiện từ RD-31; tham số phương tiện của `DestinationOrderScreen` là tuỳ chọn, bỏ trống thì tính theo `private_car`. Hai tab ghi tổng của máy chủ. Tab "AI đề xuất" hiện `suggestedOrder`; trùng thứ tự đang có thì báo "Thứ tự hiện tại đã là thứ tự AI đề xuất.". Người dùng đổi tay thì tính lại theo thứ tự mới. "Dùng thứ tự này" trả danh sách đang xem về RD-31, không gọi AI. Giữa hai nơi chỉ còn mũi tên, không có chữ thời gian.
- **FR-T083-5 — Câu ghi cách ước tính.** Câu cuối danh sách theo phương tiện đã dùng để tính (bảng §4). Không thay phương tiện khác khi thiếu dữ liệu.
- **FR-T083-6 — Lỗi, mất mạng, kết quả về muộn.** Lỗi hoặc mất mạng thì giữ thứ tự, cho tự xếp và dùng, có "Thử lại". Kết quả của danh sách hoặc phương tiện cũ không bao giờ hiện cho danh sách hoặc phương tiện mới.

## 4. Giao diện & Trạng thái

Màn: RD-31 (dòng "Thứ tự điểm đến") và màn Thứ tự điểm đến (RD-31f, RD-31g). Dùng lại component đang có trong màn và `AppBanner`; không thêm token.

**Câu ghi cách ước tính**

| Phương tiện giữa các thành phố | Mã gửi | Câu cuối danh sách |
|---|---|---|
| Chưa chọn | `private_car` | "Thời gian di chuyển là ước tính theo đường bộ." |
| Ô tô cá nhân | `private_car` | "Thời gian di chuyển là ước tính theo đường bộ." |
| Xe khách | `coach` | "Thời gian di chuyển là ước tính theo đường bộ." |
| Máy bay | `plane` | "Thời gian di chuyển là ước tính theo máy bay." |
| Tàu hoả | `train` | "Thời gian di chuyển là ước tính theo tàu hoả." |

Chỉ hiện câu này khi có tổng thời gian để ghi chú. Không có số thì không hiện.

**Trạng thái**

| Trạng thái | Dòng ở RD-31 | Màn Thứ tự điểm đến |
|---|---|---|
| Dưới 2 nơi | Không có dòng, không đánh số, không gọi | Không có lối vào từ RD-31. Nếu màn được dựng với 1 nơi: không gọi, tab AI đề xuất báo "Thứ tự hiện tại đã là thứ tự AI đề xuất.", nút mờ, hai tab ghi "chưa xác định" |
| Đang tải, kể cả lúc đang tra danh mục cho nơi thiếu `id` | "Di chuyển đang tính" | Hai tab ghi "đang tính". Tab hiện tại vẫn xếp được. Tab AI đề xuất hiện vòng chờ có nhãn đọc màn hình "đang tính", nút "Dùng thứ tự này" mờ |
| Có đề xuất khác | "Di chuyển {tổng}" | Tab AI đề xuất hiện thứ tự đề xuất, nút sáng khi khác thứ tự lúc mở màn |
| Thứ tự đã tốt nhất | "Di chuyển {tổng}" | "Thứ tự hiện tại đã là thứ tự AI đề xuất." |
| Rỗng (chưa đủ dữ liệu) | "Di chuyển chưa xác định" | Hai tab "chưa xác định". Tab AI đề xuất: "Chưa đủ dữ liệu để đề xuất", "Có chặng chưa xác định thời gian di chuyển. Bạn tự xếp ở Thứ tự hiện tại." |
| Lỗi | "Di chuyển chưa xác định" | `AppBanner` lỗi ở đầu cả hai tab: "Đã có lỗi xảy ra. Vui lòng thử lại." và nút "Thử lại". Hai tab "chưa xác định". Tab AI đề xuất không hiện danh sách |
| Mất mạng | "Di chuyển chưa xác định" | Như Lỗi, câu "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." |
| Sau khi bấm "Thử lại" | "Di chuyển đang tính" | Hai tab ghi "đang tính". Banner giữ chỗ, nút "Thử lại" mờ tới khi có kết quả; được thì banner mất, lỗi thì nút sáng lại |

Nút "Dùng thứ tự này" ở tab hiện tại chỉ phụ thuộc việc thứ tự có khác lúc mở màn, không phụ thuộc kết quả gọi. Ở tab AI đề xuất khi đang tải, lỗi, mất mạng hoặc chưa đủ dữ liệu thì nút mờ.

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/routing/destination-order` · Bearer · đọc, không cần `Idempotency-Key` · không gọi AI.

**REQUEST (query)**

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `destinationIds` | chuỗi UUIDv7 cách nhau bằng dấu phẩy | required | 2 đến 5, trong danh mục, không trùng, theo thứ tự đang có |
| `intercityTransport` | enum | required | `plane` \| `train` \| `coach` \| `private_car` |

**RESPONSE** bọc `{ "success": true, "data": … }`, chỉ trích field app dùng:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `status` | `suggested` \| `insufficient_data` | không | Chọn trạng thái |
| `suggestedOrder` | `string[]` | có, khi `insufficient_data` | Thứ tự đề xuất |
| `inputTotalTravelMinutes` | số nguyên | có, khi `insufficient_data` | Tổng của thứ tự đang có |
| `suggestedTotalTravelMinutes` | số nguyên | có, khi `insufficient_data` | Tổng của thứ tự đề xuất |

Các field còn lại của contract (`intercityTransport`, `inputOrder`, `source`) app không đọc. Contract không có thời gian từng chặng: không suy ra ở app, xem §13.

## 5b. Data model & Migration

n/a — không lưu cục bộ, không đổi schema. Kết quả chỉ ở bộ nhớ khi màn còn mở.

## 6. Quy tắc nghiệp vụ & Biên

1. **Khoá yêu cầu** gồm danh sách `id` theo thứ tự và phương tiện. Provider `autoDispose.family` theo khoá này; màn chỉ đọc kết quả của khoá hiện tại. Kết quả của khoá cũ về sau, thành công hay lỗi, đều không làm đổi màn. Khoá mới chưa có kết quả thì hiện "đang tính", không giữ số cũ.
2. Cùng khoá mà màn dựng lại thì không gọi lại. RD-31 và màn Thứ tự dùng chung kết quả khi cùng khoá.
3. Đổi thứ tự liên tiếp thì mỗi khoá mới gọi một lần, không chờ gom. `ApiClient` chưa huỷ được yêu cầu nên yêu cầu cũ chạy hết rồi bị bỏ.
4. Tổng thời gian làm tròn tới bội 15 phút gần nhất ở tầng hiển thị, số lớn hơn 0 thì ít nhất 15 phút (300 → "5 giờ", 215 → "3 giờ 30 phút"). So sánh thứ tự dùng `suggestedOrder`, không dùng số đã làm tròn.
5. `null` hiện "chưa xác định", không hiện 0 (BR-01).
6. Thứ tự đề xuất đổi ngược thành đúng các `Destination` đang có trong nháp (giữ tên, `id`, tỉnh thành), không dựng đối tượng mới.
7. `status` lạ, thiếu tổng khi `suggested`, hoặc `suggestedOrder` không phải hoán vị của danh sách đã gửi thì coi là lỗi máy chủ. Không hiện một phần.
8. Từ 2 nơi xuống 1 nơi: dòng biến mất, `far` bị xoá như hiện nay (FR-T025-6), không gọi. Thêm lại nơi thứ hai thì tính theo `private_car` tới khi chọn lại.
9. Chuyến trên máy chủ gặp `409` rồi "Tải lại": nháp thay bằng bản mới, khoá đổi theo thì tính lại.
10. Danh mục chỉ được tải khi có nơi thiếu `id`. Danh mục lỗi hoặc mất mạng thì hiện như lỗi ở §4; "Thử lại" tải lại cả danh mục. Hai nơi ra cùng một `id` hoặc có hơn 5 nơi thì coi là chưa đủ dữ liệu, không gọi.
11. RD-31 chỉ đọc provider khi có từ 2 nơi, vì có test dựng màn không có `ProviderScope`.
12. Không tự thử lại. "Thử lại" gọi đúng một lần, đang chờ thì chạm thêm không gọi nữa. Provider đang tải lại mà còn lỗi cũ thì tính là đang tính. Không log `id` điểm đến hay URL có query.
13. **`private_car` mặc định chỉ là tham số của lần gọi `destination-order`.** Không ghi vào `_draft.far`, không đưa vào `POST /trip/trips` hay `PATCH /trip/trips/{id}`. Dòng "Phương tiện", nút "Lưu thay đổi" và hộp "Bỏ thông tin vừa nhập?" không đổi vì giá trị này.
14. Áp đề xuất cho nơi thiếu `id` (nháp câu kể) chỉ đổi vị trí. `id` tra được dùng để gọi, không ghi vào nháp; lúc tạo chuyến `tripInputFromDraft` vẫn tự tra như hiện nay.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (contract) | messageEn (contract) | App hiển thị |
|---|---|---|---|---|
| `ROUTING_ORDER_NOT_APPLICABLE` | 422 | Cần ít nhất 2 điểm đến để đề xuất thứ tự. | At least 2 destinations are required. | App đã chặn trước. Nếu vẫn gặp: trạng thái Lỗi §4 |
| `ROUTING_QUERY_INVALID` | 422 | Danh sách điểm đến chưa hợp lệ. | Invalid destination list. | Trạng thái Lỗi §4, giữ thứ tự đang có |
| `AUTH_*` | 401 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Trạng thái Lỗi §4, giữ thứ tự. `ApiClient` chỉ đổi mã thành `UnauthenticatedFailure`, không có luồng hết phiên; phiếu này không thêm |
| `ACCOUNT_NOT_REGISTERED` | 403 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Trạng thái Lỗi §4 |
| Mất mạng | — | — | — | Trạng thái Mất mạng §4 |
| Quá giờ, 5xx, body sai | — / 5xx | — | — | Trạng thái Lỗi §4, không lộ body thô |

## 8. NFR liên quan

- NFR-02: không log token, `id` điểm đến.
- NFR-10: đủ 4 trạng thái ở §4 (đang tải, rỗng là chưa đủ dữ liệu, lỗi, mất mạng).
- NFR-11: "Thử lại", hai tab, nút lên xuống có vùng chạm ≥48dp; cỡ chữ 130% ở khung 360dp không tràn; mũi tên giữa hai nơi loại khỏi trình đọc màn hình.
- Coverage ≥85% dòng cho repository, controller và hàm đổi khoá mới (rule 02).

## 9. Acceptance Criteria (EARS)

- **AC-1** WHEN chuyến có 0 hoặc 1 điểm đến, THE SYSTEM SHALL không hiện dòng "Thứ tự điểm đến" và không gọi `destination-order`. (AC-AI-18.1)
- **AC-2** WHEN chuyến có từ 2 điểm đến và máy chủ trả `suggested`, THE SYSTEM SHALL hiện tổng của thứ tự đang có, làm tròn 15 phút, ở RD-31 và tab "Thứ tự hiện tại", tổng của thứ tự đề xuất ở tab "AI đề xuất". (AC-AI-18.2)
- **AC-3** WHEN người dùng chưa chọn phương tiện giữa các thành phố, THE SYSTEM SHALL gửi `intercityTransport=private_car` và ghi "Thời gian di chuyển là ước tính theo đường bộ."
- **AC-4** WHEN người dùng đã chọn Máy bay hoặc Tàu hoả, THE SYSTEM SHALL gửi `plane` hoặc `train` và ghi câu tương ứng ở bảng §4, không ghi "đường bộ".
- **AC-5** WHEN `suggestedOrder` trùng thứ tự đang có, THE SYSTEM SHALL báo "Thứ tự hiện tại đã là thứ tự AI đề xuất.". (AC-AI-18.3)
- **AC-6** WHEN máy chủ trả `insufficient_data`, THE SYSTEM SHALL ghi "chưa xác định", giữ thứ tự và không gọi lại bằng phương tiện khác. (AC-AI-18.4)
- **AC-7** WHEN người dùng bấm "Dùng thứ tự này", THE SYSTEM SHALL đổi thứ tự điểm đến của nháp theo tab đang xem và không gọi AI. (AC-AI-18.5)
- **AC-8** WHEN lần gọi lỗi hoặc mất mạng, THE SYSTEM SHALL giữ thứ tự, vẫn cho tự xếp và dùng, và hiện "Thử lại" ở màn Thứ tự.
- **AC-9** WHEN kết quả của danh sách hoặc phương tiện cũ về sau khi người dùng đã đổi, THE SYSTEM SHALL bỏ kết quả đó.
- **AC-10** WHEN hiện danh sách thứ tự, THE SYSTEM SHALL không hiện thời gian từng chặng.
- **AC-11** WHEN có nơi không tìm được `id` trong danh mục, THE SYSTEM SHALL không gọi `destination-order` và ghi "chưa xác định".
- **AC-12** WHEN phiếu hoàn tất, THE SYSTEM SHALL không còn tham chiếu `MockPlanner` hay `mock_planner.dart` trong `trip_info_screen.dart`.
- **AC-13** WHEN người dùng chưa chọn phương tiện giữa các thành phố và lưu chuyến, THE SYSTEM SHALL không gửi `private_car` trong `POST /trip/trips` hay `PATCH /trip/trips/{id}`, và giữ nguyên dòng "Phương tiện".
- **AC-14** WHEN mở chuyến trên máy chủ có `intercityTransport` là `null` mà chưa sửa gì, THE SYSTEM SHALL để "Lưu thay đổi" mờ và cho quay lại không hỏi "Bỏ thông tin vừa nhập?".
- **AC-15** WHEN người dùng áp thứ tự đề xuất cho chuyến trên máy chủ, THE SYSTEM SHALL xử lý như đổi điểm đến bằng tay: hiện câu AC-AI-23.1 nếu đã có lịch, hỏi "Bỏ phương án đang có?" khi lưu nếu còn phương án hoặc lượt đang chạy.

## 10. Test Cases

| TC | Loại | Kịch bản | Kỳ vọng | AC / SP |
|---|---|---|---|---|
| TC-01 | Unit | Repository, mẫu contract Hà Nội, TP.HCM, Đà Nẵng, `plane` | Đúng đường dẫn, `destinationIds` theo thứ tự nhập, `plane`; ra Hà Nội → Đà Nẵng → TP.HCM, 300 và 215 | AC-2, 4 |
| TC-02 | Unit | Mẫu `insufficient_data` với `train` | Dạng chưa đủ dữ liệu, không có số 0 | AC-6 |
| TC-03 | Unit | `status` lạ; `suggested` thiếu tổng; `suggestedOrder` thiếu, trùng hoặc lạ `id` | `ServerFailure` cho từng ca | AC-8 |
| TC-04 | Unit | 422 hai mã, 401, 403, 500, mất mạng | Đúng loại `Failure` | AC-8 |
| TC-05 | Unit | Phút 215, 300, 5, `null` | "3 giờ 30 phút", "5 giờ", "15 phút", "chưa xác định" | AC-2 |
| TC-06 | Widget | RD-31 có 1 nơi, thêm nơi thứ hai, bỏ lại còn 1 | Không dòng, 0 lần gọi; có dòng, 1 lần gọi; dòng mất, không gọi thêm | AC-1 · SP-02 |
| TC-07 | Widget | 2 nơi, chưa chọn phương tiện, hồ sơ đang có Máy bay | Gửi `private_car`; câu "theo đường bộ" | AC-3 |
| TC-08 | Widget | Lần lượt chọn Máy bay, Tàu hoả, Xe khách | Mã gửi và câu ghi đúng bảng §4; dòng ở RD-31 đổi theo | AC-4 |
| TC-09 | Widget | Đề xuất khác, mở tab AI đề xuất, "Dùng thứ tự này" | Nháp đổi đúng thứ tự, giữ `id`; không tạo lượt AI | AC-7 |
| TC-10 | Widget | `suggestedOrder` trùng thứ tự đang có | Câu "đã là thứ tự AI đề xuất", nút mờ | AC-5 |
| TC-11 | Widget | `plane` trả `insufficient_data` | "chưa xác định", câu thiếu dữ liệu, không có câu ước tính, đúng 1 lần gọi | AC-6 |
| TC-12 | Widget | 4 trạng thái: đang tải, chưa đủ dữ liệu, lỗi, mất mạng | Đúng bảng §4 ở cả hai màn | AC-6, 8 · SP-15 |
| TC-13 | Widget | Lỗi, đổi tay rồi "Dùng thứ tự này"; ca khác bấm "Thử lại" rồi thành công | Thứ tự tay được trả về; trong lúc chờ hai tab "đang tính", "Thử lại" mờ, chạm nữa không gọi thêm; tổng cộng thêm đúng 1 lần gọi, rồi hiện tổng | AC-8 |
| TC-14 | Widget | Đổi thứ tự A → B, trả kết quả B trước rồi A sau; lặp với A lỗi, và với đổi phương tiện ở RD-31. Kiểm ở màn Thứ tự và ở dòng "Thứ tự điểm đến" của RD-31 | Cả hai màn luôn hiện kết quả B | AC-9 |
| TC-15 | Widget | Đang chờ B sau khi A đã có số | "đang tính", không còn số của A | AC-9 |
| TC-16 | Widget | Danh sách 3 nơi có đủ dữ liệu | Có 2 mũi tên, không có chữ thời gian giữa hai nơi | AC-10 |
| TC-17 | Widget | Nháp câu kể: nơi khớp tên, danh mục đang tải rồi xong, áp đề xuất; nơi không khớp; danh mục lỗi | "đang tính" rồi gọi bằng `id` danh mục, áp xong nháp đổi đúng thứ tự, giữ tên nơi; không gọi và "chưa xác định"; trạng thái lỗi | AC-7, 11 |
| TC-18 | Widget | `TripInfoScreen.server`, `hasItinerary: true`, `train`, Đà Nẵng → Hội An; đề xuất Hội An → Đà Nẵng; áp từ tab AI đề xuất rồi lưu | Gọi với `train`; câu AC-AI-23.1 hiện trước khi lưu; đúng 1 `PATCH`, body đúng `{version, destinationIds}` theo thứ tự đề xuất | AC-7, 15 · SP-11, SP-15 |
| TC-19 | Widget | Khung 360dp, cỡ chữ 130%, tên nơi dài, đang có banner lỗi | Không tràn; vùng chạm ≥48dp | NFR-11 |
| TC-20 | Unit | `devOverridesWith`, `remoteOverridesWith` | Cả hai cho repository thật | FR-T083-1 |
| TC-21 | Tĩnh | `grep -n "MockPlanner\|mock_planner" lib/features/trip_create/presentation/trip_info_screen.dart` | Không có dòng nào | AC-12 |
| TC-22 | Staging | Không token gọi `destination-order`; có tài khoản thử thì gọi 2 nơi có thật | `UnauthenticatedFailure`; đọc được `status` và khớp DTO | SP-15 |
| TC-23 | Widget | `TripInfoScreen.server` có `planning` (lượt đang chạy); áp thứ tự từ tab AI đề xuất rồi lưu | Hộp "Bỏ phương án đang có?"; "Không lưu" thì không có `PATCH`; "Lưu và bỏ phương án" thì 1 `PATCH` đúng `{version, destinationIds}` | AC-15 · SP-11 |
| TC-24 | Widget | Chuyến mới 2 nơi, không chọn phương tiện; dòng thứ tự có số; bấm lưu | `destination-order` nhận `private_car`; body `POST` có `intercityTransport` là `null` hoặc không có; dòng "Phương tiện" giữ nguyên chữ trước và sau khi có số | AC-3, 13 |
| TC-25 | Widget | `TripInfoScreen.server`, `intercityTransport: null`, 2 nơi. Ca 1: mở, chờ có số, quay lại. Ca 2: đổi thứ tự rồi lưu | Ca 1: "Lưu thay đổi" mờ, màn đóng không hỏi, 0 `PATCH`. Ca 2: body `PATCH` đúng `{version, destinationIds}`, không có `intercityTransport` | AC-13, 14 |

**Test cũ:** giữ nguyên mọi kỳ vọng, chỉ thêm repository giả vào phần dựng màn.
- `test/trip_create_widget_test.dart`: "đổi thứ tự tay rồi dùng", "xem đề xuất AI", "thiếu toạ độ", "thứ tự đã đúng". Ca "thiếu toạ độ" cho repository giả trả chưa đủ dữ liệu. `_host` có hai lớp `ProviderScope`: lớp ngoài `appRoot(remoteOverrides)`, lớp trong ghi đè repository và danh mục. Provider ở lớp ngoài không tự đọc giá trị ghi đè của lớp trong, nên phải gắn repository giả ở lớp trong và cho provider thứ tự khai `dependencies` (như `savedItineraryProvider`) hoặc dựng lại provider đó ở lớp trong (như `tripSubmitControllerProvider`). Thiếu bước này thì test gọi repository thật.
- `where_screen_remote_test.dart` TC-12 "Di chuyển chưa xác định": repository giả trả chưa đủ dữ liệu.
- `trip_info_create_remote_test.dart`, `trip_info_edit_remote_test.dart`: gắn repository giả để không phát sinh yêu cầu trong adapter đếm.
- Nếu có kỳ vọng cũ nào vẫn đỏ thì dừng và báo, không tự sửa giá trị (hard rule #3).

Smoke của phiếu là SP-15 trong TEST_PLAN. SP-13 dành cho TASK-037 đến 039, SP-14 cho TASK-032.

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 24/12):** mặc định `private_car`; ẩn thời gian từng chặng; tách chuỗi 3 phiếu.

**Giả định:**
- ✅ **A1** (Sang duyệt 24/12) Chữ mới: "đang tính", "Thời gian di chuyển là ước tính theo máy bay.", "Thời gian di chuyển là ước tính theo tàu hoả.". Số do contract tính theo phương tiện đã chọn, nên không ghi "đường bộ" cho máy bay, tàu.
- ✅ **A2** (Sang duyệt 24/12) Ô tô cá nhân và Xe khách cùng dùng câu "đường bộ".
- ✅ **A3** (duyệt cùng phiếu, 24/12) Ở RD-31, lỗi và mất mạng chỉ ghi "chưa xác định"; câu lỗi và "Thử lại" nằm ở màn Thứ tự, vì phần này không chặn việc tạo hay lưu chuyến.
- ✅ **A4** (duyệt cùng phiếu, 24/12) Không gom các lần đổi thứ tự liên tiếp. Tối đa 5 nơi và máy chủ chỉ đọc bảng nên số lần gọi nhỏ.
- ✅ **A5** Nguồn đã sửa cho khớp trong đợt viết phiếu, vào commit spec, không thuộc §12: PRD AC-AI-18.2, USERFLOW R-04.2, page spec RD-31, SP-15 trong TEST_PLAN.

**Lỗi có sẵn, ngoài phiếu:** nơi nhận ra từ câu kể tên "Hồ Chí Minh" (`lib/core/models/models.dart`, `lib/core/data/destination_catalog.dart`), còn danh mục máy chủ ghi "TP.HCM". Hàm tìm `id` so tên đã bỏ dấu nên không khớp: phiếu này hiện "chưa xác định", còn lúc tạo chuyến thì báo nơi chưa có trong danh sách. Cần một BUG riêng, không sửa cách khớp tên ở đây.

**Chưa kiểm:** `registry.md` ghi staging đã nạp bảng 09/12/2026. Chưa gọi staging với `private_car` khi viết phiếu, nên chưa biết bao nhiêu cặp nơi có số. Thiếu thì app hiện "chưa xác định" đúng luật, không chặn phiếu. Ghi kết quả TC-22 vào journal.

Không còn câu hỏi chặn triển khai.

## 12. Files to Create/Modify

- `lib/features/trip_create/domain/destination_order.dart` — tạo mới
- `lib/features/trip_create/domain/destination_order_repository.dart` — tạo mới
- `lib/features/trip_create/domain/trip_draft_mapper.dart` — sửa
- `lib/features/trip_create/data/destination_order_api.dart` — tạo mới
- `lib/features/trip_create/data/remote_destination_order_repository.dart` — tạo mới
- `lib/features/trip_create/data/dto/destination_order_dto.dart` — tạo mới
- `lib/features/trip_create/data/dto/destination_order_dto.freezed.dart` — tạo mới
- `lib/features/trip_create/data/dto/destination_order_dto.g.dart` — tạo mới
- `lib/features/trip_create/state/destination_order_controller.dart` — tạo mới
- `lib/features/trip_create/presentation/trip_info_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `test/support/fake_destination_order_repository.dart` — tạo mới
- `test/features/trip_create/remote_destination_order_repository_test.dart` — tạo mới
- `test/features/trip_create/destination_order_screen_test.dart` — tạo mới
- `test/features/trip_create/where_screen_remote_test.dart` — sửa
- `test/features/trip_create/trip_info_create_remote_test.dart` — sửa
- `test/features/trip_create/trip_info_edit_remote_test.dart` — sửa
- `test/trip_create_widget_test.dart` — sửa
- `test/core/di/data_overrides_test.dart` — sửa
- `test/staging/destination_order_staging_test.dart` — tạo mới
- `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` — sửa
- `docs/progress/journal/2026-12-24-task-083-thu-tu-diem-den.md` — tạo mới

Tổng 23 file, trong trần 24. `trip_draft_mapper.dart` chỉ mở hàm tìm `id` theo tên để dùng chung, không đổi cách khớp.

## 13. Handoff cần bổ sung cho backend

Chép mục này vào `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` khi làm phiếu.

- **Màn cần:** RD-31f, RD-31g, thời gian giữa hai nơi liền nhau.
- **Hiện có:** `GET /routing/destination-order` (`route-api.md` v0.2 §3.2) chỉ trả tổng của hai thứ tự.
- **Cần thêm:** số phút của từng chặng liền nhau, cho cả thứ tự đang có và thứ tự đề xuất, tính theo đúng `intercityTransport` đã gửi. Tên field và cấu trúc do backend đề xuất qua CR contract.
- **Khi thiếu dữ liệu:** cho biết chặng nào thiếu (giá trị `null`) kể cả khi `status` là `insufficient_data`, để app ghi "chưa xác định" đúng chặng đó.
- **Ràng buộc:** field thêm mới, không đổi field cũ; tổng các chặng bằng tổng đang trả; số phút chưa làm tròn, app làm tròn khi hiện.
- **Trong lúc chờ:** app ẩn thời gian từng chặng (Sang chốt 24/12). Có contract mới thì mở phiếu riêng để hiện lại.
