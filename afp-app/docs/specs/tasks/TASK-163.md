# TASK-163: RD-11d Quản lý chuyến đi: gom chia sẻ, điểm đến và ngày đi, xuất lịch trình, xoá chuyến

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì hơn 12 file; 1 màn, 3 endpoint, 23 file) · **Nhóm việc**: Must còn lại · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-019 (blocks), đã vào `main`: `TripManageApi`, `RemoteTripManageRepository`, `TripDeletionController` · TASK-026 (blocks), đã vào `main`: `TripInfoScreen.server` · TASK-041 (blocks), đã vào `main`: `showExportSheet`, `itinerarySheetFrom` · TASK-049 (blocks), đã vào `main`: `showShareTripSheet` · các phiếu ở dòng Parallel (file, chưa vào): cùng sửa file dùng chung, phiếu làm sau rebase
**Parallel**: no — đụng các phiếu chưa có commit `feat` trên `main` ngày 29/12 (lệnh đụng độ trong nhóm ở cuối §12, so §12 toàn kho phiếu): `lib/features/trips/presentation/trips_screen.dart` với TASK-035, 037, 043 · `lib/features/itinerary/presentation/itinerary_screen.dart` với TASK-030, 039, 040, 045 · `lib/features/itinerary/presentation/day_plan_view.dart` với TASK-030, 034, 039, 107 · `test/features/share/presentation/share_trip_sheet_test.dart` với TASK-050 · `lib/core/design_system/tokens/app_icons.dart` với TASK-135, 138 · `lib/core/l10n/arb/app_vi.arb` và hai file sinh với TASK-030, 035 → 039, 043, 044, 087, 094, 107, 135, 138, 161, 162 (chỉ thêm dòng)
**Trạng thái**: Sang duyệt phiếu và chốt §11 Q1 → Q4 ngày 29/12/2026. `/task-review` lượt một: NEEDS-FIX (F, H), đã sửa đủ 10 điểm; lượt hai (`c7d1103`): PASS A–N (ledger `travel-connect/docs/progress/journal/2026-12-29-task-163-quan-ly-chuyen-di.md`). **Đủ điều kiện `/implement-task`** khi PR spec merge và travel-connect ghim commit spec

## 1. Mục đích & Phạm vi

Chọn "Quản lý chuyến đi" ở danh sách chuyến (RD-11) hoặc ở menu lịch trình (RD-63) hiện mở thẳng màn "Thông tin chuyến" (RD-31), vì màn Quản lý chuyến đi (RD-11d) chưa có. Người dùng tìm chỗ xuất, chia sẻ hay xoá chuyến lại gặp form sửa ngày và ngân sách.

Phiếu này dựng RD-11d và cho cả hai lối vào mở đúng màn đó. Sửa điểm đến và ngày đi thành một dòng trong màn, mở RD-31 như hiện nay.

**Trong phạm vi**
- Màn RD-11d: tên chuyến trên thanh trên; các dòng "Chia sẻ chuyến đi", "Điểm đến và ngày đi"; khối "Kể lại chuyến đi" có dòng "Xuất lịch trình" khi chuyến đã có lịch trình; dòng "Xoá chuyến đi" chữ đỏ.
- Lối vào từ menu một chuyến ở RD-11 và menu ba chấm của lịch trình trên máy chủ ở RD-63.
- Xoá chuyến từ RD-11d dùng chung hộp hỏi với RD-11, xoá xong rời khỏi mọi màn của chuyến đó.
- Chuyến chỉ có trong phiên (chưa lên máy chủ): mục menu ở RD-63 đổi chữ thành "Thông tin chuyến" cho khớp màn nó mở (§11 A3).
- Đủ trạng thái đang tải, lỗi, mất mạng, chuyến không còn.

**Ngoài phạm vi**
- Hàng tab "Thành viên", "Bình chọn", "Hoạt động", "Quản lý": ba tab đầu thuộc TASK-037 → TASK-039, chưa có màn. Phiếu này không dựng hàng tab (§11 Q1).
- Dòng "Trò chuyện" (RD-03, B-27: staging chưa có route), "Đổi ảnh bìa" (RD-11e, FR-CD-42 Could, cần CR, chưa có endpoint), "Nhìn lại chuyến đi" (RD-15, TASK-043): không hiện (§11 Q1).
- Dòng phụ mức xem dưới "Chia sẻ chuyến đi": cần endpoint thứ tư (§11 A2).
- Rời chuyến thật (FR-CD-45): TASK-037.
- Mục "Chia sẻ chuyến đi", "Thành viên" ở menu RD-63 vẫn mở màn chờ như hiện nay (TASK-049 §11 Q4 giao phiếu riêng).
- Sửa contract, thêm package, thêm lưu cục bộ: không có.

## 2. Truy vết

