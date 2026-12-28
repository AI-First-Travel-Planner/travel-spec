# TASK-085: RD-62 — Chỉ dùng phương án từ máy chủ, xoá hẳn MockPlanner

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7,5h · **Session**: 1 Claude Code session
**Chain**: CH-083-go-mock-planner (3/3) — TASK-083 RD-31 → TASK-084 RD-01, RD-61 → **TASK-085 RD-62, xoá `MockPlanner`**
**Dependencies**: TASK-084 (blocks) — RD-61 và RD-01 phải hết gọi `MockPlanner` thì mới xoá được tệp · BUG-024 (đã merge, PR #75) — đổi cùng `options_screen.dart`, `detail_screen.dart`, `options_screen_remote_test.dart`; nhánh làm phiếu phải lấy từ `main` đã có PR này · TASK-083 (blocks) — RD-31 hết `MockPlanner`; `app/feat/task-083`, chưa vào `main` · `itinerary-api.md` v0.11 (contract, đã ký, `impl`)
**Parallel**: no — còn hai dep `blocks` (TASK-083, TASK-084). `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-085` (24/12): `options_screen.dart`, `options_screen_remote_test.dart` (TASK-051), `detail_screen.dart`, `day_plan_artboard_test.dart` (TASK-052), `models.dart`, `itinerary_server_screen_test.dart` (TASK-051, 052), đều đã vào `main` · `test/itinerary_flow_test.dart` (TASK-051, 052, 084) · `home_screen.dart` (TASK-084) · `lib/core/l10n/strings.dart` (TASK-028, 029, 030, 031, 032, 033, 034, 040, 041, 042, 082, 083, 084; chỉ thêm dòng, vào sau thì rebase)
**Trạng thái**: PASS lần 2, 24/12. Sang chốt 24/12: Q1 (a), duyệt bảng Type B (7 test).

> Quy trình cỡ L theo rule 11 (chạm luồng tạo chuyến đi): test đỏ commit trước, coverage ≥85% cho phần sửa.

> ⚠️ **Đổi chữ (29/12/2026, BUG-036, Sang chốt):** AC-2, TC-03: thông báo sau khi chọn phương án nay là "Đã thêm vào Chuyến đi của tôi.", thay cho "Đã lưu lịch trình". Nguồn: `docs/progress/bugs/BUG-036.md` ở travel-connect (PR app #200). Vẫn đúng: chỉ báo sau khi máy chủ nhận, và mọi phần còn lại.

## 1. Mục đích & Phạm vi

RD-62 còn hai phần giả. Khi job không có `jobId`, màn hiện phương án nằm sẵn trong bộ nhớ, lưu và cho sửa trên máy. Tấm "Bạn muốn đổi gì?" cho chọn mong muốn lấy từ `MockPlanner.wishes`, nhưng máy chủ không nhận nên lựa chọn bị bỏ mà người dùng không biết. Phiếu này bỏ cả hai rồi xoá `MockPlanner` khỏi repo.

**Trong phạm vi:**
- RD-62 và RD-63e chỉ chạy với lượt trên máy chủ.
- "Lên lịch lại" luôn gửi một lượt mới, nói rõ phương án cũ sẽ mất.
- Xoá `mock_planner.dart`, chuyển dữ liệu mẫu của test sang `test/support/`.
- Đóng B-12, ghi handoff.

**Ngoài phạm vi:**
- Đường chọn ở RD-63e và khoá sửa: BUG-024 đã làm, giữ nguyên.
- Sửa phương án trước khi chọn (AC-AI-20.3): chờ backend, B-13.
- Lên lịch lại từ lịch đã lưu ở RD-63.
- Dọn mã đọc chuyến trong bộ nhớ (`AppTripSource`, `ItineraryScreen(trip:)`, `TripInfoScreen(existingTrip:)`, phần sửa tại chỗ của `DayPlanView`): phiếu riêng, chưa cấp số.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-AI-20 (F-20): AC-AI-20.1 đến 20.8 · FR-AI-22 (F-22): AC-AI-22.1 (tạm bỏ, Sang chốt 24/12), 22.3, 22.4, 22.6 · NFR-02, NFR-10, NFR-11 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-03, R-03.1, R-03.8 |
| Design | `specs/afp-design/app/pages/rd-62-so-sanh-3-phuong-an.md` dòng 36, 46–52, 66, 89 ("Chưa có trong contract, `plan-jobs` nhận body `{}`"), 110 (đếm theo số phương án thật); khung RD-62d. Export `exports/screens/rd-62-so-sanh-3-phuong-an.png`, `rd-62-so-sanh-3-phuong-an@states.png` |
| Contract (CONSUME) | `itinerary-api.md` v0.11 §2.1, §2.4, §2.5, §2.6 |
| ADR | ADR-E03 Decision 5 · ADR-E01 |
| Blocker | B-12 (đóng ở phiếu này), B-13 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T085-1 — RD-62 chỉ đọc máy chủ.** Bỏ `_remote` và mọi nhánh khi nó sai: lưu trên máy, báo phương án giả thành công, danh sách lấy từ job. `OptionsScreen` yêu cầu job có `jobId` và `serverTripId` (`assert`). Phép kiểm đọc thuộc tính của job nên hàm dựng phải bỏ `const`; hiện không nơi nào gọi `const OptionsScreen`. Đọc, chọn, báo, phương án không còn giữ đúng TASK-022, TASK-051, BUG-024.
- **FR-T085-2 — RD-63e chỉ có đường chọn của máy chủ.** `DetailScreen.onChoose` thành bắt buộc; bỏ `_choose` lưu trên máy; `serverBacked` luôn đúng. Mọi thao tác sửa vẫn báo chưa hỗ trợ như BUG-024.
- **FR-T085-3 — Hộp hỏi lại trước khi lên lịch lại** (Sang chốt 24/12). Bỏ năm mục chọn và ô kể thêm. Bấm "Chưa ưng? Lên lịch lại" ở RD-62, hoặc "Lên lịch lại" ở RD-63e, hiện hộp: tiêu đề "Lên lịch lại?", nội dung "AI sẽ làm kết quả mới thay {N} phương án này. Khi AI bắt đầu, các phương án cũ không xem lại được.", hai nút "Xem lại" và "Lên lịch lại". N là số phương án thật; còn 1 thì ghi "thay phương án này" và "phương án cũ".
- **FR-T085-4 — Luôn gửi lượt mới.** Đồng ý thì mở RD-61 bằng `serverTripId` với job mới, để bộ điều khiển gửi `POST plan-jobs` với key mới. Không đặt lại job cũ (`_restartJob`).
- **FR-T085-5 — Không bỏ phương án cũ khi lượt mới chưa được nhận.** `AppState.results` của chuyến đó chỉ xoá khi máy chủ trả `202`. Gửi lỗi hoặc mất mạng thì dòng chờ chọn ở Trang chủ còn nguyên và mở lại được. Trong lúc chờ `202`, Trang chủ chỉ hiện **một** dòng cho chuyến đó: dòng "AI đang lên lịch trình", ẩn dòng chờ chọn cùng `serverTripId`; gửi lỗi thì dòng chờ chọn hiện lại.
- **FR-T085-6 — Xoá `MockPlanner`.** Xoá tệp; bỏ `PlanningJob.round`, `PlanningJob.wishes`; sửa các chú thích còn nhắc phương án giả. Test cần lịch mẫu thì lấy từ `test/support/sample_plan.dart`, cho ra đúng dữ liệu của `MockPlanner.plan(draft)` vòng đầu để kỳ vọng cũ không đổi.

## 4. Giao diện & Trạng thái

| Màn, trạng thái | Hiển thị | Hành động |
|---|---|---|
| RD-62 đang tải | Khung xương | Đóng |
| RD-62 có dữ liệu | Các thẻ theo thứ tự máy chủ | Chọn, xem, báo, lên lịch lại |
| RD-62 lỗi, mất mạng | Câu lỗi hoặc câu mất mạng | Thử lại |
| RD-62 phương án không còn (404, 410) | Câu của máy chủ | "Mở lại chuyến" |
| RD-62 đang gửi Chọn | Nút đóng, "Lên lịch lại" mờ | Đợi |
| Hộp lên lịch lại | Chữ ở FR-T085-3 | "Xem lại" đóng hộp, không đổi gì |
| Đang có lượt chạy | Snackbar "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé", không mở hộp | Đợi |
| RD-61 sau khi đồng ý | Như TASK-021, TASK-084; hình theo TASK-082 nếu phiếu đó đã vào | Như cũ |

RD-62 không có trạng thái rỗng: máy chủ không có phương án thì lượt là `failed` và dừng ở RD-61. Hộp dùng `showAppDialog` sẵn có.

## 5. Giao diện tích hợp & Dữ liệu

Không thêm endpoint. Bearer cho mọi lời gọi; đường dẫn có tiền tố `/api/app/v1`.

| Lời gọi | REQUEST | RESPONSE app đọc |
|---|---|---|
| `POST /planner/trips/{tripId}/plan-jobs` · `Idempotency-Key` | `{}` | `id`, `status`, `optionCount`, `failure` |
| `GET /planner/plan-jobs/{jobId}/options` | — | Như TASK-022, không đổi |
| `POST /itinerary/trips/{tripId}/itinerary/selection` · `Idempotency-Key` | Như TASK-022 | Như TASK-022 |

Backend `origin/main` 47385e4, `PlanJobService.create`: đã có lượt chạy thì trả `409` trước; nhận lượt mới thì xoá hết phương án đang chờ của chuyến trong cùng giao dịch. Vì vậy `202` là mốc phương án cũ mất, kể cả khi lượt mới sau đó lỗi.

## 5b. Data model & Migration

n/a — không lưu cục bộ, không đổi schema.

## 6. Quy tắc nghiệp vụ & Biên

1. App không hiện mục chọn nào mà lựa chọn không được gửi đi.
2. Chặn "Lên lịch lại" theo `AppState.isPlanning`, không theo `running != null`: lượt đã lỗi vẫn nằm ở `running` nhưng không chặn (TASK-021 §6).
3. **Lỗi có sẵn được sửa ở FR-T085-4.** `attach` chỉ gửi lượt mới khi bộ điều khiển còn giữ đúng `jobId` đó. Nếu vừa chạy lượt của chuyến khác, "Lên lịch lại" chỉ hỏi lại lượt cũ, thấy đã xong và mở lại đúng các phương án cũ. Nhánh đó trong `attach` giữ nguyên vì test của TASK-021 đang khoá; RD-62 không dùng tới nữa.
4. **Lỗi có sẵn được sửa ở FR-T085-3.** Nút "Lên lịch lại" ở RD-63e trả `'redo'` khi đóng màn nhưng RD-62 không đọc, nên bấm chỉ quay lại. Nay RD-62 đọc giá trị này và mở hộp.
5. "Thử lại" sau khi gửi lỗi dùng cùng key; sau khi lượt `failed` dùng key mới (TASK-021).
6. Xoá `results` chỉ khi cùng `serverTripId` với lượt vừa được nhận; kết quả chờ của chuyến khác giữ nguyên.
7. Đường thành công của Chọn vẫn gọi `savePlan` để xoá `AppState.results`; lịch hiện ra đọc từ máy chủ.
8. **Lịch giả đã lưu hoặc sửa trên máy.** Bản đang dùng giữ chúng trong bộ nhớ, tắt app là mất; không có tệp nào trên máy. Sau phiếu này không còn đường lưu hay sửa trên máy, và không có lịch cũ nào mở lại được vì vốn không tồn tại sau khi tắt app. Lịch chọn từ lượt thật nằm trên máy chủ, không ảnh hưởng.
9. **Máy chủ đã nhận lượt mà phản hồi mất.** App thấy là lỗi mạng nên giữ dòng chờ chọn, nhưng máy chủ đã bỏ phương án cũ. "Thử lại" gửi cùng key nên nhận lại đúng lượt đó, không tạo lượt thứ hai. Về Trang chủ rồi mở dòng cũ thì gặp `410`, hiện "Mở lại chuyến". Chấp nhận, vì app không phân biệt được với chưa gửi tới.
10. Hộp hỏi lại chỉ nhận một lần đồng ý: chạm nhanh hai lần vẫn một lượt.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (contract) | messageEn (contract) | App hiển thị |
|---|---|---|---|---|
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | Chuyến đi đang được tạo lịch trình, vui lòng chờ. | An itinerary is already being generated for this trip. | Khối lỗi RD-61. Không xoá `results`; mở lại mà máy chủ đã bỏ thì ra trạng thái "không còn" |
| `PLANNER_JOB_NOT_FOUND` | 404 | Không tìm thấy lượt tạo lịch trình. | Generation job not found. | RD-62: câu này + "Mở lại chuyến" |
| `PLANNER_OPTIONS_DISCARDED` | 410 | Các phương án này không còn. Vui lòng mở lại chuyến đi. | These options are no longer available. Please reopen the trip. | Như trên |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Khi chọn: snackbar, mở RD-11 (BUG-024). Khi lên lịch lại: khối lỗi RD-61 |
| `AUTH_*` | 401 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Lỗi chung tại màn; `ApiClient` không có luồng hết phiên, phiếu không thêm |
| Mất mạng, quá giờ, 5xx | — | — | — | RD-61: khối lỗi + Thử lại cùng key; phương án cũ còn ở Trang chủ, trừ trường hợp ở §6 mục 9 |

## 8. NFR liên quan

- NFR-02: không log `tripId`, `jobId`, lý do báo.
- NFR-10: đủ trạng thái ở §4.
- NFR-11: hộp hỏi lại không tràn ở khung 360dp, cỡ chữ 130%; nút ≥48dp.
- Coverage ≥85% dòng cho phần sửa ở `options_screen.dart`, `detail_screen.dart`, `plan_job_controller.dart`, `home_screen.dart` (rule 02).

## 9. Acceptance Criteria (EARS)

- **AC-1** WHEN mở RD-62, THE SYSTEM SHALL chỉ hiện phương án đọc từ `GET plan-jobs/{jobId}/options`. (AC-AI-20.1)
- **AC-2** WHEN người dùng chọn phương án ở RD-62 hoặc RD-63e, THE SYSTEM SHALL chỉ báo "Đã lưu lịch trình." sau khi máy chủ nhận. (AC-AI-20.5)
- **AC-3** WHEN người dùng bấm "Lên lịch lại" ở RD-62 hoặc RD-63e, THE SYSTEM SHALL hiện hộp hỏi lại với số phương án thật, không hiện mục chọn hay ô kể thêm.
- **AC-4** WHEN người dùng bấm "Xem lại", THE SYSTEM SHALL giữ nguyên các phương án và không gọi API.
- **AC-5** WHEN người dùng đồng ý, THE SYSTEM SHALL gửi đúng một `POST plan-jobs` với key mới cho chuyến đó và mở RD-61, kể cả khi vừa chạy lượt của chuyến khác. (AC-AI-22.4)
- **AC-6** WHEN lượt mới gửi lỗi hoặc mất mạng, THE SYSTEM SHALL giữ dòng chờ chọn ở Trang chủ và cho mở lại phương án cũ; trừ khi máy chủ đã nhận lượt mà phản hồi mất, khi đó mở lại hiện câu của máy chủ và "Mở lại chuyến".
- **AC-7** WHEN máy chủ nhận lượt mới, THE SYSTEM SHALL bỏ kết quả cũ của chuyến đó, giữ kết quả của chuyến khác.
- **AC-8** WHEN đang có lượt chạy, THE SYSTEM SHALL báo đợi và không mở hộp; WHEN lượt trước đã lỗi, THE SYSTEM SHALL cho lên lịch lại.
- **AC-9** WHEN phiếu hoàn tất, THE SYSTEM SHALL không còn `MockPlanner` hay `mock_planner` ở bất kỳ đâu trong `lib/`, `test/`.
- **AC-10** WHEN phiếu hoàn tất, THE SYSTEM SHALL có B-12 ở trạng thái Đóng trong BLOCKERS, trỏ tới journal của phiếu.
- **AC-11** WHEN lượt mới đang gửi, THE SYSTEM SHALL hiện đúng một dòng cho chuyến đó ở Trang chủ.

## 10. Test Cases

| TC | Loại | Kịch bản | Kỳ vọng | AC / SP |
|---|---|---|---|---|
| TC-01 | Unit | Dựng `OptionsScreen` với job thiếu `jobId` hoặc `serverTripId` | `AssertionError` | AC-1 |
| TC-02 | Widget | Job đã có sẵn phương án lạ trong bộ nhớ, máy chủ trả 2 phương án khác | Chỉ thấy 2 phương án của máy chủ | AC-1 · SP-02 |
| TC-03 | Widget | Chọn ở RD-62 và ở RD-63e, giữ yêu cầu chưa trả lời | Chưa có "Đã lưu lịch trình."; có sau khi máy chủ nhận | AC-2 · SP-03 |
| TC-04 | Widget | Bấm "Chưa ưng? Lên lịch lại" với 3, 2, 1 phương án | Hộp đúng chữ theo số; không có "Bạn muốn đổi gì?", không ô nhập | AC-3 |
| TC-05 | Widget | "Lên lịch lại" ở RD-63e | Về RD-62 và hộp mở | AC-3 |
| TC-06 | Widget | "Xem lại" | Còn đủ thẻ, 0 `POST` | AC-4 |
| TC-07 | Widget | Đồng ý | 1 `POST` body `{}`, key mới; RD-61 hiện "AI đang lên lịch trình" | AC-5 · SP-02 |
| TC-08 | Widget | Chuyến A chờ chọn; chạy chuyến B tới khi bị huỷ; mở A từ Trang chủ, lên lịch lại | 1 `POST` mới cho A; không mở lại phương án cũ của A | AC-5 |
| TC-09 | Widget | Đồng ý, `POST` mất mạng, "Về Trang chủ", mở lại dòng chờ chọn | Dòng còn, các phương án cũ hiện đủ | AC-6 · SP-07 |
| TC-10 | Unit | Bộ điều khiển nhận `202` cho chuyến A khi `results` là của A; lặp khi là của B | Ca đầu `results` rỗng; ca sau giữ | AC-7 |
| TC-11 | Widget | Lượt chuyến khác đang chạy; ca khác lượt đó đã `failed` | Snackbar, không hộp; hộp mở | AC-8 |
| TC-12 | Widget | Nhận `202` rồi lượt mới `failed` | RD-61 báo lỗi, Thử lại được; Trang chủ không còn dòng phương án cũ | AC-7 |
| TC-13 | Widget | Hộp ở 360dp, chữ 130% | Không tràn, nút ≥48dp | NFR-11 |
| TC-14 | Tĩnh | `grep -rn "MockPlanner\|mock_planner" lib test` | Không có dòng nào | AC-9 |
| TC-15 | Tĩnh | Đọc dòng B-12 | Đóng, có ngày và tên journal | AC-10 |
| TC-16 | Widget | Chạm nhanh hai lần nút "Lên lịch lại" trong hộp | Đúng 1 `POST`, một RD-61 | AC-5 |
| TC-17 | Widget | `POST` treo, thu nhỏ về Trang chủ; sau đó trả lỗi; ca khác trả `202` | Lúc treo có 1 dòng "AI đang lên lịch trình"; lỗi thì 1 dòng chờ chọn; `202` thì 1 dòng đang lên lịch | AC-6, 7, 11 |
| TC-18 | Widget | `POST` mất phản hồi: ca 1 bấm Thử lại; ca 2 về Trang chủ, mở dòng cũ, máy chủ trả `410` | Ca 1 cùng key; ca 2 câu của máy chủ và "Mở lại chuyến" | AC-6 · SP-07 |

**Test cũ chỉ đổi phần dựng, giữ kỳ vọng:**
- `test/itinerary_flow_test.dart` nhóm RD-62: "chọn phương án…", "mở phương án khác…", "báo phương án…" dùng job máy chủ và repository giả trong `test/`.
- `test/itinerary_flow_test.dart` nhóm "Lịch từng ngày của phương án" (đổi ngày, thêm ngày; ghim, đổi giờ, xoá): dựng thẳng `DayPlanView(saved: false)` thay vì `DetailScreen`, vì phần sửa tại chỗ còn trong `DayPlanView` tới phiếu dọn.
- `test/features/itinerary_options/options_artboard_test.dart`: job có `jobId`, `serverTripId`, gắn repository giả.
- `test/features/itinerary/presentation/day_plan_artboard_test.dart`, `test/features/itinerary/presentation/itinerary_server_screen_test.dart`, `test/trips_screen_today_test.dart`: lấy lịch mẫu từ `test/support/sample_plan.dart`; TC-09 của tệp đầu truyền thêm `onChoose`.

### Bảng Type B (Sang duyệt cả 7 test, 24/12)

Treo hard rule #3 theo `00-authority` §A cho đúng bảy test dưới.

| # | Test | Kỳ vọng cũ | Kỳ vọng mới |
|---|---|---|---|
| B1 | `test/itinerary_flow_test.dart` "lên lịch lại: chọn mong muốn rồi mở màn chờ" | Có "Bạn muốn đổi gì?", chọn được mong muốn, rồi "AI đang lên lịch trình" | Có hộp "Lên lịch lại?", đồng ý thì "AI đang lên lịch trình". Đổi tên test |
| B2 | `test/features/itinerary_options/options_screen_remote_test.dart` "chuyến giả cục bộ: giữ như cũ, lưu trên máy, không gửi máy chủ" (BUG-024) | Lưu trên máy, 0 lần gửi | Bỏ, nhánh không còn |
| B3 | Cùng tệp, "chuyến giả cục bộ: RD-63e vẫn sửa được" (BUG-024) | Thêm được hoạt động | Bỏ, nhánh không còn |
| B4 | `test/core_logic_test.dart` nhóm "MockPlanner", 4 test | Giờ đi đường, thứ tự, 3 phương án mẫu | Bỏ cùng lớp |

Kỳ vọng cũ nào khác đỏ thì dừng và báo (hard rule #3).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 24/12):**
- **Q1 → (a):** máy chủ không nhận mong muốn nên thay tấm "Bạn muốn đổi gì?" bằng hộp hỏi lại, chữ theo FR-T085-3; tạm bỏ AC-AI-22.1 tới khi `plan-jobs` nhận mong muốn (§13). Không chọn: giữ tấm mờ, ẩn "Lên lịch lại". Nguồn: page spec RD-62, `itinerary-api.md` §2.1.
- **Thứ tự:** không phụ thuộc TASK-082; phiếu này không sửa `planning_screen.dart`.

**Giả định:**
- A1 — Câu "Kết quả mới sẽ thay ba phương án này." của PRD được viết rõ hơn trong hộp vì phương án cũ mất ngay khi máy chủ nhận lượt, trước khi có kết quả mới.
- A2 — Phương án cũ giữ trong app tới khi có `202` (FR-T085-5): mã hiện tại xoá trước khi gửi, mất mạng là mất đường mở lại dù máy chủ còn.
- A3 — Đã thêm ghi chú "theo staging" vào PRD AC-AI-22.1, 22.3, USERFLOW UF-03 và page spec RD-62 (24/12), không thuộc §12.

**Ghi nhận, ngoài phiếu:**
- App chưa theo dõi `activeJobId` khi gặp `409` (AC-AI-22.6), chỉ báo lỗi.
- `AppState` chỉ giữ một lượt nên chuyến khác vẫn bị chặn, lệch AC-AI-16.5 (Sang chốt 23/12).
- Phiếu dọn mã đọc chuyến trong bộ nhớ (§1) cần viết sau chuỗi này. Đây là đường chết, không phải dữ liệu giả hiện cho người dùng.

**Chưa kiểm:** chưa gọi staging; việc xoá phương án cũ dựa trên mã backend, chưa biết staging chạy đúng bản đó. Lỗi ở §6 mục 3, 4 suy ra từ đọc mã, chưa chạy tái hiện; TC-08 và TC-05 phải đỏ trước khi sửa.

## 12. Files to Create/Modify

- `lib/features/itinerary_options/data/mock_planner.dart` — xoá
- `lib/features/itinerary_options/presentation/options_screen.dart` — sửa
- `lib/features/itinerary/presentation/detail_screen.dart` — sửa
- `lib/features/trip_create/presentation/home_screen.dart` — sửa
- `lib/features/itinerary_options/state/plan_job_controller.dart` — sửa
- `lib/app/app_state.dart` — sửa
- `lib/core/models/models.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/support/sample_plan.dart` — tạo mới
- `test/core_logic_test.dart` — sửa
- `test/itinerary_flow_test.dart` — sửa
- `test/trips_screen_today_test.dart` — sửa
- `test/features/itinerary/presentation/day_plan_artboard_test.dart` — sửa
- `test/features/itinerary/presentation/itinerary_server_screen_test.dart` — sửa
- `test/features/itinerary_options/options_artboard_test.dart` — sửa
- `test/features/itinerary_options/options_screen_remote_test.dart` — sửa
- `test/features/itinerary_options/options_redo_test.dart` — tạo mới
- `test/features/itinerary_options/plan_job_controller_test.dart` — sửa
- `docs/progress/BLOCKERS.md` — sửa
- `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` — sửa
- `docs/progress/journal/2026-12-24-task-085-xoa-mock-planner.md` — tạo mới

Tổng 21 file, trong trần 24. `home_screen.dart` chỉ thêm phần ẩn dòng trùng chuyến. Tệp model chỉ sửa chú thích. Tệp chữ: thêm chữ của hộp; xoá `optionsWishTitle`, `optionsWishHint` nếu không còn ai dùng.

## 13. Handoff cần bổ sung cho backend

Chép vào `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md`, trạng thái "chờ Sang duyệt trước khi gửi".

- **Mong muốn khi lên lịch lại.** Màn cần: RD-62d. Hiện có: `POST /planner/trips/{tripId}/plan-jobs` nhận `{}`. Cần thêm hai field tuỳ chọn theo `docs/rd-spec/api-contracts/plan.md` §2.1: `adjustments` (0 đến 5 giá trị: `more_relaxed`, `less_travel`, `cheaper`, `more_food`, `more_outdoor`) và `extraNarrative`. Không gửi thì chạy như hiện nay. Có rồi thì mở phiếu dựng lại tấm chọn.
- **Chỉnh sửa đi theo phương án khi chọn** (AC-AI-20.3): đã nằm ở B-13, chỉ dẫn chiếu.
