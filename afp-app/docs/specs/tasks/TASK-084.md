# TASK-084: RD-01, RD-61 — Trang chủ và màn chờ AI hết lượt giả

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-083-go-mock-planner (2/3) — TASK-083 RD-31 → **TASK-084 RD-01, RD-61** → TASK-085 RD-62, xoá `MockPlanner`
**Dependencies**: TASK-083 (blocks) — câu kể mở RD-31 bản không còn `MockPlanner`; mã ở `app/feat/task-083`, chưa vào `main` · TASK-026 (đã merge, PR #74): đường sửa chuyến ở RD-31 · `trip-api.md`, `itinerary-api.md` v0.11 (contract, đã ký, `impl`) — không gọi gì mới
**Parallel**: no — còn dep `blocks` TASK-083. `TASKS_DIR=specs/afp-app/docs/specs/tasks bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-084` (24/12): `planning_screen.dart`, `planning_screen_server_trip_test.dart`, `planning_screen_remote_test.dart` (TASK-082) · `trip_info_screen.dart`, `test/trip_create_widget_test.dart` (TASK-083; `trip_info_screen.dart` còn trùng TASK-026 đã merge) · `test/itinerary_flow_test.dart` (TASK-051, 052 đã vào `main`; TASK-085) · `home_screen.dart` (TASK-085) · `lib/core/l10n/strings.dart` (TASK-028, 029, 030, 031, 032, 033, 034, 040, 041, 042, 082, 083, 085; chỉ thêm dòng, vào sau thì rebase). TASK-082 trùng ba tệp màn chờ nhưng **làm sau** phiếu này (Sang chốt 24/12): không chạy song song, khi làm phải đọc lại `planning_screen.dart` rồi gộp
**Trạng thái**: PASS lần 2, 24/12. Sang chốt 24/12: Q1 (a), Type B B1–B5, làm trước TASK-082, đang có lượt AI khác vẫn mở RD-31.

> Quy trình cỡ L theo rule 11 (chạm luồng tạo chuyến đi): test đỏ commit trước, coverage ≥85% cho phần sửa.

## 1. Mục đích & Phạm vi

Trang chủ còn hai nút mở lượt AI giả: "Lên lịch với AI" (câu kể) và "Dùng lịch này". Màn chờ khi đó tạo một chuyến trong bộ nhớ, đếm 2 giây rồi lấy ba phương án của `MockPlanner`. Phiếu này bỏ đường đó: RD-61 chỉ chạy lượt thật, Trang chủ không còn tạo chuyến trên máy.

**Trong phạm vi:**
- RD-61: bỏ nhánh giả trong `PlanningScreen` và phần gọi `MockPlanner`.
- RD-01: câu kể mở RD-31 điền sẵn (Sang chốt 24/12); ẩn mục "Lịch trình mọi người đã đi" cùng dữ liệu cứng; bỏ nhánh giả khi mở dòng chuyến.
- RD-31: tạo chuyến mới xong thì thay chính nó bằng RD-61, để quay lại không tạo chuyến thứ hai.
- Handoff cho backend (§13).

**Ngoài phạm vi:**
- RD-62, tấm "Bạn muốn đổi gì?", xoá tệp `mock_planner.dart`: TASK-085. B-12 đóng ở đó.
- Hình RD-61: TASK-082, làm sau phiếu này. Ở đây giữ nguyên hình đang có, chỉ bỏ nhánh giả.
- Nút Huỷ: RD-61 đang không có nút này, giữ vậy (B-15).
- "Thử một ý tưởng": nội dung tĩnh, chỉ điền ô kể, giữ nguyên.
- Mã đọc chuyến trong bộ nhớ (`AppTripSource`, `ItineraryScreen(trip:)`, `TripInfoScreen(existingTrip:)`): xem §6 mục 8.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-AI-16 (F-16): AC-AI-16.1 đến 16.4, 16.7, 16.8 · FR-AI-17: AC-AI-17.5, 17.6, 17.7 · FR-AI-19 (F-19): AC-AI-19.1, 19.3, 19.7 · NFR-02, NFR-10, NFR-11 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-03, R-03.1, R-03.4 |
| Design | `specs/afp-design/app/pages/rd-01-trang-chu.md` dòng 82, 84 ("Chưa có trong contract · Ẩn mục"), 101 (cách đổi câu kể), 102; `rd-61-ai-dang-len-lich-trinh.md`. Export `exports/screens/rd-01-trang-chu.png`, `rd-01-trang-chu@states.png`, `rd-61-ai-dang-len-lich-trinh.png`, `rd-61-ai-dang-len-lich-trinh@states.png` |
| Contract (CONSUME) | `trip-api.md` `POST /trip/trips` (qua TASK-020, 025) · `itinerary-api.md` v0.11 §2.1, §2.2 (qua TASK-021) |
| ADR | ADR-E03 Decision 5 (hỏi 2 giây một lần) · ADR-E01 |
| Blocker | B-12 (một phần), B-14, B-15 |
| Consumer | Người dùng cuối (EU) |

## 3. Yêu cầu chức năng

- **FR-T084-1 — RD-61 chỉ chạy lượt thật.** Bỏ khỏi `PlanningScreen`: nhánh `addTrip` + đếm 2 giây, hàm `_finish`, import `mock_planner.dart`, mọi chỗ rẽ theo `real`. Hàm dựng yêu cầu `serverTripId` hoặc `existingJob` có `serverTripId` (`assert`). Phép kiểm đọc thuộc tính của job nên hàm dựng phải bỏ `const`; hiện không nơi nào gọi `const PlanningScreen`. Quay lại, thu nhỏ, lỗi, mất mạng, tự mở RD-62 giữ đúng TASK-021, gồm cả thời gian chờ 1,8 giây. Dòng chuyến ở Trang chủ cũng chỉ mở lượt thật: `_openJob` còn hai đường, đã xong mở RD-62, còn lại mở RD-61 với `existingJob`.
- **FR-T084-2 — Câu kể mở RD-31 điền sẵn** (Sang chốt 24/12). Bấm "Lên lịch với AI" mở `TripInfoScreen(initialDraft:)` với nơi nhận ra bằng `TripDraft.fromPrompt` và số người. Chưa tạo chuyến, chưa tạo lượt AI; RD-31 vẫn đọc danh mục và thứ tự điểm đến như TASK-083. Người dùng chọn ngày và ngân sách rồi bấm "Lên lịch với AI" ở RD-31; từ đó đi đúng luồng thật đang có. **Đang có lượt AI của chuyến khác** (Sang chốt 24/12): RD-31 vẫn mở bình thường, "Lưu, lên lịch sau" dùng được; bấm "Lên lịch với AI" ở RD-31 thì báo "AI đang lên lịch một chuyến khác. Bạn đợi một chút nhé" như mã đang có, không gửi gì. Trang chủ không tự kiểm lượt đang chạy.
- **FR-T084-3 — Nói rõ phần chưa gửi được.** Khi RD-31 mở từ câu kể, hiện snackbar: nhận ra nơi thì "Mình đã điền nơi đến. Phần kể thêm chưa gửi được cho AI."; không nhận ra thì "Mình chưa nhận ra nơi đến, bạn chọn giúp nhé. Phần kể thêm chưa gửi được cho AI."
- **FR-T084-4 — Giữ câu kể tới khi có chuyến.** Quay lại từ RD-31 khi chưa tạo chuyến thì ô kể và ba lựa chọn còn nguyên. Chuyến tạo xong trên máy chủ thì cả bốn về trống (AC-AI-16.4).
- **FR-T084-5 — Ẩn "Lịch trình mọi người đã đi".** Bỏ tiêu đề, dải thẻ, ba lịch viết cứng và nút "Dùng lịch này". Không để chỗ trống hay câu "sẽ làm sau".
- **FR-T084-6 — Tạo chuyến mới xong thì RD-31 rời ngăn.** Trong `_onSubmit`, nhánh `TripSubmitCreated` với nút lên lịch mở RD-61 bằng `pushReplacement` thay cho `push`. Tạo lỗi thì không chuyển màn, dữ liệu còn nguyên. Đường sửa chuyến (`_openPlanning`, TASK-026) giữ `push`: chuyến đã có `id`, quay lại chỉ gửi `PATCH`, không tạo chuyến.

## 4. Giao diện & Trạng thái

| Màn, trạng thái | Hiển thị | Hành động |
|---|---|---|
| RD-01, ô kể trống | Nút "Lên lịch với AI" mờ | — |
| RD-01, đã gõ | Nút bật | Mở RD-31 điền sẵn, kèm snackbar |
| RD-01, cuối trang | Kết thúc ở "Thử một ý tưởng"; phần cuối không bị thanh đáy che | — |
| RD-31 từ câu kể, nhận ra nơi | Nơi đến và số người (nếu chọn đúng số) đã điền; ngày, ngân sách trống; nút lên lịch mờ | Chọn ngày, ngân sách |
| RD-31 từ câu kể, không nhận ra nơi (rỗng) | Nơi đến trống, nút mờ | Chọn nơi |
| RD-31, đang có lượt AI của chuyến khác | Như thường, nút không mờ vì lý do này | Lên lịch: snackbar báo đợi, 0 `POST`. "Lưu, lên lịch sau": lưu được |
| RD-31 đang gửi, lỗi, mất mạng | Như TASK-020, TASK-025 | Thử lại |
| RD-61 đang tải, xong, lỗi, bị huỷ, mất mạng | Như màn đang có (TASK-021 §4) | Như TASK-021 |

RD-61 không có trạng thái rỗng (page spec). Màu, chữ lấy token và component sẵn có; không thêm component.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint mới, không đổi body. Hai lời gọi đang có, app dùng lại nguyên:

| Lời gọi | REQUEST | RESPONSE app đọc |
|---|---|---|
| `POST /api/app/v1/trip/trips` · Bearer · `Idempotency-Key` | `TripInput` do `tripInputFromDraft` dựng (TASK-020, 025) | `id`, `version` |
| `POST /api/app/v1/planner/trips/{tripId}/plan-jobs` · Bearer · `Idempotency-Key` | `{}` | `id`, `status`, `optionCount`, `failure` |

Staging không có `POST /trip/trips/from-narrative` (B-14) nên câu kể, "Mấy ngày", "Ngân sách" không có field để gửi. App không nhét chúng vào field khác.

## 5b. Data model & Migration

n/a — không lưu cục bộ, không đổi schema.

## 6. Quy tắc nghiệp vụ & Biên

1. Bấm "Lên lịch với AI" ở RD-01 không tạo gì trên máy chủ. Chuyến chỉ tạo khi bấm nút ở RD-31.
2. "Mấy ngày" không đổi thành ngày đi, ngày về (AC-AI-17.5: thiếu ngày thì nút mờ). "Ngân sách" là mức chữ, không đổi thành số tiền.
3. Số người chỉ điền khi lựa chọn là số thật: "Một mình" là 1, "2 người" là 2. "Nhóm bạn", "Cả nhà" để trống, không đoán 4 hay 5 như mã cũ.
4. Nhận nơi vẫn là so tên trong máy, không gọi AI. Nơi không có trong danh mục thì RD-31 báo như TASK-025.
5. Câu chỉ có khoảng trắng thì nút vẫn mờ. Chạm nhanh hai lần chỉ mở một RD-31.
6. Xoá trống ô kể dựa vào tín hiệu tạo chuyến thành công (`TripSubmitCreated`) trong lúc RD-31 mở từ câu kể còn sống, không dựa vào việc màn đóng lại. Lượt AI gửi lỗi sau khi chuyến đã tạo vẫn tính là đã có chuyến.
7. Không log câu kể (NFR-02): đây là chữ người dùng tự viết.
8. **Chuyến giả đã tạo trước đây.** `AppState` chỉ nằm trong bộ nhớ, không ghi ra máy; thứ duy nhất ghi máy là các cờ ở `flag_store.dart`. Chuyến và lịch của lượt giả vì vậy đã mất mỗi lần tắt app, kể cả ở bản đang dùng. Cập nhật app không làm mất thêm gì và không có chuyến cũ nào để mở lại. Không cần chuyển dữ liệu hay thông báo. Sau phiếu này app không tạo chuyến trong bộ nhớ nữa nên phần mã đọc chúng thành đường chết, dọn ở phiếu riêng vì nhiều test đang dùng.
9. Đang có lượt AI của chuyến khác chỉ chặn nút lên lịch ở RD-31 (`AppState.isPlanning`), chặn trước khi gửi `POST /trip/trips`. Lượt đã lỗi không chặn.
10. **Quay lại sau khi tạo chuyến mới.** RD-61: quay lại, thu nhỏ đều về Trang chủ. RD-62: nút đóng về Trang chủ; nút quay lại của máy về màn đã mở RD-31, tức Trang chủ khi vào từ câu kể, RD-11 khi tạo từ đó. Không trường hợp nào thấy lại RD-31.
11. **Màn chờ kết quả đóng của RD-31.** `TripsScreen._push` chờ RD-31 đóng để tải lại danh sách. Với `pushReplacement`, danh sách RD-11 tải lại sau khi người dùng quay lại RD-11, không phải lúc mở RD-61, nên có chuyến vừa tạo và trạng thái mới. Trang chủ, Trang cá nhân không chờ. Các lời gọi `TripInfoScreen.server` không đổi.
12. Câu có nơi nhận ra và nơi không nhận ra thì chỉ điền nơi nhận ra. App không biết đã sót nơi nào nên snackbar vẫn là "Mình đã điền nơi đến…"; người dùng thấy danh sách ở RD-31 và tự thêm.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi | messageEn | App hiển thị |
|---|---|---|---|---|
| `TRIP_VALIDATION_FAILED` | 422 | Thông tin chuyến đi chưa hợp lệ. | Trip details are invalid. | RD-31, dưới đúng dòng (TASK-020) |
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | Chuyến đi đang được tạo lịch trình, vui lòng chờ. | An itinerary is already being generated for this trip. | RD-61, khối lỗi như TASK-021 |
| `PLANNER_JOB_NOT_FOUND` | 404 | Không tìm thấy lượt tạo lịch trình. | Generation job not found. | RD-61, khối lỗi, "Về Trang chủ" |
| `AUTH_*` | 401 | theo `account-api.md` §4.1 | theo `account-api.md` §4.1 | Lỗi chung tại màn đang gọi. `ApiClient` không có luồng hết phiên, phiếu không thêm |
| Mất mạng, quá giờ, 5xx | — | — | — | RD-31: banner + Thử lại. RD-61: khối lỗi + Thử lại, cùng key |

## 8. NFR liên quan

- NFR-02: không log câu kể, `tripId`, token.
- NFR-10: đủ trạng thái ở §4.
- NFR-11: cỡ chữ 130% ở khung 360dp, RD-01 cuộn hết không tràn; snackbar đọc được bằng trình đọc màn hình; nút ≥48dp.
- Coverage ≥85% dòng cho phần sửa ở `home_screen.dart`, `planning_screen.dart`, `trip_info_screen.dart` (rule 02).

## 9. Acceptance Criteria (EARS)

- **AC-1** WHEN ô kể trống hoặc chỉ có khoảng trắng, THE SYSTEM SHALL để nút "Lên lịch với AI" mờ. (AC-AI-16.1)
- **AC-2** WHEN người dùng kể câu có tên nơi rồi bấm "Lên lịch với AI", THE SYSTEM SHALL mở RD-31 với các nơi đó theo thứ tự trong câu, và không gọi API nào tạo chuyến hay lượt AI.
- **AC-3** WHEN câu kể không có nơi nào nhận ra, THE SYSTEM SHALL mở RD-31 với nơi đến trống và nói rõ là chưa nhận ra.
- **AC-4** WHEN RD-31 mở từ câu kể, THE SYSTEM SHALL báo phần kể thêm chưa gửi được cho AI.
- **AC-5** WHEN người dùng chọn "Mấy ngày", "Ngân sách", "Nhóm bạn" hoặc "Cả nhà", THE SYSTEM SHALL để ngày, ngân sách, số người tương ứng ở RD-31 trống.
- **AC-6** WHEN người dùng quay lại từ RD-31 mà chưa tạo chuyến, THE SYSTEM SHALL giữ câu kể và ba lựa chọn; WHEN chuyến đã tạo trên máy chủ, THE SYSTEM SHALL xoá trống cả bốn.
- **AC-7** WHEN Trang chủ hiện, THE SYSTEM SHALL không hiện "Lịch trình mọi người đã đi" và "Dùng lịch này".
- **AC-8** WHEN mở RD-61, THE SYSTEM SHALL chỉ hiện "Lịch trình đã sẵn sàng" sau khi máy chủ báo lượt `succeeded`, và không thêm chuyến vào `AppState.trips`.
- **AC-9** WHEN chạm dòng chuyến đang có lượt, THE SYSTEM SHALL mở RD-61 hoặc RD-62 của lượt đó, không mở RD-31 và không gửi lượt mới.
- **AC-10** WHEN phiếu hoàn tất, THE SYSTEM SHALL không còn tham chiếu `MockPlanner` hay `mock_planner.dart` trong `home_screen.dart` và `planning_screen.dart`.
- **AC-11** WHEN danh mục điểm đến từng lỗi mạng trong RD-31 mở từ câu kể và mạng đã có lại, THE SYSTEM SHALL tải lại danh mục và tạo chuyến ngay ở lần bấm đầu, không báo lại lỗi cũ.
- **AC-12** WHEN chuyến mới đã tạo và RD-61 hoặc RD-62 đang mở, THE SYSTEM SHALL không cho quay lại RD-31 của chuyến đó; vào từ câu kể thì quay lại về Trang chủ, tổng cộng đúng một `POST /trip/trips`.
- **AC-13** WHEN tạo chuyến gặp mất mạng hoặc lỗi, THE SYSTEM SHALL ở lại RD-31 với đủ dữ liệu đã nhập và cho thử lại cùng key.
- **AC-14** WHEN đang có lượt AI của chuyến khác, THE SYSTEM SHALL vẫn mở RD-31 từ câu kể, cho "Lưu, lên lịch sau", và khi bấm lên lịch thì báo đợi mà không gửi `POST` nào.

## 10. Test Cases

| TC | Loại | Kịch bản | Kỳ vọng | AC / SP |
|---|---|---|---|---|
| TC-01 | Widget | Ô kể trống, ba dấu cách, rồi có chữ | Mờ, mờ, bật | AC-1 |
| TC-02 | Widget | "Huế rồi Đà Nẵng, thích biển", chọn "2 người", bấm nút | RD-31 có Huế, Đà Nẵng đúng thứ tự, 2 người; 0 `POST`; không có RD-61 | AC-2 · SP-02 |
| TC-03 | Widget | "đi biển cho mát" | RD-31 trống nơi đến, câu "chưa nhận ra", nút mờ | AC-3 |
| TC-04 | Widget | Câu có nơi | Snackbar đúng chữ FR-T084-3 | AC-4 |
| TC-05 | Widget | Chọn "3 ngày", "Tiết kiệm", "Nhóm bạn"; lặp với "Cả nhà" | Ngày, ngân sách, số người trống | AC-5 |
| TC-06 | Widget | Mở RD-31 rồi quay lại | Chữ và ba lựa chọn còn nguyên | AC-6 |
| TC-07 | Widget | Đi hết: chọn ngày, ngân sách, `POST` trả 201, lượt AI chạy, thu nhỏ | Đúng 1 `POST` chuyến, 1 `POST` lượt; về Trang chủ ô kể trống; dòng "AI đang lên lịch trình" | AC-6, 8 · SP-02 |
| TC-08 | Widget | Như TC-07 nhưng bấm "Lưu"; ca khác `POST` lỗi 500 rồi quay lại | Ca đầu xoá trống; ca sau giữ câu | AC-6 |
| TC-09 | Widget | Cuộn hết Trang chủ, cỡ chữ 100% và 130%, khung 360dp | Không có hai chữ ở AC-7, không tràn, thẻ ý tưởng không bị thanh đáy che | AC-7 |
| TC-10 | Widget | RD-61 có `serverTripId`, máy chủ giữ `running` 10 giây rồi `succeeded` | Trước đó không có "đã sẵn sàng"; `AppState.trips` rỗng | AC-8 · SP-02 |
| TC-11 | Widget | RD-61 khi `POST` lượt mất mạng, bấm Thử lại | Khối lỗi; gửi lại cùng key; không có phương án giả | AC-8 · SP-07 |
| TC-12 | Unit | Dựng `PlanningScreen` không có chuyến máy chủ | `AssertionError` | AC-8 |
| TC-13 | Widget | Dòng chuyến: lượt đang chạy, đã xong, đã lỗi | RD-61, RD-62, RD-61 với lỗi; 0 `POST` | AC-9 |
| TC-14 | Widget | Chạm nhanh hai lần nút "Lên lịch với AI" | Một RD-31 | AC-2 |
| TC-15 | Tĩnh | `grep -n "MockPlanner\|mock_planner" lib/features/trip_create/presentation/home_screen.dart lib/features/itinerary_options/presentation/planning_screen.dart` | Không có dòng nào | AC-10 |
| TC-16 | Widget (hồi quy, review TASK-083) | Câu kể có 2 nơi, danh mục lỗi mất mạng khi vào RD-31; có mạng lại, chọn ngày và ngân sách, bấm "Lên lịch với AI" một lần. Lặp với "Lưu" | Danh mục được tải lại, đúng 1 `POST` chuyến, mở RD-61 (ca sau: báo đã lưu); không còn câu mất mạng | AC-11 · SP-02 |
| TC-17 | Widget (hồi quy) | Từ câu kể tạo chuyến, tới RD-61: nút quay lại của máy; ca khác bấm thu nhỏ | Trang chủ, không còn RD-31 trong ngăn; 1 `POST` chuyến | AC-12 · SP-02 |
| TC-18 | Widget (hồi quy, tái hiện ở lần chấm 1) | Như trên, lượt `succeeded`, tự mở RD-62: nút quay lại của máy; ca khác nút đóng | Trang chủ, không còn RD-31; 1 `POST` chuyến. Phải đỏ trước khi sửa | AC-12 · SP-02 |
| TC-19 | Widget | `POST` chuyến mất mạng, rồi Thử lại thành công | Trước đó vẫn ở RD-31, nơi đến, ngày, ngân sách còn nguyên; hai lần gửi cùng key; mở RD-61 | AC-13 · SP-07 |
| TC-20 | Widget | Đang có lượt của chuyến B, kể câu mới, bấm nút; điền đủ, bấm lên lịch; rồi bấm "Lưu, lên lịch sau" | RD-31 mở; snackbar báo đợi, 0 `POST`; sau đó 1 `POST` chuyến, 0 `POST` lượt, mở RD-11; lượt B không đổi | AC-14 |
| TC-21 | Widget | Câu "Huế rồi Lô Lô Chải" | RD-31 chỉ có Huế, snackbar "Mình đã điền nơi đến…" | AC-2 |
| TC-22 | Widget | Tạo chuyến từ RD-11 tới RD-62, nút quay lại của máy | Về RD-11, có một `GET /trip/trips` mới sau khi quay lại, có chuyến vừa tạo, không còn RD-31 | AC-12 |

TC-17, 18, 22: kiểm "không còn RD-31" bằng `find.byType(TripInfoScreen, skipOffstage: false)` sau khi chờ hết hiệu ứng chuyển màn; không thì RD-31 nằm dưới màn khác vẫn bị coi là đã mất.

Host test có hai lớp `ProviderScope`: provider ở lớp ngoài không thấy giá trị ghi đè của lớp trong, trừ khi khai `dependencies` hoặc dựng lại ở lớp trong (xem ghi chú TASK-083 §10).

**Test cũ chỉ đổi phần dựng, giữ kỳ vọng:** `test/itinerary_flow_test.dart` "lên lịch lại: chọn mong muốn rồi mở màn chờ" đang dùng job không có chuyến máy chủ. Cho job `serverTripId`, `jobId` và gắn repository giả trong `test/`. Kỳ vọng của test này đổi ở TASK-085, không đổi ở đây.

### Bảng Type B (Sang duyệt 24/12)

Treo hard rule #3 theo `00-authority` §A cho đúng B1 đến B4.

| # | Test | Kỳ vọng cũ | Kỳ vọng mới |
|---|---|---|---|
| B1 | `test/widget_test.dart` "Gõ câu thì bật nút lên lịch và mở màn AI đang lên lịch" | Bấm nút hiện "AI đang lên lịch trình", sau 5 giây có "Bạn thích lịch nào?" | Bấm nút mở RD-31 có Đà Lạt; không có RD-61, RD-62. Đổi tên test |
| B2 | `test/trip_create_widget_test.dart` "lịch trình chia sẻ: dùng lịch mở màn lên lịch" | Bấm "Dùng lịch này" mở màn chờ | Cuộn hết trang, không có mục và nút này. Đổi tên test |
| B3 | `test/features/itinerary_options/planning_screen_server_trip_test.dart` "TC-20 · không có serverTripId (luồng Trang chủ)…" | `AppState.trips` có 1 chuyến, đang lên lịch | Bỏ, thay bằng TC-12 |
| B4 | `test/features/trip_create/home_job_row_test.dart` "lượt giả (không có serverTripId) giữ nhánh cũ: chuyến idle mở RD-31" | Mở RD-31 | Bỏ, nhánh không còn |
| B5 | `test/features/trip_create/trip_info_back_dialog_test.dart` "chuyến mới đã tạo xong rồi quay lại từ màn chờ: không hỏi" (TASK-026) | Gỡ RD-61 thì còn RD-31, bấm quay lại ở RD-31 không hỏi | Thay đoạn từ `Navigator…pop()` tới `_back` bằng: `PlanningScreen` `findsOneWidget`; `TripInfoScreen` với `skipOffstage: false` `findsNothing`; `await _systemBack(tester)`; `find.text('Mở')` `findsOneWidget`. Giữ nguyên hai `expect` cũ và tên test. Đã chạy thử khi chấm lần 2: xanh với mã mới, đỏ với mã cũ |

B5 đỏ do FR-T084-6: test bấm `BackButton` của RD-31, nay không còn. Đang có lượt AI khác mà mở từ câu kể: đọc `test/`, không thấy test cũ nào khoá hành vi này ở Trang chủ; các test báo đợi ở RD-31 (`trip_info_create_remote_test.dart`, `trip_info_edit_remote_test.dart`) giữ nguyên.

Kỳ vọng cũ nào khác đỏ thì dừng và báo, không tự sửa (hard rule #3).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 24/12):**
- **Q1 → (a):** staging chưa có `from-narrative` (B-14) nên "Lên lịch với AI" mở RD-31 điền sẵn; hai câu chữ ở FR-T084-3 dùng được. Không chọn: báo "chưa hỗ trợ", ẩn khối kể. Nguồn: page spec RD-01, phần Ghi chú.
- **Thứ tự:** phiếu này làm trước TASK-082, viết theo `planning_screen.dart` hiện tại. TASK-082 làm sau, đọc lại màn chờ và gộp: không còn lượt giả, `PlanningScreen` bắt buộc có chuyến máy chủ, test TC-20 cũ trong `planning_screen_server_trip_test.dart` đã bỏ nên số dòng nêu ở phiếu đó sẽ lệch.
- **Đang có lượt AI của chuyến khác:** "Vẫn mở Thông tin chuyến" (FR-T084-2).

**Đã chốt:** Sang duyệt B5 ở §10 (24/12), tệp test đó đã có trong §12.

**Giả định:**
- A1 — Ẩn "Lịch trình mọi người đã đi" theo page spec dòng 84 và quy ước 23/12; Sang duyệt cùng B2.
- A2 — "Nhóm bạn", "Cả nhà" để trống số người, vì điền 4 hay 5 là app tự đoán.
- A3 — AC-AI-16.4, 16.7, 16.8 (tạo chuyến ngay từ câu kể, hỏi số người, AI tự chọn nơi) chưa đạt cho tới khi có B-14. Đã thêm ghi chú "theo staging" vào PRD FR-AI-16, AC-KP-64.5, USERFLOW UF-03 và page spec RD-01 (24/12), không thuộc §12.

**Ghi nhận, ngoài phiếu:**
- **Tạo chuyến trùng khi quay lại.** Có thật ở mã hiện tại: RD-31 mở RD-61 bằng `push`, RD-61 thay bằng RD-62, RD-62 không chặn quay lại, nên về RD-31 còn đủ dữ liệu và gửi được `POST` thứ hai với key mới. FR-T084-6 sửa. **Còn lại hai ca chưa xử lý:** (1) `POST` chuyến quá giờ nhưng máy chủ đã tạo, người dùng rời RD-31 thay vì bấm Thử lại: key nằm trong `tripSubmitControllerProvider` (`autoDispose`) nên mất theo, lần sau tạo chuyến thứ hai; ở lại và Thử lại thì cùng key, không trùng. (2) Chuyến tạo xong nhưng lượt AI gửi lỗi, người dùng về Trang chủ không thấy chuyến rồi kể lại.
- Chặn lên lịch khi chuyến khác đang chạy lệch PRD AC-AI-16.5 (các chuyến không chặn nhau). Giữ theo chốt 24/12; bỏ chặn cần `AppState` theo dõi nhiều lượt.
- Trang chủ không đọc `GET /trip/trips`, nên "Chuyến của bạn" chỉ có lượt trong phiên. Sau phiếu này chuyến đã lưu chỉ thấy ở "Chuyến đi của tôi". Cần phiếu riêng.
- "Hồ Chí Minh" từ câu kể không khớp "TP.HCM" của danh mục (đã ghi ở TASK-083 §11). Với cách đã chốt, lỗi này lộ rõ hơn: RD-31 báo nơi chưa có trong danh sách. Nên mở BUG và sửa sớm.
- App chưa dùng `activeJobId` khi gặp `409 PLANNER_JOB_ALREADY_RUNNING` (AC-AI-22.6).

**Chưa kiểm:** chưa gọi staging khi viết phiếu; B-14 dựa trên lần kiểm 23/12 và mã backend `origin/main` 47385e4. Số dòng, tên hàm theo `app/feat/task-083` (9b8b51d); đọc lại khi bắt đầu làm.

## 12. Files to Create/Modify

- `lib/features/itinerary_options/presentation/planning_screen.dart` — sửa
- `lib/features/trip_create/presentation/home_screen.dart` — sửa
- `lib/features/trip_create/presentation/trip_info_screen.dart` — sửa
- `lib/core/l10n/strings.dart` — sửa
- `test/features/trip_create/home_compose_to_trip_test.dart` — tạo mới
- `test/features/trip_create/home_job_row_test.dart` — sửa
- `test/features/itinerary_options/planning_screen_server_trip_test.dart` — sửa
- `test/features/itinerary_options/planning_screen_remote_test.dart` — sửa
- `test/widget_test.dart` — sửa
- `test/features/trip_create/trip_info_back_dialog_test.dart` — sửa (B5)
- `test/trip_create_widget_test.dart` — sửa
- `test/itinerary_flow_test.dart` — sửa
- `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md` — sửa
- `docs/progress/journal/2026-12-24-task-084-trang-chu-man-cho.md` — tạo mới

Tổng 14 file. `trip_info_screen.dart` chỉ đổi một chỗ mở RD-61, không đổi hình hay trạng thái RD-31, nên phiếu vẫn tính 2 màn (RD-01, RD-61), trong trần. Tệp chữ: thêm hai câu FR-T084-3; xoá `homeSharedPlans`, `homeUsePlan`, `planningOptions`, `planningChoices` nếu không còn ai dùng.

## 13. Handoff cần bổ sung cho backend

Chép vào `docs/progress/cr-drafts/HANDOFF-backend-lich-trinh-rd.md`, trạng thái "chờ Sang duyệt trước khi gửi".

- **Tạo chuyến từ câu kể (B-14).** Màn cần: RD-01. Đặc tả đã có ở `docs/rd-spec/api-contracts/trip.md` §2.3 `POST /trip/trips/from-narrative`; staging chưa có. Có rồi thì câu kể tạo chuyến và lượt AI ngay, bỏ bước RD-31.
- **Danh sách lịch chia sẻ cho Trang chủ.** Màn cần: RD-01, mục "Lịch trình mọi người đã đi". Backend có đọc theo hồ sơ (`/community/profiles/{id}/shared-trips`), theo nơi (`/community/places/{id}/shared-trips`) và tạo bản sao (`POST /community/shared-trips/{id}/copies`), chưa thấy danh sách công khai chung. Hỏi backend: `GET /community/feed` có dùng cho mục này được không, hay cần route riêng trả tên lịch, ảnh, số ngày, số điểm dừng, người đăng.
- **Huỷ lượt AI (B-15).** Màn cần: RD-61. Đặc tả `docs/rd-spec/api-contracts/plan.md` §2.3; contract đang ký đã gỡ route này ở v0.10. Có route thì viết phiếu riêng thêm nút Huỷ.
