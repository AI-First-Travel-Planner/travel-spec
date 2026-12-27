# TASK-087: RD-56 — Danh sách chặng và nơi không định vị được trên bản đồ chuyến đi

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-031-ban-do-chuyen-di (4/4): TASK-031 seam `lib/core/map/` và Vietmap trên Android → TASK-086 màn RD-56 đọc staging → TASK-143 làm lại giao diện, chế độ tối → **TASK-087 danh sách chặng, nơi không định vị được**
**Dependencies**: TASK-086 (blocks) — dùng `TripMap`, `TripMapSegment`, controller và tấm dưới · TASK-143 (file, Sang chốt 27/12 làm 143 trước) — cùng sửa `trip_map_screen.dart`, `trip_map_sheet.dart`; rebase lên sau TASK-143 · `route-api.md` v0.2 §3.1, `itinerary-api.md` v0.11 §3.6 (contract, đã ký; đọc qua dữ liệu TASK-086)
**Parallel**: no — `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-087` (24/12) ra: `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` (031, 035–039, 043, 044, 051, 052, 086) · `test/support/trip_map_sample.dart`, `lib/features/map/state/trip_map_controller.dart`, `lib/features/map/presentation/trip_map_sheet.dart`, `lib/features/map/presentation/trip_map_screen.dart` (086). Còn dep `blocks` TASK-086. TASK-032 bản viết lại 24/12 (nhánh `app/spec/task-032`, chưa merge) cùng sửa `app_vi.arb` và hai file sinh
**Trạng thái**: Nháp 24/12, tách từ TASK-031. Sang chốt Q6, Q9, Q10, Q11 ngày 24/12 (§11). Chấm độc lập lần 2 (24/12): PASS

## 1. Mục đích & Phạm vi

TASK-086 cho xem từng nơi một. Phiếu này cho kéo tấm dưới lên để đọc cả ngày hoặc cả chuyến dạng danh sách: đi bằng gì, mất bao lâu, bao xa, và nơi nào không đặt được lên bản đồ. Đây cũng là danh sách thay bản đồ cho người dùng trình đọc màn hình (MASTER §9).

**Trong phạm vi:** RD-56c, RD-56e; tay nắm kéo và chạm; danh sách khi xem "Tất cả".

**Ngoài phạm vi**
- Gọi API, đổi DTO: đã có ở TASK-086.
- Chạm chặng để đổi phương tiện: TASK-030 (RD-58).
- "Chỉ đường" mở Google Maps.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md:585`) | FR-LT-35 (Must): AC-LT-35.2, 35.3, 35.5. BR-01, R-05.10 |
| FEATURE-LIST v1.6 | F-35 (Must) · SCR-EU-56 (56c, 56e) |
| USERFLOW v1.2 | R-05.10 (`USERFLOW.md:263`) |
| Design | `specs/afp-design/app/pages/rd-56-ban-do-chuyen-di.md`: "Bố cục" (tấm dưới, mở), "Trạng thái", "Tiêu chí hiển thị", khung RD-56c, 56d, 56e · export `specs/afp-design/app/exports/screens/rd-56-ban-do-chuyen-di@states.png` · `MASTER.md` §4 `LegRow`, `BottomSheet`; §7; §9 |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/route-api.md` v0.2 §3.1 · `itinerary-api.md` v0.11 §3.6 |
| Consumer | `afp-app` |
| ADR | ADR-E05 S8 (dữ liệu dẫn xuất từ OSM kèm "© OpenStreetMap contributors" nơi hiện chặng, tuyến) · S14 (nguồn chặng ghi "Vietmap") · "Sửa 09/12/2026" S10: chặng đi bộ có thời gian, khoảng cách ước lượng, không có đường vẽ |
| Rule | 04 (dữ liệu thiếu) · 08 |
| Chain | TASK-031: seam · TASK-086: dữ liệu, màn, thẻ một nơi |

