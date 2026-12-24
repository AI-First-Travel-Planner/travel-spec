# TASK-082: RD-61 — Màn chờ AI theo artboard (cảnh trời, quả cầu ảnh, ba thẻ xoè)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-021 (blocks, đã merge PR app #37): lượt AI thật, `PlanJobState`, bộ hỏi, thu nhỏ, báo khi đóng màn; phiếu này chỉ đổi hình, không đổi logic · TASK-084 (blocks): bỏ lượt giả trong `planning_screen.dart`, làm trước phiếu này (Sang chốt 24/12) · Việc RD-62 theo artboard (file; cỡ S nên không có phiếu, AC ở `docs/progress/journal/2026-12-23-rd-62-so-sanh-theo-artboard.md`; đang dở ở nhánh `app/tweak/rd-01-trang-chu`, chưa commit): cùng sửa `lib/core/widgets/place_image.dart` (RD-62 thêm `alignment`, phiếu này thêm hàm tra ảnh trả `null`); khác dòng, phiếu nào làm sau thì rebase · `itinerary-api.md` v0.11 §3.1 (contract, đã ghim): chỉ đọc `PlanJob` qua state sẵn có, không gọi endpoint mới
**Parallel**: no — còn dep `blocks` TASK-084 (trùng `planning_screen.dart`, `planning_screen_server_trip_test.dart`, `planning_screen_remote_test.dart`, `strings.dart`) · `TASKS_DIR=specs/afp-app/docs/specs/tasks task-collision.sh "Hoàn thiện" TASK-082` (23/12) ra: `pubspec.yaml` trùng TASK-028, 029 (đã merge), 030, 031, 034, 035, 037–044 · `lib/core/l10n/strings.dart` trùng TASK-028, 029 (đã merge), 030–034, 040–042. Ngoài script: `lib/core/widgets/place_image.dart` trùng việc RD-62 theo artboard (chưa có phiếu, chưa commit). Mỗi bên chỉ thêm dòng riêng (khai phông, hằng chuỗi, hàm tra ảnh), phiếu làm sau rebase là xong; không chạy song song với việc RD-62 ở cùng `place_image.dart`
**Trạng thái**: Task-review PASS (lần 2, 24/12). Lần 1 NEEDS-FIX đã sửa: bốn câu luôn nằm chồng trong bong bóng để test TASK-021 dòng 192–194 giữ nguyên (FR-T082-3); dòng nhỏ khi lỗi, huỷ, mất mạng (FR-T082-2, §4); dependency RD-62 trỏ journal cỡ S. Chờ Sang duyệt để commit `spec(TASK-082)`. Cỡ quy trình **L** theo rule 11: §12 có 17 file, vượt ngưỡng 12 file của cỡ M (Sang chốt cỡ M lúc mở việc, trước khi chốt thêm phông và sửa test). Sang chốt 23/12 khi viết phiếu: thêm phông Phudu; tự mở RD-62 sau 2,6 giây (Type B); bỏ nút chữ "Thu nhỏ" và "Xem N phương án" theo artboard (Type B); lỗi hiện trên cảnh đứng yên trong thẻ trắng. Ledger: `docs/progress/journal/2026-12-23-rd-61-man-cho-theo-artboard.md`
**Ghi chú 24/12**: Sang chốt làm TASK-084 trước phiếu này. Khi triển khai, đọc lại `planning_screen.dart` và hai tệp test màn chờ sau TASK-084 rồi gộp: không còn lượt giả, các số dòng test nêu dưới đây có thể lệch.

## 1. Mục đích & Phạm vi

Màn chờ AI (RD-61) đã chạy lượt thật từ TASK-021 nhưng vẫn mang hình cũ: thanh tiêu đề xanh, nền sáng, quả cầu chỉ có icon, bốn câu xếp dọc, nút chữ ở chân màn. Bảng đối chiếu 22/12 ghi đây là màn lệch artboard rõ nhất. Phiếu này dựng lại hình theo page spec và prototype:

- Toàn màn là cảnh trời xanh, không thanh tiêu đề: mặt trời, hai đám mây, hai lớp đồi có cây, con đường chấm trôi ngang, dải chân xanh đậm.
- Tên điểm đến chữ vàng viền xanh đậm, nghiêng nhẹ, phông Phudu; cỡ chữ nhỏ dần theo độ dài tên.
- Quả cầu có ảnh điểm đến, năm icon chạy vòng. Một bong bóng trắng đổi lần lượt bốn câu La Cà kể. La Cà cầm bản đồ đi trên đường.
- Khi xong: các thẻ ảnh xoè đánh số (theo `optionCount`), La Cà vui, tự mở RD-62 sau 2,6 giây.
- Lỗi, bị huỷ, hết giờ, mất mạng: cảnh đứng yên, khối lỗi hiện có đặt trong thẻ trắng ở giữa.
- Máy tắt hiệu ứng: mọi thứ đứng yên, bong bóng giữ câu đầu.

