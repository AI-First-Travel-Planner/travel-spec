# TASK-123: RD-65: tối ưu lịch trình đã lưu, sắp lại điểm dừng cho bớt thời gian đi đường

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**:
- TASK-051 (blocks, đã merge): `RemoteItineraryRepository`, `savedItineraryProvider`, RD-63 đọc lịch thật.
- TASK-120 (blocks, **chưa code**, phiếu đã merge ở `travel-spec` `e7b54c1`): phiếu này dùng code của TASK-120. Gồm `ItinerarySaveDraft.retime`, `undoOnto`, `isReflectedIn` (FR-T120-1), chốt `_saving` của `SavedItineraryController.save` (FR-T120-2), `itineraryEditorProvider` giữ `PendingUndo` (FR-T120-5), và luật lần đọc lại về muộn không đè lịch mới (FR-T120-6). Hai phiếu còn cùng sửa `itinerary_save.dart`, `day_plan_view.dart`, `remote_itinerary_repository.dart`, `itinerary_api.dart`, `strings.dart`, `remote_itinerary_repository_test.dart`, `itinerary_server_screen_test.dart`, `activity_detail_controller.dart`. Sang chốt 27/12: làm sau khi TASK-120 merge.
- `itinerary-api.md` v0.13 §2.8, §2.10, §3.3, §3.4, §3.6, §3.9, §3.12, §4.1 (contract, đã ký). Staging có `POST …/itinerary/optimizations` và `PUT …/itinerary/activities` (`/v3/api-docs` 27/12; gọi không token trả `401 AUTH_TOKEN_MISSING`).

**Parallel**: no. Đã chạy `TASKS_DIR=afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-123` ngày 27/12 trên `travel-spec` `207e053`, rồi lọc bằng `git log origin/main --grep="feat(TASK-NNN)"` ở `travel-connect` `8b1a683`. Còn trùng với các phiếu chưa có code:
- `lib/features/itinerary/domain/itinerary_save.dart`, `lib/features/itinerary/state/activity_detail_controller.dart`, `lib/features/itinerary/data/remote_itinerary_repository.dart`, `lib/features/itinerary/data/itinerary_api.dart`, `test/features/itinerary/data/remote_itinerary_repository_test.dart`, `test/features/itinerary/presentation/itinerary_server_screen_test.dart`: 120 (`itinerary_save.dart` thêm 107).
- `lib/features/itinerary/presentation/day_plan_view.dart`: 030, 034, 039, 086, 088, 107, 120.
- `lib/features/itinerary/domain/itinerary.dart`, `lib/features/itinerary/data/dto/itinerary_dto.dart` (cùng hai file sinh `.freezed.dart`, `.g.dart`): 088. `lib/features/itinerary/data/itinerary_mapper.dart`: 088, 107.
- `lib/features/itinerary/presentation/itinerary_screen.dart`: 030, 039, 040.
- `lib/core/l10n/strings.dart` (030, 034, 040, 042, 120) và `lib/core/di/data_overrides.dart` (030, 034, 035, 037, 038, 039, 040, 043, 086, 094, 109 → 113): phiếu chỉ thêm hằng và một dòng override, nên bên merge sau gộp dễ.

`lib/features/itinerary/data/itinerary_repository_provider.dart` chỉ trùng với phiếu đã merge. Thứ tự đề xuất: 120 → 123. Nếu 088 hoặc 107 merge trước thì bên merge sau tự gộp, và phải chạy lại test của cả hai phiếu.

**Trạng thái**: nháp. `/task-review` lần 1 ra NEEDS-FIX (14 gap). Lần 2 ra **PASS** (27/12), còn 4 điểm nhẹ R1 → R4, đã sửa cùng ngày. Chờ Sang duyệt rồi mới commit `spec(TASK-123)`. Complexity M là ngân sách công (task-write Bước 0 không cho ghi L). Quy trình theo rule 11 là **cỡ L**, vì phiếu chạm luồng lịch trình (ngưỡng coverage 85%), giống TASK-120.

## 1. Mục đích & Phạm vi

RD-65 đã có design, nhưng app chưa dựng màn. Nút "Tối ưu" chỉ có ở chân phương án đang xem, bấm vào thì báo "Màn Tối ưu lịch trình (RD-65) sẽ làm sau." (`day_plan_view.dart:828`). Lịch đã lưu (RD-63) chưa có nút này.

Staging đã có `POST …/itinerary/optimizations` (§2.10). Route này xem trước một lịch sắp lại thứ tự trong ngày cho bớt thời gian đi đường, và không lưu gì. Phiếu này dựng RD-65 trên route đó: người dùng xem trước, tắt ngày không muốn đổi, rồi áp dụng bằng `PUT …/activities` (§2.8). Sau khi áp dụng có Hoàn tác.

**Trong phạm vi** (Sang chốt 27/12, §11 A)
- Chân lịch đã lưu (RD-63) có nút "Tối ưu". Nút ẩn khi không còn ngày phía trước, hoặc khi lịch đang lệch với chuyến đi (`mismatch.isMismatched`).
- Bỏ nút "Tối ưu" ở chân phương án đang xem. Nút "Lên lịch lại" ở đó giữ nguyên.
- Tấm chọn mục tiêu (RD-65) chỉ có một dòng: "Sắp lại điểm dừng".
- Đang tính (RD-65b), kết quả (RD-65f, chỉ tab "Ít thời gian", nên không hiện thanh tab), tắt một ngày (RD-65e), không tìm được cách tốt hơn (RD-65g), thiếu dữ liệu, không còn ngày, tắt hết.
- Áp dụng: về RD-63 ở ngày đầu tiên có thay đổi, snackbar "Đã đổi lịch: sắp lại điểm dừng" kèm Hoàn tác (RD-65h).
- Hoàn tác: gửi lại giờ và `isManuallyEdited` cũ (§2.10 đoạn Áp dụng).
- Xung đột `409`, lỗi, mất mạng.