## 3. Yêu cầu chức năng

**FR-T087-1: Kéo và chạm để mở.** Tấm dưới có tay nắm. Kéo lên hoặc chạm thì mở danh sách; kéo xuống hoặc chạm lại thì thu về thẻ một nơi. Nhãn đọc "Xem danh sách chặng" khi thu, "Thu gọn" khi mở. Tấm mở chiếm tối đa 60% chiều cao màn, danh sách cuộn bên trong. Đổi mức thì `MapInsets` đổi theo, camera đứng yên. Vuốt ngang đổi nơi chỉ có ở mức thu.

**FR-T087-2: Dòng nơi.** Số màu theo ngày, tên, giờ; thiếu giờ thì bỏ phần giờ. "Tất cả" có tiêu đề từng ngày; ngày trống ghi "Ngày này chưa có hoạt động." dưới tiêu đề. Chạm nơi có toạ độ: chọn nơi, thu tấm, gọi `ensureVisible` khi ghim bị che.

**FR-T087-3: Dòng chặng.** Giữa hai nơi liền nhau trong cùng ngày, kèm icon phương tiện:

| Dữ liệu | Ghi |
|---|---|
| Có chặng, có tuyến | "{phương tiện} · {n} phút · {quãng đường}" |
| Thiếu phút | "thời gian chưa xác định" thay phần phút |
| Thiếu phương tiện hoặc mét | "chưa xác định" ở đúng phần đó |
| Có chặng, không có tuyến | Dòng chặng như trên và dòng "Không có dữ liệu tuyến đường" (§11 Q6) |
| Không có chặng | Chỉ "Không có dữ liệu tuyến đường" |

Quãng đường dùng `km()`, thời gian dùng `long()` ở `lib/core/utils/format.dart`. Tên phương tiện dùng `L10n.transport*` đang có. App không tự tính phút từ quãng đường.

**FR-T087-4: Nơi không định vị được.** Nơi này vẫn nằm trong chuỗi với số của nó. Cuối danh sách có "Không định vị được ({số})", mỗi dòng có tên, giờ và "Nơi thứ {i} của ngày {n}". Không có nơi nào thì ẩn mục. Chạm dòng: mở RD-57 của nơi đó (§11 Q10).

**FR-T087-5: Không nơi nào có toạ độ.** Dưới câu và nút của TASK-086 hiện luôn danh sách, không cần kéo.

**FR-T087-6: Dòng cuối danh sách, ước tính và nguồn.** Một khối chữ nhỏ (`type.caption`) ở cuối danh sách, sau mục "Không định vị được". Chỉ xét các chặng đang hiện trong danh sách và có phút hoặc mét:
- Có chặng `isEstimate`: "Thời gian và quãng đường là ước tính."
- "Nguồn: {các tên}": tên lấy nguyên từ `legs[].source.name`, bỏ trùng, theo thứ tự xuất hiện, cách nhau dấu phẩy.
- Có nguồn chứa "OpenStreetMap": thêm "© OpenStreetMap contributors". Nguồn Vietmap không gắn dòng này.
- Không có chặng nào đủ điều kiện: ẩn cả khối.

## 4. Giao diện & Trạng thái

Design page và export ở §2. Token như TASK-086.

| Mã khung | Trạng thái | Hiển thị | Hành động |
|---|---|---|---|
| RD-56c | Danh sách chặng của ngày | Dòng nơi, dòng chặng | Chạm nơi, thu gọn |
| RD-56d | Danh sách cả chuyến | Tiêu đề từng ngày, số "{ngày}·{thứ tự}" | Chạm nơi |
| RD-56e | Có nơi không định vị được | Mục "Không định vị được ({số})" | Chạm dòng |
| RD-56c, 56d | Có chặng biết phút hoặc mét | Khối ước tính và nguồn ở cuối danh sách | Chỉ đọc |
| — | Không nơi nào có toạ độ | Câu báo, danh sách, "Xem dạng danh sách" | Về RD-63 |
| — | Đang tải | Khung xương của TASK-086, tay nắm tắt | "Quay lại" |
| — | Rỗng | "Ngày này chưa có hoạt động.", tay nắm tắt | Chọn ngày khác |
| — | Lỗi, mất mạng | `StateView.failure` của TASK-086, tay nắm tắt | "Thử lại" |