| Loại | Nguồn |
|---|---|
| Nghiệp vụ | `docs/rd-spec/PRD.md` FR-CD-41 (dòng 662): AC-CD-41.1 (phần xuất), 41.2, 41.3, 41.4 · FR-CD-48 AC-CD-48.5 (do tấm Chia sẻ giữ) · FR-CD-49 (lối vào). Priority Must, SOW |
| Luồng | `docs/rd-spec/USERFLOW.md` UF-10: RD-11c → RD-11d → RD-16, RD-11f; R-10.1, R-10.4 · `FEATURE-LIST.md` F-41 (dòng 219, SCR-EU-11: 11c, 11d, 11f) |
| NFR | NFR-02 (vị trí, dữ liệu cá nhân không vào log), NFR-04 (PDF dựng trên máy) |
| ADR | ADR-E07 (đổi repository bằng override provider). Không có quyết định kiến trúc mới |
| Design | `specs/afp-design/app/pages/rd-11-chuyen-di-cua-toi.md`, mục "Quản lý chuyến đi (màn riêng)", khung RD-11d, RD-11f · export `exports/screens/rd-11-chuyen-di-cua-toi@states.png` · `MASTER.md` §6 (trạng thái chung) |
| Contract CONSUME | `trip-api.md` v0.2 §2.4, §2.6, §3.4, §3.5 · `itinerary-api.md` v0.18 §2.7. Cả ba route đều `impl` trong `registry.md` |
| Consumer | `afp-app` |
| Chain | Không có |
| Quyết định cũ bị thay | TASK-052 §11 Q1 (23/12): "Quản lý chuyến đi" mở RD-31. Phiếu này thay phần đó cho chuyến trên máy chủ |

## 3. Yêu cầu chức năng

1. **FR-T163-1 · Mở màn và đọc chuyến.** RD-11d nhận mã chuyến và tên chuyến đã biết từ nơi gọi. Màn gọi `GET /trip/trips/{tripId}` mỗi lần mở, vì danh sách ở RD-11 có thể đã cũ (vd vừa chọn phương án rồi mở từ RD-63). Trong lúc tải, thanh trên hiện tên nơi gọi truyền vào; tải xong dùng tên ghép từ điểm đến như RD-11.
2. **FR-T163-2 · Các dòng của màn.**
   - Khối 1: "Chia sẻ chuyến đi" (chỉ Chủ chuyến) mở tấm RD-14; "Điểm đến và ngày đi" mở RD-31 theo mã chuyến. Quay lại từ RD-31 thì đọc lại chuyến.
   - Khối "Kể lại chuyến đi": chỉ hiện khi `hasItinerary = true`, có dòng "Xuất lịch trình".
   - Khối cuối: "Xoá chuyến đi" chữ đỏ, không mũi tên (Chủ chuyến); người khác thấy "Rời chuyến đi" cùng chỗ, chạm hiện câu đang dùng ở RD-11 (`tripsLeavePlaceholder`).
   - Không hiện dòng hay tab nào chưa có màn thật.
3. **FR-T163-3 · Xuất lịch trình.** Mỗi lần chạm dòng thì đọc lịch từ máy chủ một lần rồi mới xuất, kể cả khi RD-63 bên dưới đang giữ lịch: chi phí tính theo ngân sách và số người hiện tại (`itinerary-api.md` §2.7), mà người dùng có thể vừa sửa ở RD-31. Trong lúc đọc, mọi dòng khoá, dòng Xuất hiện vòng chờ; nút quay lại vẫn dùng được. Có lịch thì mở tấm "Xuất lịch trình" (RD-16) hiện có với tên chuyến và điểm đến đầu tiên. Đọc lỗi hoặc lịch không có ngày nào thì ở lại màn, báo theo §7, không xuất bản cũ.
4. **FR-T163-4 · Xoá chuyến.** Chạm "Xoá chuyến đi" chạy đúng luồng xoá của RD-11: xem trước, hộp hỏi RD-11f, `DELETE`. Phần hộp hỏi và câu báo tách thành một hàm dùng chung cho RD-11 và RD-11d, chữ giữ nguyên. Từ lúc chạm tới khi có kết quả, mọi dòng khoá và nút quay lại không đóng màn; dòng Xoá hiện vòng chờ khi đang gọi máy chủ (không hiện khi hộp hỏi đang mở). Xoá xong (kể cả lệnh `DELETE` trả `404 TRIP_NOT_FOUND`) thì đóng RD-11d và báo "Đã xoá chuyến đi."; mở từ RD-63 thì đóng luôn RD-63. Bước xem trước trả `404` thì chưa coi là đã xoá: báo "Không tìm thấy chuyến đi." và đọc lại chuyến. Danh sách chuyến đọc lại ở cả hai ca.
5. **FR-T163-5 · Lối vào.** Menu một chuyến ở RD-11 và menu ba chấm ở RD-63 (lịch trên máy chủ), mục "Quản lý chuyến đi", mở RD-11d. Từ RD-11d quay lại RD-63 thì đọc lại lịch như hiện nay; quay lại RD-11 thì đọc lại danh sách. Các mục khác của hai menu giữ nguyên (§11 Q3).
6. **FR-T163-6 · Chuyến chỉ có trong phiên.** `ItineraryScreen(trip: …)` không có mã chuyến trên máy chủ nên vẫn mở `TripInfoScreen(existingTrip: …)`, chữ của mục đổi thành "Thông tin chuyến".