**Ngoài phạm vi**
- "Gần hơn" (có đổi quán), "Rẻ hơn" (RD-65d) và tab "Ít tiền đi lại": staging chưa có. Ẩn, và ghi vào `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` mục E (§11 A1).
- "Nhờ AI tiết kiệm hơn" ở RD-64 vẫn ẩn, vì nút này mở thẳng "Rẻ hơn" (TASK-095 §11 A2).
- "Lên lịch lại" ở chân lịch đã lưu: để phiếu khác.
- Dải cảnh báo lịch lệch ở RD-63: để phiếu khác. Phiếu này chỉ đọc `mismatch` để ẩn nút.
- Ẩn nút với Người xem (R-07.4): chờ B-11 (§11 C).
- Huỷ ở máy chủ: §2.10 chạy đồng bộ và không lưu gì, nên "Huỷ" chỉ bỏ phản hồi ở app.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 (`docs/rd-spec/PRD.md`, FR-LT-34, Should) | AC-LT-34.1 → 34.6. AC-LT-34.2 chỉ phủ phần phút đi lại. Tiền đi lại ghi "chưa xác định" (§11 A2). R-05.3, R-05.7, R-05.8. AC-LT-25.6 (nơi cố định giữ nguyên khi tối ưu), AC-LT-25.7 (xung đột) |
| FEATURE-LIST v1.6 | F-34 · SCR-EU-65 (65, 65b, 65e, 65f, 65g, 65h) |
| USERFLOW v1.2 | UF-05, nhánh `o65 → b65 → c65 / g65 → e65 → h65` (`USERFLOW.md:240-246`) |
| Design | `specs/afp-design/app/pages/rd-65-toi-uu-lich-trinh.md` (Bố cục, Trạng thái, Tiêu chí hiển thị) · `specs/afp-design/app/pages/rd-63-lich-tung-ngay-tuy-chinh.md` dòng 34, 65, 76 (chân "Tối ưu", ẩn khi lệch) · export `specs/afp-design/app/exports/screens/rd-65-toi-uu-lich-trinh.png`, `rd-65-toi-uu-lich-trinh@states.png` · `MASTER.md` §6 (4 trạng thái), §7 ("AI đề xuất", "chưa xác định") |
| Contract CONSUME | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.13: §2.10 `POST optimizations`, §3.12 `ItineraryOptimization`, §2.8 `PUT activities` (field `isManuallyEdited` chỉ gửi khi Hoàn tác), §3.4 `Activity.isManuallyEdited`, §3.9 `Itinerary.timezone`, `mismatch`, §4.1 mã lỗi |
| CR | `specs/afp-ecosystem/cr/CR-010-toi-uu-lich-trinh.md` phương án A (Bình chốt 21/12): một mục tiêu `less_travel_time`, bỏ tab "Ít tiền đi lại", không gọi AI |
| Backend thật | Staging `/v3/api-docs` 27/12: `previewOptimization`, `OptimizationRequest.goal` pattern `less_travel_time`. `ActivitiesUpdateRequest` có `isManuallyEdited`. `ItineraryResponse` có `timezone`, `mismatch` |
| Consumer | `afp-app` là consumer duy nhất của §2.10 |
| Kiến trúc | rule 03 (luật lớp; màn ở `lib/features/itinerary/`, cùng feature với RD-63) · rule 04 (dữ liệu thiếu, 4 trạng thái, lỗi) · TEST_PLAN: chưa có smoke path cho tối ưu, gần nhất là SP-04 (§10) |
| Chain | none. Dùng lại FR-T120-1, FR-T120-2, FR-T120-5, FR-T120-6 (TASK-120) |

## 3. Yêu cầu chức năng

**FR-T123-1: Đọc thêm ba field của lịch.** DTO và mapper đọc thêm ba field, đúng §3.4 và §3.9:
- `Activity.isManuallyEdited` → `ItineraryActivity.isManuallyEdited` (bool). Vắng thì là `false`.
- `Itinerary.timezone` → `Itinerary.timezone` (String). Vắng thì là `null`.
- `Itinerary.mismatch.isMismatched` → `Itinerary.isMismatched` (bool). Vắng thì là `false`. Phiếu không đọc `mismatch.reasons`.

**FR-T123-2: Xem trước** (`lib/features/itinerary/domain/itinerary_optimization.dart`, `remote_itinerary_repository.dart`).
- Interface mới `ItineraryOptimizeRepository.preview(tripId, version)` trả `Result<ItineraryOptimization>`. Hàm gọi `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/optimizations` với `{ "version": …, "goal": "less_travel_time" }` qua `ApiClient.postWithoutIdempotency`, không gửi `Idempotency-Key` (§2.10 Header). Không dùng `ApiClient.post`: hàm này bắt buộc có key, và interceptor assert khi `POST` thiếu key (`lib/core/network/api_interceptors.dart:38`). `RemoteItineraryRepository` cài interface này. Provider mới `itineraryOptimizeRepositoryProvider` được gắn ở `data_overrides.dart`, cho cả bản dev lẫn staging (rule 05: bản dev cũng gọi staging).
- Entity `ItineraryOptimization { baseVersion, outcome, days[] }`. Mỗi ngày là `OptimizedDay { date, dayIndex, status, skipReason, travelBefore, travelAfter, activities[] }`. Mỗi hoạt động là `{ activityId, startTime, endTime, previousStartTime, isHeld }`.
- `outcome`, `status`, `skipReason` lạ thì mapper trả `ServerFailure` (body lạ), không đoán.
- App không đọc `travelMinutes` gốc của phản hồi. Khối so sánh tự cộng lại từ các ngày (FR-T123-4), để số khớp với các ngày đang bật.

**FR-T123-3: Lối vào và tấm chọn mục tiêu.**
- `itinerary_screen.dart` (nhánh lịch máy chủ) truyền `onOptimize` vào `DayPlanView` khi đủ ba điều:
  - Lịch đã lưu.
  - `isMismatched = false`.
  - Có ít nhất một ngày sau hôm nay. "Hôm nay" tính theo `timezone` (§6 luật 2).
- `DayPlanView` chỉ vẽ nút "Tối ưu" ở chân danh sách lịch đã lưu khi `onOptimize` khác `null`. Bỏ nút "Tối ưu" ở `_planFooter` (phương án đang xem).
- Bấm "Tối ưu" thì mở tấm "Bạn muốn lịch thế nào?". Tấm có một dòng "Sắp lại điểm dừng" với câu phụ "Giữ mọi nơi, chỉ đổi thứ tự trong ngày", có icon và mũi tên.
- Chạm dòng đó thì mở màn RD-65 và gọi FR-T123-2 với `version` của lịch đang giữ.

**FR-T123-4: Màn kết quả và bật tắt từng ngày** (`ItineraryOptimizeController`, `optimize_screen.dart`).
- Thanh trên có nút quay lại và tên mục tiêu "Sắp lại điểm dừng".
- Mỗi ngày `changed` có một thẻ, mặc định bật.
  - Đầu thẻ: công tắc, tên ngày theo cách RD-63 đang ghi, và "{trước} còn {sau}" theo `days[].travelMinutes`.
  - Thân thẻ: các hoạt động theo thứ tự mới. Mỗi dòng có số thứ tự, tên nơi (lấy theo `activityId` trong lịch đang giữ) và `startTime`.
  - `previousStartTime` khác `startTime` thì thêm "Trước ở {previousStartTime}".
- Tắt một thẻ thì thẻ mờ đi và khối so sánh tính lại (AC-LT-34.3).
- Khối so sánh có nhãn "Thời gian trên đường" và hai thanh "Hiện tại", "Sau khi đổi", mỗi thanh ghi số phút. Cách tính:
  - **Hiện tại** = tổng `before` của mọi ngày `changed` và `unchanged`.
  - **Sau khi đổi** = cộng theo từng ngày: ngày `changed` đang bật lấy `after`, các ngày còn lại lấy `before`.
  - Số lớn: hiện tại lớn hơn sau khi đổi thì ghi "Bớt {hiện tại − sau} phút", bằng nhau thì ghi "Không đổi".
  - Dòng phụ ghi "Tiền đi lại: chưa xác định" (§11 A2).