**Trong phạm vi:** hình RD-61 ở cả lượt thật và lượt giả (hai đường dùng chung `build`); chuyển bốn câu La Cà và chân "Đang mở các phương án" sang `strings.dart`; thêm phông Phudu; sửa cách tìm nút và thời gian chờ trong hai tệp test cũ theo Type B Sang chốt.

**Ngoài phạm vi:** logic lượt (gửi, hỏi, thu nhỏ, báo khi đóng màn, thử lại) giữ nguyên TASK-021. Nút Huỷ (PRD AC-AI-19.6) chưa làm: design ghi "không có nút huỷ", TASK-021 Q1 (a), staging chưa có route huỷ (BLOCKERS B-15). Gỡ lượt giả khỏi `lib/` thuộc B-12. Dòng chuyến ở Trang chủ (RD-61b) và snackbar không đổi. Icon Phosphor cho màn này (§11 A1).

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-AI-19: AC-AI-19.2 (kể việc AI làm, không phần trăm, "Thường mất dưới một phút"), AC-AI-19.4 ("Lịch trình đã sẵn sàng" rồi tự mở RD-62), AC-AI-19.7 (lỗi: Thử lại, Về Trang chủ) |
| FL | F-19 (FEATURE-LIST v1.7) |
| US + Journey | UF-03 (USERFLOW v1.2): RD-61, RD-61c, RD-61f; R-03.4, R-03.6, R-03.7 |
| NFR | Rule 04: vùng chạm ≥48dp, chữ hệ thống 130% không vỡ bố cục, mô tả cho trình đọc màn hình; 4 trạng thái màn |
| ADR | Không có ADR mới. Giữ ADR-E03 Decision 5 (hỏi 2 giây một lần) qua TASK-021 |
| Design | `specs/afp-design/app/pages/rd-61-ai-dang-len-lich-trinh.md` (Bố cục, Trạng thái, Dữ liệu hiển thị, Tiêu chí hiển thị) · export `exports/screens/rd-61-ai-dang-len-lich-trinh.png`, `@states.png` (khung RD-61, 61c) · prototype `prototype/man-61.js`, `prototype/app.css` dòng 146–205 · `DESIGN.md` dòng 369 (Phudu 700 cho tên điểm đến) · `MASTER.md` §6 (trạng thái chung) |
| Contract CONSUME | `itinerary-api.md` v0.11 §3.1 `PlanJob` (`status`, `optionCount`, `failure.messageVi`, `failure.messageEn`): đọc qua `PlanJobState` của TASK-021, không gọi thêm |
| Consumer | Người dùng cuối (EU) |
| Chain | Không có. Phiếu trước: TASK-021 (logic lượt). Đối chiếu: `docs/progress/journal/2026-12-22-doi-chieu-ui-artboard-rd.md` dòng RD-61 |

## 3. Yêu cầu chức năng