Trợ năng: tay nắm và mỗi dòng nơi ≥48dp; dòng nơi đọc "Nơi {i}, ngày {n}: {tên}"; cỡ chữ 130% thì dòng chặng xuống dòng, không cắt chữ; khối nguồn đọc được bằng trình đọc màn hình.

## 5. Giao diện tích hợp & Dữ liệu

Không thêm endpoint, không thêm field. Đọc từ `TripMap` của TASK-086, vốn lấy từ:
- `GET /api/app/v1/routing/trips/{tripId}/itinerary/map`: request `tripId` (UUIDv7, path, bắt buộc). Dùng `segments[].status` (enum `available` · `unavailable`, không null), `encodedPolyline` (string, null được), `unlocatable[]`.
- `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`: request `tripId` như trên. Dùng `legs[].transportMode` (enum, null được), `duration` (`{minutes: integer?, status}`), `distance` (`{meters: integer?, status}`), `source` (`name` string, `isEstimate` boolean; TASK-086 đã đọc vào `TripMapSegment`).

Envelope `{ success, data }`; bảng field đầy đủ ở TASK-086 §5.

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Không hiện 0 thay cho dữ liệu thiếu (BR-01).
2. Chặng xe khách, tàu, máy bay: chỉ hiện `duration` máy chủ trả (AC-LT-35.5).
3. Thứ tự theo `order`; nơi thiếu toạ độ không làm đổi số nơi khác.
4. Không có dòng chặng giữa nơi cuối ngày này và nơi đầu ngày sau.
5. `minutes = 0` với `status = known`: ghi "0 phút" (`long(0)` trả chuỗi rỗng). Đây là giá trị đã biết, khác với thiếu.
6. Đổi ngày khi tấm đang mở: giữ mức mở, cuộn danh sách về đầu.

## 7. Xử lý lỗi

Không có mã lỗi mới. `TRIP_NOT_FOUND` 404, `ITINERARY_NOT_FOUND` 404, `ROUTING_DATE_NOT_IN_ITINERARY` 422, `AUTH_*` 401, mất mạng và 5xx xử lý ở TASK-086 §7, gồm `messageVi`, `messageEn`. Thiếu dữ liệu chặng không phải lỗi, ghi nhãn theo FR-T087-3.

## 8. NFR liên quan

- MASTER §9: bản đồ có danh sách thay thế.
- Rule 04: 4 trạng thái, vùng chạm ≥48dp, cỡ chữ 130%.
- Rule 02: coverage ≥70% toàn hệ.

## 9. Acceptance Criteria (EARS)

Giữ nguyên văn từ TASK-031 bản 22/12:

- AC-4: IF một nơi không có toạ độ THEN THE SYSTEM SHALL không đặt ghim cho nơi đó, giữ số thứ tự của nó, liệt kê trong "Không định vị được ({số})", và khoá "Chỉ đường" khi nơi đó được chọn (AC-LT-35.3).
- AC-5: IF một đoạn không có tuyến THEN THE SYSTEM SHALL không vẽ đoạn đó và ghi "Không có dữ liệu tuyến đường" trong danh sách, các đoạn khác vẫn vẽ.
- AC-7: WHEN người dùng mở danh sách chặng THE SYSTEM SHALL hiện giữa hai nơi "{phương tiện} · {n} phút · {quãng đường}", thiếu thời gian thì "thời gian chưa xác định" (AC-LT-35.5).

Thêm mới:

- AC-31: WHEN người dùng chạm hoặc kéo tay nắm THE SYSTEM SHALL đổi giữa thẻ một nơi và danh sách chặng, và đổi nhãn đọc của tay nắm.
- AC-32: WHEN người dùng chạm một nơi có toạ độ trong danh sách THE SYSTEM SHALL chọn nơi đó, thu tấm và dời bản đồ chỉ khi ghim bị che.
- AC-33: IF chặng có thời gian, quãng đường mà không có tuyến THEN THE SYSTEM SHALL hiện cả dòng chặng và "Không có dữ liệu tuyến đường".
- AC-34: WHEN người dùng chạm một dòng trong mục "Không định vị được" THE SYSTEM SHALL mở RD-57 của nơi đó.
- AC-35: WHEN "Tất cả" đang chọn THE SYSTEM SHALL hiện tiêu đề từng ngày trong danh sách và không nối chặng giữa hai ngày.
- AC-36: WHEN danh sách có chặng biết phút hoặc mét THE SYSTEM SHALL ghi ở cuối danh sách câu ước tính (nếu `isEstimate`), tên nguồn, và "© OpenStreetMap contributors" khi có nguồn OpenStreetMap.

## 10. Test Cases

Cỡ M (9 file, không có dấu hiệu L, rule 11): viết test trước và thấy đỏ trước khi code. Dùng dữ liệu mẫu và bản giả của TASK-086 trong `test/support/`.

Giữ nguyên văn từ TASK-031 bản 22/12. ⚠️ Type B, Sang duyệt 24/12 (§11 Q9): TC-09, 10, 12.

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-09 | Widget: chạm "Tất cả" | Ghim "1·1", "1·2", "1·4", "3·1", "3·2"; danh sách mở có tiêu đề ngày | — |
| TC-10 | Widget: mở danh sách chặng ngày 1 | Dòng "Taxi, xe công nghệ · 25 phút · 11,8 km"; dòng "Không có dữ liệu tuyến đường" giữa nơi 2 và 3; dòng thiếu thời gian có "thời gian chưa xác định"; mục "Không định vị được (1)" với "Nơi thứ 3 của ngày 1" | — |
| TC-12 | Widget: dữ liệu có nơi nhưng không nơi nào có toạ độ | "Chưa có địa điểm nào định vị được trên bản đồ.", danh sách, "Xem dạng danh sách" đóng màn | — |

Thi công theo bảng đã duyệt ở §11 Q9; bảng trên giữ nguyên văn để tra. **TC-10 viết theo bản đã duyệt:** dòng đầu là "Taxi, xe công nghệ · 25 phút · 11.8 km".

Thêm mới:

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-31 | Widget: chạm tay nắm · chạm lại · kéo lên | Danh sách hiện, nhãn "Thu gọn" · thẻ hiện, nhãn "Xem danh sách chặng" · danh sách hiện | SP-05 |
| TC-32 | Widget: trong danh sách chạm "Cầu Rồng", bản ghi lời gọi báo `isVisible = false` · báo `true` | Thẻ "4/4", tấm thu, `ensureVisible` gọi một lần · không gọi | SP-05 |
| TC-33 | Widget: chặng đi bộ 7 phút, 600 m, đoạn `unavailable` | "Đi bộ · 7 phút · 0.6 km" và "Không có dữ liệu tuyến đường" | SP-05 |
| TC-34 | Widget: chạm dòng "Quán D" trong mục "Không định vị được (1)" | `onOpenActivity` nhận id của Quán D | — |
| TC-35 | Widget: chặng có `transportMode = null`, thiếu mét, 12 phút | "chưa xác định · 12 phút · chưa xác định"; không có "0" thay chỗ thiếu | — |
| TC-36 | Widget: mọi nơi có toạ độ · "Tất cả" với ngày 2 trống | Không có mục "Không định vị được" · dưới tiêu đề ngày 2 có "Ngày này chưa có hoạt động."; không có dòng chặng giữa hai ngày | — |
| TC-37 | Widget: đang tải, lỗi, mất mạng | Tay nắm tắt; hiển thị như TC-11 | — |
| TC-38 | Widget: cỡ chữ 1.3, màn 360×640, tấm mở | `tester.takeException()` là `null` | — |
| TC-45 | Widget, cuối danh sách: ngày có chặng nguồn "Vietmap" và "Ước lượng theo đường chim bay" · thêm chặng nguồn "OpenStreetMap (Valhalla)" · mọi chặng thiếu cả phút lẫn mét | "Thời gian và quãng đường là ước tính.", "Nguồn: Vietmap, Ước lượng theo đường chim bay", không có "©" · có "© OpenStreetMap contributors" · không có khối này | SP-05 |