- Dòng chú thích, theo thứ tự:
  - Mỗi ngày `skipped` có lý do hiện ra (§6 luật 5) được một câu "{ngày} {lý do} nên giữ nguyên."
  - Cuối cùng là "Số liệu là ước tính."
- Màn có nhãn "AI đề xuất" (MASTER §7).
- Chân màn có nút "Áp dụng". Nút khoá khi "Sau khi đổi" không nhỏ hơn "Hiện tại", kể cả khi người dùng tắt hết thẻ.
- Quay lại hoặc "Huỷ" thì về RD-63, lịch không đổi, không gửi gì.

**FR-T123-5: Áp dụng** (§2.10 đoạn Áp dụng).
1. Kiểm ngày. "Lúc xem trước" là lúc **gửi** `POST`, không phải lúc nhận phản hồi. "Hôm nay" (§6 luật 2) đã khác ngày lúc xem trước thì không gửi `PUT`. App gọi lại FR-T123-2, thay kết quả trên màn, và báo "Kết quả vừa được tính lại theo ngày hôm nay." Người dùng phải bấm "Áp dụng" lần nữa (§6 luật 3). Mọi lần gửi `PUT` áp dụng đều chạy bước này trước, kể cả "Thử lại" (§6 luật 9).
2. Dựng bản nháp từ lịch đang giữ: `ItinerarySaveDraft.from(lịch)`, `version = baseVersion`. Với mỗi ngày `changed` đang bật, gọi `retime(activityId, startTime, endTime)` (FR-T120-1) cho từng hoạt động của ngày đó. Các ngày khác giữ giờ cũ.
3. Thân không gửi `isManuallyEdited`, `isPinned`, `meals`, `lodgingOptions`, `validUntil`.
4. Gửi qua `SavedItineraryController.save(draft)`. Hàm trả `null` (đang có lần lưu dở) thì không làm gì, nút "Áp dụng" vẫn bấm lại được.
5. Lưu xong: controller ghi bản hoàn tác (FR-T123-6), rồi RD-65 đóng bằng `Navigator.pop` và trả về `OptimizeApplied { firstAppliedDate, undoToken }`. `DayPlanView` nhận kết quả này qua `onOptimize` (kiểu `Future<OptimizeApplied?> Function()`). Sau đó nó chuyển sang ngày `firstAppliedDate` và hiện snackbar "Đã đổi lịch: sắp lại điểm dừng" kèm "Hoàn tác" trong 5 giây (`PRD.md:431`, giống TASK-120). Đóng RD-65 mà không áp dụng thì trả `null`, và RD-63 không đổi gì.

**FR-T123-6: Hoàn tác.** Dùng lại `itineraryEditorProvider(tripId)` và `PendingUndo` của TASK-120 (FR-T120-5), không dựng kho hoàn tác riêng.
- Trước khi gửi `PUT` áp dụng, controller chụp lịch đang giữ bằng `ItinerarySaveDraft.restoreOf(lịch trước)`. Bản chụp giống `ItinerarySaveDraft.from`, nhưng mỗi `DraftActivity` mang thêm **`isManuallyEdited` cũ**.
- Field mới `DraftActivity.isManuallyEdited` (bool?) mặc định là `null`. Mapper chỉ ghi field này vào thân khi khác `null`, nên mọi thân `PUT` khác không đổi. `undoOnto` giữ nguyên field này.
- Áp dụng xong, controller gọi hàm mới `ItineraryEditor.record(PendingUndo)`. Bản ghi là `kind = put`, `before` = bản chụp, `after` = lịch trong phản hồi áp dụng, `activityId = null`. Hàm trả `token` để RD-65 đưa vào `OptimizeApplied`. Luật bỏ bản hoàn tác của FR-T120-5 giữ nguyên: snackbar đóng, có lần lưu khác, quá hạn, đã hoàn tác. Snackbar RD-65h hiện trong `expiresAt − lúc hiện`, không cố định 5 giây. Nhờ vậy nút "Hoàn tác" không còn hiện sau khi token đã hết hạn, dù RD-65 đóng chậm.
- Chạm "Hoàn tác" ở RD-63: gọi `itineraryEditorProvider(tripId).notifier.undo(token, serverBacked: true)`. Hàm này gửi `before.undoOnto(after)`, với `version` của lần áp dụng.
- Hoàn tác gặp `409`: §2.10 bắt app tải lịch mới và kết thúc. Snackbar của RD-65h gọi `reload()` ngay, báo `messageVi` (vắng thì `L10n.itineraryChangedElsewhere`), không có nút "Tải lại", không gửi lại. Snackbar "Đã xoá" của TASK-120 giữ cách cũ.
- Hoàn tác mất mạng hoặc `5xx`: giống FR-T120-6. Báo `stateOfflineMessage` hoặc `stateErrorMessage`, gọi `reload()`, không có "Thử lại".

## 4. Giao diện & Trạng thái

Màn: RD-65 Tối ưu lịch trình.
- Page: `specs/afp-design/app/pages/rd-65-toi-uu-lich-trinh.md`.
- Export: `specs/afp-design/app/exports/screens/rd-65-toi-uu-lich-trinh.png`, `rd-65-toi-uu-lich-trinh@states.png`.

RD-63 (`rd-63-lich-tung-ngay-tuy-chinh.md`) thêm nút "Tối ưu" ở chân lịch đã lưu và snackbar RD-65h. Bố cục còn lại không đổi.

Component lấy từ `lib/core/widgets/`: `StateView` (4 trạng thái), `AppMascot` (RD-65b, 65g), `AppButton`, `AppSwitchRow` hoặc `Switch` của Material 3. Hai khối chưa có trong MASTER là khối so sánh hai thanh và thẻ ngày có công tắc. Hai khối này dựng trong `optimize_screen.dart` bằng token có sẵn (`AppColors`, `AppTypography`, `AppSpace`), không chế màu (rule 08 luật 2).