- **FR-T082-1 — Cảnh nền.** Màn bỏ `AppBar` và nền chuyển sắc cũ. Thay bằng cảnh vẽ theo `app.css` dòng 147–163: nền trời bốn nấc màu từ trên xuống; mặt trời có hai vòng quầng, nhấp nhô 12 giây; hai đám mây trôi ngang (26 giây, 19 giây); hai lớp đồi lặp sau mỗi 360 điểm, trôi liền mạch (lớp xa 14 giây, lớp gần 8 giây), lớp gần có bốn cây; dải đất xanh đậm có viền cát; đường chấm trắng trôi (0,7 giây). Cảnh không nhận chạm, ẩn khỏi trình đọc màn hình. Bố cục đặt theo tỷ lệ khung artboard 360×780 và co theo chiều cao màn. Khi lượt xong hoặc lỗi, cảnh dừng tại chỗ (không giật về đầu).
- **FR-T082-2 — Khối chữ trên.** Dòng nhỏ trắng, giữ đúng chữ của mã hiện tại: "Lịch trình đã sẵn sàng" khi xong; "Chưa lên được lịch trình" khi lượt `failed`; "AI đang lên lịch trình" ở mọi trạng thái còn lại (đang chạy, bị huỷ, hết giờ, mất mạng, `PlanLost`). Tên chuyến lấy `Trip.title` (một nơi: tên nơi; nhiều nơi: "A, B và N nơi"), phông Phudu 700, màu `AppColors.ai`, viền dày xanh đậm, bóng đổ, nghiêng −3°. Cỡ chữ theo độ dài tên (đếm ký tự): dưới 8 ký tự là 68, dưới 12 là 52, còn lại 34; ba cỡ khai trong `AppTypography`. Tên dài được xuống tối đa hai dòng rồi co lại cho vừa, không tràn. Dòng phụ "{N} ngày, {M} người" như hiện nay; thiếu số người thì chỉ ghi số ngày. Lúc mở màn, tên hiện bằng hiệu ứng bật (xoay từ −9°, phóng từ 0,6).
- **FR-T082-3 — Quả cầu và bong bóng (đang lên lịch).** Quả cầu tròn viền trắng, ảnh điểm đến đầu tiên lấy qua `PlaceImage`; nơi chưa có ảnh trong `assets/photos` thì nền vàng và icon bản đồ, không dùng ảnh chung `palms.jpg`. Năm icon (máy ảnh, giường, dao nĩa, xe, ô) trong vòng tròn trắng chạy vòng quanh quả cầu 24 giây một vòng, icon luôn đứng thẳng, mỗi icon một màu. Bên dưới là một bong bóng trắng có đuôi, đổi lần lượt bốn câu (mỗi câu 3 giây, hết bốn câu thì lặp), mỗi câu kèm icon; không có số phần trăm. Như prototype, cả bốn câu luôn nằm chồng trong bong bóng: chỉ câu đến lượt hiện rõ, ba câu kia trong suốt và ẩn khỏi trình đọc màn hình. Không đổi chữ trong một ô duy nhất, để test TASK-021 dòng 192–194 (mỗi câu `findsOneWidget`) giữ nguyên. La Cà cầm bản đồ (`assets/mascot/la_ca_bando.png`) lắc lư đi trên đường. Chân màn: dòng đậm "Thường mất dưới một phút", dòng thường "Bạn cứ dùng app, xong mình báo". Nút tròn mũi tên xuống ở góc trên trái, nền trắng mờ, tooltip và nhãn đọc màn hình "Thu nhỏ, AI vẫn làm tiếp", vùng chạm 48dp; bấm thì thu nhỏ như TASK-021. Bỏ nút chữ thu nhỏ ở chân màn. Dải báo lỗi khi hỏi (`pollError`) giữ nguyên, đặt trên chân màn.
- **FR-T082-4 — Khi xong.** Cùng cảnh nền, chỉ thay phần trước: quả cầu thành các thẻ ảnh xoè (số thẻ bằng `optionCount`, 1 đến 3; ba thẻ thì lệch −94/0/+94 điểm, nghiêng −8°/0°/8°, bật lên lần lượt cách 0,1 giây), mỗi thẻ có số tròn vàng ở góc. Cả cụm thẻ là một nút, nhãn đọc màn hình "Xem N phương án"; bấm thì mở RD-62 ngay. Bong bóng ghi "Mình có N phương án cho bạn!". La Cà vui (`assets/mascot/la_ca_happy.png`). Chân màn "Đang mở các phương án". Không còn nút thu nhỏ. Không bấm gì thì tự mở RD-62 sau **2,6 giây** (thay 1,8 giây, Type B Sang chốt 23/12), bằng `pushReplacement` như cũ. `optionCount` trống: không xoè thẻ đánh số, hiện một thẻ ảnh không số, câu "Lịch trình đã sẵn sàng" và nút "Xem phương án" (§11 A2).
- **FR-T082-5 — Lỗi, bị huỷ, hết giờ, mất mạng.** Giữ cảnh (đứng yên) và khối chữ trên. Ẩn quả cầu, bong bóng, La Cà đi bộ, chân màn. Khối lỗi hiện có (`_ProblemPanel`: La Cà theo tâm trạng, câu, "Thử lại" nếu thử lại được, "Về Trang chủ") đặt trong thẻ nền `AppColors.surface` bo góc ở giữa màn. Câu, nút và hành vi từng trạng thái giữ đúng TASK-021 (§7).
- **FR-T082-6 — Phông, màu, chữ, tắt hiệu ứng.** Thêm phông Phudu 700 vào `assets/fonts/phudu/`, khai `pubspec.yaml`, đăng ký giấy phép OFL vào trang Giấy phép lúc khởi động, thêm một dòng `docs/tech-stack-deps.md`. Màu cảnh, màu icon vòng, màu thẻ khai trong `AppIllustration` (nhóm "Cảnh RD-61", ghi `⏳ chờ brand`), không viết mã màu hay cỡ chữ ngoài thư mục token (`no_hardcoded_style_test.dart`). Bốn câu La Cà và "Đang mở các phương án" chuyển vào `strings.dart`. Khi `MediaQuery.disableAnimations` bật: cảnh, quả cầu, vòng icon, La Cà đứng yên; bong bóng giữ câu đầu; tên và thẻ hiện ngay không bật.