## 4. Giao diện & Trạng thái

Màn riêng, có `AppBar`. Nền `AppColors.background`, mỗi khối là một hộp trắng bo góc theo khung RD-11d, dòng dùng `AppRowLayout`, tiêu đề khối dùng `AppSection`. Màu, chữ, khoảng cách lấy từ token (rule 08 luật 2). Icon Phosphor theo khung: `share-network` và `calendar-blank` đã có trong `AppIcons` (`shareNetwork`, `calendar`); thêm `file-arrow-down`, `trash`, `sign-out`, đối chiếu mã glyph với `assets/fonts/phosphor/Phosphor-Regular.ttf`. Icon của các dòng thường dùng `AppColors.primary`; dòng Xoá, Rời dùng `AppColors.error` cho cả icon và chữ (truyền `iconColor`, vì mặc định của `AppRowLayout` là `textSecondary`).

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải | Tên chuyến do nơi gọi truyền, thân màn là `StateView.loading` | Quay lại |
| Có lịch trình | Khối 1, khối "Kể lại chuyến đi", khối cuối | Chạm từng dòng |
| Chưa có lịch trình (trạng thái rỗng của màn) | Không có khối "Kể lại chuyến đi" | Như trên |
| Đang đọc lại | Giữ nội dung đang hiện, không quay về khung chờ | Chạm từng dòng |
| Lỗi, lần đọc đầu | `StateView.failure`, câu chung của app | "Thử lại" đọc lại |
| Mất mạng, lần đọc đầu | `StateView.failure` với `OfflineFailure` | "Thử lại" đọc lại |
| Đọc lại lỗi hoặc mất mạng khi đang có nội dung | Giữ nội dung cũ, snackbar câu theo §7 như RD-63. Không dùng nhánh lỗi của `AsyncStateView`, vì widget đó vẽ lỗi toàn màn dù còn dữ liệu | Chạm từng dòng |
| Đang xoá | Mọi dòng khoá, dòng Xoá có vòng chờ khi đang gọi máy chủ | Không có, chờ kết quả |
| Chuyến không còn (`404`, cả lần đầu lẫn đọc lại) | Chữ giữa màn "Không tìm thấy chuyến đi.", không có dòng nào, không có "Thử lại" | Quay lại |
| Hỏi xoá (RD-11f) | Hộp thoại hiện có của RD-11 | "Huỷ", "Xoá" |

- Tên chuyến thiếu cả ở nơi gọi và máy chủ: "chưa xác định".
- Mỗi dòng cao ≥ 48dp, chữ 130% không vỡ bố cục, icon trang trí không đọc riêng. Bọc mỗi dòng bằng `Semantics(button: true)` vì `AppRowLayout` chưa có.

## 5. Giao diện tích hợp & Dữ liệu

Ba route có sẵn, không thêm field. Envelope `{ success, data }`, `Authorization: Bearer`.

**5.1 `GET /api/app/v1/trip/trips/{tripId}`** (`trip-api.md` §2.4, §3.4). Request: `tripId` (path, UUIDv7, bắt buộc); không có thân. Field dùng tới:

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `id` | UUIDv7 | không | Mã chuyến |
| `destinations[]` `{ destinationId, name, order }` | mảng | không | Tên chuyến, điểm đến đầu cho bảng xuất |
| `startDate`, `endDate` | ngày ISO | không | Dòng phụ "Ngày đi" của tấm Chia sẻ |
| `calendarDays` | integer | không | `TripSummary` |
| `hasItinerary` | boolean | không | Hiện khối "Kể lại chuyến đi" |
| `itineraryMismatch` | boolean | không | `scheduleStatus` |
| `planning` `{ jobStatus, optionsPending }` | object | có | `scheduleStatus`; xem trước khi xoá |
| `updatedAt` | ISO UTC | không | `TripSummary` |

`Trip` chứa đủ field của `TripSummary` "cùng kiểu với `Trip`" (§3.5), nên đọc bằng `StagingTripSummaryDto` và `toDomain()` có sẵn, không tạo DTO mới, không chạy `build_runner`. Route trả `404` cho chuyến của người khác (§2.4), nên `myRole = owner` của mapper vẫn đúng.

**5.2 `DELETE /api/app/v1/trip/trips/{tripId}`** (`trip-api.md` §2.6). Request: `tripId`; không có thân. Response `{ id: UUIDv7, deletedAt: ISO UTC }`. Dùng `TripDeletionController` có sẵn; bước xem trước gọi lại route 5.1.

**5.3 `GET /api/app/v1/itinerary/trips/{tripId}/itinerary`** (`itinerary-api.md` §2.7). Request: `tripId`; không có thân. Dùng nguyên repository, DTO, mapper hiện có của `savedItineraryProvider`; phiếu không đọc thêm field. Lỗi: `404 TRIP_NOT_FOUND`, `404 ITINERARY_NOT_FOUND`.