Chuỗi mới đặt trong `lib/core/l10n/strings.dart` (lớp `L10n`), chép đúng chữ của page spec: "Bạn muốn lịch thế nào?", "Sắp lại điểm dừng", "Giữ mọi nơi, chỉ đổi thứ tự trong ngày", "AI đang so các cách đi", "Lịch trình chỉ đổi khi bạn áp dụng.", "Thời gian trên đường", "Hiện tại", "Sau khi đổi", "Bớt {n} phút", "Không đổi", "Trước ở {giờ}", "{trước} còn {sau}", "Số liệu là ước tính.", "Áp dụng", "Huỷ", "Chọn mục tiêu khác", "Chưa tìm được thứ tự tốt hơn", "Lịch trình của bạn giữ nguyên.", "Chưa đủ dữ liệu để so sánh", "Ngày {n} chưa đủ dữ liệu đường đi.", "Không còn ngày nào để tối ưu", "Đã đổi lịch: sắp lại điểm dừng". Hai câu lý do ở §6 luật 5 dựng theo khung "{ngày} {lý do} nên giữ nguyên." của page, với hai lý do "chưa đủ dữ liệu đường đi" và "có chuyến đi lại đã đặt giờ". Có thêm các chuỗi không lấy từ page: "Tiền đi lại: chưa xác định" (§11 A2), "Kết quả vừa được tính lại theo ngày hôm nay." (§11 Q2), và ba nhãn đọc màn hình ở §8: "Áp dụng thay đổi ngày {n}", "Hiện tại {n} phút", "Sau khi đổi {n} phút". "AI đề xuất" dùng lại `L10n.orderAi`.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Chọn mục tiêu (RD-65) | Bấm "Tối ưu" | Tấm một dòng "Sắp lại điểm dừng" | Chọn |
| Đang tính (RD-65b) | Chờ `POST` | Nhân vật, "AI đang so các cách đi", "Lịch trình chỉ đổi khi bạn áp dụng." Chân màn "Huỷ" | "Huỷ" bỏ phản hồi, về RD-63 |
| Kết quả (RD-65f) | `outcome = improved` | Nhãn "AI đề xuất", khối so sánh, thẻ từng ngày `changed`, chú thích, "Áp dụng" | Bật tắt, Áp dụng |
| Tắt một ngày (RD-65e) | Tắt công tắc | Thẻ mờ, khối so sánh tính lại | Bật lại |
| Tắt hết | Mọi thẻ tắt | Số lớn "Không đổi", "Áp dụng" khoá | Bật lại |
| Rỗng: không tốt hơn (RD-65g) | `no_improvement` | Nhân vật, "Chưa tìm được thứ tự tốt hơn", "Lịch trình của bạn giữ nguyên.", câu lý do của các ngày `skipped` (§6 luật 5) | "Chọn mục tiêu khác" mở lại tấm |
| Rỗng: thiếu dữ liệu | `insufficient_data` | "Chưa đủ dữ liệu để so sánh", mỗi ngày `route_data_missing` một dòng "Ngày {n} chưa đủ dữ liệu đường đi." | "Chọn mục tiêu khác" |
| Rỗng: không còn ngày | `no_days_left` | "Không còn ngày nào để tối ưu" | "Chọn mục tiêu khác" |
| Lỗi | `5xx`, body lạ, `422`, `404` | `StateView.failure` (MASTER §6, có mã tham chiếu). `404` thì theo §7 | "Thử lại" gọi lại `POST` |
| Mất mạng | `OfflineFailure` | `StateView.failure` câu mất mạng | "Thử lại" |
| Đang áp dụng | Chờ `PUT` | "Áp dụng" hiện đang chạy và khoá, công tắc khoá | Không |
| Đã áp dụng (RD-65h) | `PUT` `200` | RD-63 ở ngày đầu tiên được áp dụng, snackbar "Đã đổi lịch: sắp lại điểm dừng" + "Hoàn tác" | Hoàn tác |

## 5. Giao diện tích hợp & Dữ liệu

Trích `itinerary-api.md` v0.13. Envelope `{ success, data }` theo `_conventions.md`. App không thêm field.

**`POST /api/app/v1/itinerary/trips/{tripId}/itinerary/optimizations`** (§2.10). Không có `Idempotency-Key`. Route không đổi dữ liệu, không gọi nhà cung cấp AI.

| Field request | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` đang giữ |
| `goal` | enum | ✔ | Luôn `less_travel_time`. Giá trị khác thì máy chủ trả `422` |

**Response `200`:** `data` là `ItineraryOptimization` (§3.12).

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `baseVersion` | integer | — | `version` của `PUT` áp dụng |
| `goal` | enum | — | Không đọc (luôn `less_travel_time`) |
| `outcome` | `improved` · `no_improvement` · `insufficient_data` · `no_days_left` | — | Chọn trạng thái (§4) |
| `travelMinutes` | `{ before, after }` | ✔ | Không đọc (FR-T123-2) |
| `days[].date`, `dayIndex` | `YYYY-MM-DD`, integer | — | Tên ngày, câu chú thích |
| `days[].status` | `changed` · `unchanged` · `skipped` | — | Thẻ, khối so sánh |
| `days[].skipReason` | `not_upcoming` · `intercity_travel_day` · `route_data_missing` | ✔ | Câu chú thích (§6 luật 5) |
| `days[].travelMinutes` | `{ before, after }` (integer) | ✔ | `null` khi `skipped` |
| `…activities[].activityId` | UUIDv7 | — | Tên nơi, `retime` |
| `…activities[].startTime`, `endTime` | `HH:mm` | — | Giờ mới |
| `…activities[].previousStartTime` | `HH:mm` | — | "Trước ở {giờ}" |
| `…activities[].isHeld` | boolean | — | Không hiện riêng. Dùng trong test để kiểm nơi cố định giữ giờ |

**`PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (§2.8). Gọi qua `ItinerarySaveRepository.saveActivities` hiện có. Không có `Idempotency-Key`.

| Field request | Kiểu | Bắt buộc | Áp dụng | Hoàn tác |
|---|---|---|---|---|
| `version` | integer | ✔ | `baseVersion` | `version` trong phản hồi của lần áp dụng |
| `days[].date`, `days[].activities[]` | | ✔ | Đủ mọi ngày | Đủ mọi ngày |
| `…activities[].id`, `placeId` | UUIDv7 | ✔ | Như lịch đang giữ | Như bản chụp |
| `…activities[].startTime`, `endTime` | `HH:mm` | ✔ | Giờ mới ở ngày đang bật, giờ cũ ở ngày khác | Giờ của bản chụp |
| `…activities[].isManuallyEdited` | boolean | — | **Không gửi** | Giá trị của bản chụp |
| `isPinned`, `validUntil`, `meals`, `lodgingOptions` | | — | Không gửi | Không gửi |

**Response `200` của `PUT`:** `Itinerary` (§3.9), `version` tăng 1. Đọc bằng DTO hiện có, thêm ba field:

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `days[].activities[].isManuallyEdited` | boolean | — | Bản chụp hoàn tác |
| `timezone` | IANA | — | Tính "hôm nay" (§6 luật 2) |
| `mismatch.isMismatched` | boolean | — | Ẩn nút "Tối ưu" |

## 5b. Data model & Migration

n/a: phiếu không lưu gì trên máy. Kết quả xem trước nằm trong bộ nhớ của `ItineraryOptimizeController`, mất khi đóng RD-65. Bản chụp hoàn tác nằm trong `itineraryEditorProvider` (TASK-120), mất khi đóng app. Nguồn chân lý ở máy chủ (rule 02).

## 6. Quy tắc nghiệp vụ & Biên