## 4. Giao diện & Trạng thái

Màn: RD-61 (`rd-61-ai-dang-len-lich-trinh.md` + export, khung RD-61, RD-61c). Khung RD-61b (Trang chủ) không đổi.

| Trạng thái | Hiển thị | Hành động |
|---|---|---|
| Đang tải / đang lên lịch (`PlanIdle`, `PlanStarting`, `PlanRunning`) | Cảnh chạy, khối chữ, quả cầu, bong bóng, La Cà bản đồ, chân hai dòng, nút tròn thu nhỏ | Thu nhỏ (nút tròn hoặc nút quay lại hệ thống) |
| Hỏi bị lỗi khi đang chạy (`pollError`) | Như trên, thêm dải `AppBanner` mất mạng hoặc lỗi trên chân màn | Thử lại (hỏi ngay) |
| Xong (`PlanSucceeded`, `optionCount` 1–3) | Cảnh dừng, "Lịch trình đã sẵn sàng", N thẻ xoè, câu theo N, La Cà vui, "Đang mở các phương án" | Bấm thẻ; tự mở RD-62 sau 2,6 giây |
| Xong, `optionCount` trống | Một thẻ không số, câu "Lịch trình đã sẵn sàng", nút "Xem phương án" | Bấm nút; tự mở sau 2,6 giây |
| Lỗi (`PlanFailed`, `PlanStartFailed` không do mạng, hết giờ, `PlanLost`) | Cảnh đứng yên, khối chữ trên (dòng nhỏ "Chưa lên được lịch trình" khi `PlanFailed`, "AI đang lên lịch trình" với các loại còn lại), thẻ trắng có khối lỗi | Thử lại (nếu có) · Về Trang chủ |
| Bị huỷ (`PlanCancelled`) | Như lỗi, dòng nhỏ "AI đang lên lịch trình", câu "Lượt lên lịch đã dừng vì chuyến đi vừa thay đổi." | Về Trang chủ |
| Mất mạng (`PlanStartFailed` `isOffline`) | Như lỗi, dòng nhỏ "AI đang lên lịch trình", câu `stateOfflineMessage`, La Cà ngủ | Thử lại · Về Trang chủ |
| Rỗng | Không có (page spec: "Không có trạng thái rỗng") | — |
| Máy tắt hiệu ứng | Mọi thứ đứng yên, bong bóng giữ câu đầu | Như trên |

Màu lấy từ `prototype/app.css` (nguồn của bản vẽ, như các màu minh hoạ khác trong `AppIllustration`), khai một lần trong token:

| Vùng | Giá trị prototype | Token |
|---|---|---|
| Trời (4 nấc) | `#0862D2` · `#2F86E8` · `#8CC4F5` · `#FFE3B0` | `AppIllustration` mới |
| Mặt trời, quầng | `#FFD45C` · quầng `rgba(255,226,140,.35)`, `.18` | `AppIllustration` mới |
| Đồi xa, đồi gần | `#7CC6A4` · `#43A878` | `AppIllustration` mới |
| Cây (thân, tán, tán sáng) | `#7A4B25` · `#1F7A55` · `#45A673` | `AppIllustration` mới |
| Đất, viền cát | `#155C49` · `#E9B872` | `AppIllustration` mới |
| Icon vòng 2–5 | `#7A3FA8` · `#B3400F` · `#16703F` · `#A3195B` (icon 1 dùng `AppColors.primary`) | `AppIllustration` mới |
| Thẻ xoè (nền chờ ảnh), viền tên, chữ số trên thẻ | blue-300 · blue-900 | `AppIllustration` mới; blue-900 dùng lại `AppIllustration.shadow` nếu cùng giá trị `#0B2E5E` |
| Tên, số tròn, nền quả cầu | sun-400 | `AppColors.ai` |
| Mây, viền quả cầu, bong bóng, chữ trên trời | trắng | `AppColors.surface` / `AppColors.onPrimary` |

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint mới, không đổi request. Màn đọc dữ liệu đã có trong state của TASK-021:

| Nguồn trong app | Field contract (`itinerary-api.md` v0.11 §3.1) | Kiểu | Dùng ở |
|---|---|---|---|
| `PlanSucceeded.optionCount` | `PlanJob.optionCount` | `int?` (1–3) | Số thẻ, câu khi xong |
| `PlanFailed.message` | `PlanJob.failure.messageVi` (`messageEn` null thì dùng `messageVi`) | `String?` | Câu trong thẻ lỗi; `null` thì `stateErrorMessage` |
| Loại `PlanJobState` | `PlanJob.status` (`queued`, `running`, `succeeded`, `failed`, `cancelled`) | enum | Chọn trạng thái §4 |
| `Trip.title`, `Trip.destinations.first.name` | — (dữ liệu chuyến trong app) | `String` | Tên lớn, khoá ảnh |
| `TripDraft.dayCount`, `TripDraft.people` | — | `int`, `int?` | Dòng phụ |

Hàm tra ảnh mới ở `lib/core/widgets/place_image.dart`: trả khoá ảnh khi nơi có trong bảng ảnh, `null` khi không có (khác `keyFor` luôn trả `palms`). Không thêm field nào vào model.

## 5b. Data model & Migration

n/a: không chạm lưu cục bộ hay schema.

## 6. Quy tắc nghiệp vụ & Biên

- Bốn câu La Cà là chữ cố định, không theo `PlanJob.stage`, không phải tiến độ (page spec "Dữ liệu hiển thị").
- Số thẻ và câu theo `optionCount` thật, không theo mockup "3 phương án". `optionCount` ngoài 1–3 (máy chủ trả sai) thì xử như trống.
- Đang ở trạng thái xong mà người dùng bấm thẻ trước 2,6 giây: mở RD-62 một lần, huỷ hẹn giờ; không mở hai lần.
- Rời màn (thu nhỏ, sang màn khác) thì huỷ mọi hẹn giờ và bộ đếm hiệu ứng; không tự mở RD-62 từ màn đã đóng.
- Tên rất dài (nhiều nơi, tên tỉnh dài): cỡ 34, tối đa hai dòng, co cho vừa. Không mất dấu tiếng Việt: phông phải có đủ dấu (kiểm "Đà Lạt", "Hội An", "Quy Nhơn", "Buôn Ma Thuột").
- Màn thấp (360×640) và chữ hệ thống 130%: không lỗi tràn; các khối co theo chiều cao, tên và bong bóng không đè nút thu nhỏ.
- Hiệu ứng lặp vô hạn: test không dùng `pumpAndSettle` trên màn này (đã như vậy từ TASK-021), dùng `pump` có thời lượng.
- Lượt giả (không `serverTripId`, B-12) dùng cùng hình; thời gian tự mở cũng là 2,6 giây.

## 7. Xử lý lỗi

Không thêm mã lỗi. Chỉ đổi chỗ hiện (thẻ trắng trên cảnh); câu và nút giữ đúng TASK-021:

| error_code / tình huống | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| Lượt `failed` (vd `PLANNER_NO_OPTION`) | 200 (trong `PlanJob`) | `failure.messageVi` của máy chủ | không dùng (một locale `vi`) | Thẻ lỗi: "Chưa lên được lịch trình" + câu; Thử lại (lượt mới, key mới) · Về Trang chủ |
| `COMMON_RATE_LIMITED` | 429 | `messageVi` của máy chủ | không dùng | Thẻ lỗi; chỉ Về Trang chủ |
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | `messageVi` của máy chủ | không dùng | Thẻ lỗi; chỉ Về Trang chủ |
| `PLANNER_JOB_NOT_FOUND` khi hỏi | 404 | `stateErrorMessage` | không dùng | Thẻ lỗi; Về Trang chủ |
| Mất mạng khi gửi | — | `stateOfflineMessage` | không dùng | Thẻ lỗi, La Cà ngủ; Thử lại · Về Trang chủ |
| Mất mạng hoặc lỗi khi hỏi | — | `stateOfflineMessage` / `stateErrorMessage` | không dùng | Dải `AppBanner` trên chân màn, cảnh vẫn chạy; Thử lại hỏi ngay |
| Hết giờ (quá `deadline`) | — | `stateErrorMessage` | không dùng | Thẻ lỗi; Thử lại hỏi cùng `jobId` · Về Trang chủ |

## 8. NFR liên quan

