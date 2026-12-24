# TASK-082: RD-61 — Màn chờ AI: ảnh tràn màn, tờ trắng và cung đường bốn trạm

**Complexity**: M (ngân sách task-write) · quy trình cỡ L (rule 11) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-082-man-cho-ai (1/2): **TASK-082 khung màn, bốn bước, mọi trạng thái** → TASK-098 ảnh đổi theo bước và cảnh vẽ
**Dependencies**: TASK-021 (blocks) — lượt AI thật, `PlanJobState`; đã merge · TASK-084 (blocks) — bỏ lượt giả trong `planning_screen.dart`; đã merge (PR app #78) · TASK-085 (file) — PR app #79 đang mở (#80, #82 mang theo cùng phần mã), cùng sửa `lib/core/l10n/strings.dart` và thêm `options_redo_test.dart` (§11 B9); nên làm sau khi các PR này merge · `itinerary-api.md` v0.13 §3.1 (contract, đã ghim) — chỉ đọc `PlanJob` qua state sẵn có
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-082` (25/12) ra, với phiếu chưa merge: năm tệp chung với TASK-098 (`planning_screen.dart`, `planning_hero.dart`, `planning_sheet.dart`, `place_image.dart`, `app_illustration.dart`) và `place_image_test.dart`, vì TASK-098 làm sau · `lib/core/l10n/strings.dart` (030, 033, 034, 040–042, 085) · `pubspec.yaml` (030, 031, 034, 035, 037–044) · `docs/tech-stack-deps.md` (031) · `options_redo_test.dart` (085). Ngoài script: `place_image.dart` trùng BUG-025 (PR app #82, đang mở); `strings.dart` trùng cả PR app #79, #80, #82. Các tệp chung ngoài chuỗi chỉ thêm dòng riêng, phiếu làm sau rebase; tệp trùng TASK-083, TASK-084 đã merge
**Trạng thái**: Task-review PASS (lần 2, 25/12), Sang duyệt 25/12, gồm A1–A7 và B9. Bản viết lại 25/12, thay toàn bộ bản 23/12 (cảnh trời xanh, quả cầu, bong bóng; chưa có mã). Sang chốt thiết kế mới, cách tách phiếu và Type B ngày 25/12. Quy trình **cỡ L** (rule 11: chạm luồng tạo chuyến đi, coverage ≥85% đo trên phần sửa): `/task-review` PASS → `/implement-task`, commit `test(` đỏ tách trước `feat(` → `reviewer` → `/finish-task`.

## 1. Mục đích & Phạm vi

Người dùng bấm "Lên lịch với AI" rồi chờ. Màn hiện tại chỉ có thanh tiêu đề xanh, quả cầu và bốn câu cố định, không cho biết AI đang làm tới đâu. Phiếu này dựng lại màn theo page spec 25/12:

- Trên là ảnh nơi đến với tên lớn kiểu bưu thiếp, dưới là tờ trắng bo góc.
- Cung đường bốn trạm chạy theo bước thật của máy chủ, không có số phần trăm.
- Chạm để xem đủ bốn bước và thông tin đã nhập.
- Xong thì các thẻ phương án xoè ra rồi tự sang màn chọn.
- Lỗi, bị huỷ, hết giờ, mất mạng dùng cùng một khung.

**Trong phạm vi:** toàn bộ hình và chữ của RD-61; phông Phudu 700; ảnh của nơi đến đầu tiên, đứng yên; nền xanh đêm khi nơi đó chưa có ảnh; Type B ở §11.

**Ngoài phạm vi:**
- Ảnh đổi theo bước, ảnh từng nơi của chuyến nhiều nơi, nhãn tên nơi, cảnh vẽ bốn thời điểm: TASK-098.
- Logic lượt (gửi, hỏi, thu nhỏ, thử lại, báo khi đóng màn): giữ nguyên TASK-021.
- Nút Huỷ: DX-03 không làm. Snackbar và dòng chuyến ở Trang chủ (RD-61b): không đổi.
- Sửa chữ AC-AI-19.2, AC-AI-19.4 trong PRD: PR docs riêng ở `travel-connect` (§11 Q1).

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-AI-19: AC-AI-19.2 (kể việc AI làm, không phần trăm), AC-AI-19.3 (thu nhỏ), AC-AI-19.4 (xong thì tự mở RD-62), AC-AI-19.7 (lỗi: Thử lại, Về Trang chủ). Chữ trong 19.2 và 19.4 thay theo Sang chốt 25/12 |
| FL | F-19 |
| US + Journey | UF-03 (USERFLOW v1.2): RD-61, RD-61c, RD-61f; R-03.4, R-03.6, R-03.7 |
| NFR | Rule 04: vùng chạm ≥48dp, chữ 130%, trình đọc màn hình, 4 trạng thái |
| ADR | Không có ADR mới. Giữ ADR-E03 Decision 5 (hỏi 2 giây một lần) |
| Design | `specs/afp-design/app/pages/rd-61-ai-dang-len-lich-trinh.md` · `exports/screens/rd-61-ai-dang-len-lich-trinh.png`, `@states.png` · `prototype/rd-61.html` (số đo, chuyển động) · `MASTER.md` §6 |
| Contract CONSUME | `itinerary-api.md` v0.13 §3.1 `PlanJob`: `status`, `stage`, `optionCount`, `failure` |
| Consumer | Người dùng cuối |
| Chain | TASK-098 (2/2) dùng lại phần ảnh của phiếu này |

## 3. Yêu cầu chức năng

- **FR-T082-1 — Phần ảnh.** Bỏ `AppBar`. Ảnh nơi đến đầu tiên phủ kín phần trên tờ trắng, có lớp tối ở mép trên và mép dưới. Nơi không có trong bảng ảnh thì nền xanh đêm, không dùng `palms`. Góc trên trái: nút tròn 48dp mũi tên xuống, nền xanh đêm mờ, tooltip "Thu nhỏ, AI vẫn làm tiếp"; bấm thì thu nhỏ như TASK-021; ẩn ở các trạng thái không có Thu nhỏ trong bảng §4. Icon thanh trạng thái hệ thống màu sáng. Góc dưới trái: tên chuyến (`Trip.title`) phông Phudu 700 màu `AppColors.ai`, viền xanh đêm, nghiêng −3°; dưới là "{N} ngày, {M} người", thiếu phần nào thì bỏ phần đó. Góc dưới phải: La Cà đứng trên mép tờ trắng.
- **FR-T082-2 — Bốn bước theo máy chủ.** Bước lấy từ `PlanJob.stage` theo bảng §4. Trong một lượt, bước chỉ tăng. Giá trị trống hoặc lạ thì giữ bước đang hiện. Máy chủ nhảy qua bước nào thì bước đó thành đã xong ngay; không giữ bước lại để diễn hiệu ứng. Lượt mới (Thử lại sau `failed`) bắt đầu lại từ bước 1.
- **FR-T082-3 — Tờ trắng thu gọn và mở chi tiết.** Mặc định thu gọn: tay nắm, tiêu đề, dòng phụ, cung đường bốn trạm, "Bước {n}/4" và tên bước, nút mũi tên 48dp "Xem chi tiết". Chạm tay nắm hoặc nút thì mở: cung đường đổi thành danh sách bốn bước xếp dọc và mục "Theo thông tin bạn nhập" (ngày đi và về, số người, ngân sách; trường chưa nhập thì không hiện dòng; không có trường nào thì bỏ cả mục). Chạm lại thì thu gọn, nhãn nút khi đang mở là "Thu gọn". Phần đang ẩn không nằm trong cây widget.
- **FR-T082-4 — Khi xong.** Tờ trắng đổi thành tiêu đề, dòng phụ, N thẻ ảnh đánh số xoè ra (`optionCount` 1–3) và nút chính "Xem {n} phương án". Mọi thẻ dùng ảnh nơi đến đầu tiên; nơi đó không có ảnh thì thẻ có nền màu trong `AppIllustration`, không dùng `palms`. La Cà vui, ẩn nút thu nhỏ. Bấm nút hoặc cụm thẻ thì mở RD-62 ngay; không bấm thì tự mở sau **2,6 giây**. `optionCount` trống hoặc ngoài 1–3: "Đã có phương án cho bạn", không có thẻ, nút "Xem phương án", vẫn tự mở.
- **FR-T082-5 — Lỗi, bị huỷ, hết giờ, mất mạng.** Dùng cùng khung ảnh và tờ trắng, nội dung theo §4. Câu của máy chủ, nút và lời gọi giữ đúng TASK-021. Mất mạng khi đang hỏi: ẩn cung đường, hiện "Đang mất mạng" và băng báo có "Thử lại", vẫn thu nhỏ được; có mạng lại thì trở về đúng bước đang hiện.
- **FR-T082-6 — Phông, màu, chữ, tắt hiệu ứng.** Thêm Phudu 700 vào `assets/fonts/phudu/`, đăng ký giấy phép OFL lúc khởi động. Màu mới khai ở `AppIllustration`, cỡ chữ ở `AppTypography`, chuỗi ở `strings.dart`. Khi `MediaQuery.disableAnimations` bật: không hiệu ứng nào chạy, đổi bước thì đổi ngay.

## 4. Giao diện & Trạng thái

Màn: RD-61. Page spec và export ở §2.

**Bốn bước**

| Bước | `PlanJobStage` | Chữ | La Cà (`assets/mascot/`) |
|---|---|---|---|
| 1 | `analyzingRequest`; `queued`, đang gửi, chưa có `stage` | "Xem bạn muốn đi thế nào" | `la_ca_hi.png` |
| 2 | `loadingPlaceData` | "Chọn nơi đáng ghé" | `la_ca_bando.png` |
| 3 | `generatingCandidates` | "Xếp lịch cho từng ngày" | `la_ca_vali.png` |
| 4 | `validatingAndCosting` | "Soát lại và ước tính chi phí" | `la_ca_think.png` |

**Trạng thái**

| Trạng thái | Tiêu đề và nội dung tờ trắng | La Cà | Nút |
|---|---|---|---|
| **Đang tải** / đang lên lịch (`PlanIdle`, `PlanStarting`, `PlanRunning`) | "Đợi mình xếp lịch nhé" · "Thường chưa tới một phút. Bạn cứ lướt app, xong mình báo." · cung đường | Theo bước | Thu nhỏ · Xem chi tiết |
| Lỗi khi hỏi, không phải mất mạng (`pollError`) | Như trên, thêm `AppBanner` `stateErrorMessage` | Theo bước | Thử lại (trong băng) · Thu nhỏ |
| **Mất mạng** khi hỏi (`PlanRunning.offline`) | "Đang mất mạng" · `AppBanner` `stateOfflineMessage`; ẩn dòng phụ, cung đường, chi tiết | `la_ca_sleep.png` | Thử lại (trong băng) · Thu nhỏ |
| **Mất mạng** khi gửi (`PlanStartFailed.isOffline`) | "Đang mất mạng" · `AppBanner` `stateOfflineMessage` | `la_ca_sleep.png` | Thử lại · Về Trang chủ; không có Thu nhỏ vì chưa có lượt |
| Xong, `optionCount` 2–3 | "Có {n} phương án cho bạn" · "Bạn xem rồi chọn phương án ưng ý nhé." · n thẻ | `la_ca_happy.png` | Xem {n} phương án; không có Thu nhỏ |
| Xong, `optionCount` 1 | "Có 1 phương án cho bạn" · "Bạn xem có hợp ý không nhé." · 1 thẻ | `la_ca_happy.png` | Xem 1 phương án |
| Xong, `optionCount` trống hoặc ngoài 1–3 | "Đã có phương án cho bạn" · không thẻ, không dòng phụ | `la_ca_happy.png` | Xem phương án |
| **Lỗi** (`PlanFailed`, `PlanStartFailed` khác mất mạng, hết giờ, `PlanLost`) | "Chưa lên được lịch trình" · câu ở §7; ảnh nhạt màu | `la_ca_oops.png` | Thử lại (nếu TASK-021 cho) · Về Trang chủ; không có Thu nhỏ |
| Bị huỷ (`PlanCancelled`) | "Chưa lên được lịch trình" · "Lượt lên lịch đã dừng vì chuyến đi vừa thay đổi."; ảnh nhạt màu | `la_ca_oops.png` | Về Trang chủ |
| **Rỗng** | Không có (page spec) | — | — |

**Số đo** (từ `prototype/rd-61.html`, khung 360×780)

| Phần | Giá trị |
|---|---|
| Tờ trắng | bo góc trên `AppRadius.lg`, lề ngang 20 |
| Cung đường | cao 92; bốn trạm ở x 24, 115, 206, 296 và y 60, 32, 60, 32 trên bề rộng 320; co theo bề rộng thật; nét 8 |
| Trạm | 36; trạm đang làm phóng 1,36, quầng 2,2 giây một nhịp |
| Đoạn đã qua | tô trong 1 giây; chấm chạy 0,9 giây một nhịp |
| Tên chuyến | nhiều nơi: 34. Một nơi, theo số ký tự: đến 6 là 64, 7–11 là 52, từ 12 là 38. Tối đa 3 dòng, hết chỗ thì co lại |
| La Cà | rộng 148, chân chạm mép tờ trắng |
| Thẻ xoè | 128×164. 1 thẻ: giữa. 2 thẻ: lệch ∓60, nghiêng ∓7°. 3 thẻ: lệch −92/0/+92, nghiêng −10°/0°/10°. Bật lần lượt cách 90 ms |

**Màu:** trạm xong, nút chính `AppColors.primary`; trạm đang làm, tên chuyến `AppColors.ai`; tờ trắng `AppColors.surface`; xanh đêm `AppIllustration.shadow` (`#0B2E5E`). Màu chưa có token thì khai mới trong `AppIllustration`, ghi `⏳ chờ brand`.

## 5. Giao diện tích hợp & Dữ liệu

Không gọi endpoint mới, không đổi request. Lời gọi `POST /planner/trips/{tripId}/plan-jobs` và `GET /planner/plan-jobs/{jobId}` giữ nguyên ở TASK-021.

| Nguồn trong app | Field contract (§3.1) | Kiểu | Dùng ở |
|---|---|---|---|
| Loại `PlanJobState` | `PlanJob.status` | enum | Chọn trạng thái §4 |
| `PlanRunning.job?.stage` | `PlanJob.stage` | enum, nullable; `analyzing_request`, `loading_place_data`, `generating_candidates`, `validating_and_costing` | Bước |
| `PlanSucceeded.optionCount` | `PlanJob.optionCount` | int, nullable, 1–3 | Tiêu đề, thẻ, nút |
| `PlanFailed.message` | `PlanJob.failure.messageVi` | string, nullable | Câu lỗi |
| `Trip.title`, `Trip.destinations.first.name` | dữ liệu chuyến trong app | string | Tên lớn, ảnh |
| `TripDraft.start`, `end`, `people`, `budget`, `dayCount` | dữ liệu chuyến trong app | nullable | Dòng phụ dưới tên, chi tiết |

`PlanJob.stage` đã được đọc sẵn (`PlanJobStage.parse`). Hàm mới `PlaceImage.photoKeyOf(String place)` trả khoá ảnh hoặc `null`; `keyFor` giữ nguyên.

## 5b. Data model & Migration

n/a: không chạm lưu cục bộ hay schema.

## 6. Quy tắc nghiệp vụ & Biên

- Quy đổi `stage` sang bước là hàm thuần ở tầng domain, nhận bước đang hiện và `stage`, trả bước mới. Màn không tự so chuỗi.
- `PlanRunning` có thể chưa có `job` (vừa gửi xong, vừa thử lại): giữ bước đang hiện.
- Thu nhỏ rồi mở lại: màn mới lấy bước từ `job.stage` gần nhất trong bộ điều khiển; chưa có thì bước 1.
- Đang mở chi tiết mà lượt xong hoặc lỗi: tờ trắng chuyển thẳng sang nội dung mới.
- Bấm mở RD-62 trước 2,6 giây: huỷ hẹn giờ, chỉ mở một lần. Rời màn thì huỷ mọi hẹn giờ.
- Chỉ hiện "{N} ngày" khi có đủ ngày đi và về, như mã hiện tại.
- Tên chuyến là một `Text` duy nhất giữ nguyên chuỗi gốc; viền vẽ bằng lớp không thêm `Text` thứ hai. Không gọi `toUpperCase()`: chữ thường của Phudu đã mang hình chữ hoa.
- Màn thấp hoặc chữ lớn: tờ trắng cao lên, ảnh co lại; hết chỗ thì tờ trắng cuộn. Nút thu nhỏ, khi có, luôn bấm được.
- Ngày hiện dạng `dd/MM/yyyy`; ngân sách dạng `7.000.000 đ` bằng hàm định dạng sẵn có.

## 7. Xử lý lỗi

Không thêm mã lỗi. Câu và nút giữ đúng TASK-021.

| error_code / tình huống | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| Lượt `failed` (vd `PLANNER_NO_OPTION`) | 200, trong `PlanJob` | `failure.messageVi`; trống thì `stateErrorMessage` | chỉ dùng khi `messageVi` trống, như TASK-021 | Khung lỗi; Thử lại (lượt mới, key mới) · Về Trang chủ |
| `COMMON_RATE_LIMITED` | 429 | câu của máy chủ | như trên | Khung lỗi; Về Trang chủ |
| `PLANNER_JOB_ALREADY_RUNNING` | 409 | câu của máy chủ | như trên | Khung lỗi; Về Trang chủ |
| `PLANNER_JOB_NOT_FOUND` khi hỏi | 404 | `stateErrorMessage` | — | Khung lỗi; Về Trang chủ |
| Khi gửi: 5xx, 401, `COMMON_IDEMPOTENCY_IN_PROGRESS`, `COMMON_IDEMPOTENCY_KEY_REQUIRED` | 5xx, 401, 4xx | `stateErrorMessage` | — | Khung lỗi; Thử lại (cùng key) · Về Trang chủ |
| Khi gửi: lỗi nghiệp vụ khác | 4xx | câu của máy chủ; trống thì `stateErrorMessage` | như trên | Khung lỗi; Về Trang chủ |
| Mất mạng khi gửi | — | `stateOfflineMessage` | — | Khung mất mạng; Thử lại (cùng key) · Về Trang chủ |
| Mất mạng khi hỏi | — | `stateOfflineMessage` | — | Khung mất mạng; Thử lại hỏi ngay, không gửi lại |
| Lỗi khác khi hỏi (trừ 401: bộ điều khiển dừng lượt như TASK-021) | — | `stateErrorMessage` | — | Băng báo trên cung đường; Thử lại hỏi ngay |
| Hết giờ phía app | — | `stateErrorMessage` | — | Khung lỗi; Thử lại hỏi cùng `jobId` · Về Trang chủ |

## 8. NFR liên quan

- Vùng chạm ≥48dp: thu nhỏ, tay nắm, xem chi tiết, cụm thẻ, mọi nút.
- Chữ hệ thống 130% không tràn ở 360×640 và 412×915.
- Trình đọc màn hình: "Bước {n}/4, {tên bước}", tiêu đề khi xong và khi lỗi là vùng thông báo đổi. Ảnh, cung đường, La Cà ẩn. Cụm thẻ ẩn vì trùng nút "Xem {n} phương án".
- Tương phản chữ trắng trên ảnh ≥4,5:1 ở vùng có chữ; đo với ảnh sáng nhất trong bộ và ghi số vào journal.
- Chuyển động nằm trong `RepaintBoundary`; màn bị che thì dừng.
- Coverage dòng ≥85% trên các tệp phiếu này sửa hoặc tạo.

## 9. Acceptance Criteria (EARS)

> Thay AC-1…AC-9 của bản 23/12 (chưa có mã). Sang chốt thiết kế mới 25/12.

- AC-1 (FR-1): WHEN RD-61 mở và nơi đến đầu tiên có ảnh THE SYSTEM SHALL hiện ảnh đó phủ phần trên màn, tên chuyến phông Phudu, và không có thanh tiêu đề.
- AC-2 (FR-1): IF nơi đến đầu tiên không có trong bảng ảnh THEN THE SYSTEM SHALL hiện nền xanh đêm và không hiện ảnh của nơi khác.
- AC-3 (FR-1): WHEN người dùng bấm nút tròn "Thu nhỏ, AI vẫn làm tiếp" THE SYSTEM SHALL về màn gốc, hiện snackbar và để lượt chạy tiếp như TASK-021.
- AC-4 (FR-2): WHEN máy chủ trả `stage` mới THE SYSTEM SHALL hiện đúng bước theo bảng §4, đánh dấu xong mọi bước trước đó, và không hiện ký tự "%".
- AC-5 (FR-2): IF `stage` trống, lạ, hoặc thuộc bước trước bước đang hiện THEN THE SYSTEM SHALL giữ bước đang hiện.
- AC-6 (FR-3): WHEN người dùng chạm tay nắm hoặc "Xem chi tiết" THE SYSTEM SHALL hiện đủ bốn bước và các thông tin đã nhập; WHEN chạm lại THE SYSTEM SHALL thu gọn.
- AC-7 (FR-4): WHEN lượt thành `succeeded` với `optionCount` = N (1–3) và người dùng còn ở RD-61 THE SYSTEM SHALL hiện "Có N phương án cho bạn", N thẻ đánh số, nút "Xem N phương án", và tự mở RD-62 sau 2,6 giây.
- AC-8 (FR-4): WHEN người dùng bấm nút hoặc cụm thẻ trước 2,6 giây THE SYSTEM SHALL mở RD-62 ngay, đúng một lần.
- AC-9 (FR-4): WHEN lượt thành `succeeded` mà `optionCount` trống hoặc ngoài 1–3 THE SYSTEM SHALL hiện "Đã có phương án cho bạn" và nút "Xem phương án", không hiện thẻ.
- AC-10 (FR-5): IF lượt lỗi, bị huỷ hoặc hết giờ THEN THE SYSTEM SHALL hiện "Chưa lên được lịch trình", câu và nút theo §7.
- AC-11 (FR-5): IF mất mạng khi đang hỏi THEN THE SYSTEM SHALL hiện "Đang mất mạng", ẩn cung đường và vẫn cho thu nhỏ; WHEN hỏi lại được THE SYSTEM SHALL hiện lại cung đường, không gửi lượt mới.
- AC-12 (FR-6): WHILE máy bật tắt hiệu ứng THE SYSTEM SHALL không chạy hiệu ứng nào trên RD-61.
- AC-13 (FR-3, FR-6): WHILE cỡ chữ hệ thống là 130% THE SYSTEM SHALL hiện đủ chữ, không tràn.

## 10. Test Cases

Tệp mới `test/features/itinerary_options/planning_screen_layout_test.dart` dùng repository giả như `planning_screen_remote_test.dart`, màn 360×780 trừ khi ghi khác.

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | Lượt `queued`, chuyến "Đà Lạt" — **đang tải** | Không có `AppBar`; ảnh `assets/photos/dalat.jpg`; một `Text` "Đà Lạt" phông `Phudu` cỡ 64; "Đợi mình xếp lịch nhé"; "Bước 1/4"; "Xem bạn muốn đi thế nào"; `la_ca_hi.png`; tooltip "Thu nhỏ, AI vẫn làm tiếp"; không có "%" | SP-02 |
| TC-02 | Cỡ tên: "Hội An" · "Đà Nẵng" · "Phong Nha - Kẻ Bàng" · ba nơi "Đà Lạt, Hội An và 1 nơi" | 64 · 52 · 38 · 34 | — |
| TC-03 | Chuyến "Côn Đảo" | Không có `Image` nào từ `assets/photos/`; có tên "Côn Đảo" | — |
| TC-04 | Hàm quy đổi (`test/features/itinerary_options/plan_step_test.dart`): bốn `stage` từ bước 1; `null`; `unknown`; đang bước 3 nhận `loadingPlaceData` | 1, 2, 3, 4; giữ nguyên; giữ nguyên; 3 | — |
| TC-05 | `running` `loading_place_data` rồi `validating_and_costing` | "Bước 2/4", `la_ca_bando.png`; rồi "Bước 4/4", `la_ca_think.png`, ba trạm đầu có dấu xong | SP-02 |
| TC-06 | Đang bước 3, thu nhỏ, mở lại bằng `existingJob` | "Bước 3/4" ngay, không có `POST` mới | — |
| TC-07 | `failed` ở bước 3, bấm Thử lại | "Bước 1/4" | — |
| TC-08 | Mở chi tiết, chuyến 15/01/2027–17/01/2027, 2 người, 7.000.000 | Đủ bốn câu §4; "Theo thông tin bạn nhập"; "15/01/2027 đến 17/01/2027"; "2 người"; "7.000.000 đ"; chạm lại thì các dòng đó không còn trong cây | — |
| TC-09 | Mở chi tiết, chuyến chỉ có số người · chuyến không có trường nào | Chỉ dòng số người · không có "Theo thông tin bạn nhập" | — |
| TC-10 | `succeeded` với `optionCount` 1 · 2 · 3 | Đúng tiêu đề, dòng phụ, số thẻ, nút theo §4; không có nút thu nhỏ. Thêm ca "Côn Đảo" với 3: ba thẻ, không có `Image` từ `assets/photos/` | SP-02 |
| TC-11 | `succeeded` 2: `pump` 2500 ms, rồi thêm 100 ms | Chưa có `OptionsScreen`; rồi có | SP-02 |
| TC-12 | `succeeded` 3, bấm cụm thẻ ở 500 ms, `pump` thêm 3 giây | Mở `OptionsScreen` ngay, chỉ một lần đẩy route | — |
| TC-13 | `succeeded`, `optionCount` null · 0 · 4 | "Đã có phương án cho bạn"; "Xem phương án"; không có thẻ | — |
| TC-14 | **Lỗi**: `failed` `PLANNER_NO_OPTION` · hết giờ · 404 · `cancelled` · gửi lỗi 5xx | "Chưa lên được lịch trình"; câu và nút §7; `la_ca_oops.png`; không có cung đường, không có nút thu nhỏ | — |
| TC-15 | **Mất mạng** khi hỏi ở bước 2, rồi hỏi lại được `running` | "Đang mất mạng", băng báo, `la_ca_sleep.png`, không có cung đường, còn nút thu nhỏ; rồi "Bước 2/4"; `POST` vẫn một lần | SP-07 |
| TC-16 | **Mất mạng** khi gửi | "Đang mất mạng"; Thử lại; Về Trang chủ; không có nút thu nhỏ | SP-07 |
| TC-17 | `disableAnimations: true`, lượt `running` · `succeeded` | Sau `pump`, `hasScheduledFrame` là false | — |
| TC-18 | 360×640 và 412×915, chữ 1,0 và 1,3; chuyến năm nơi tên dài; thu gọn, mở chi tiết, xong, lỗi, mất mạng | `takeException` null; nút cuối tờ trắng cuộn tới và bấm được | — |
| TC-19 | Giấy phép | `LicenseRegistry` có mục "Phudu" | — |
| TC-20 | `test/core/widgets/place_image_test.dart`: `photoKeyOf` "Đà Lạt" · "Sài Gòn" · "Côn Đảo"; `keyFor("Côn Đảo")` | `dalat` · `hcm` · `null`; `palms` | — |
| TC-21 | `no_hardcoded_style_test.dart` (đã có) | Vẫn xanh | — |
| TC-22 | Test cũ sau Type B §11 | Xanh; số lần `POST`/`GET`, key và điều hướng không đổi | — |
| TC-23 | Hỏi lỗi 5xx ở bước 2 | Còn cung đường, "Bước 2/4" và câu "Thường chưa tới một phút. Bạn cứ lướt app, xong mình báo."; `AppBanner` `stateErrorMessage`; Thử lại gọi `GET` ngay, không `POST` | — |
| TC-24 | Vùng chạm và nhãn đọc màn hình | Nút thu nhỏ, tay nắm, "Xem chi tiết", cụm thẻ ≥48×48; có nhãn "Bước 2/4, Chọn nơi đáng ghé" | — |

Kiểm tay trên máy thật, bản staging: một lượt thật từ "Lên lịch với AI" tới RD-62, chụp từng bước thấy được.
Eval AI: n/a. Phiếu không đổi lời gọi AI hay prompt.

## 11. Giả định & Câu hỏi mở

**Giả định, Sang duyệt 25/12:**
- A1 — Icon dùng bộ Material đang có ở màn. Prototype dùng Phosphor, `AppIcons` chưa có mã các icon này. Bốn trạm: `checklist`, `place_outlined`, `route`, `account_balance_wallet_outlined`; trạm xong: `check`.
- A2 — Tra ảnh theo tên nơi, không theo `Destination.code` như page spec ghi: app không dùng `code` cho logic (`lib/core/models/models.dart`) và bảng ảnh khoá theo tên.
- A3 — Mất mạng khi gửi thì không có nút thu nhỏ mà có "Về Trang chủ". Page spec chỉ ghi chung "Mất mạng"; lúc này chưa có lượt nào để chạy tiếp.
- A4 — Mất mạng khi hỏi: "Thử lại" nằm trong băng báo, không phải nút lớn bên dưới như prototype, để giữ test TASK-021.
- A5 — Hết giờ, 404, 409, 429 và các lỗi khác khi gửi (§7) dùng tiêu đề "Chưa lên được lịch trình". Page spec chỉ ghi cho `failed`.
- A6 — Phông: `Phudu[wght].ttf` từ kho `google/fonts` (`ofl/phudu`, ghi commit), cắt bản tĩnh 700 bằng `fonttools` chạy một lần trên máy, không vào dự án. Dự phòng: hai tệp woff2 ở `specs/afp-design/app/prototype/brand/fonts/`. Giấy phép chép từ `OFL-Phudu.txt`. Đã kiểm hai tệp woff2: đủ dấu tiếng Việt, chữ thường và chữ hoa cùng hình.
- A7 — Pháo hoa khi xong trong prototype không làm: page spec không nhắc.

**Type B, Sang chốt 23/12 và 25/12 (treo hard rule #3 cho đúng các chỗ dưới).** Số dòng theo `travel-connect` `ffe8ec2`; R = `planning_screen_remote_test.dart`, S = `planning_screen_server_trip_test.dart`, H = `home_compose_to_trip_test.dart`.

| Mã | Cũ | Mới | Chỗ |
|---|---|---|---|
| B1 | chờ 1800 ms | 2600 ms | R 211, 232, 321, 480 · S 111 · H 816, 864; tên test R 180 |
| B2 | `widgetWithText(AppButton, planningMinimize)` | `byTooltip(planningMinimize)` | R 369, 393, 415, 438 · H 516 |
| B3 | "AI đang lên lịch trình" ở màn chờ | "Đợi mình xếp lịch nhé" | Giá trị `L10n.planning`; test dùng hằng nên không sửa dòng: R 191, 202, 266 · S 101 · `trip_info_create_remote_test.dart` 372 · `itinerary_flow_test.dart` 509 · `trip_create_widget_test.dart` 340 |
| B4 | bốn câu La Cà cùng hiện | "Bước 1/4", "Xem bạn muốn đi thế nào" | R 192–194 |
| B5 | "Thường mất dưới một phút" | "Thường chưa tới một phút. Bạn cứ lướt app, xong mình báo." | Giá trị `L10n.planningQuick`; không sửa dòng: R 195, 305, 556 |
| B6 | `planningQuick` vẫn hiện khi mất mạng | không hiện; có "Đang mất mạng" | R 310 |
| B7 | "Lịch trình đã sẵn sàng" · "Mình có 2 phương án cho bạn!" | "Có {n} phương án cho bạn" | R 205, 206 (n = 2) · S 90 (n = 3) |
| B8 | chưa xong thì không có "Lịch trình đã sẵn sàng" | không có chữ chứa "phương án cho bạn" | R 531 · S 83 |
| B9 | chờ 1800 ms | 2600 ms | `test/features/itinerary_options/options_redo_test.dart` 341 (chỉ có khi PR app #79 đã merge). phát hiện khi soát phiếu, Sang chốt 25/12 |

Dòng khác giữ nguyên. Gồm S 102 (`find.text('Đà Nẵng')` một lần), R 230 ("Xem phương án"), R 207, 320, 479 ("Xem N phương án"), R 231. Thấy dòng khác đỏ thì dừng và hỏi Sang.

`tripWaitingAi`, `tripsStatusPlanning`, `planningMinimizedToast` không đổi.

**Câu hỏi mở, không chặn viết mã:**
- Q1 — PRD AC-AI-19.2 và AC-AI-19.4 còn chữ cũ. Sang đồng ý sửa 25/12, PR docs riêng sau PR app #83. Phải merge trước khi `/finish-task`.
- Q2 — Ảnh điểm đến từ máy chủ: đã gửi backend (travel-backend issue #119). Có field thì mở phiếu riêng.

## 12. Files to Create/Modify

- lib/features/itinerary_options/domain/plan_step.dart — tạo mới
- lib/features/itinerary_options/domain/plan_job.dart — sửa (chú thích `PlanJobStage` lỗi thời)
- lib/features/itinerary_options/presentation/planning_screen.dart — sửa
- lib/features/itinerary_options/presentation/widgets/planning_hero.dart — tạo mới
- lib/features/itinerary_options/presentation/widgets/planning_route.dart — tạo mới
- lib/features/itinerary_options/presentation/widgets/planning_sheet.dart — tạo mới
- lib/core/design_system/tokens/app_illustration.dart — sửa
- lib/core/design_system/tokens/app_typography.dart — sửa
- lib/core/widgets/place_image.dart — sửa
- lib/core/l10n/strings.dart — sửa
- lib/bootstrap.dart — sửa
- pubspec.yaml — sửa
- assets/fonts/phudu/Phudu-Bold.ttf — tạo mới
- assets/fonts/phudu/OFL.txt — tạo mới
- docs/tech-stack-deps.md — sửa
- docs/progress/journal/2026-12-25-rd-61-thiet-ke-lai-man-cho.md — sửa
- test/features/itinerary_options/plan_step_test.dart — tạo mới
- test/features/itinerary_options/planning_screen_layout_test.dart — tạo mới
- test/features/itinerary_options/planning_screen_remote_test.dart — sửa
- test/features/itinerary_options/planning_screen_server_trip_test.dart — sửa
- test/features/itinerary_options/options_redo_test.dart — sửa
- test/features/trip_create/home_compose_to_trip_test.dart — sửa
- test/core/widgets/place_image_test.dart — tạo mới