1. **Lịch chỉ đổi khi bấm "Áp dụng"** (AC-LT-34.1, CLAUDE.md: không tự đổi lịch trình). Xem trước, bật tắt, huỷ và quay lại đều không gửi `PUT`.
2. **"Hôm nay" theo `timezone`.** App chưa có gói múi giờ (rule 02, không thêm package). `timezone` là `Asia/Ho_Chi_Minh` hoặc `Asia/Saigon` thì "hôm nay" là ngày của giờ UTC cộng 7 tiếng. Giá trị khác, hoặc vắng, thì "hôm nay" là ngày trên máy, ở cả lối vào lẫn bước kiểm ngày lúc áp dụng (FR-T123-5 bước 1). Hai chỗ dùng cùng một hàm, nên kết quả luôn nhất quán. Mọi điểm đến ở Việt Nam (R-11.1), nên nhánh này hiếm khi chạy.
3. **Ngày vừa thành hôm nay không được áp dụng giờ mới** (§2.10, AC-LT-34.6). §2.8 không kiểm việc này, nên app phải kiểm (FR-T123-5 bước 1).
4. **Không áp dụng kết quả kém hơn** (R-05.7). "Áp dụng" khoá khi "Sau khi đổi" không nhỏ hơn "Hiện tại". `no_improvement`, `insufficient_data`, `no_days_left` không có nút "Áp dụng".
5. **Câu lý do ngày bỏ qua.**
   - `route_data_missing` → "{ngày} chưa đủ dữ liệu đường đi nên giữ nguyên."
   - `intercity_travel_day` → "{ngày} có chuyến đi lại đã đặt giờ nên giữ nguyên." (§11 Q1)
   - `not_upcoming` → không có câu. Đó là hôm nay và các ngày đã qua (§11 Q1).
   - `{ngày}` ghi theo cách RD-63 đang ghi tên ngày.
6. **Nơi cố định và nơi đã sửa tay giữ chỗ.** Máy chủ quyết, app không tự xếp lại. App chỉ gửi đúng giờ máy chủ trả cho ngày đang bật (AC-LT-25.6, AC-LT-34.6).
7. **Sau khi áp dụng, nơi bị dời thành "đã sửa tay"** (§2.8, CR-010 rủi ro A). Lần tạo lại hoặc tối ưu sau sẽ giữ những nơi này. Hoàn tác trả lại cờ cũ (FR-T123-6).
8. **Xung đột khi xem trước hoặc áp dụng** (`409 ITINERARY_VERSION_CONFLICT`). App không ghi đè. App gọi `reload()` và báo `messageVi` (vắng thì `L10n.itineraryChangedElsewhere`). Sau đó:
   - `reload()` trả `Ok` với `version` lớn hơn `version` đã gửi: tự gọi lại FR-T123-2 trên lịch mới và vẽ lại kết quả (§2.10 "App tính lại đề xuất"). Mỗi lần bấm chỉ tự gọi lại một lần.
   - Trường hợp khác (`reload()` lỗi, hoặc `version` không tăng): hiện `StateView.failure` kèm "Thử lại", không tự gọi lại. Nhờ vậy không có vòng `409` lặp mãi khi `reload()` giữ lịch cũ (`saved_itinerary_controller.dart` `_read`).
9. **Thử lại sau kết quả chưa rõ** (mất mạng, hết giờ chờ, `5xx` khi `PUT` áp dụng): snackbar lỗi kèm "Thử lại". "Thử lại" chạy lại FR-T123-5 bước 1 trước. Ngày vẫn như cũ thì gửi lại đúng bản nháp, cùng `version`. Thử lại gặp `409` thì gọi `reload()` và đối chiếu bằng `isReflectedIn(bản nháp)` (FR-T120-1).
   - Đúng, và lịch đọc lại có `version = baseVersion + 1`: coi là đã áp dụng, đi tiếp FR-T123-5 bước 5. Bản chụp hoàn tác vẫn là lịch trước khi áp dụng, `after` là lịch đọc lại.
   - Đúng, nhưng `version` lớn hơn `baseVersion + 1`: máy khác đã lưu sau lần áp dụng. Báo "Đã đổi lịch: sắp lại điểm dừng" **không** kèm Hoàn tác, vì gửi bản chụp với `version` mới hơn sẽ ghi đè phần máy kia vừa sửa (§2.10).
   - Sai: đi luật 8.
10. **Một lần lưu một lúc.** Áp dụng và hoàn tác đi qua chốt `_saving` của `SavedItineraryController`, dùng chung với mọi lần ghi lịch thật (TASK-120 §6 luật 8).
11. **Không log** tên nơi, giờ hay toạ độ (rule 04).

## 7. Xử lý lỗi

Mã lỗi và câu theo `itinerary-api.md` v0.13 §4.1. App hiện `messageVi` máy chủ trả. Vắng thì dùng chuỗi ở cột UX.

| error_code | HTTP | messageVi (contract §4.1) | messageEn | UX |
|---|---|---|---|---|
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | `POST` xem trước hoặc `PUT` áp dụng: §6 luật 8. Hoàn tác: FR-T123-6. Vắng câu thì dùng `L10n.itineraryChangedElsewhere` (TASK-120) |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Snackbar câu này, đóng RD-65. RD-63 gọi `reload()` và hiện khối chưa có lịch (TASK-051) |
| `TRIP_NOT_FOUND` | 404 | (theo `trip-api.md` §4) | | Như dòng trên |
| `COMMON_VALIDATION_FAILED` | 422 | (theo `account-api.md` §4.1) | | `StateView.failure` kèm "Thử lại". App luôn gửi đủ `version` và `goal`, nên gặp mã này là lỗi lập trình |
| `ITINERARY_VALIDATION_FAILED` + fieldError (§2.8) | 422 | Chỉnh sửa chưa hợp lệ. | Invalid itinerary changes. | Khi áp dụng hoặc hoàn tác: snackbar câu của fieldError (vắng thì câu này), gọi `reload()`, giữ RD-65 để người dùng xem trước lại |
| Mất mạng · `5xx` · body lạ | — | `stateOfflineMessage` · `stateErrorMessage` | | Xem trước: `StateView.failure` + "Thử lại". Áp dụng: §6 luật 9. Hoàn tác: FR-T123-6 |
| Chưa đăng nhập | 401 | | | `ApiClient` làm mới token một lần (rule 04). Vẫn hỏng thì về màn đăng nhập như hiện có |

## 8. NFR liên quan

- NFR-13: mọi lần ghi gửi `version`. Áp dụng gửi `baseVersion`, hoàn tác gửi `version` của lần áp dụng.
- Màn chờ không khoá cả app (rule 04). "Huỷ" và nút quay lại luôn bấm được trong lúc chờ `POST`.
- Accessibility (rule 04): công tắc, "Áp dụng", "Hoàn tác", dòng của tấm chọn có vùng chạm ≥ 48dp. Cỡ chữ 130% không vỡ khối so sánh và thẻ ngày. Công tắc có nhãn đọc màn hình "Áp dụng thay đổi ngày {n}". Hai thanh so sánh có nhãn đọc "Hiện tại {n} phút", "Sau khi đổi {n} phút".
- Coverage ≥ 85% cho các file thuộc luồng lịch trình mà phiếu chạm: `itinerary_optimization.dart`, `itinerary_optimize_controller.dart`, `itinerary_save.dart`, `activity_detail_controller.dart`, `remote_itinerary_repository.dart` (DECISIONS 25/10).