**Kiểm trên máy thật:** SP-05 với staging; bật TalkBack đọc hết danh sách; chụp RD-56c, 56e đặt cạnh export.

Không gọi AI, không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Sang chốt 24/12/2026**
- **Q6, chặng có phút, mét mà không có đường vẽ:** (a) hiện cả hai dòng. Lệch nhỏ so với khung RD-56e. Mọi chặng đi bộ trên staging rơi vào ca này (ADR-E05 S10).
- **Q10, chạm dòng "Không định vị được":** (a) mở RD-57.
- **Q11, nhãn "ước tính":** (a) một dòng cuối danh sách, theo MASTER §7. Gộp với tên nguồn mà ADR-E05 S8, S14 đòi (FR-T087-6).
- **Q9, đổi TC cũ (Type B):** duyệt cả bảng.

| Mã | Đang ghi | Bản đã duyệt |
|---|---|---|
| TC-10 | "Taxi, xe công nghệ · 25 phút · 11,8 km" | "Taxi, xe công nghệ · 25 phút · 11.8 km": Sang chốt dấu chấm ở TASK-052 Q3, `km()` đang ghi như vậy |
| TC-09, 10, 12 | Thay bản đồ bằng `PlaceholderAppMap` trong `lib/` (câu mở đầu §10 bản cũ) | Giữ giá trị khác; dùng `test/support/recording_app_map.dart` |

**Còn chờ Sang:** không còn.

**Dữ kiện staging:** theo ADR-E05 và mã backend, nguồn chặng là "Vietmap" (xe) và "Ước lượng theo đường chim bay" (đi bộ); chưa đọc dữ liệu staging để xác nhận. Vì vậy dòng "© OpenStreetMap contributors" có thể chưa xuất hiện trong danh sách; ghi công OSM của bản đồ nền nằm ở nút thông tin của SDK. Chặng liên tỉnh không có trong `segments`. Có chặng cùng cặp hoạt động trong `legs[]` thì hiện, không có thì ghi "Không có dữ liệu tuyến đường". AC-LT-35.5 vì vậy chỉ đạt khi lịch có gắn chặng đó với hai hoạt động (handoff ở TASK-086 §11).

**Giả định**
- A1: Design page ghi "Không có dữ liệu tuyến đường", MASTER §7 ghi "không có dữ liệu". Phiếu theo design page, như bản 22/12.
- A2: Bản 22/12 bỏ hẳn phần quãng đường khi thiếu. Phiếu này ghi "chưa xác định" theo rule 04 và BR-01.
- A3: Tên nguồn hiện nguyên chữ máy chủ trả. Nhận ra OpenStreetMap bằng tên vì contract không có field riêng cho giấy phép.

## 12. Files to Create/Modify

- `lib/features/map/presentation/trip_map_leg_list.dart` — tạo mới
- `lib/features/map/presentation/trip_map_sheet.dart` — sửa
- `lib/features/map/presentation/trip_map_screen.dart` — sửa
- `lib/features/map/state/trip_map_controller.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/features/map/trip_map_leg_list_test.dart` — tạo mới
- `test/support/trip_map_sample.dart` — sửa