- Vùng chạm nút thu nhỏ, cụm thẻ, nút "Xem phương án", nút trong thẻ lỗi ≥48dp (rule 04).
- Chữ hệ thống 130%: không lỗi tràn ở 360×640 và 412×915.
- Trình đọc màn hình: cảnh, quả cầu, vòng icon, La Cà ẩn; dòng trạng thái ("AI đang lên lịch trình" / "Lịch trình đã sẵn sàng") là vùng thông báo đổi (live region); bong bóng đổi câu không đọc lại mỗi 3 giây.
- Độ tương phản: chữ trắng 17/600 đặt ở vùng trời trên cùng; đo tỷ lệ chữ trắng trên nấc `#2F86E8` và ghi số vào journal; dưới 4,5:1 thì báo Sang quyết, không tự đổi màu.
- Hiệu năng: cảnh vẽ bằng `CustomPainter` trong `RepaintBoundary`, không dựng lại cả màn mỗi khung hình; màn bị che (route khác ở trên) thì bộ đếm dừng (`TickerMode`).
- Dung lượng: tệp phông Phudu tĩnh 700 một tệp; ghi kích thước vào journal.

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-T082-1, FR-T082-3): WHEN RD-61 mở và lượt đang chạy THE SYSTEM SHALL hiện cảnh trời không có thanh tiêu đề, quả cầu, một bong bóng đổi câu, La Cà cầm bản đồ, chân "Thường mất dưới một phút" / "Bạn cứ dùng app, xong mình báo", và không hiện ký tự "%".
- AC-2 (FR-T082-2): WHEN tên chuyến có dưới 8, từ 8 đến 11, hoặc từ 12 ký tự trở lên THE SYSTEM SHALL hiện tên bằng phông Phudu 700 với cỡ 68, 52, hoặc 34 tương ứng, không tràn.
- AC-3 (FR-T082-3): WHEN điểm đến đầu tiên có ảnh trong `assets/photos` THE SYSTEM SHALL hiện ảnh đó trong quả cầu; IF không có ảnh THEN THE SYSTEM SHALL hiện icon bản đồ, không dùng ảnh chung.
- AC-4 (FR-T082-3): WHILE lượt đang chạy THE SYSTEM SHALL đổi câu trong bong bóng mỗi 3 giây theo thứ tự bốn câu rồi lặp, mỗi lúc chỉ một câu.
- AC-5 (FR-T082-4): WHEN lượt thành `succeeded` với `optionCount` = N (1–3) khi người dùng còn ở RD-61 THE SYSTEM SHALL hiện N thẻ đánh số, câu "Mình có N phương án cho bạn!", "Đang mở các phương án", nhãn đọc màn hình "Xem N phương án", và tự mở RD-62 sau 2,6 giây; WHEN người dùng bấm thẻ trước đó THE SYSTEM SHALL mở RD-62 ngay, đúng một lần.
- AC-6 (FR-T082-4): WHEN lượt thành `succeeded` mà `optionCount` trống THE SYSTEM SHALL hiện một thẻ không số, câu "Lịch trình đã sẵn sàng" và nút "Xem phương án".
- AC-7 (FR-T082-5): IF lượt lỗi, bị huỷ, hết giờ hoặc mất mạng khi gửi THEN THE SYSTEM SHALL giữ cảnh đứng yên, ẩn quả cầu, bong bóng và chân màn, và hiện câu cùng nút của TASK-021 trong thẻ trắng giữa màn.
- AC-8 (FR-T082-6): WHILE máy bật tắt hiệu ứng THE SYSTEM SHALL không chạy hiệu ứng lặp nào trên RD-61 và bong bóng giữ câu đầu.
- AC-9 (FR-T082-3): WHEN người dùng bấm nút tròn có tooltip "Thu nhỏ, AI vẫn làm tiếp" THE SYSTEM SHALL thu nhỏ đúng như TASK-021 (về màn gốc, snackbar, lượt chạy tiếp).

## 10. Test Cases