## 9. Acceptance Criteria (EARS)

- **AC-01** WHILE lịch đã lưu trên máy chủ còn ít nhất một ngày sau hôm nay (theo `timezone`) và `mismatch.isMismatched = false` THE SYSTEM SHALL hiện "Tối ưu" ở chân RD-63; khi không đủ điều kiện thì không hiện. Chân phương án đang xem không còn nút "Tối ưu".
- **AC-02** WHEN người dùng bấm "Tối ưu" rồi chọn "Sắp lại điểm dừng" THE SYSTEM SHALL gửi đúng một `POST …/itinerary/optimizations` với `version` đang giữ và `goal = less_travel_time`, và trong lúc chờ thì hiện "AI đang so các cách đi", "Lịch trình chỉ đổi khi bạn áp dụng." kèm "Huỷ" (AC-LT-34.1).
- **AC-03** WHEN phản hồi có `outcome = improved` THE SYSTEM SHALL hiện mỗi ngày `changed` một thẻ đang bật, với thứ tự mới, giờ mới, "Trước ở {giờ}" ở nơi dời giờ, và "{trước} còn {sau}"; khối "Thời gian trên đường" có hai thanh "Hiện tại", "Sau khi đổi", số "Bớt {n} phút", dòng "Tiền đi lại: chưa xác định", và nhãn "AI đề xuất" (AC-LT-34.2).
- **AC-04** WHEN người dùng tắt hoặc bật một thẻ THE SYSTEM SHALL tính lại "Sau khi đổi" và số lớn ngay; khi mọi thẻ tắt thì ghi "Không đổi" và khoá "Áp dụng" (AC-LT-34.3).
- **AC-05** WHEN người dùng bấm "Áp dụng" mà ngày theo `timezone` chưa đổi THE SYSTEM SHALL gửi `PUT …/activities` với `version = baseVersion`, đủ mọi ngày, giờ mới chỉ ở các ngày đang bật, không có `isManuallyEdited`; xong thì về RD-63 ở ngày đầu tiên được áp dụng và báo "Đã đổi lịch: sắp lại điểm dừng" kèm "Hoàn tác" (AC-LT-34.4).
- **AC-06** WHEN người dùng bấm "Hoàn tác" trong 5 giây sau khi áp dụng THE SYSTEM SHALL gửi `PUT` với giờ và `isManuallyEdited` của từng hoạt động như trước khi áp dụng, `version` là `version` trong phản hồi của lần áp dụng; nếu gặp `409` thì tải lịch mới, báo xung đột và không gửi lại. IF lần áp dụng chỉ được xác nhận sau khi thử lại, và lịch đọc lại có `version` lớn hơn `baseVersion + 1` THEN THE SYSTEM SHALL báo đã đổi lịch mà không kèm "Hoàn tác" (§6 luật 9).
- **AC-07** WHEN phản hồi có `outcome` là `no_improvement`, `insufficient_data` hoặc `no_days_left` THE SYSTEM SHALL không có "Áp dụng", hiện câu của trạng thái đó (§4) kèm lý do theo ngày (§6 luật 5) và "Chọn mục tiêu khác" (AC-LT-34.5, R-05.7).
- **AC-08** IF "hôm nay" theo `timezone` đã khác ngày lúc xem trước THEN THE SYSTEM SHALL không gửi `PUT`, gọi lại `POST …/optimizations`, thay kết quả và báo "Kết quả vừa được tính lại theo ngày hôm nay." (AC-LT-34.6, §2.10).
- **AC-09** IF `POST` hoặc `PUT` áp dụng trả `409 ITINERARY_VERSION_CONFLICT` THEN THE SYSTEM SHALL không ghi đè, đọc lại lịch, báo `messageVi`, và chỉ tính lại đề xuất khi lịch đọc lại có `version` mới hơn (không thì hiện trạng thái lỗi có "Thử lại"); IF mất mạng hoặc `5xx` THEN THE SYSTEM SHALL hiện trạng thái lỗi hoặc mất mạng có "Thử lại" (AC-LT-25.7, rule 04).
- **AC-10** WHEN người dùng chọn "Huỷ" hoặc quay lại trước khi áp dụng THE SYSTEM SHALL về màn trước và không gửi `PUT`; lịch giữ nguyên.

## 10. Test Cases

Smoke path: TEST_PLAN chưa có SP cho tối ưu (§11 Q3). TC-12 là ca staging thay cho smoke. Phiếu không gọi nhà cung cấp AI (§2.10, CR-010: tính bằng code), nên không có eval case (rule 07).