**Phần thêm trong app**
- `TripManageRepository.fetchTrip(String tripId)` trả `Result<TripSummary>`; `TripManageApi.getTripSummary(String id)`.
- `tripManageDetailProvider`: `AsyncNotifierProvider.autoDispose.family`, khoá gồm nguồn `LocalTripSource` và mã chuyến, lỗi ném nguyên `Failure`.
- `exportSavedItinerary(context, tripId, title, city)` trong `lib/features/itinerary/presentation/export_saved_itinerary.dart`, trả `Failure?` (`null`: đã mở tấm, hoặc màn gọi đã đóng). Hàm `listen` `savedItineraryProvider(tripId)` trước khi chờ và đóng sau khi đọc xong, vì provider là `autoDispose` và từ RD-11 không có ai nghe. Sau khi `listen`, state đang tải và chưa có giá trị thì chờ `future`; còn lại gọi `reloadFresh()` có sẵn. Không dùng `ProviderContainer.exists` (đã `@Deprecated`). Hai nhánh đều là một `GET` bắt đầu sau lần chạm, trừ khi đang có lần đọc dở thì chờ nó xong rồi đọc thêm.
- `TripManageScreen` đóng với `TripManageExit.deleted` khi đã xoá; nơi gọi dựa vào đó để đóng màn của mình.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không đổi schema.

## 6. Quy tắc nghiệp vụ & Biên

1. Chưa có lịch trình thì chưa có gì để xuất (R-10.1): ẩn cả khối, theo tiêu chí hiển thị của page spec.
2. Đã có lịch mà AI đang lên lịch lại hoặc còn phương án chờ chọn: vẫn hiện "Xuất lịch trình", xuất lịch đang lưu. Xét `hasItinerary`, không xét `scheduleStatus`.
3. Chỉ Chủ chuyến xoá (R-10.4). Hộp hỏi nói rõ cả nhóm mất chuyến khi `otherMemberCount > 0`, và lượt AI bị bỏ khi đang lên lịch (AC-CD-41.4); hai câu này đã có ở RD-11, giữ nguyên.
4. Đang xoá: chạm lại "Xoá chuyến đi", chạm dòng khác hoặc bấm quay lại đều không có tác dụng (`PopScope`), vì luồng xoá dùng chung bỏ qua kết quả khi màn không còn trên cùng. Bấm "Huỷ" hoặc xoá lỗi thì mở khoá. Đang đọc lịch để xuất: mọi dòng cũng khoá, để tấm xuất không bật lên trên màn khác hay chen vào lúc đang xoá.
5. Người dùng rời màn khi đang đọc lịch để xuất: không mở tấm, không báo lỗi.
6. Tấm Chia sẻ đóng với `ShareSheetExit.tripGone`: đọc lại chuyến, màn chuyển sang "Không tìm thấy chuyến đi.".
7. Đọc lịch trả `ITINERARY_NOT_FOUND` (lịch vừa mất ở máy khác): báo câu của máy chủ rồi đọc lại chuyến, khối "Kể lại chuyến đi" tự ẩn.
8. Lịch trả `200` nhưng không có ngày nào: không gọi `itinerarySheetFrom` (hàm cần ít nhất một ngày), báo `stateErrorMessage` như RD-63.
9. Không ghi log tên chuyến, điểm đến, ngày đi.

## 7. Xử lý lỗi