Tệp mới `test/features/itinerary_options/planning_screen_artboard_test.dart` dùng repository giả như `planning_screen_remote_test.dart`, màn 360×780 trừ khi ghi khác.

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | Lượt `running`, chuyến "Huế" — **trạng thái đang tải** | Không có `AppBar`; có widget cảnh (khoá `planningScene`); "AI đang lên lịch trình"; tên "Huế" (tìm theo khoá `planningDestination`, vì chữ viền vẽ bằng hai lớp chồng nhau) phông `Phudu` cỡ 68; chân hai dòng; có `IconButton` tooltip "Thu nhỏ, AI vẫn làm tiếp"; không có `AppButton` chữ "Thu nhỏ, AI vẫn làm tiếp"; không có chữ chứa "%" | SP-02 |
| TC-02 | Cỡ tên: "Đà Nẵng" · "Hồ Chí Minh" · chuyến ba nơi "Đà Lạt, Hội An và 1 nơi" | Cỡ 68 · 52 · 34 | — |
| TC-03 | Ảnh quả cầu: "Đà Lạt" · "Côn Đảo" | `Image` với `assets/photos/dalat.jpg` · icon bản đồ, không có `palms.jpg` | — |
| TC-04 | Bong bóng: `pump` tới 0 s, 3 s, 6 s, 9 s, 12 s | Câu 1, 2, 3, 4, 1; mỗi mốc chỉ một câu hiện rõ | — |
| TC-05 | `succeeded` `optionCount` 2 | "Lịch trình đã sẵn sàng"; 2 thẻ số "1", "2"; `find.bySemanticsLabel('Xem 2 phương án')`; "Mình có 2 phương án cho bạn!"; "Đang mở các phương án"; không có nút thu nhỏ; sau 2500 ms chưa có `OptionsScreen`; sau 2600 ms có `OptionsScreen` 2 phương án, `PlanningScreen` không còn trên ngăn | SP-02 |
| TC-06 | `succeeded` `optionCount` 3, bấm cụm thẻ ở 500 ms, rồi `pump` thêm 3 s | Mở `OptionsScreen` ngay; chỉ một lần đẩy route | — |
| TC-07 | `succeeded` `optionCount` null | Một thẻ không số; "Lịch trình đã sẵn sàng"; nút "Xem phương án" | — |
| TC-08 | **Trạng thái lỗi**: `failed` `PLANNER_NO_OPTION` · **mất mạng**: `POST` mất mạng · `cancelled` | Cảnh còn; không có quả cầu, bong bóng, chân màn; thẻ trắng chứa câu và nút đúng TASK-021 TC-13, TC-14, TC-22 (b) | SP-07 |
| TC-09 | `disableAnimations: true`, lượt `running`, `pump` 6 s | Bong bóng vẫn câu 1; sau `pump` không còn khung hình nào được hẹn (`hasScheduledFrame` false) | — |
| TC-10 | 360×640 với chữ 1,0 và 1,3; chuyến năm nơi tên dài | Không có lỗi tràn (`takeException` null) ở cả trạng thái đang chạy, xong, lỗi | — |
| TC-11 | Giấy phép | `LicenseRegistry` có mục "Phudu" sau khi gọi hàm đăng ký | — |
| TC-12 | Hàm tra ảnh (`test/core/widgets/place_image_test.dart`) | "Đà Lạt" → `dalat`; "Sài Gòn" → `hcm`; "Côn Đảo" → `null`; `keyFor("Côn Đảo")` vẫn `palms` | — |
| TC-13 | `no_hardcoded_style_test.dart` (đã có) | Vẫn xanh: không có `Color(0x`, `Colors.`, `fontSize:` ngoài thư mục token | — |
| TC-14 | Bộ test TASK-021 sau Type B (đã có, sửa theo §11 B1–B3) | `planning_screen_remote_test.dart`, `planning_screen_server_trip_test.dart` xanh với 2600 ms và cách tìm nút mới; câu chữ, số lần `POST`/`GET`, key không đổi | — |

Eval AI: n/a. Phiếu không đổi lời gọi AI, prompt hay kết quả lượt.

## 11. Giả định & Câu hỏi mở

**Giả định (đề xuất, cần Sang xác nhận ở `/task-review`):**
- A1 — Icon: giữ bộ Material đang dùng ở màn (`place_outlined`, `schedule`, `route`, `restaurant_outlined`; vòng: `photo_camera`, `bed`, `restaurant`, `directions_car`, `beach_access`; quả cầu: `map`; nút: `keyboard_arrow_down`). Prototype dùng Phosphor, nhưng `AppIcons` mới có icon thanh đáy và repo chưa có nguồn mã ký tự cho các icon này. Đổi sang Phosphor để phiếu riêng.
- A2 — `optionCount` trống: một thẻ không số kèm nút "Xem phương án". Page spec chỉ ghi "câu không có số; nút Xem phương án"; xoè ba thẻ đánh số sẽ nói sai số phương án.
- A3 — Ảnh tra theo tên nơi qua bảng của `PlaceImage`, không theo `Destination.code` như page spec ghi: `Destination.code` "app không dùng cho logic" (`lib/core/models/models.dart` dòng 13) và bảng ảnh hiện khoá theo tên.
- A4 — Nguồn phông: ưu tiên `Phudu[wght].ttf` từ kho `google/fonts` (`ofl/phudu`, ghi commit), cắt bản tĩnh 700 bằng `fonttools` (`varLib.instancer`). Dự phòng: gộp hai tệp `Phudu-var-latin.woff2`, `Phudu-var-vietnamese.woff2` có sẵn ở `specs/afp-design/app/prototype/brand/fonts/` rồi cắt 700. Giấy phép chép từ `OFL-Phudu.txt` cùng thư mục. `fonttools` chỉ dùng một lần trên máy, không vào dự án. Phông không phải package nên không treo hard rule #5, vẫn ghi một dòng `docs/tech-stack-deps.md` như font Phosphor.
- A5 — La Cà trên đường dùng ảnh PNG `la_ca_bando.png`, `la_ca_happy.png` (đã khai `assets/mascot/` trong `pubspec.yaml`); khối lỗi giữ `AppMascot` vẽ bằng mã như hiện nay.
- A6 — Hiệu ứng pháo hoa quanh La Cà khi xong (`cheer()` trong prototype) không làm: page spec không nhắc.