| ID | Lớp | Mô tả | Kỳ vọng | Map |
|---|---|---|---|---|
| TC-01 | unit, `test/features/itinerary/data/remote_itinerary_repository_test.dart` (adapter HTTP giả trong `test/`) | `preview(tripId, 5)` với phản hồi mẫu của §2.10 (ngày 1 `skipped not_upcoming`, ngày 2 `changed` 60 còn 35, ngày 3 `unchanged` 35) | Đúng một `POST /api/app/v1/itinerary/trips/{tripId}/itinerary/optimizations`, thân `{"version":5,"goal":"less_travel_time"}`, không có header `Idempotency-Key`. `Ok(ItineraryOptimization)` có `baseVersion 5`, `outcome improved`, 3 ngày, ngày 2 có 3 hoạt động, `previousStartTime` của `a2003` là `13:40` | AC-02, FR-T123-2 |
| TC-02 | unit, cùng file | (a) `outcome: "faster"` · (b) `days[].status` lạ · (c) `409 ITINERARY_VERSION_CONFLICT` · (d) `404 ITINERARY_NOT_FOUND` · (e) mất mạng · (f) `GET` có `isManuallyEdited: true`, `timezone: "Asia/Ho_Chi_Minh"`, `mismatch.isMismatched: true` · (g) `GET` thiếu cả ba field | (a), (b) `ServerFailure` · (c), (d) `ApiFailure` đúng `code` · (e) `OfflineFailure` · (f) entity mang đúng ba giá trị · (g) `false`, `null`, `false` | FR-T123-1, FR-T123-2 |
| TC-03 | unit, `test/features/itinerary/domain/itinerary_optimization_test.dart` | Kết quả của TC-01. (a) Mọi thẻ bật · (b) tắt ngày 2 · (c) ngày 1 `changed` 60→35, ngày 2 `changed` 50→40, ngày 3 `unchanged` 35; tắt ngày 1 | (a) Hiện tại 95, Sau khi đổi 70, "Bớt 25 phút", "Áp dụng" mở · (b) 95, 95, "Không đổi", "Áp dụng" khoá · (c) Hiện tại 145, Sau khi đổi 135, "Bớt 10 phút" | AC-03, AC-04 |
| TC-04 | unit, cùng file | Lịch v5 có ba ngày như TC-01. Ở ngày 2, `a2001` có `isManuallyEdited: true` (vì thế `isHeld: true`, khớp mẫu §2.10), `a2002` và `a2003` có `false`. Ngày 1 có một hoạt động `isManuallyEdited: true`, ngày 3 có một hoạt động `false`. Dựng thân áp dụng khi ngày 2 bật, rồi khi ngày 2 tắt. Dựng thân hoàn tác với phản hồi áp dụng v6 | Áp dụng, ngày 2 bật: `version 5`, đủ 3 ngày, `a2003` `10:15–11:15`, `a2002` `13:30–15:00`, `a2001` giữ `08:30–10:00`, ngày 1 và 3 giữ giờ cũ, không có key `isManuallyEdited` ở bất kỳ dòng nào. Ngày 2 tắt: mọi giờ như lịch v5. Hoàn tác: `version 6`, giờ như v5. `isManuallyEdited`: `a2001` `true`, `a2002` `false`, `a2003` `false`, ngày 1 `true`, ngày 3 `false` | AC-05, AC-06, FR-T123-6 |
| TC-05 | unit, cùng file | Hôm nay theo `timezone`: (a) `Asia/Ho_Chi_Minh`, giờ máy `2026-12-01T17:30Z` · (b) `timezone` vắng, ngày trên máy là 1/12 lúc xem trước và lúc áp dụng · (c) xem trước lúc `2026-12-01T16:59Z`, áp dụng lúc `2026-12-01T17:01Z`, `Asia/Ho_Chi_Minh` | (a) Ngày 2/12 · (b) lối vào và bước kiểm ngày đều dùng ngày trên máy, bước kiểm ngày trả "chưa đổi" · (c) "đã đổi ngày" (nửa đêm giờ Việt Nam là 17:00Z) | §6 luật 2, AC-08 |
| TC-06 | unit, `test/features/itinerary/state/itinerary_optimize_controller_test.dart` (repository giả trong `test/`) | (a) Áp dụng thành công · (b) áp dụng khi đã qua nửa đêm · (c) `PUT` áp dụng `409` · (d) mất mạng, "Thử lại" gặp `409`, đọc lại thấy giờ mới · (e) như (d) nhưng đọc lại chưa thấy · (f) `save` trả `null` · (g) như (d), nhưng lịch đọc lại có `version 7` (`baseVersion` là 5) · (h) mất mạng, rồi qua nửa đêm mới chạm "Thử lại" · (i) `POST` xem trước trả `409`, `reload()` lỗi mạng · (j) `POST` xem trước trả `409`, `reload()` trả v6 | (a) Một `saveActivities`, state "đã áp dụng" mang ngày đầu được áp dụng và `undoToken` · (b) không có `saveActivities`, có `preview` lần hai · (c) có `load`, rồi `preview` lần hai · (d) lịch đọc lại có `version 6`: coi là đã áp dụng, không báo xung đột, có `undoToken` · (e) đi nhánh xung đột · (f) không đổi state, gọi lại được · (g) coi là đã áp dụng, `undoToken` là `null` · (h) không có `saveActivities` thứ hai, có `preview` lần hai gửi `version 5`; nếu `preview` này gặp `409` thì đi §6 luật 8 · (i) đúng một `preview`, state lỗi có "Thử lại" · (j) đúng hai `preview`, lần hai gửi `version 6` | AC-05, AC-06, AC-08, AC-09, §6 luật 8, 9 |
| TC-07 | unit, cùng file (đi qua `itineraryEditorProvider` của TASK-120) | Hoàn tác: (a) trong 5 giây · (b) sau 5 giây · (c) gọi lần hai · (d) `PUT` hoàn tác `409` · (e) hoàn tác mất mạng | (a) Một `saveActivities` mang thân của TC-04 · (b), (c) không gửi gì · (d) có `load` ngay, không gửi lần hai, snackbar `messageVi` không có nút "Tải lại" · (e) báo mất mạng, có `load`, không có "Thử lại" | AC-06, FR-T123-6 |
| TC-08 | widget, `test/features/itinerary/presentation/optimize_screen_test.dart` | Dựng RD-65 với kết quả TC-01: (a) đang chờ `POST` · (b) kết quả · (c) tắt ngày 2 · (d) chạm "Huỷ" lúc đang chờ | (a) "AI đang so các cách đi", "Lịch trình chỉ đổi khi bạn áp dụng.", nút "Huỷ" · (b) thanh trên ghi "Sắp lại điểm dừng", một thẻ ngày 2, "60 phút còn 35 phút", "Trước ở 13:40", "Trước ở 10:20", không có "Trước ở 08:30", "Bớt 25 phút", "Tiền đi lại: chưa xác định", "AI đề xuất", "Số liệu là ước tính.", không có thanh tab · (c) thẻ mờ, "Không đổi", "Áp dụng" khoá · (d) về màn trước, repository không nhận `saveActivities` | AC-02, AC-03, AC-04, AC-10 |
| TC-09 | widget, cùng file | (a) `no_improvement` có ngày 3 `skipped route_data_missing` · (b) `insufficient_data` (ngày 2, 3 thiếu) · (c) `no_days_left` · (d) `improved` có ngày `intercity_travel_day` · (e) lỗi `5xx` · (f) mất mạng | (a) "Chưa tìm được thứ tự tốt hơn", "Lịch trình của bạn giữ nguyên.", câu ngày 3 "… chưa đủ dữ liệu đường đi nên giữ nguyên.", nút "Chọn mục tiêu khác", không có "Áp dụng" · (b) "Chưa đủ dữ liệu để so sánh", "Ngày 2 chưa đủ dữ liệu đường đi.", "Ngày 3 chưa đủ dữ liệu đường đi." · (c) "Không còn ngày nào để tối ưu" · (d) câu "… có chuyến đi lại đã đặt giờ nên giữ nguyên." · (e), (f) `StateView.failure` có "Thử lại", chạm thì `preview` lần hai | AC-07, AC-09, rule 04 (4 trạng thái) |
| TC-10 | widget, `test/features/itinerary/presentation/itinerary_server_screen_test.dart` | RD-63 lịch thật: (a) còn ngày sau hôm nay, không lệch · (b) mọi ngày đã qua · (c) `isMismatched: true` · (d) phương án đang xem (chưa lưu) · (e) ngày cuối của chuyến là hôm nay | (a) Có "Tối ưu"; chạm thì tấm có đúng một dòng "Sắp lại điểm dừng", không có "Gần hơn", "Rẻ hơn" · (b), (c), (d), (e) không có nút "Tối ưu" | AC-01, FR-T123-3 |
| TC-11 | widget, cùng file | (a) RD-63 → Tối ưu → Áp dụng (ngày 2) · (b) như (a) rồi chạm "Hoàn tác" · (c) như (a), để snackbar hết giờ · (d) RD-65 trả `OptimizeApplied` có `undoToken: null` · (e) RD-65 đóng 2 giây sau khi lưu xong | (a) Về RD-63 đang ở ngày 2, giờ mới hiện ra, snackbar "Đã đổi lịch: sắp lại điểm dừng" + "Hoàn tác" · (b) giờ cũ hiện lại, chỉ một `saveActivities` hoàn tác · (c) không có `saveActivities` thứ hai · (d) snackbar "Đã đổi lịch: sắp lại điểm dừng" không có "Hoàn tác" · (e) snackbar đóng sau khoảng 3 giây, đúng lúc token hết hạn | AC-05, AC-06 |
| TC-12 | staging, `test/staging/itinerary_optimize_staging_test.dart` (`--dart-define-from-file=config/staging.json`; cần `STAGING_ID_TOKEN`, `STAGING_EDIT_TRIP_ID`; không có thì bỏ qua) | Chuyến thử có lịch. (a) `POST` với `version` đang giữ · (b) `POST` với `version` cũ · (c) `goal: "cheaper"` · (d) nếu (a) là `improved`: `PUT` áp dụng ngày đầu `changed`, rồi `PUT` hoàn tác. Trước lần `PUT` đầu, ca đăng ký `addTearDown` để gửi lại bản chụp. Nhờ vậy lịch trở lại như cũ cả khi ca hỏng giữa chừng (như TASK-032 TC-28) | (a) `200`, `baseVersion` bằng `version` gửi, `outcome` thuộc bốn giá trị, `days` đủ mọi ngày của lịch · (b) `409 ITINERARY_VERSION_CONFLICT` · (c) `422` · (d) áp dụng `200`, `version` tăng 1, nơi đổi giờ có `isManuallyEdited: true`; hoàn tác `200`, giờ và `isManuallyEdited` như trước | AC-02, AC-05, AC-06, AC-09 |