| Mã | HTTP | messageVi | messageEn | Xử lý ở RD-11d |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` khi đọc chuyến | 404 | Không tìm thấy chuyến đi. | Trip not found. | Trạng thái "chuyến không còn" |
| `TRIP_NOT_FOUND` ở bước xem trước khi xoá | 404 | như trên | như trên | Snackbar câu này, đọc lại chuyến, màn sang "chuyến không còn". Giữ nguyên `TripDeletionController`: test cũ đang khoá "404 khi xem trước vẫn báo lỗi" |
| `TRIP_NOT_FOUND` của lệnh `DELETE` | 404 | như trên | như trên | Coi là đã xoá: đóng màn, báo "Đã xoá chuyến đi." |
| `TRIP_NOT_FOUND` khi đọc lịch để xuất | 404 | như trên | như trên | Snackbar câu này, đọc lại chuyến |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Snackbar, đọc lại chuyến |
| Lịch `200` không có ngày nào | 200 | câu `stateErrorMessage` | — | Snackbar, giữ màn |
| Mất mạng, quá giờ | — | câu `stateOfflineMessage` | — | Đọc lần đầu: `StateView` + "Thử lại". Đọc lại hoặc chạm dòng: snackbar, giữ màn |
| 5xx, sai hình dạng | 5xx | câu `stateErrorMessage` | — | Như trên |
| Chưa đăng nhập | 401 | theo luồng chung của `ApiClient` | — | Không xử lý riêng |

## 8. NFR liên quan

- NFR-04: PDF dựng trên máy, không gửi lịch lên máy chủ.
- Rule 04: vùng chạm ≥ 48dp, chữ 130%, đủ trạng thái màn.
- Không thêm quyền Android, không thêm SDK, Data safety không đổi.

## 9. Acceptance Criteria (EARS)

- **AC-01** WHEN Chủ chuyến chọn "Quản lý chuyến đi" ở menu một chuyến của RD-11 THE SYSTEM SHALL mở RD-11d của đúng chuyến đó, không mở RD-31.
- **AC-02** WHEN người dùng chọn "Quản lý chuyến đi" ở menu ba chấm của RD-63 với lịch trên máy chủ THE SYSTEM SHALL mở RD-11d của đúng chuyến đó.
- **AC-03** WHEN RD-11d đọc xong một chuyến đã có lịch trình THE SYSTEM SHALL hiện theo thứ tự "Chia sẻ chuyến đi", "Điểm đến và ngày đi", tiêu đề "Kể lại chuyến đi", "Xuất lịch trình", "Xoá chuyến đi".
- **AC-04** WHEN chuyến chưa có lịch trình THE SYSTEM SHALL không hiện "Kể lại chuyến đi" và "Xuất lịch trình" (AC-CD-41.1).
- **AC-05** THE SYSTEM SHALL không hiện "Trò chuyện", "Đổi ảnh bìa", "Nhìn lại chuyến đi", "Thành viên", "Bình chọn", "Hoạt động" ở RD-11d.
- **AC-06** WHEN người dùng chạm "Điểm đến và ngày đi" THE SYSTEM SHALL mở RD-31 theo mã chuyến, và WHEN quay lại THE SYSTEM SHALL đọc lại chuyến rồi hiện tên mới nếu điểm đến đã đổi.
- **AC-07** WHEN Chủ chuyến chạm "Chia sẻ chuyến đi" THE SYSTEM SHALL mở tấm RD-14 của chuyến đó.
- **AC-08** WHEN người dùng chạm "Xuất lịch trình" THE SYSTEM SHALL đọc lịch từ máy chủ rồi mở tấm RD-16 với tên chuyến, điểm đến đầu tiên và chi phí, số người của lần đọc đó; WHEN đọc lỗi hoặc lịch không có ngày nào THE SYSTEM SHALL ở lại RD-11d, báo câu theo §7 và không xuất lịch cũ.
- **AC-09** WHEN Chủ chuyến chạm "Xoá chuyến đi" THE SYSTEM SHALL hiện hộp hỏi RD-11f trước khi gọi `DELETE`; WHEN bấm "Huỷ" THE SYSTEM SHALL không gọi `DELETE` và ở lại RD-11d (AC-CD-41.2).
- **AC-10** WHEN lệnh `DELETE` thành công hoặc trả `404 TRIP_NOT_FOUND` THE SYSTEM SHALL đóng RD-11d (và RD-63 nếu mở từ đó), báo "Đã xoá chuyến đi." và đọc lại danh sách chuyến; WHEN bước xem trước trả `404` THE SYSTEM SHALL báo "Không tìm thấy chuyến đi." và chuyển RD-11d sang trạng thái chuyến không còn.
- **AC-11** WHERE người dùng không phải Chủ chuyến THE SYSTEM SHALL không hiện "Chia sẻ chuyến đi", "Xoá chuyến đi" và hiện "Rời chuyến đi" (AC-CD-41.3).
- **AC-12** WHEN đọc chuyến gặp lỗi hoặc mất mạng mà màn chưa có nội dung THE SYSTEM SHALL hiện trạng thái tương ứng kèm "Thử lại"; WHEN máy chủ trả `404` THE SYSTEM SHALL hiện "Không tìm thấy chuyến đi." và không hiện dòng nào.
- **AC-13** WHEN quay lại RD-63 từ RD-11d mà không xoá THE SYSTEM SHALL đọc lại lịch và giữ lịch đang xem trong lúc đọc.
- **AC-14** WHERE lịch ở RD-63 là chuyến chỉ có trong phiên THE SYSTEM SHALL hiện mục menu "Thông tin chuyến" mở RD-31.
- **AC-15** WHILE đang xoá THE SYSTEM SHALL khoá mọi dòng và nút quay lại của RD-11d cho tới khi có kết quả hoặc người dùng bấm "Huỷ".
- **AC-16** WHEN đọc lại chuyến gặp lỗi hoặc mất mạng mà màn đang có nội dung THE SYSTEM SHALL giữ nội dung đó và báo bằng snackbar.

## 10. Test Cases

Smoke: SP-08 (xoá chuyến), SP-11 (Chuyến đi của tôi → Quản lý chuyến → Điểm đến và ngày đi); chạy lại cả hai qua RD-11d. SP-11 trong `TEST_PLAN.md` đã đổi bước theo nhãn mới, kết quả mong đợi giữ nguyên. Test màn chạy với máy chủ giả ở `test/`, không thêm mock vào `lib/`.

| TC | AC | Cách kiểm | Kỳ vọng |
|---|---|---|---|
| TC-01 | 01 | RD-11, menu chuyến thứ hai, "Quản lý chuyến đi" | `TripManageScreen` mở với mã chuyến thứ hai; không có `TripInfoScreen`; một `GET /trip/trips/{id}` |
| TC-02 | 02, 13 | RD-63 trên máy chủ → Quản lý → quay lại | Mở `TripManageScreen`; quay lại thì lịch được đọc lần hai, lịch cũ không chớp |
| TC-03 | 03, 05 | `hasItinerary = true`, `planning = null` | Đúng 4 dòng và tiêu đề khối theo thứ tự AC-03; không có 6 chữ ở AC-05 |
| TC-04 | 04 | `hasItinerary = false` | Còn 3 dòng; không có tiêu đề "Kể lại chuyến đi" |
| TC-05 | 03 | `hasItinerary = true`, `planning.jobStatus = running` | Vẫn có "Xuất lịch trình" |
| TC-06 | 06 | Mở RD-31, quay lại; lần đọc sau trả "Hội An" thay "Đà Nẵng" | Hai `GET` của RD-11d; thanh trên hiện "Hội An" |
| TC-07 | 07 | Chạm "Chia sẻ chuyến đi"; ca hai: tấm đóng với `tripGone`, lần đọc sau trả `404` | Tấm RD-14 mở đúng mã chuyến; ca hai hiện "Không tìm thấy chuyến đi." |
| TC-08 | 08 | Mở từ RD-11 (lịch chưa có trong bộ nhớ), trả chậm; chạm hai lần | Một `GET` lịch; khi chờ, chạm "Điểm đến và ngày đi" và "Xoá chuyến đi" không có tác dụng; lịch không bị huỷ giữa chừng, tấm "Xuất lịch trình" mở một lần |
| TC-09 | 08 | Đọc lịch: mất mạng, 5xx, `ITINERARY_NOT_FOUND`, `TRIP_NOT_FOUND`, `200` với `days = []` | Đúng câu §7, không mở tấm, không ngoại lệ; hai ca `404` đọc lại chuyến |
| TC-10 | 08 | Rời RD-11d khi lịch chưa về | Không mở tấm, không snackbar, không lỗi `mounted` |
| TC-11 | 09 | "Xoá chuyến đi" → "Huỷ" | Hộp "Xoá chuyến {tên}?" hiện; không có `DELETE`; vẫn ở RD-11d |
| TC-12 | 10 | Mở từ RD-11, xoá: xem trước `200` và `DELETE` `200`; làm lại với xem trước `200` và `DELETE` `404` | Cả hai ca: RD-11d đóng, "Đã xoá chuyến đi.", danh sách đọc lại |
| TC-13 | 10 | Xoá thành công khi mở từ RD-63 | Đóng cả RD-11d và RD-63 |
| TC-14 | 09 | Xoá lỗi: mất mạng, 5xx | Ở lại RD-11d, đúng câu, chuyến còn trong danh sách |
| TC-15 | 11 | `myRole = editor` qua repository test | Không có Chia sẻ, Xoá; có "Rời chuyến đi" |
| TC-16 | 12 | Đang tải, 5xx, mất mạng, `404` | Bốn trạng thái lần đọc đầu theo §4; "Thử lại" gọi lại `GET`; `404` không có "Thử lại" |
| TC-17 | 14 | RD-63 với chuyến trong phiên | Mục "Thông tin chuyến" mở `TripInfoScreen(existingTrip)`; không có "Quản lý chuyến đi" |
| TC-18 | 03 | Chữ 130%, màn 360 × 640 dp | Không tràn; mỗi dòng cao ≥ 48dp, có nhãn và cờ nút cho trình đọc màn hình |
| TC-19 | 12 | `RemoteTripManageRepository.fetchTrip` với JSON ví dụ `trip-api.md` §3.4 (có field ngoài `TripSummary`), `404`, sai hình dạng | `Ok` với tên "Đà Nẵng, Hội An", `hasItinerary = true`; `ApiFailure(TRIP_NOT_FOUND)`; `ServerFailure` |
| TC-20 | 12 | Staging: `fetchTrip` không có token | `UnauthenticatedFailure` |
| TC-21 | 10 | Chạm "Xoá chuyến đi", xem trước trả `404` | Không có hộp hỏi, không có `DELETE`; snackbar và thân màn "Không tìm thấy chuyến đi."; không còn dòng nào |
| TC-22 | 08 | Mở từ RD-63 (lịch 2 người, tổng 6.237.000 đ) → RD-31, quay lại → "Xuất lịch trình", lần đọc sau trả 4 người, tổng 9.000.000 đ | Thêm một `GET` lịch sau lần chạm; bảng xuất ghi 4 người và 9.000.000 đ |
| TC-23 | 15 | `DELETE` trả chậm; trong lúc chờ chạm "Chia sẻ chuyến đi", "Điểm đến và ngày đi", "Xoá chuyến đi", nút quay lại của máy | Không mở gì, không thêm lệnh gọi, màn còn nguyên; có kết quả thì đóng và báo "Đã xoá chuyến đi." |
| TC-24 | 16 | Đọc đầu `200`; quay lại từ RD-31 thì mất mạng, làm lại với 5xx | Các dòng còn nguyên, snackbar đúng câu, không có `StateView` |

Test cũ đổi giá trị kỳ vọng: bảng ở §11 Q2, Sang duyệt 29/12; chỉ sửa đúng các dòng trong bảng. Test cũ của hộp xoá ở RD-11 phải xanh mà không sửa.

## 11. Giả định & Câu hỏi mở

**Sang chốt 29/12/2026: theo cả bốn đề xuất**

- **✅ Q1 · Phần chưa có màn hoặc chưa có backend (ba tab, Trò chuyện, Đổi ảnh bìa, Nhìn lại). Chốt: ẩn hết.**
  (a) Ẩn hết, phiếu nào làm xong màn thì thêm dòng hoặc tab của mình. (b) Hiện đủ như design, chạm mở màn chờ.
  Chọn **(a)**: B-32 và B-19 đang theo hướng ẩn phần chưa có, và màn chờ phải gỡ trước khi nộp Play. Cái giá: màn thưa hơn design cho tới khi TASK-037, 043 xong.
- **✅ Q2 · Đổi kỳ vọng của test cũ (Type B, hard rule #3). Chốt: duyệt cả bảng.** Hành vi đổi có chủ đích, các ca dưới đây đang khoá hành vi cũ:

  | Test | Kỳ vọng cũ | Kỳ vọng mới |
  |---|---|---|
  | `itinerary_server_screen_test.dart`, ca menu bốn mục | Chạm "Quản lý chuyến đi" ra thẳng `TripInfoScreen`, gọi `[GET chuyến]` | Ra `TripManageScreen`; chạm "Điểm đến và ngày đi" mới ra `TripInfoScreen`, gọi `[GET, GET]` |
  | `itinerary_server_screen_test.dart`, ca "GET, lưu gửi PATCH, quay về đọc lại lịch" | Gọi `[GET, PATCH]`; lưu xong về thẳng RD-63 | Gọi `[GET, GET, PATCH, GET]`; lưu xong về RD-11d, quay lại lần nữa mới về RD-63 và đọc lại lịch |
  | `trip_info_edit_remote_test.dart` TC-08 | 1 `GET` chi tiết | 2 `GET` (RD-11d, RD-31); phần còn lại giữ nguyên |
  | `trip_info_edit_remote_test.dart` TC-10, ca quay về RD-11 | Lưu xong danh sách đọc lần 2 | Lưu xong về RD-11d, quay lại RD-11 danh sách mới đọc lần 2 |

  Khung dựng phải đổi theo, không đổi kỳ vọng nào ngoài bảng:
  - `_host` ở `itinerary_server_screen_test.dart` đang gắn `FakeTripManageRepository(source: source)`, bản này không có `_tripId` nên RD-11d sẽ ra "Không tìm thấy chuyến đi.". Cho `_host` nhận repository qua tham số: ca đi qua "Quản lý chuyến đi" dùng `RemoteTripManageRepository` chung `ApiClient` với `_TripAdapter`; ca mở từ `TripsScreen` giữ bản giả như cũ.
  - `_expectServerForm` khoá `[GET chuyến]` và còn được ba ca khác dùng. Thêm tham số danh sách lệnh gọi, mặc định như cũ; chỉ hai ca trong bảng truyền giá trị mới.
  - `_host` ở `cost_estimate_screen_test.dart` chưa có `tripManageRepositoryProvider`: thêm override.
  - `_PagedRepo`, `_FakeTrips` thêm hàm `fetchTrip` để biên dịch.
- **✅ Q3 · Mục trùng ở hai menu. Chốt: giữ cả hai.** Sau phiếu này "Chia sẻ chuyến đi" có ở cả menu RD-11 lẫn RD-11d, "Xuất lịch trình" có ở cả menu RD-63 lẫn RD-11d (TASK-041 A3 để ngỏ).
  (a) Giữ cả hai. (b) Gỡ khỏi menu cho đúng design RD-11c.
  Chọn **(a)**: đỡ một lần chạm, không phải sửa thêm test của TASK-041, TASK-049.
- **✅ Q4 · Xoá chuyến khi mở từ RD-63. Chốt: về màn đã mở RD-63.** Design ghi "Xoá xong về danh sách". RD-63 có thể mở từ Trang chủ, khi đó dưới nó không có RD-11.
  (a) Đóng RD-11d và RD-63, về màn đã mở RD-63. (b) Luôn chuyển tới RD-11.
  Chọn **(a)**: người dùng về đúng chỗ xuất phát và Trang chủ dùng cùng nguồn danh sách nên cũng mất chuyến đó.

**Giả định**

- **A1** Danh sách staging chỉ trả chuyến của người gọi, nên mọi chuyến hiện là Chủ chuyến. Menu RD-11 cũng chỉ hiện "Quản lý chuyến đi" cho Chủ chuyến (`canDelete`), phiếu giữ nguyên. Vì vậy nhánh "Rời chuyến đi" chỉ kiểm được bằng test tới khi có `collab`.
- **A2** Page spec có dòng phụ mức xem dưới "Chia sẻ chuyến đi" khi không phải Riêng tư. Cần thêm `GET /community/trips/{tripId}/share`, vượt trần 3 endpoint; mức xem vẫn thấy khi mở tấm. Để phiếu sau.
- **A3** Chữ "Thông tin chuyến" cho chuyến trong phiên khác chữ menu của design RD-63. Chọn vậy để nhãn khớp màn mở ra; nhánh này mất khi các lối vào cũ (RD-36, RD-39) chuyển sang chuyến trên máy chủ.
- **A4** `trips` và `itinerary` gọi nhau ở tầng presentation, trái rule 03 luật 3. Đây là nợ có sẵn (`trips_screen.dart`, `trip_info_screen.dart`, `reopen_options_screen.dart`); phiếu theo cách hiện có, không đổi kiến trúc điều hướng. Để không nới thêm nợ, `trips` không import `itinerary/state` hay `itinerary/domain`: phần đọc lịch và dựng bảng nằm trong `exportSavedItinerary` ở `itinerary/presentation`.
- **A5** TASK-037 A3 định thêm mục "Thành viên" vào menu RD-11 vì chưa có RD-11d. Khi RD-11d vào `main`, TASK-037 đặt lối vào ở hàng tab của RD-11d; sửa ở TASK-037 khi viết lại phiếu đó. TASK-043 cũng chuyển "Nhìn lại chuyến đi" vào khối "Kể lại chuyến đi".

## 12. Files to Create/Modify

- lib/features/trips/presentation/trip_manage_screen.dart — tạo mới
- lib/features/trips/presentation/trip_delete_flow.dart — tạo mới
- lib/features/trips/state/trip_manage_controller.dart — tạo mới
- lib/features/trips/presentation/trips_screen.dart — sửa
- lib/features/itinerary/presentation/export_saved_itinerary.dart — tạo mới
- lib/features/itinerary/presentation/itinerary_screen.dart — sửa
- lib/features/itinerary/presentation/day_plan_view.dart — sửa
- lib/core/shared/trip_list/domain/trip_manage.dart — sửa
- lib/core/shared/trip_list/data/trip_manage_api.dart — sửa
- lib/core/shared/trip_list/data/remote_trip_manage_repository.dart — sửa
- lib/core/shared/trip_list/data/fake_trip_manage_repository.dart — sửa
- lib/core/design_system/tokens/app_icons.dart — sửa
- lib/core/l10n/arb/app_vi.arb — sửa
- lib/core/l10n/gen/app_localizations.dart — sửa
- lib/core/l10n/gen/app_localizations_vi.dart — sửa
- test/features/trips/presentation/trip_manage_screen_test.dart — tạo mới
- test/core/shared/trip_list/remote_trip_manage_repository_test.dart — sửa
- test/core/shared/trip_list/trip_manage_test.dart — sửa
- test/features/share/presentation/share_trip_sheet_test.dart — sửa
- test/features/itinerary/presentation/itinerary_server_screen_test.dart — sửa
- test/features/itinerary/presentation/cost_estimate_screen_test.dart — sửa
- test/features/trip_create/trip_info_edit_remote_test.dart — sửa
- test/staging/trips_staging_test.dart — sửa

Tổng 23 file (trần 24). Hai file `lib/core/l10n/gen/` sinh từ `flutter gen-l10n`. `fake_trip_manage_repository.dart` đã có sẵn trong `lib/` (B-16), chỉ thêm hàm mới của interface để còn biên dịch, không thêm dữ liệu giả.

**Kết quả lệnh đụng độ trong nhóm "Must còn lại"** (29/12/2026, `TASKS_DIR` là thư mục phiếu trên travel-spec `origin/main` b0a7bb6 cộng phiếu này):

```
# File TASK-163 đụng chung với task khác (nhóm việc Must còn lại)
- lib/features/trips/presentation/trips_screen.dart → TASK-004 TASK-012 TASK-018 TASK-019 TASK-026 TASK-049 TASK-163
- lib/core/l10n/gen/app_localizations_vi.dart → TASK-004 TASK-018 TASK-049 TASK-163
- lib/core/l10n/gen/app_localizations.dart → TASK-004 TASK-018 TASK-049 TASK-163
- lib/core/l10n/arb/app_vi.arb → TASK-004 TASK-018 TASK-049 TASK-163
- test/features/share/presentation/share_trip_sheet_test.dart → TASK-049 TASK-050 TASK-163
- test/core/shared/trip_list/trip_manage_test.dart → TASK-004 TASK-019 TASK-163
- lib/features/itinerary/presentation/itinerary_screen.dart → TASK-004 TASK-045 TASK-163
- lib/core/shared/trip_list/domain/trip_manage.dart → TASK-004 TASK-019 TASK-163
- lib/core/shared/trip_list/data/fake_trip_manage_repository.dart → TASK-004 TASK-019 TASK-163
- test/staging/trips_staging_test.dart → TASK-019 TASK-163
- test/features/trip_create/trip_info_edit_remote_test.dart → TASK-026 TASK-163
- test/core/shared/trip_list/remote_trip_manage_repository_test.dart → TASK-019 TASK-163
- lib/core/shared/trip_list/data/trip_manage_api.dart → TASK-019 TASK-163
- lib/core/shared/trip_list/data/remote_trip_manage_repository.dart → TASK-019 TASK-163
```

Trong nhóm, chỉ TASK-045 và TASK-050 chưa có commit `feat` trên `main`. Phiếu ngoài nhóm: xem dòng Parallel.