**Type B Sang chốt 23/12 (treo hard rule #3 cho đúng các chỗ dưới, theo `00-authority` §A):**
- B1 — Chờ tự mở 1800 ms → 2600 ms: `test/features/itinerary_options/planning_screen_remote_test.dart` dòng 211, 232, 321, 480; `test/features/itinerary_options/planning_screen_server_trip_test.dart` dòng 84. Tên test TC-12 "sau 1,8 giây" đổi thành "sau 2,6 giây".
- B2 — Tìm nút thu nhỏ bằng `find.byTooltip(L10n.planningMinimize)` thay `find.widgetWithText(AppButton, L10n.planningMinimize)`: `planning_screen_remote_test.dart` dòng 369, 393, 415, 438.
- B3 — Tìm "Xem N phương án" bằng `find.bySemanticsLabel(…)` thay `find.text(…)`: `planning_screen_remote_test.dart` dòng 207, 320, 479. Dòng 230 (`planningChoicesNoCount`) giữ nguyên vì nút "Xem phương án" vẫn có.
- Giữ nguyên, không thuộc Type B: `planning_screen_remote_test.dart` dòng 192–194 (bốn câu, đạt nhờ FR-T082-3 giữ cả bốn câu trong bong bóng), dòng 230 (`planningChoicesNoCount`), các dòng `planningQuick`, `planningReady`, `planningFailedTitle`, `find.textContaining('%')`.
- Phiếu TASK-021 (TC-12 "sau 1,8 giây", FR-T021-4 "giữ 1,8 giây") được phiếu này thay phần thời gian và cách hiện nút; thêm một dòng ghi chú ở mục Trạng thái của TASK-021, không sửa AC của nó.

**Câu hỏi mở, không chặn phiếu:**
- Q1 — Nút Huỷ: PRD v0.9 AC-AI-19.6 còn đòi; design và TASK-021 Q1 (a) bỏ; staging chưa có `POST /planner/plan-jobs/{jobId}/cancel` (B-15). Khi backend có route thì viết phiếu riêng.
- Q2 — Nhánh `origin/app/feature/ui-v2` (commit `1af3aaa`, 22/12) đã có một bản dựng lại RD-61, chưa vào `main`, dựng trên mã trước TASK-021. Chỉ dùng tham khảo bố cục, không cherry-pick.

## 12. Files to Create/Modify

- lib/features/itinerary_options/presentation/planning_screen.dart — sửa
- lib/features/itinerary_options/presentation/widgets/planning_scene.dart — tạo mới
- lib/features/itinerary_options/presentation/widgets/planning_stage.dart — tạo mới
- lib/core/design_system/tokens/app_illustration.dart — sửa
- lib/core/design_system/tokens/app_typography.dart — sửa
- lib/core/widgets/place_image.dart — sửa
- lib/core/l10n/strings.dart — sửa
- lib/bootstrap.dart — sửa
- pubspec.yaml — sửa
- assets/fonts/phudu/Phudu-Bold.ttf — tạo mới
- assets/fonts/phudu/OFL.txt — tạo mới
- docs/tech-stack-deps.md — sửa
- docs/progress/journal/2026-12-23-rd-61-man-cho-theo-artboard.md — sửa
- test/features/itinerary_options/planning_screen_artboard_test.dart — tạo mới
- test/features/itinerary_options/planning_screen_remote_test.dart — sửa
- test/features/itinerary_options/planning_screen_server_trip_test.dart — sửa
- test/core/widgets/place_image_test.dart — tạo mới