## 11. Giả định & Câu hỏi mở

**A. Sang chốt 27/12** (ledger `docs/progress/journal/2026-12-27-task-123-toi-uu-lich-trinh.md`)
- **A1** Tấm chọn chỉ có "Sắp lại điểm dừng". Ẩn "Gần hơn", "Rẻ hơn" và tab "Ít tiền đi lại". Snackbar ghi "Đã đổi lịch: sắp lại điểm dừng". Phần staging chưa có được ghi ở `HANDOFF-backend-lich-trinh-rd.md` mục E và dòng BLOCKERS B-25.
- **A2** Khối so sánh ghi "Tiền đi lại: chưa xác định". Câu này không khẳng định tiền đi lại giảm (§2.10). AC-LT-34.2 chỉ phủ phần phút.
- **A3** Bỏ "Tối ưu" ở chân phương án đang xem, thêm vào chân lịch đã lưu. Nút ẩn khi không còn ngày phía trước hoặc lịch đang lệch.
- **A4** Làm sau khi TASK-120 merge (Dependencies).

**B. Còn mở** (mỗi câu có đề xuất. Sang không đổi thì phiếu làm theo đề xuất)
- **Q1** Câu lý do ngày bỏ qua. Design chỉ có hai lý do: "có chuyến đi lại đã đặt giờ" và "chưa đủ dữ liệu đường đi". Contract có ba: `not_upcoming`, `intercity_travel_day`, `route_data_missing`. Đề xuất: `intercity_travel_day` dùng câu "có chuyến đi lại đã đặt giờ", còn `not_upcoming` không có câu (§6 luật 5). Đây là suy luận, chưa đo.
- **Q2** Câu "Kết quả vừa được tính lại theo ngày hôm nay." không có trong page spec. Câu này cần cho AC-08 (§2.10 bắt gọi lại). Đề xuất giữ câu này. Nếu Sang muốn câu khác thì sửa ở `strings.dart`, không đổi luồng.
- **Q3** TEST_PLAN chưa có smoke path cho tối ưu. Đề xuất: khi sửa TEST_PLAN thì thêm SP "Tối ưu lịch đã lưu: xem trước, tắt một ngày, áp dụng, hoàn tác", map vào TC-11, TC-12. Phiếu này không sửa TEST_PLAN.
- **Q4** "Chọn mục tiêu khác" ở RD-65g mở lại tấm, nhưng tấm lúc này chỉ có một mục tiêu. Đề xuất giữ đúng chữ của design, để không phải đổi lại khi "Gần hơn", "Rẻ hơn" có trên staging.

**C. Mang theo**
- **R-07.4: Người xem không có nút sửa.** Phiếu này chưa làm, vì vai trò thành viên còn vướng B-11. Khi B-11 có nơi dùng chung, RD-63 ẩn "Tối ưu" với Người xem. §2.10 v0.13 chưa ghi `403`. Máy chủ từ chối thì đi dòng lỗi chung ở §7.
- **Bản nháp `docs/rd-spec/api-contracts/optimize.md` v0.2-draft** (ba mục tiêu, `202` + `optimizationId`, `OPTIMIZE_TIMEOUT`) vênh với staging. Phiếu theo §2.10 đã ký và theo staging. Phần còn thiếu nằm ở handoff mục E.
- **"AI đang so các cách đi"** (AC-LT-34.1): §2.10 không gọi nhà cung cấp AI. App vẫn ghi câu này và nhãn "AI đề xuất" như CR-010 đã quyết. Data safety không đổi.
- **B-16:** `fake_itinerary_repository.dart` vẫn ở `lib/`. Phiếu không cài `ItineraryOptimizeRepository` cho bản giả. Chuyến cục bộ (`serverBacked = false`) không có nút "Tối ưu".

## 12. Files to Create/Modify

- `lib/features/itinerary/domain/itinerary.dart` — sửa
- `lib/features/itinerary/domain/itinerary_optimization.dart` — tạo mới
- `lib/features/itinerary/domain/itinerary_save.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.freezed.dart` — sửa
- `lib/features/itinerary/data/dto/itinerary_dto.g.dart` — sửa
- `lib/features/itinerary/data/itinerary_api.dart` — sửa
- `lib/features/itinerary/data/itinerary_mapper.dart` — sửa
- `lib/features/itinerary/data/remote_itinerary_repository.dart` — sửa
- `lib/features/itinerary/data/itinerary_repository_provider.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/features/itinerary/state/itinerary_optimize_controller.dart` — tạo mới
- `lib/features/itinerary/state/activity_detail_controller.dart` — sửa
- `lib/features/itinerary/presentation/optimize_screen.dart` — tạo mới
- `lib/features/itinerary/presentation/day_plan_view.dart` — sửa
- `lib/features/itinerary/presentation/itinerary_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/itinerary/domain/itinerary_optimization_test.dart` — tạo mới
- `test/features/itinerary/data/remote_itinerary_repository_test.dart` — sửa
- `test/features/itinerary/state/itinerary_optimize_controller_test.dart` — tạo mới
- `test/features/itinerary/presentation/optimize_screen_test.dart` — tạo mới
- `test/features/itinerary/presentation/itinerary_server_screen_test.dart` — sửa
- `test/staging/itinerary_optimize_staging_test.dart` — tạo mới
- `docs/progress/journal/2026-12-27-task-123-toi-uu-lich-trinh.md` — sửa
