# TASK-098: RD-61 — Ảnh nơi đến đổi theo bước, cảnh vẽ cho nơi chưa có ảnh

**Complexity**: S (ngân sách task-write) · quy trình cỡ L (rule 11) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-082-man-cho-ai (2/2): TASK-082 khung màn, bốn bước, mọi trạng thái → **TASK-098 ảnh đổi theo bước và cảnh vẽ**
**Dependencies**: TASK-082 (blocks) — dùng phần ảnh `planning_hero.dart`, bước hiện tại; phần ảnh chuyển từ `photoKeyOf` sang `photosOf` (Vũng Tàu đổi từ `vungtau` sang `nhinhaidang`)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-098` (25/12) ra: `planning_screen.dart`, `planning_hero.dart`, `planning_sheet.dart`, `lib/core/widgets/place_image.dart`, `app_illustration.dart`, `place_image_test.dart` trùng TASK-082; làm sau khi TASK-082 merge. `planning_screen.dart` còn trùng TASK-084 (đã merge). Ngoài script: `place_image.dart` trùng BUG-025 (PR app #82, đang mở)
**Trạng thái**: Task-review PASS (lần 2, 25/12), Sang duyệt 25/12, gồm A1–A4. Bản viết 25/12. Sang chốt thiết kế và cách tách phiếu 25/12. Quy trình **cỡ L** (rule 11: chạm luồng tạo chuyến đi): `/task-review` PASS → `/implement-task`, commit `test(` đỏ tách trước `feat(` → `reviewer` → `/finish-task`.

## 1. Mục đích & Phạm vi

Sau TASK-082, phần ảnh của màn chờ đứng yên và nơi chưa có ảnh chỉ có nền xanh đêm. Phiếu này làm phần ảnh đi cùng bốn bước, để người dùng thấy đúng nơi mình sắp tới:

- Nơi có nhiều ảnh: mỗi bước một ảnh. Nơi có ít ảnh: khung hình lia sang góc khác.
- Chuyến nhiều nơi: ảnh lần lượt qua từng nơi, có nhãn tên.
- Nơi chưa có ảnh: cảnh vẽ núi đồi đi từ bình minh tới đêm.

**Trong phạm vi:** phần ảnh của RD-61, ảnh trên các thẻ khi xong, bảng nhiều ảnh cho một nơi (chỉ dùng ảnh đã có trong `assets/photos/`).

**Ngoài phạm vi:** thêm tệp ảnh mới; ảnh từ máy chủ (travel-backend issue #119); tờ trắng, chữ, bước, trạng thái (TASK-082); ảnh ở màn khác.

## 2. Truy vết

| Loại | Mục |
|---|---|
| FR | PRD v0.9 FR-AI-19: AC-AI-19.2 (màn chờ kể việc AI đang làm), AC-AI-19.4 (màn khi xong) |
| FL | F-19 |
| US + Journey | UF-03 (USERFLOW v1.2): RD-61, RD-61c |
| NFR | Rule 04: chữ đọc được trên ảnh, trình đọc màn hình, tắt hiệu ứng |
| ADR | Không có ADR mới |
| Design | `specs/afp-design/app/pages/rd-61-ai-dang-len-lich-trinh.md` mục "Ảnh theo nơi đến" · `exports/screens/rd-61-ai-dang-len-lich-trinh.png`, `@states.png` · `prototype/rd-61.html` (`DEST`, `STEP`, `.scene`, `HL`) |
| Contract CONSUME | Không có field mới; bước lấy từ TASK-082 (`itinerary-api.md` v0.13 §3.1 `PlanJob.stage`) |
| Consumer | Người dùng cuối |
| Chain | TASK-082 (1/2) là nền |

## 3. Yêu cầu chức năng

- **FR-T098-1 — Bảng ảnh theo nơi.** `PlaceImage.photosOf(String place)` trả danh sách khoá ảnh theo §5; nơi không có trong bảng trả danh sách rỗng. `keyFor` và `photoKeyOf` giữ nguyên kết quả.
- **FR-T098-2 — Chuyến một nơi có ảnh.** Từ 4 ảnh: bước n hiện ảnh thứ n, mờ dần sang nhau. 1–3 ảnh: ảnh lần lượt theo bước (hết thì quay lại ảnh đầu), khung hình lia sang góc của bước đó.
- **FR-T098-3 — Chuyến nhiều nơi.** Mỗi 3,6 giây ảnh đổi sang nơi kế tiếp theo thứ tự chuyến, hết thì quay lại; mỗi nơi dùng ảnh đầu của nơi đó. Nơi không có ảnh thì bỏ qua. Nhãn tên nơi ở góc trên phải đổi cùng lúc với ảnh. Ảnh lúc này không đổi theo bước.
- **FR-T098-4 — Cảnh vẽ.** Không nơi nào trong chuyến có ảnh: hiện cảnh núi đồi ba lớp, bước 1 bình minh, bước 2 ban ngày, bước 3 hoàng hôn, bước 4 đêm có sao. Đổi bước thì trời, mặt trời hoặc mặt trăng và đồi chuyển dần. Thay nền xanh đêm của TASK-082.
- **FR-T098-5 — Ảnh trên thẻ khi xong.** Thẻ thứ i dùng ảnh thứ i của nơi đến đầu tiên có ảnh, hết ảnh thì quay lại và đổi góc cắt. Không nơi nào có ảnh: thẻ dùng ba màu trời bình minh, ban ngày, hoàng hôn.
- **FR-T098-6 — Trạng thái và tắt hiệu ứng.** Xong, lỗi, mất mạng: ảnh và cảnh dừng ở hình đang hiện; lỗi thì nhạt màu như TASK-082. Khi `MediaQuery.disableAnimations` bật: đổi bước thì đổi ngay; chuyến nhiều nơi đứng ở nơi đầu tiên có ảnh, nhãn ghi đúng nơi đó.

## 4. Giao diện & Trạng thái

Màn: RD-61, chỉ phần ảnh. Tờ trắng, La Cà, nút giữ nguyên TASK-082.

| Trạng thái | Phần ảnh |
|---|---|
| **Đang tải** / đang lên lịch | Theo FR-T098-2, 3, 4 |
| Xong | Dừng ở hình đang hiện; thẻ theo FR-T098-5 |
| **Lỗi**, bị huỷ, hết giờ | Dừng, nhạt màu |
| **Mất mạng** | Dừng; có mạng lại thì chạy tiếp |
| **Rỗng** | Không có (page spec) |
| Tệp ảnh không đọc được | Cảnh vẽ, không hiện ô lỗi |

**Góc khung hình cho nơi có 1–3 ảnh** (phần trăm ngang, dọc): bước 1 `78, 0` · bước 2 `34, 40` · bước 3 `66, 100` · bước 4 `94, 50`. Ảnh phóng 1,24 lần chiều cao để có chỗ lia. Lia 2,4 giây, mờ 1,4 giây.

Ảnh `danang` luôn căn `88, 50` để thấy cầu Rồng. Thẻ khi xong dùng lại một ảnh thì cắt ngang ở 12, 52, 92.

**Cảnh vẽ**

| Bước | Trời (trên xuống) | Đồi xa · giữa · gần | Mặt trời hoặc trăng |
|---|---|---|---|
| 1 Bình minh | `#5E8FD6` `#F7C9A8` `#FFE3B8` | `#B99BB0` `#6F8494` `#3C6467` | thấp bên trái, `#FFE08A` |
| 2 Ban ngày | `#0F6FDB` `#6FB6F5` `#CDE8FB` | `#7FA8C9` `#4F8A86` `#2C6A56` | cao, `#FFE08A` |
| 3 Hoàng hôn | `#3B4C96` `#D9727A` `#FFB765` | `#9A5F83` `#5E4777` `#33305C` | thấp bên phải, `#FFCF70` |
| 4 Đêm | `#071B3D` `#143C78` `#2F62A6` | `#24508A` `#17396A` `#0C254A` | trăng cao, nhỏ hơn, `#F4F1DE`; mười sao |

Màu khai trong `AppIllustration`, ghi `⏳ chờ brand`. Điểm dừng màu trời (màu đầu 0%, màu cuối 100% trừ khi ghi khác): bước 1 màu giữa 62% · bước 2 55% · bước 3 48%, màu cuối 72% · bước 4 60%. Đường đồi, vị trí mặt trời và sao lấy từ `prototype/rd-61.html` (`HL`, `.orb`, `.stars`).

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API. Dữ liệu vào: bước hiện tại (TASK-082), `Trip.destinations[].name` theo thứ tự.

Bảng ảnh, đối chiếu `assets/photos/CREDITS.md`:

| Nơi | Khoá ảnh theo thứ tự |
|---|---|
| Vũng Tàu | `nhinhaidang`, `haidang`, `baisau`, `tuongchua` |
| Đà Nẵng | `danang`, `mykhe`, `sontra`, `cham` |
| Hội An | `hoianst`, `hoian` |
| Đà Lạt · Huế · Nha Trang · Hà Nội · Hà Tiên | `dalat` · `hue` · `nhatrang` · `hanoi` · `hatien` |
| Hồ Chí Minh, Sài Gòn | `hcm` |

Tên khác của TP.HCM do BUG-025 thêm vào bảng ảnh (PR app #82) cũng trả `hcm`.

## 5b. Data model & Migration

n/a: không chạm lưu cục bộ hay schema.

## 6. Quy tắc nghiệp vụ & Biên

- Không bao giờ hiện ảnh của nơi không có trong chuyến. `palms` không dùng ở RD-61.
- Chuyến nhiều nơi mà chỉ một nơi có ảnh: xử như một nơi có ảnh (FR-T098-2) và luôn hiện nhãn tên nơi đó, vì tên lớn ghi nhiều nơi.
- Máy chủ nhảy bước: đi thẳng tới hình của bước mới, không qua hình ở giữa.
- Thu nhỏ rồi mở lại: hiện ngay hình của bước hiện tại, không diễn lại từ đầu.
- Nhãn tên nơi dài: một dòng, cắt bằng dấu ba chấm, không đè nút thu nhỏ.
- Rời màn hoặc màn bị che: dừng bộ đếm đổi nơi.

## 7. Xử lý lỗi

Không có mã lỗi mới, không gọi API. Tệp ảnh không đọc được thì dùng cảnh vẽ (§4). Lỗi của lượt: TASK-082 §7.

| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| Không có | — | — | — | — |

## 8. NFR liên quan

- Chữ trắng và nhãn tên trên cảnh vẽ ≥4,5:1 ở cả bốn bước (lớp tối của TASK-082 giữ nguyên); ghi số đo vào journal.
- Ảnh và cảnh vẽ ẩn khỏi trình đọc màn hình; nhãn tên nơi không đọc lại mỗi lần đổi.
- Cảnh vẽ bằng `CustomPainter` trong `RepaintBoundary`, chỉ vẽ lại khi đang chuyển bước.
- Ảnh kế tiếp nạp trước, đổi ảnh không chớp trắng.
- Coverage dòng ≥85% trên các tệp phiếu này sửa hoặc tạo.

## 9. Acceptance Criteria (EARS)

- AC-1 (FR-1, FR-2): WHEN chuyến một nơi có từ 4 ảnh chuyển sang bước n THE SYSTEM SHALL hiện ảnh thứ n của nơi đó.
- AC-2 (FR-2): WHEN chuyến một nơi có 1–3 ảnh chuyển bước THE SYSTEM SHALL lia khung hình tới góc của bước đó theo §4.
- AC-3 (FR-3): WHILE chuyến có từ hai nơi có ảnh và lượt đang chạy THE SYSTEM SHALL đổi ảnh sang nơi kế tiếp mỗi 3,6 giây và ghi đúng tên nơi đang hiện.
- AC-4 (FR-3): IF một nơi trong chuyến không có ảnh THEN THE SYSTEM SHALL bỏ qua nơi đó và không hiện ảnh nơi khác thay cho nó.
- AC-5 (FR-4): IF không nơi nào trong chuyến có ảnh THEN THE SYSTEM SHALL hiện cảnh vẽ theo bước: bình minh, ban ngày, hoàng hôn, đêm.
- AC-6 (FR-5): WHEN lượt xong với N phương án THE SYSTEM SHALL hiện N thẻ với ảnh của nơi đến, hoặc màu trời khi không có ảnh.
- AC-7 (FR-6): WHILE máy bật tắt hiệu ứng THE SYSTEM SHALL đổi hình ngay khi đổi bước và không tự đổi nơi.
- AC-8 (FR-6): WHEN lượt xong, lỗi hoặc mất mạng THE SYSTEM SHALL dừng đổi hình.

## 10. Test Cases

Tệp mới `test/features/itinerary_options/planning_backdrop_test.dart`, màn 360×780. Test tìm hình theo khoá widget và tên tài nguyên ảnh.

| ID | Kịch bản | Kỳ vọng | SP |
|---|---|---|---|
| TC-01 | `photosOf` (`test/core/widgets/place_image_test.dart`): "Vũng Tàu" · "Hội An" · "Côn Đảo" | 4 khoá đúng thứ tự §5 · 2 khoá · rỗng | — |
| TC-02 | Mọi khoá trong bảng §5 | Có tệp trong `assets/photos/` và có dòng trong `CREDITS.md` | — |
| TC-03 | "Vũng Tàu", bước 1 → 2 → 3 → 4 — **đang tải** | `nhinhaidang`, `haidang`, `baisau`, `tuongchua` | SP-02 |
| TC-04 | "Đà Lạt", bước 1 → 3 | Vẫn `dalat`; góc khung hình đổi từ `78, 0` sang `66, 100` | — |
| TC-05 | "Hội An", bước 1 → 2 → 3 | `hoianst`, `hoian`, `hoianst` | — |
| TC-06 | "Đà Nẵng", "Côn Đảo", "Huế"; `pump` 0 · 3,6 · 7,2 giây | `danang` nhãn "Đà Nẵng" · `hue` nhãn "Huế" · `danang` | — |
| TC-07 | "Côn Đảo", "Huế" | `hue`, nhãn "Huế" suốt; không có ảnh khác | — |
| TC-08 | "Côn Đảo", bước 1 → 4 | Cảnh vẽ ở bốn thời điểm theo thứ tự; không có `Image` từ `assets/photos/` | — |
| TC-09 | "Côn Đảo", máy chủ nhảy từ bước 1 sang 4 | Cảnh đêm, không dừng ở ban ngày hay hoàng hôn | — |
| TC-10 | Xong với 3 phương án: "Vũng Tàu" · "Đà Lạt" · "Côn Đảo" | 3 ảnh khác nhau · `dalat` cắt ngang ở 12, 52, 92 · 3 màu trời | SP-02 |
| TC-11 | `disableAnimations: true`: "Đà Nẵng", "Huế", `pump` 10 giây · "Vũng Tàu" đổi bước 1 → 2 | Vẫn `danang`, nhãn "Đà Nẵng"; `hasScheduledFrame` false · `haidang` ngay sau một `pump` | — |
| TC-12 | **Lỗi**, **mất mạng** và xong ở lần hỏi đầu (giây thứ 2, `pump` thêm 2,5 giây) khi chuyến hai nơi đang đổi ảnh, `pump` 10 giây với lỗi và mất mạng | Ảnh và nhãn không đổi; mạng có lại thì đổi tiếp | SP-07 |
| TC-13 | Tệp ảnh không đọc được | Cảnh vẽ, không có lỗi | — |
| TC-14 | 360×640, chữ 1,3, nơi tên dài | `takeException` null; nhãn không đè nút thu nhỏ | — |
| TC-15 | Toàn bộ test của TASK-082 | Xanh. TC-03 của TASK-082 vẫn đúng: "Côn Đảo" không có `Image` từ `assets/photos/` | — |

Kiểm tay trên máy thật, bản staging: một chuyến Vũng Tàu và một chuyến hai nơi.
Eval AI: n/a.

## 11. Giả định & Câu hỏi mở

**Giả định, Sang duyệt 25/12:**
- A1 — Bảng ảnh khoá theo tên nơi như TASK-082 A2.
- A2 — Page spec chưa ghi nhịp đổi nơi; lấy 3,6 giây theo prototype. Lượt thật khoảng 11 giây (đo trên staging 24/12) nên thường thấy được ba nơi.
- A3 — "Nhiều nơi" ưu tiên đổi theo nơi, không đổi theo bước. Page spec tách hai dòng nhưng không nói khi trùng.
- A4 — Ảnh `vungtau`, `honba`, `banhkhot`, `miquang` không dùng: bốn ảnh mỗi nơi đã đủ bốn bước.

**Câu hỏi mở, không chặn:**
- Q1 — Backend trả ảnh điểm đến (issue #119) thì thay nguồn của `photosOf`, cách hiện giữ nguyên.
- Q2 — Danh mục có thêm nơi mà app chưa có ảnh thì dùng cảnh vẽ, không phải sửa mã.

## 12. Files to Create/Modify

- lib/features/itinerary_options/presentation/widgets/planning_backdrop.dart — tạo mới
- lib/features/itinerary_options/presentation/widgets/planning_scenery.dart — tạo mới
- lib/features/itinerary_options/presentation/widgets/planning_hero.dart — sửa
- lib/features/itinerary_options/presentation/widgets/planning_sheet.dart — sửa
- lib/features/itinerary_options/presentation/planning_screen.dart — sửa
- lib/core/widgets/place_image.dart — sửa
- lib/core/design_system/tokens/app_illustration.dart — sửa
- docs/progress/journal/2026-12-25-rd-61-thiet-ke-lai-man-cho.md — sửa
- test/features/itinerary_options/planning_backdrop_test.dart — tạo mới
- test/core/widgets/place_image_test.dart — sửa
