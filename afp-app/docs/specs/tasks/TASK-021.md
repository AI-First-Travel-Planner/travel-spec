# TASK-021: RD-61 — Lượt AI lên lịch thật qua plan-jobs + `core/jobs/job_poller.dart`

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-021-luong-ai (1/4) — **TASK-021 lượt AI (`POST plan-jobs`, hỏi trạng thái)** → TASK-022 so sánh, báo, chọn phương án (`GET …/options`, `POST …/report`, `POST …/itinerary/selection`) → TASK-023 xem lịch từng ngày (`GET …/itinerary`) → TASK-024 sửa lịch (`PUT …/activities`, `PATCH …/activities/{id}`). Ba phiếu sau chưa viết
**Dependencies**: TASK-025 (blocks, đã xong) — RD-31 tạo chuyến bằng `POST /trip/trips` rồi mở `PlanningScreen(serverTripId: …)`; phiếu này dùng `serverTripId` để tạo lượt · TASK-026 (file) — cùng thêm hằng vào `lib/core/l10n/strings.dart`, cùng thêm override vào `lib/core/di/data_overrides.dart` và `test/core/di/data_overrides_test.dart`; phiếu nào làm sau thì rebase · TASK-015, TASK-016 (file) — cùng sửa `lib/app/app_state.dart` (phiếu này chỉ thêm field vào `PlanningJob`), cùng `strings.dart`; làm tuần tự · `itinerary-api.md` v0.11 §1.1, §2.1, §2.2, §3.1, §4 (contract, đã ký; staging có hai route, gọi không token trả 401) — test repository dựng `ApiClient` giả như `remote_trip_create_repository_test.dart`
**Parallel**: no — `TASKS_DIR=<worktree spec>/afp-app/docs/specs/tasks task-collision.sh "Must còn lại" TASK-021` (22/12) ra: `lib/core/di/data_overrides.dart` trùng TASK-004, TASK-014, TASK-016, TASK-019, TASK-020, TASK-025, TASK-026 · `lib/core/l10n/strings.dart` trùng TASK-012, TASK-015, TASK-016, TASK-025, TASK-026 · `test/core/di/data_overrides_test.dart` trùng TASK-019, TASK-020, TASK-025, TASK-026 · `lib/app/app_state.dart` trùng TASK-015, TASK-016 · `lib/features/itinerary_options/presentation/planning_screen.dart`, `test/features/itinerary_options/planning_screen_server_trip_test.dart`, `test/features/trip_create/trip_info_create_remote_test.dart` trùng TASK-025 (đã xong). Mỗi phiếu thêm hằng, override hoặc field riêng, rebase là xong. Không chạy song song với TASK-026, TASK-015, TASK-016
**Trạng thái**: Task-review PASS (lần 3, 22/12). Đủ điều kiện `/implement-task`. Sang chốt §11 ngày 22/12: duyệt A1–A5 (A1 là Type B, treo hard rule #3); Q1 (a) không có nút huỷ; Q2, Q3 (a), Q4 (a), Q5–Q9 theo đề xuất (ledger `docs/progress/journal/2026-12-22-task-021-luot-ai.md`). Sửa sau review mã 22/12 (PR app #37), Sang chốt: FR-T021-1 và TC-03 (hết giờ qua `onTimeout`), FR-T021-3, AC-11, thêm AC-13 và TC-24 ("Lên lịch lại" gửi lượt mới). 23/12: TASK-082 dựng lại hình RD-61 và thay hai điểm của phiếu này theo Type B Sang chốt: tự mở RD-62 sau 2,6 giây (thay 1,8 giây ở FR-T021-4, TC-12) và bỏ nút chữ "Thu nhỏ", "Xem N phương án" (test tìm theo tooltip, nhãn đọc màn hình). · 25/12: hình, chữ và thời gian tự mở của RD-61 theo TASK-082 (bản 25/12); logic lượt ở phiếu này giữ nguyên.

## 1. Mục đích & Phạm vi

Màn chờ AI (RD-61) hiện chạy lượt giả: chờ 2 giây rồi lấy phương án từ `MockPlanner`. Từ TASK-025, chuyến tạo ở RD-31 đã có trên máy chủ nhưng chưa có lượt AI nào. Phiếu này cho chuyến đó một lượt AI thật:

- Mở RD-61 với `serverTripId` thì gửi `POST /planner/trips/{tripId}/plan-jobs`, nhận `202` kèm lượt.
- Hỏi `GET /planner/plan-jobs/{jobId}` 2 giây một lần qua bộ hỏi dùng chung `lib/core/jobs/job_poller.dart`, tới khi lượt xong, lỗi hoặc bị huỷ.
- Màn chờ hiện đúng trạng thái lượt: đang chạy, xong (theo `optionCount` thật), lỗi (câu của máy chủ, "Thử lại", "Về Trang chủ"), mất mạng.
- Thu nhỏ thì AI vẫn chạy, app vẫn hỏi; xong hoặc lỗi khi người dùng ở màn khác thì báo bằng snackbar và đổi dòng chuyến ở Trang chủ.

**Ngoài phạm vi:**
- Đọc phương án thật, báo, chọn (TASK-022). Khi lượt xong, nút mở RD-62 vẫn mở `OptionsScreen` với phương án giả, cắt theo `optionCount` (§11 Q3).
- Huỷ lượt: contract đã gỡ endpoint (DX-03), design RD-61 không có nút huỷ. PRD còn AC-AI-19.6 (§11 Q1).
- Mở lại lượt sau khi tắt app, hoặc từ dòng chuyến ở RD-11, bằng `Trip.planning.jobId` (AC-AI-19.1 vế sau, AC-F14.8). Cần sửa DTO danh sách chuyến ở `core/shared/trip_list` và RD-11; vượt trần file nếu gộp (§11 Q5).
- Theo `details.activeJobId` khi `409 PLANNER_JOB_ALREADY_RUNNING`: `ApiFailure` chưa mang field này (§11 Q6).
- Hỏi số người trước khi lên lịch (RD-31m, AC-AI-16.7), hạn mức lượt mỗi ngày (AC-AI-16.6, RD-01u) (§11 Q7, Q8).
- Luồng Trang chủ (câu kể, thẻ ý tưởng) và mở lại lượt giả: chưa có chuyến trên máy chủ, giữ lượt giả như cũ.
- Đổi hình màn chờ (cảnh trời, La Cà, ba thẻ xoè): giữ giao diện hiện có, chỉ đổi nguồn dữ liệu và trạng thái.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | FR-AI-19 (F-19, `PRD.md:341`): AC-AI-19.1 (vế `202` + hỏi 2 giây), 19.2 (không phần trăm, "Thường mất dưới một phút"), 19.3 (thu nhỏ, AI chạy tiếp), 19.4 (xong khi còn ở màn: "Lịch trình đã sẵn sàng", tự mở RD-62), 19.5 (xong khi ở màn khác: không tự mở, có báo), 19.7 (lỗi: "Chưa lên được lịch trình", Thử lại, Về Trang chủ), 19.8 (lỗi khi đã thu nhỏ: dòng chuyến đổi, có báo), 19.9 (Thử lại dùng lượt mới), 19.10, 19.11 (lượt bị bỏ khi chuyến đổi hoặc bị xoá). R-03.3 → R-03.7. NFR-09 (`PRD.md:1247`). Thực thể "Lượt lên lịch" (`PRD.md:1270`) |
| USERFLOW v1.1 | UF-03 nhánh `run → w61 → b61 / f61 / g61 / c61` (`USERFLOW.md:151–159`), R-03.3 → R-03.7 (`USERFLOW.md:177–181`) |
| Feature gốc | F-GD1-14 AC-F14.1, F14.4, F14.6 (theo `itinerary-api.md` §1, §2.1, §2.2) |
| NFR | Rule 02 (job `202` + hỏi 2 giây, ADR-E03 Decision 5) · rule 04 (màn chờ có tiến trình, không khoá cả app; `Idempotency-Key`, thử lại giữ key; lỗi về `Failure`; 4 trạng thái; không log token) |
| Design | `specs/afp-design/app/pages/rd-61-ai-dang-len-lich-trinh.md`: "Đi vào và đi ra", "Bố cục" (khối chữ, chân màn, khi xong), bảng Trạng thái sau `0cdd967` (thêm dòng "Thất bại khi ở màn khác", "`optionCount` trống"; đang lên lịch, thu nhỏ, xong khi đang xem, xong khi ở màn khác, thất bại, bị huỷ, chuyến bị xoá, `429`, mất mạng), "Dữ liệu hiển thị", "Ghi chú" (số phương án theo `optionCount`, không có nút huỷ). Export `rd-61-ai-dang-len-lich-trinh.png`, `@states.png` (khung RD-61, 61b, 61c). `MASTER.md` §6 (trạng thái chung) |
| Contract | `specs/afp-ecosystem/api-contracts/itinerary-api.md` v0.11 §1.1 (vòng đời), §2.1, §2.2, §2.3 (đã gỡ), §3.1 `PlanJob`, §4.1, §4.2; `_conventions.md` §3, §6; mã chung `account-api.md` §4.1; `registry.md` dòng 35, 36 |
| Consumer | `afp-app` (contract chỉ có một consumer) |
| Kiến trúc | TASK-002 (`ApiClient.post` bắt buộc `idempotencyKey`, `generateUuidV7()`, `Failure`), TASK-019/TASK-025 (khuôn `remote_*` + một dòng `data_overrides.dart`). `_MASTER-PLAN.md:32` đặt chỗ `core/jobs/job_poller.dart` |
| Kế hoạch | `docs/progress/journal/2026-12-21-ke-hoach-noi-backend.md` mục A dòng 3; mục C dòng "Huỷ job AI" |
| Ledger | `docs/progress/journal/2026-12-22-task-020-tao-chuyen.md` (ghi vết n2: chạm "Lên lịch với AI" lần nữa tạo chuyến thứ hai) |
| Chain | TASK-021: lượt AI, bộ hỏi, trạng thái màn chờ. TASK-022: phương án thật ở RD-62, báo, chọn. TASK-023: xem lịch đã lưu. TASK-024: sửa lịch |

## 3. Yêu cầu chức năng

- **FR-T021-1 — Bộ hỏi dùng chung `JobPoller`.** `lib/core/jobs/job_poller.dart`, không biết gì về planner:
  - Nhận hàm hỏi `Future<Result<T>> Function()`, hàm `bool isTerminal(T)`, khoảng `interval` mặc định 2 giây, `deadline` tuỳ chọn.
  - Hỏi lần đầu sau `interval`. Lần sau chỉ hẹn khi lần trước đã có kết quả: không gửi chồng request.
  - Phát ra từng kết quả (`Ok` hoặc `Err`). Dừng khi gặp giá trị terminal, khi gọi `stop()`, hoặc khi `Err` thuộc nhóm dừng (do bên gọi truyền, vd `UnauthenticatedFailure`).
  - `Err` mạng (`OfflineFailure`, `NetworkFailure`) và 5xx không dừng: vẫn hỏi tiếp theo nhịp 2 giây. `pollNow()` hỏi ngay, bỏ hẹn cũ.
  - Quá `deadline` mà chưa terminal thì dừng và gọi callback `onTimeout` (tuỳ chọn, bên gọi truyền vào), không phát `Err`. Lý do: `Failure` là sealed, thêm kiểu hết giờ sẽ vỡ các `switch` đang có (Sang chốt 22/12).
  - Bộ hẹn giờ và đồng hồ tiêm được qua tham số hàm dựng (mặc định `Timer` và `DateTime.now` của Dart). Test dùng bản giả tự viết trong file test (đẩy giờ bằng tay), hoặc `testWidgets` + `tester.pump(Duration)`. Không dùng `fake_async` (không export qua `flutter_test`, import thẳng dính lint `depend_on_referenced_packages`), không thêm package (hard rule #5).
- **FR-T021-2 — Client, DTO, repository planner.** `PlannerApi` (paths gom ở `PlannerApiPaths`) gọi:
  - `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` qua `ApiClient.post`, body `{}`, `idempotencyKey` bắt buộc.
  - `GET /api/app/v1/planner/plan-jobs/{jobId}` qua `ApiClient.get`.
  - DTO `freezed` `PlanJobDto` chỉ đọc field §3.1. `status`, `stage`, `kind`, `cancelReason` giữ chuỗi; domain đổi sang enum, giá trị lạ thành `unknown` (contract: `stage` lạ thì hiện chung "đang tạo"). `failure` đọc `code`, `messageVi`, `messageEn`.
  - `PlannerRepository.start(String tripId, {required String idempotencyKey})` và `PlannerRepository.get(String jobId)` → `Result<PlanJob>`. `RemotePlannerRepository` hiện thực; mọi lỗi về `Failure`.
- **FR-T021-3 — Bộ điều khiển lượt `PlanJobController`.** Riverpod `Notifier` không `autoDispose`, sống tới khi lượt kết thúc dù màn chờ đã đóng (§11 Q9). `plannerRepositoryProvider` khai trong cùng file `plan_job_controller.dart`, mặc định ném `UnimplementedError`, gắn ở `data_overrides.dart` (khuôn `tripCreateRepositoryProvider` ở `trip_submit_controller.dart:13`). Trạng thái: `starting | running(PlanJob) | succeeded(PlanJob) | failed(PlanJob) | cancelled(PlanJob) | startFailed(Failure) | lost(Failure)`, kèm cờ `offline` khi đang hỏi mà mất mạng.
  - `start(tripId)`: sinh `Idempotency-Key` bằng `generateUuidV7()`, gửi `POST`. Lỗi mạng, 5xx, `409 COMMON_IDEMPOTENCY_IN_PROGRESS` thì "Thử lại" gửi lại **cùng key**.
  - `202` thì chạy `JobPoller` với `jobId`, `deadline` theo §11 A2.
  - `attach(PlanningJob job)`: gắn vào lượt thật đã có (mở lại từ Trang chủ, FR-T021-4, FR-T021-6) khi controller chưa giữ `jobId` đó: đặt `jobId` = `job.jobId`, lượt đang chạy thì chạy `JobPoller` chỉ bằng `GET`, lượt `failed` thì chuyển sang `failed`, **không `POST`**. Controller đang giữ đúng `jobId` thì không làm gì, trừ một ngoại lệ: lượt đó đã `succeeded` và RD-62 đặt lại lượt để "Lên lịch lại" (`done = false`) thì gửi lượt mới bằng `start(serverTripId)`, key mới (AC-13, Sang chốt 22/12; không gửi thì `AppState.running` kẹt ở đang lên lịch). Q5 dùng lại hàm này.
  - `retryAfterFailure()` (lượt `failed`): lượt mới, **key mới** (AC-AI-19.9).
  - `pollNow()`: nút "Thử lại" khi mất mạng hoặc hết giờ phía app; hỏi tiếp **cùng `jobId`**, không tạo lượt mới.
  - Hết giờ phía app (`onTimeout` của `JobPoller`): giữ trạng thái `running` kèm cờ `timedOut`; RD-61 hiện lỗi hết giờ (TC-22 a).
  - Ghi trạng thái vào `AppState`: đang chạy thì `running` = lượt này (giữ chặn lượt thứ hai ở RD-31 và RD-01, AC-AI-16.5); `succeeded` thì chuyển sang `results`; `failed` thì giữ ở `running` với cờ lỗi nhưng `isPlanning` = `false`; `cancelled`, `404`, `401` thì xoá khỏi `running`.
  - Đăng xuất: controller không `autoDispose` nên không tự huỷ khi đăng xuất, và phiếu không sửa `app.dart` để `invalidate`. Cách dừng đã chọn: lần hỏi sau khi đăng xuất gặp `401` (hoặc `404` với tài khoản khác) thì `JobPoller` dừng (`UnauthenticatedFailure` thuộc nhóm dừng), controller về trạng thái rảnh, xoá `running`, không báo gì.
- **FR-T021-4 — RD-61 theo lượt thật.** `PlanningScreen` đi đường lượt thật khi `serverTripId != null` **hoặc** `existingJob?.serverTripId != null`:
  - Không chạy bộ hẹn 2 giây, không gọi `MockPlanner` cho màn chờ.
  - Mở từ RD-31 (`serverTripId`, chưa có lượt của chuyến đó): gọi `PlanJobController.start(serverTripId)`.
  - Mở lại (`existingJob` là lượt thật, hoặc controller đang giữ lượt của đúng chuyến): gắn vào lượt đó bằng `attach` (FR-T021-3), **không `POST`**; lượt đang chạy thì hiện màn chờ, lượt `failed` thì hiện trạng thái lỗi.
  - Hiện trạng thái theo §4. Chữ đang chạy giữ bốn câu cố định, không theo `stage`, không phần trăm (AC-AI-19.2).
  - `succeeded` khi còn ở màn: tiêu đề "Lịch trình đã sẵn sàng", câu và nút theo `optionCount` (1–3), tự mở RD-62 bằng `pushReplacement` sau 1,8 giây (AC-AI-19.4). Design ghi "khoảng 2,6 giây"; phiếu giữ 1,8 giây của màn hiện có là lệch có chủ ý, vì không đổi hình màn chờ (§1, ngoài phạm vi), đổi số là việc của phiếu dựng lại hình RD-61. RD-62 nhận phương án giả cắt còn `optionCount` (§11 Q3).
  - Cả `serverTripId` và `existingJob?.serverTripId` đều `null`: giữ nguyên lượt giả cũ.
- **FR-T021-5 — Thu nhỏ và báo khi ở màn khác.**
  - Lượt thật: nút thu nhỏ và nút quay lại của hệ thống (`PopScope`) đều về màn gốc (`popUntil(isFirst)`), kèm snackbar "AI vẫn đang lên lịch trình, xong sẽ báo" (design, khung RD-61b). RD-31 rời khỏi đường quay lại, nên không chạm lại "Lên lịch với AI" để tạo chuyến thứ hai (§11 Q4).
  - Ai báo khi màn chờ đã đóng: `PlanJobController` tự báo, không có widget nào nghe. `PlanningScreen` lấy `ScaffoldMessenger.of(context)` một lần trong `didChangeDependencies` (không lấy trong `initState`: `ScaffoldMessenger.of` gọi `dependOnInheritedWidgetOfExactType`, Flutter cấm gọi trước khi `initState` xong). Route nằm dưới `MaterialApp` có `scaffoldMessengerKey`, nên đây là messenger gốc, sống lâu hơn route. Màn truyền cho controller một hàm báo `void Function(String)` gọi `showSnackBar` trên messenger đó, kèm cờ "đang xem". `dispose` thì gọi `controller.detach()`: tắt cờ "đang xem", giữ hàm báo. Lượt kết thúc khi cờ tắt thì controller gọi hàm báo. Tất cả nằm trong `planning_screen.dart` và `plan_job_controller.dart`, không sửa `app.dart`.
  - Lượt xong khi màn chờ đã đóng: không tự chuyển màn; snackbar "{tên chuyến}: đã có N phương án" (AC-AI-19.5).
  - Lượt lỗi khi màn chờ đã đóng: snackbar "{tên chuyến}: Chưa lên được lịch trình" (§11 A5) (AC-AI-19.8).
  - Lượt `cancelled` (chuyến đổi hoặc bị xoá): không báo, không mở RD-62 (AC-AI-19.10, 19.11).
- **FR-T021-6 — Dòng lượt ở Trang chủ.** `_JobRow` và `HomeScreen._openJob` (`home_screen.dart`):
  - Nhãn: lượt `failed` ghi "Chưa lên được lịch trình" (AC-AI-19.8, AC-CD-40.3). Đang chạy và xong giữ nhãn hiện có ("AI đang lên lịch trình", "Có 3 phương án, chọn một").
  - Chạm dòng lượt thật (`job.serverTripId != null`): `_openJob` xét lượt thật **trước** nhánh `job.trip.idle && !job.trip.hasPlan` hiện mở RD-31 (`idle` = `!hasPlan`, `models.dart:228`, nên chuyến chưa có lịch nào cũng rơi vào nhánh đó). Đang chạy thì mở `PlanningScreen(existingJob: job)`, gắn vào lượt, không `POST` (design: "Bấm dòng để mở lại màn chờ"). `failed` thì mở `PlanningScreen(existingJob: job)` ở trạng thái lỗi. `succeeded` thì mở `OptionsScreen(job: job)`.
  - Lượt giả (`serverTripId == null`): `_openJob` giữ nguyên ba nhánh cũ.
  - Lượt lỗi không chặn lên lịch chuyến khác. Lượt mới bắt đầu thì thay dòng lỗi cũ.

## 4. Giao diện & Trạng thái

Màn: RD-61 (`rd-61-ai-dang-len-lich-trinh.md` + export, khung RD-61, 61b, 61c) và dòng lượt ở Trang chủ RD-01 (khung RD-61b). Không đổi token, không đổi bố cục. Design chưa vẽ khung lỗi, mất mạng, bị huỷ: dùng `StateView`/`AppBanner` sẵn có theo `MASTER.md` §6 trong vùng giữa màn, giữ khối chữ trên.

| Trạng thái | Khi nào | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải (đang gửi) | `starting` | Như "Đang lên lịch": khối chữ, quả cầu quay, bốn câu, chân màn | Thu nhỏ |
| Đang lên lịch | `queued`, `running` | Như hiện nay: "AI đang lên lịch trình", tên điểm đến, "{N} ngày, {N} người", bốn câu, "Thường mất dưới một phút", "Bạn cứ dùng app, xong mình báo" | Thu nhỏ |
| Xong khi đang xem | `succeeded` | "Lịch trình đã sẵn sàng", câu "Mình có {N} phương án cho bạn!", nút "Xem {N} phương án"; tự mở RD-62 sau 1,8 giây | Nút mở RD-62 ngay |
| Lỗi lượt | `failed` | Tiêu đề "Chưa lên được lịch trình", dòng dưới là `failure.messageVi` (`messageEn` khi `messageVi` trống; cả hai trống thì câu chung §6) | "Thử lại" (lượt mới) · "Về Trang chủ" |
| Lỗi khi gửi | `startFailed`: 5xx, body lạ, `COMMON_IDEMPOTENCY_IN_PROGRESS` | `l.stateErrorMessage` | "Thử lại" (cùng key) · "Về Trang chủ" |
| Lỗi nghiệp vụ khi gửi | `startFailed`: `404 TRIP_NOT_FOUND`, `409 PLANNER_JOB_ALREADY_RUNNING`, `429 COMMON_RATE_LIMITED`, `403 ACCOUNT_NOT_REGISTERED` | `messageVi` của máy chủ | "Về Trang chủ" |
| Mất mạng khi gửi | `startFailed(OfflineFailure | NetworkFailure)` | `l.stateOfflineMessage`; chưa có lượt nào | "Thử lại" (cùng key) · "Về Trang chủ" |
| Mất mạng khi đang hỏi | `running` + `offline` | Màn chờ vẫn hiện; `AppBanner(tone: error)` trên chân màn với `l.stateOfflineMessage`. Lượt trên máy chủ vẫn chạy, app vẫn hỏi 2 giây một lần | "Thử lại" (`pollNow`, cùng `jobId`) |
| Hết giờ phía app | quá `deadline` (§11 A2) | `l.stateErrorMessage` | "Thử lại" (`pollNow`, cùng `jobId`) · "Về Trang chủ" |
| Bị huỷ | `cancelled` | Câu "Lượt lên lịch đã dừng vì chuyến đi vừa thay đổi." (§11 A5) | "Về Trang chủ". Design ghi "Lên lịch lại từ RD-31": RD-31 đã rời ngăn theo §11 Q4, nên lên lịch lại đi từ Trang chủ |
| Không còn lượt | `404 PLANNER_JOB_NOT_FOUND` khi hỏi | `l.stateErrorMessage` | "Về Trang chủ" |
| Dòng ở Trang chủ | `running` có lượt | "AI đang lên lịch trình" · "Có 3 phương án, chọn một" · "Chưa lên được lịch trình" | Chạm mở RD-61 hoặc RD-62 |

Trạng thái "rỗng" không áp (design: "Không có trạng thái rỗng"). Bốn trạng thái chuẩn của rule 04 ứng với: đang tải = `starting`/đang lên lịch; lỗi = lỗi lượt, lỗi khi gửi, hết giờ; mất mạng = hai dòng mất mạng; rỗng = không áp.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/planner`; `Authorization: Bearer` do interceptor gắn. Envelope `{ success, data }` theo `_conventions.md` §3.

**`POST /planner/trips/{tripId}/plan-jobs`** (§2.1). Header `Idempotency-Key` bắt buộc.

| Phần | Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|---|
| Path | `tripId` | UUIDv7 | ✔ | `serverTripId` từ TASK-025 |
| Body | — | `{}` | ✔ | Không field. Mọi đầu vào lấy từ chuyến đã lưu và hồ sơ (F-GD1-12) |

Response `202`: `{ success: true, data: PlanJob }`, `status = queued`.

**`GET /planner/plan-jobs/{jobId}`** (§2.2). Path `jobId` (UUIDv7, bắt buộc). Không body. Response `200`: `{ success: true, data: PlanJob }`.

`PlanJob` (§3.1), app đọc:

| Field | Kiểu | Nullable | App dùng |
|---|---|---|---|
| `id` | UUIDv7 | không | `jobId` để hỏi; TASK-022 dùng gọi `options` |
| `tripId` | UUIDv7 | không | So với `serverTripId` để gắn vào đúng lượt |
| `kind` | `initial` \| `regenerate` | không | Giữ trong domain; phiếu này không đổi hiển thị theo `kind` |
| `status` | `queued` \| `running` \| `succeeded` \| `failed` \| `cancelled` | không | Terminal: `succeeded`, `failed`, `cancelled`. Giá trị lạ: coi như đang chạy, hỏi tiếp tới `deadline` |
| `stage` | `analyzing_request` \| `loading_place_data` \| `generating_candidates` \| `validating_and_costing` | có | Giữ trong domain; không hiển thị (design: bốn câu cố định) |
| `optionCount` | integer 1–3 | có | Số trong câu và nút khi xong; `null` khi `succeeded` thì hiện câu không số (§11 A4) |
| `failure` | `{ code, messageVi, messageEn }` | có | Câu lỗi khi `failed` |
| `cancelReason` | `trip_changed` | có | Giữ trong domain |
| `createdAt`, `startedAt`, `finishedAt` | ISO UTC | không / có / có | Không hiển thị |

Lỗi HTTP: `404 TRIP_NOT_FOUND` · `409 PLANNER_JOB_ALREADY_RUNNING` (`details.activeJobId`, app chưa đọc: §11 Q6) · `429 COMMON_RATE_LIMITED` · `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` · `409 COMMON_IDEMPOTENCY_IN_PROGRESS` · `404 PLANNER_JOB_NOT_FOUND` · `401 AUTH_*` · `403 ACCOUNT_NOT_REGISTERED`.

Không thêm field, không đổi contract. Staging (OpenAPI `PlanJobResponse`) khớp đủ field §3.1; khác biệt ghi ở §11 Q10.

## 5b. Data model & Migration

n/a. Không lưu cục bộ, không migration, không thêm package. `Idempotency-Key` và `jobId` chỉ sống trong bộ nhớ (`PlanJobController`, `AppState.running`). Mở lại sau khi tắt app đọc từ máy chủ (§11 Q5), không lưu trên máy.

## 6. Quy tắc nghiệp vụ & Biên

- **Một lượt mỗi lúc (R-03.1, AC-AI-16.5):** giữ chặn ở RD-31 và RD-01 qua `AppState.isPlanning`. Lượt `failed` không chặn.
- **Idempotency (AC-F14.6, rule 04):** cùng key thì máy chủ trả cùng lượt, không gọi AI lần hai. "Thử lại" sau lỗi gửi giữ key, kể cả khi lần trước quá giờ mà máy chủ thực ra đã nhận. "Thử lại" sau lượt `failed` là lượt mới, key mới.
- **Nhịp hỏi:** 2 giây sau khi có kết quả lần trước, không chồng request. Mất mạng, quá giờ, 5xx khi hỏi: hỏi tiếp, hiện dải mất mạng hoặc lỗi; có kết quả tốt thì dải mất.
- **Dừng hỏi:** `succeeded`, `failed`, `cancelled`; `404 PLANNER_JOB_NOT_FOUND`; `401` (phiên hết hạn, theo luồng TASK-015, không báo thêm); quá `deadline` (§11 A2).
- **Không trộn lượt:** lượt đang chạy của chuyến khác (`tripId` khác `serverTripId`) thì không gắn vào; RD-31 đã chặn từ trước (TASK-025).
- **Đổi tài khoản giữa chừng:** máy chủ trả `401` hoặc `404` cho lượt của người khác (R-03), bộ hỏi dừng và xoá `running`. Không giữ `jobId` qua phiên.
- **Lịch trình cũ giữ nguyên khi lỗi hoặc huỷ** (AC-F14.4): phiếu này không đụng lịch trình đã lưu.
- **`messageEn` null** thì dùng `messageVi`; không hiện chuỗi trống (rule 04).
- **Không log** token, `Authorization`, `jobId` kèm thông tin người dùng, nội dung `failure` (rule 04, `00-authority` §D).

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (contract) | messageEn (contract) | App hiển thị |
|---|---|---|---|---|
| `PLANNER_AI_UNAVAILABLE` (job `failed`) | 200 | Chưa tạo được lịch trình do dịch vụ AI đang lỗi. Lịch trình đã lưu (nếu có) được giữ nguyên. | Could not generate itineraries: AI service error. Your saved itinerary is unchanged. | "Chưa lên được lịch trình" + `messageVi`; Thử lại (lượt mới) · Về Trang chủ |
| `PLANNER_TIMEOUT` (job `failed`) | 200 | Tạo lịch trình quá lâu, vui lòng thử lại. | Generation took too long, please retry. | Như trên |
| `PLANNER_NO_OPTION` (job `failed`) | 200 | Chưa tạo được phương án nào cho chuyến đi này. Bạn thử đổi ngày hoặc điểm đến. | No itinerary option could be generated for this trip. | Như trên |
| `PLANNER_PLACE_DATA_UNAVAILABLE` (job `failed`) | 200 | Điểm đến chưa đủ dữ liệu để tạo lịch trình. | Not enough place data for this destination yet. | Như trên |
| `PLANNER_INTERNAL_ERROR` (job `failed`) | 200 | Có lỗi khi tạo lịch trình, vui lòng thử lại. | Something went wrong, please retry. | Như trên |
| `failure.code` lạ (job `failed`) | 200 | — | — | Như trên với `messageVi` của máy chủ; trống thì câu chung §6 |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | `messageVi` + "Về Trang chủ"; xoá `running` |
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | Chuyến đi đang được tạo lịch trình, vui lòng chờ. | An itinerary is already being generated for this trip. | `messageVi` + "Về Trang chủ"; không gửi lại (§11 Q6) |
| `COMMON_RATE_LIMITED` | 429 | Bạn thao tác quá nhanh, vui lòng thử lại sau. | Too many requests, please retry later. | `messageVi` + "Về Trang chủ"; không tự thử lại |
| `COMMON_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu trước đang được xử lý, vui lòng chờ. | The previous request is still being processed. | `stateErrorMessage` + "Thử lại" (cùng key) |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 400 | Thiếu mã chống gửi trùng. | Idempotency-Key header is required. | Không xảy ra (`ApiClient.post` bắt buộc key); nếu có thì `stateErrorMessage` |
| `PLANNER_JOB_NOT_FOUND` | 404 | Không tìm thấy lượt tạo lịch trình. | Generation job not found. | `stateErrorMessage` + "Về Trang chủ"; dừng hỏi, xoá `running` |
| `AUTH_TOKEN_MISSING`, `AUTH_TOKEN_INVALID`, `AUTH_TOKEN_EXPIRED`, `AUTH_SESSION_REVOKED` | 401 | theo `account-api.md` §4.1 (vd "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.") | theo `account-api.md` §4.1 (vd "Session expired. Please sign in again.") | Dừng hỏi, xoá `running`; phiên hết hạn theo TASK-015 |
| `ACCOUNT_NOT_REGISTERED` | 403 | Vui lòng xác nhận đủ 18 tuổi và đồng ý điều khoản để tiếp tục. | Please confirm you are 18+ and accept the terms to continue. | Lỗi nghiệp vụ: `messageVi` + "Về Trang chủ" |
| Mất mạng, quá giờ request | — | — | — | Khi gửi: `stateOfflineMessage` + "Thử lại". Khi hỏi: dải mất mạng, hỏi tiếp |
| 5xx, body lạ | 5xx | — | — | Khi gửi: `stateErrorMessage` + "Thử lại". Khi hỏi: hỏi tiếp, không lộ body thô |

## 8. NFR liên quan

- NFR-09, rule 02: hỏi 2 giây một lần; máy chủ dừng lượt quá ngưỡng (đang áp 55 giây, OQ-22). App dừng hỏi ở `deadline` §11 A2.
- Rule 04: màn chờ có tiến trình (bốn câu, quả cầu quay), không khoá cả app (thu nhỏ được bất cứ lúc nào, kể cả khi đang gửi).
- Rule 04: POST gửi `Idempotency-Key`, thử lại giữ key; ApiClient thử lại tối đa 1 lần sau refresh token.
- Coverage ≥85% dòng cho luồng tạo chuyến đi (rule 02, DECISIONS 25/10): `job_poller.dart`, `plan_job_controller.dart`, `remote_planner_repository.dart`.
- Đề xuất, chưa có nguồn PRD: từ lúc `succeeded` tới lúc màn chờ đổi sang "Lịch trình đã sẵn sàng" ≤2,5 giây (một nhịp hỏi + vẽ). Số đo ghi journal.

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-T021-1, FR-T021-2, FR-T021-3): WHEN RD-61 mở với `serverTripId` và chưa có lượt nào của chuyến đó THE SYSTEM SHALL gửi `POST /planner/trips/{tripId}/plan-jobs` kèm `Idempotency-Key`, rồi hỏi `GET /planner/plan-jobs/{jobId}` 2 giây một lần, không gửi chồng.
- AC-2 (FR-T021-4): WHILE lượt `queued` hoặc `running` THE SYSTEM SHALL hiện màn chờ với bốn câu cố định, "Thường mất dưới một phút", không ghi phần trăm, và cho thu nhỏ.
- AC-3 (FR-T021-4): WHEN lượt thành `succeeded` khi người dùng còn ở RD-61 THE SYSTEM SHALL hiện "Lịch trình đã sẵn sàng" với số phương án bằng `optionCount`, rồi tự mở màn chọn phương án và bỏ RD-61 khỏi đường quay lại.
- AC-4 (FR-T021-5, FR-T021-6): WHEN người dùng thu nhỏ khi lượt đang chạy THE SYSTEM SHALL về màn gốc, báo "AI vẫn đang lên lịch trình, xong sẽ báo", tiếp tục hỏi, và dòng chuyến ở Trang chủ ghi "AI đang lên lịch trình".
- AC-5 (FR-T021-5): WHEN lượt thành `succeeded` khi RD-61 đã đóng THE SYSTEM SHALL không tự chuyển màn và báo "{tên chuyến}: đã có N phương án".
- AC-6 (FR-T021-3, FR-T021-4, FR-T021-5, FR-T021-6): IF lượt thành `failed` THEN THE SYSTEM SHALL dừng hỏi, hiện "Chưa lên được lịch trình" kèm `failure.messageVi`, nút "Thử lại" và "Về Trang chủ"; WHEN RD-61 đã đóng THE SYSTEM SHALL đổi dòng chuyến ở Trang chủ thành "Chưa lên được lịch trình" và báo bằng snackbar.
- AC-7 (FR-T021-3): WHEN người dùng chạm "Thử lại" ở lượt `failed` THE SYSTEM SHALL tạo lượt mới với `Idempotency-Key` mới.
- AC-8 (FR-T021-3, FR-T021-4): IF gửi `POST` lỗi vì mất mạng, quá giờ, 5xx hoặc `409 COMMON_IDEMPOTENCY_IN_PROGRESS` THEN THE SYSTEM SHALL hiện lỗi kèm "Thử lại", và "Thử lại" gửi lại với cùng `Idempotency-Key`.
- AC-9 (FR-T021-1, FR-T021-3, FR-T021-4): IF mất mạng trong lúc hỏi THEN THE SYSTEM SHALL giữ màn chờ, hiện dải mất mạng kèm "Thử lại", tiếp tục hỏi bằng `jobId` cũ và không tạo lượt mới.
- AC-10 (FR-T021-3, FR-T021-5): IF lượt thành `cancelled` THEN THE SYSTEM SHALL dừng hỏi, không báo xong, không mở màn chọn phương án.
- AC-11 (FR-T021-4, FR-T021-6): WHEN RD-61 mở mà cả `serverTripId` lẫn `existingJob?.serverTripId` đều `null` THE SYSTEM SHALL chạy lượt giả như trước, không gọi máy chủ; WHEN RD-61 mở với `existingJob` là lượt thật THE SYSTEM SHALL gắn vào lượt đó và không gửi `POST`, trừ trường hợp ở AC-13.
- AC-12 (FR-T021-6): WHEN người dùng chạm dòng lượt thật ở Trang chủ THE SYSTEM SHALL mở RD-61 của lượt đó khi đang chạy hoặc lỗi, mở màn chọn phương án khi đã xong, và không mở RD-31.
- AC-13 (FR-T021-3; Sang chốt 22/12): WHEN lượt thật đã `succeeded` bị màn chọn phương án đặt lại để "Lên lịch lại" và RD-61 gắn lại vào lượt đó THE SYSTEM SHALL gửi `POST /planner/trips/{tripId}/plan-jobs` tạo lượt mới với `Idempotency-Key` mới và hỏi lượt mới đó.

## 10. Test Cases

Test mới theo TDD (`test(TASK-021)` đỏ trước `feat(TASK-021)`, trừ khi `00-authority` §B). Giữ nguyên expected của test cũ, trừ test liệt kê ở §11 A1 và chỉ khi Sang nói rõ là Type B (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | `JobPoller` (bộ hẹn giờ giả tiêm vào, đẩy giờ bằng tay): hàm hỏi trả `running`, `running`, `succeeded` | Ba lần gọi ở giây 2, 4, 6; phát 3 kết quả; dừng sau `succeeded`, không gọi lần 4 | — |
| TC-02 | `JobPoller`: lần hỏi đầu chậm 5 giây | Không có lần gọi thứ hai trước khi lần đầu xong; lần hai ở 2 giây sau khi lần đầu xong | — |
| TC-03 | `JobPoller`: `Err(OfflineFailure)` rồi `Ok(succeeded)` · `Err(UnauthenticatedFailure)` với nhóm dừng gồm lỗi này · `stop()` giữa chừng · quá `deadline` | Hỏi tiếp sau lỗi mạng rồi dừng ở `succeeded` · dừng ngay · không gọi thêm · gọi `onTimeout` một lần rồi dừng, không phát `Err` | — |
| TC-04 | `JobPoller.pollNow()` khi đang chờ hẹn | Gọi ngay, hẹn cũ bị bỏ, nhịp sau tính từ lần này | — |
| TC-05 | `RemotePlannerRepository.start`: `202` với body ví dụ §2.1 (có field lạ) | `Ok(PlanJob)` `status = queued`, `stage = null`; request `POST` đúng path, body `{}`, header `Idempotency-Key` đúng giá trị truyền vào | SP-02 |
| TC-06 | `RemotePlannerRepository.get`: ví dụ `running` §2.2 · ví dụ `failed` §2.2 · `succeeded` `optionCount = 2` · `status = "paused"`, `stage = "new_stage"` | Đúng enum, `stage = generatingCandidates` · `failure.code = PLANNER_AI_UNAVAILABLE`, `messageVi` nguyên văn · `optionCount = 2` · `unknown` cho cả hai, không lỗi | — |
| TC-07 | `start`, `get` lỗi: `404 TRIP_NOT_FOUND` · `409 PLANNER_JOB_ALREADY_RUNNING` · `429 COMMON_RATE_LIMITED` · `409 COMMON_IDEMPOTENCY_IN_PROGRESS` · `404 PLANNER_JOB_NOT_FOUND` · mất mạng · 500 · 401 | `Err(ApiFailure)` đúng `code` cho 5 mã đầu · `Err(OfflineFailure)` · `Err(ServerFailure)` · `Err(UnauthenticatedFailure)` | — |
| TC-08 | `PlanJobController`: `start` mất mạng → `retry` → 500 → `retry` → `409 COMMON_IDEMPOTENCY_IN_PROGRESS` → `retry` → `202` → hỏi `succeeded` | Bốn `POST` cùng một key; `AppState.running` có lượt khi đang chạy; sau `succeeded`: `running == null`, `results` có `jobId`, `optionCount` | SP-07 |
| TC-09 | `PlanJobController`: lượt `failed` → `retryAfterFailure` | `POST` thứ hai có key khác; `isPlanning` = `false` khi `failed`, `true` lại khi lượt mới chạy | — |
| TC-10 | `PlanJobController`: đang hỏi thì mất mạng 2 nhịp rồi có mạng | Cờ `offline` bật rồi tắt; không có `POST` thứ hai; `jobId` không đổi | SP-07 |
| TC-11 | `PlanJobController`: `cancelled` · `404 PLANNER_JOB_NOT_FOUND` khi hỏi · `401` khi hỏi | Dừng hỏi; `running == null`; không có `results` | — |
| TC-12 | Widget RD-61 có `serverTripId`, repository giả: `202` → `running` → `succeeded` `optionCount = 2` — **kiểm 4 trạng thái** cùng TC-13, TC-14 | Đang tải/đang lên lịch: "AI đang lên lịch trình", bốn câu, "Thường mất dưới một phút", không có ký tự "%". Xong: "Lịch trình đã sẵn sàng", "Mình có 2 phương án cho bạn!", "Xem 2 phương án"; sau 1,8 giây `OptionsScreen` có 2 phương án, `PlanningScreen` không còn trên ngăn | SP-02 |
| TC-13 | Widget RD-61: lượt `failed` `PLANNER_NO_OPTION` → "Thử lại" | Trạng thái lỗi: "Chưa lên được lịch trình" và `messageVi` §4.2 nguyên văn; nút "Thử lại", "Về Trang chủ"; "Thử lại" gửi `POST` thứ hai (key khác) và màn về "AI đang lên lịch trình" | — |
| TC-14 | Widget RD-61: `POST` mất mạng → "Thử lại" → `202`; rồi khi hỏi mất mạng → "Thử lại" | Trạng thái mất mạng: `stateOfflineMessage` + "Thử lại", chưa có lượt; sau `202` vào màn chờ. Khi hỏi mất mạng: màn chờ vẫn hiện, dải `stateOfflineMessage`; "Thử lại" gọi `GET` ngay, không `POST` | SP-07 |
| TC-15 | Widget RD-61: `POST` trả `429 COMMON_RATE_LIMITED` · `409 PLANNER_JOB_ALREADY_RUNNING` | `messageVi` của máy chủ + "Về Trang chủ"; không có "Thử lại"; không gửi lại | — |
| TC-16 | Widget: RD-01 → RD-31 (đã có) → RD-61 lượt thật → chạm thu nhỏ; rồi thử nút quay lại hệ thống ở lần khác | Về màn gốc (Trang chủ); snackbar "AI vẫn đang lên lịch trình, xong sẽ báo"; dòng chuyến ở Trang chủ ghi "AI đang lên lịch trình"; RD-31 không còn trên ngăn; bộ hỏi vẫn gọi `GET` | — |
| TC-17 | Widget: thu nhỏ rồi lượt `succeeded` `optionCount = 3` · lượt khác `failed` | Không chuyển màn; snackbar "{tên chuyến}: đã có 3 phương án" · snackbar "{tên chuyến}: Chưa lên được lịch trình" | — |
| TC-18 | Widget Trang chủ: (a) `AppState.running` là lượt thật đang chạy → chạm dòng · (b) lượt thật `failed` → chạm dòng · (c) `results` là lượt thật `succeeded` → chạm dòng | (a) Mở `PlanningScreen` màn chờ, không có `POST` nào, không mở RD-31 · (b) dòng ghi "Chưa lên được lịch trình", chạm mở RD-61 trạng thái lỗi, không có `POST`; RD-31 chạm "Lên lịch với AI" không bị chặn · (c) mở `OptionsScreen` | — |
| TC-19 | Widget RD-61 không có `serverTripId` (luồng Trang chủ) | Không gọi repository; lượt giả chạy như trước (TC-20 của TASK-025 vẫn xanh) | — |
| TC-20 | `data_overrides`: `devOverridesWith`, `remoteOverridesWith` resolve `plannerRepositoryProvider` thành `RemotePlannerRepository` | Đúng | — |
| TC-21 | Staging thật (`test/staging/planner_staging_test.dart`, bỏ qua khi không có `API_BASE_URL`) | Không token: `POST`, `GET` → 401. Có token (nếu cung cấp): tạo chuyến bằng `POST /trip/trips`, `POST plan-jobs` → 202 `queued`; gửi lại cùng key → cùng `id`; hỏi tới terminal; dọn bằng `DELETE /trip/trips/{id}` | SP-02 |
| TC-22 | Widget RD-61 trạng thái kết thúc khác: (a) hỏi mãi `running` quá `deadline` 90 giây → "Thử lại" · (b) lượt `cancelled` · (c) hỏi trả `404 PLANNER_JOB_NOT_FOUND` | (a) `stateErrorMessage`, nút "Thử lại", "Về Trang chủ"; "Thử lại" gọi `GET` cùng `jobId`, không `POST` · (b) "Lượt lên lịch đã dừng vì chuyến đi vừa thay đổi." + "Về Trang chủ", không mở `OptionsScreen` · (c) `stateErrorMessage` + "Về Trang chủ"; cả ba ngừng gọi `GET` | — |
| TC-23 | `PlanJobController.attach`: (a) lượt thật đang chạy, controller chưa giữ `jobId` · (b) controller đang giữ đúng `jobId` đó | (a) chỉ gọi `GET /planner/plan-jobs/{jobId}`, không có `POST`, trạng thái `running`; (b) không gọi gì thêm, trạng thái giữ nguyên | SP-02 |
| TC-24 | `PlanJobController.attach`: controller giữ lượt `succeeded`, RD-62 đặt lại lượt (`done = false`, "Lên lịch lại") | Gửi `POST` lượt mới với key khác key cũ, rồi hỏi `GET` lượt mới (AC-13) | — |

**Eval (rule 07, có AI):**

| # | Case | Kỳ vọng | Ghi |
|---|---|---|---|
| EV-01 | Staging, `INTEGRATION_AI=real`, chạy tay trên bản `staging`: (a) Đà Nẵng 3 ngày 10.000.000 đ, bỏ trống tuỳ chọn; (b) Đà Nẵng → Hội An 4 ngày 15.000.000 đ, 2 người; (c) 1 nơi 14 ngày 30.000.000 đ | Mỗi lượt về terminal trong ≤60 giây; `succeeded` thì `optionCount` 1–3 và màn ghi đúng số; `failed` thì câu lỗi là `messageVi` của máy chủ, có "Thử lại". Không lượt nào treo ở `running` quá `deadline` | Ghi thời gian từng lượt, `status`, `optionCount`, `failure.code` vào journal; không ghi token, email |

## 11. Giả định & Câu hỏi mở

**Giả định — Sang duyệt A1–A5 ngày 22/12:**
- **A1 (hard rule #3, `00-authority` §A):** test `có serverTripId: lượt giả vẫn chạy (isPlanning) nhưng không tạo chuyến cục bộ` trong `test/features/itinerary_options/planning_screen_server_trip_test.dart` kỳ vọng lượt giả xong sau 2 giây khi có `serverTripId`. Phiếu này thay bằng lượt thật nên kỳ vọng đó trái FR-T021-4. Đề xuất: Type B, sửa phần dựng (thêm `ProviderScope` với repository giả) và kỳ vọng theo lượt thật. Chỉ test này. Test TC-20 cùng file giữ nguyên. `test/features/trip_create/trip_info_create_remote_test.dart` chỉ sửa phần dựng (override `plannerRepositoryProvider`), giữ kỳ vọng.
- **A2 (`deadline` phía app):** app dừng hỏi sau 90 giây tính từ `202` (máy chủ áp 55 giây, PRD 60 giây, cộng dư cho mạng chậm), rồi hiện lỗi kèm "Thử lại" hỏi tiếp cùng `jobId`. Số 90 là suy luận, chưa đo; OQ-22 còn mở.
- **A3 (mất mạng khi hỏi):** design ghi "có mạng lại thì hỏi tiếp bằng `jobId` cũ" kèm "Thử lại". Phiếu chọn: vẫn hỏi 2 giây một lần trong lúc mất mạng, "Thử lại" chỉ hỏi ngay. Không có phát hiện mạng riêng (`connectivity_plus` chưa duyệt).
- **A4 (`optionCount = null` khi `succeeded`):** contract nói 1–3 khi `succeeded`. Nếu máy chủ trả `null`, app hiện câu không số "Lịch trình đã sẵn sàng" và nút "Xem phương án", không đoán số.
- **A5 (chữ mới, rule 08):** design chưa có chữ cho ba chỗ: snackbar lỗi khi đã thu nhỏ "{tên chuyến}: Chưa lên được lịch trình" (ghép từ nhãn AC-CD-40.3); câu bị huỷ "Lượt lên lịch đã dừng vì chuyến đi vừa thay đổi."; nút "Xem phương án" khi không có số. Đã thêm vào bảng Trạng thái của `rd-61-ai-dang-len-lich-trinh.md` ở commit `design(rd-61)` `0cdd967` (dòng "Thất bại", "Thất bại khi ở màn khác", "Bị huỷ do sửa chuyến", "`optionCount` trống").

**Câu hỏi — Sang chốt Q1–Q9 theo đề xuất ngày 22/12; Q10 kiểm khi có token:**
- **Q1 — Huỷ lượt.** PRD AC-AI-19.6, USERFLOW RD-61d/61e, FL F-19 và rule 04 ("cho huỷ") đòi nút Huỷ. Contract v0.10 đã gỡ endpoint huỷ (DX-03, Bình chốt 18/12), design RD-61 ghi "Không có nút huỷ". Kế hoạch 21/12 mục C ghi "nút Huỷ chỉ dừng hỏi ở máy". Hai đường: (a) không có nút huỷ, theo DX-03 và design, sửa PRD sau; (b) nút "Huỷ" chỉ dừng hỏi ở máy, lượt trên máy chủ vẫn chạy và vẫn trừ lượt, trái nghĩa "máy chủ dừng lượt" của AC-AI-19.6. **Đề xuất (a)**: DX-03 chốt sau PRD v0.8 (17/12), huỷ giả làm người dùng tưởng đã dừng. Không chốt thì chặn FR-T021-4, FR-T021-5.
- **Q2 — Chữ và nút khi lượt lỗi.** PRD AC-AI-19.7: "Chưa lên được lịch trình", "Lượt này không bị tính", Thử lại, Về Trang chủ. Design: `failure.messageVi`, Thử lại, Sửa thông tin chuyến. **Đề xuất:** tiêu đề PRD + `messageVi` của máy chủ + Thử lại + Về Trang chủ; bỏ "Lượt này không bị tính" vì chưa có hạn mức lượt (OQ-16 mở, không có API lượt); "Sửa thông tin chuyến" cần TASK-026 nên chưa có. Không chốt thì chặn FR-T021-4 trạng thái lỗi.
- **Q3 — Lượt xong mà chưa có TASK-022.** (a) Mở `OptionsScreen` với phương án giả từ `MockPlanner`, cắt còn `optionCount`, `PlanningJob` giữ `jobId` để TASK-022 thay; (b) dừng ở "Lịch trình đã sẵn sàng", nút mở RD-62 tắt tới TASK-022. **Đề xuất (a)**: giữ luồng dùng được như cách TASK-025 giữ màn chờ giả; phương án chọn chỉ gắn vào chuyến xem trước trên máy, như Sang chốt 22/12 ở TASK-025. Không chốt thì chặn FR-T021-4 nhánh xong.
- **Q4 — Chuyến thứ hai khi quay lại RD-31 (ghi vết n2 của TASK-025).** (a) Thu nhỏ và nút quay lại hệ thống về màn gốc (`popUntil(isFirst)`), RD-31 rời khỏi ngăn; khớp design "Nút thu nhỏ → Trang chủ"; không sửa `trip_info_screen.dart`; (b) RD-31 nhớ chuyến đã tạo và lần chạm sau dùng lại `id` (sửa `trip_info_screen.dart`, `trip_submit_controller.dart`, đụng TASK-026). **Đề xuất (a)**: ít file, đúng design. Hệ quả: từ RD-61 không quay lại sửa form được; sửa chuyến đi qua RD-11 (TASK-026).
- **Q5 — Mở lại lượt bằng `Trip.planning.jobId`** (AC-AI-19.1 vế sau, AC-F14.8, design "đóng app rồi mở lại"). Cần thêm `jobId` vào `StagingTripPlanningDto` (đang bỏ qua field này), sửa `trip_summary_mapper.dart`, `trip_manage.dart`, `trips_screen.dart` (đụng TASK-026) và dòng chuyến ở Trang chủ. Gộp vào phiếu này thì vượt 24 file. **Đề xuất:** một phiếu riêng chèn giữa TASK-021 và TASK-022 (gộp luôn Q6), dùng lại `PlanJobController.attach(jobId)`. Hiện tại: chạm dòng "AI đang lên lịch trình" ở RD-11 vẫn mở màn tóm tắt như TASK-019. Không chốt thì không chặn phiếu này.
- **Q6 — `409 PLANNER_JOB_ALREADY_RUNNING`.** Contract bảo app theo dõi `details.activeJobId`. `ErrorDetailsDto` và `ApiFailure` chưa có field này; thêm cần sửa `api_envelope.dart` (+2 file sinh), `failure.dart`, `api_client.dart` (đụng TASK-026). Trong phạm vi phiếu (chuyến vừa tạo, một lượt) lỗi này gần như không xảy ra. **Đề xuất:** phiếu này hiện `messageVi` + "Về Trang chủ"; theo `activeJobId` làm ở phiếu của Q5.
- **Q7 — Hỏi số người (RD-31m, AC-AI-16.7).** TASK-025 §1 hẹn việc này ở TASK-021. Contract §1: hỏi số người rồi `PATCH /trip/trips/{id}` trước khi tạo lượt. Ở RD-31 có thể hỏi trước `POST /trip/trips` và gửi luôn `travelerCount`, không cần `PATCH`. Cả hai cách đều sửa RD-31 (tấm mới), vượt trần nếu gộp. **Đề xuất:** phiếu riêng cho RD-31m, hỏi trước `POST /trip/trips`. Hiện tại: thiếu số người thì máy chủ tạm tính 1 người (`isTravelerCountAssumed`, TASK-022 hiện nhãn "Tạm tính 1 người").
- **Q8 — Hạn mức lượt mỗi ngày (AC-AI-16.6, RD-01u, "Lượt này không bị tính").** Không có API đọc số lượt còn lại; `429 COMMON_RATE_LIMITED` chờ OQ-16. **Đề xuất:** ghi `ESCALATION.md` xin Backend chốt OQ-16 và cách đọc lượt còn lại (rule 09); phiếu này chỉ hiện `messageVi` khi gặp `429`. Đã ghi ESC-004 (`a005277`).
- **Q9 — Chỗ giữ lượt khi màn chờ đã đóng.** (a) `PlanJobController` là Riverpod `Notifier` không `autoDispose` (một lượt cho cả tài khoản, đúng chặn toàn cục của `AppState.isPlanning`), ghi sang `AppState.running`/`results` cho dòng Trang chủ đang đọc; (b) đặt bộ hỏi trong `AppState` (ChangeNotifier cũ), truyền repository vào. **Đề xuất (a)**: khớp khuôn Riverpod của TASK-019 → TASK-025, test bằng `ProviderContainer`; `AppState` chỉ là chỗ hiển thị tới khi dòng chuyến đọc từ máy chủ (Q5).
- **Q10 — Staging lệch contract (chưa kiểm có token).** OpenAPI staging khớp đủ field `PlanJobResponse`, nhưng: không khai header `Idempotency-Key` cho `POST plan-jobs` (contract: bắt buộc); `ApiError.details` là object tự do, không khai `activeJobId`; mã `202` có khai. Gọi không token trả 401. Chưa so được `202`, `200`, `409` thật; TC-21 kiểm khi có token. Nếu staging không đòi key hoặc trả shape khác, ghi journal và báo, không tự chọn.

**Không chặn, ghi để biết:**
- Design ghi "Mockup còn chặn chạy hai chuyến cùng lúc trên cả tài khoản; contract không có giới hạn này. Cần chốt." App giữ chặn toàn cục như TASK-025 (PRD R-03.1, AC-AI-16.5).
- Dòng "Có 3 phương án, chọn một" ở Trang chủ còn số cố định; đổi theo `optionCount` khi làm Q5 hoặc TASK-022.
- Thiếu design page cho khung lỗi (RD-61f), lỗi khi đã thu nhỏ (RD-61g), hỏi huỷ (RD-61d, 61e): PRD và USERFLOW nhắc, `rd-61-ai-dang-len-lich-trinh.md` và export chỉ có RD-61, 61b, 61c; bảng Trạng thái ghi "Mockup không vẽ" cho thất bại, bị huỷ, `429`.

## 12. Files to Create/Modify

- `lib/core/jobs/job_poller.dart` — tạo mới
- `lib/features/itinerary_options/domain/plan_job.dart` — tạo mới (`PlanJob`, enum `PlanJobStatus`, `PlanJobStage`, `PlanJobKind`, `PlanJobFailure`)
- `lib/features/itinerary_options/domain/planner_repository.dart` — tạo mới
- `lib/features/itinerary_options/data/planner_api.dart` — tạo mới
- `lib/features/itinerary_options/data/dto/plan_job_dto.dart` — tạo mới
- `lib/features/itinerary_options/data/dto/plan_job_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/features/itinerary_options/data/dto/plan_job_dto.g.dart` — tạo mới (sinh tự động)
- `lib/features/itinerary_options/data/remote_planner_repository.dart` — tạo mới
- `lib/features/itinerary_options/state/plan_job_controller.dart` — tạo mới
- `lib/features/itinerary_options/presentation/planning_screen.dart` — sửa (lượt thật khi có `serverTripId`, trạng thái §4, thu nhỏ về màn gốc, snackbar)
- `lib/features/trip_create/presentation/home_screen.dart` — sửa (`_JobRow` nhãn lượt lỗi; `_openJob` xét lượt thật trước nhánh mở RD-31: đang chạy hoặc lỗi mở `PlanningScreen(existingJob: job)` không `POST`, xong mở `OptionsScreen`)
- `lib/app/app_state.dart` — sửa (`PlanningJob` thêm `serverTripId`, `jobId`, `optionCount`, cờ lỗi; `isPlanning` bỏ qua lượt lỗi)
- `lib/core/l10n/strings.dart` — sửa (chữ ở §4 và §11 A5; câu, nút theo số phương án)
- `lib/core/di/data_overrides.dart` — sửa
- `test/core/jobs/job_poller_test.dart` — tạo mới
- `test/features/itinerary_options/remote_planner_repository_test.dart` — tạo mới
- `test/features/itinerary_options/plan_job_controller_test.dart` — tạo mới
- `test/features/itinerary_options/planning_screen_remote_test.dart` — tạo mới
- `test/features/itinerary_options/planning_screen_server_trip_test.dart` — sửa (test thứ hai chỉ đổi khi Sang chốt Type B ở §11 A1)
- `test/features/trip_create/trip_info_create_remote_test.dart` — sửa (phần dựng: override `plannerRepositoryProvider`; giữ kỳ vọng)
- `test/features/trip_create/home_job_row_test.dart` — tạo mới
- `test/core/di/data_overrides_test.dart` — sửa (thêm TC-20; giữ kỳ vọng cũ)
- `test/staging/planner_staging_test.dart` — tạo mới
- `docs/progress/journal/2026-12-22-task-021-luot-ai.md` — sửa (ledger đã có; ghi khi làm, EV-01)

Tổng 24 file (2 file sinh tự động, 1 file journal), đúng trần 24. Hai file sinh tự động ra từ một lệnh `dart run build_runner build`. Không sửa client mạng chung, RD-31, RD-11 hay khung app (xem §11 Q4, Q5, Q6).
