# TASK-182: RD-61 ảnh nơi đến từ máy chủ ở màn chờ AI (F-19, CASC-E-046)

**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-180-anh-diem-den (3/3)
**Dependencies**: TASK-180 (blocks) — `destinationPhotosProvider`, luật cỡ giải mã, `PhotoInfoButton` · `trip-api.md` v0.5 (contract, đã ghim, staging có)
**Parallel**: no — `blocks` bởi TASK-180; trùng `lib/features/itinerary_options/presentation/planning_screen.dart` với TASK-152 (đã kiểm bằng `task-collision.sh` 30/12/2026, chỉ kể phiếu chưa có mã ở `main`). Làm song song được với TASK-181
**Trạng thái**: `/task-review` 30/12/2026: PASS (lần 2). Sang duyệt 30/12/2026. Quy trình như cỡ L theo chain.

## 1. Mục đích & Phạm vi

Màn chờ AI (RD-61) lấy ảnh nơi đến làm phần chính, đổi ảnh theo bốn bước. Phần lớn nơi đóng gói chỉ có một ảnh. Máy chủ trả tối đa bốn ảnh mỗi nơi, đủ cho mỗi bước một ảnh. Phiếu này đưa ảnh đó vào phần ảnh và cụm thẻ xoè khi xong.

**Trong phạm vi**
- Phần ảnh: ảnh máy chủ, mờ dần và lia góc như hiện có, nút ⓘ.
- Cụm thẻ xoè khi xong.

**Ngoài phạm vi**
- Bốn bước, tờ trắng, La Cà, thời gian 2,6 giây, luồng lượt lên lịch.
- RD-62, RD-63 (TASK-181).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| Feature | `docs/rd-spec/FEATURE-LIST.md` F-19 (Must) |
| PRD | `docs/rd-spec/PRD.md` FR-AI-19 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-03 |
| NFR | NFR-02 · NFR-07 |
| Contract | `afp-ecosystem/api-contracts/trip-api.md` v0.5 §2.1, §3.1 · `place-api.md` §3.7 · CASC-E-046 |
| ADR | ADR-E11 mục 5, mục 11 |
| Design | `afp-design/app/pages/rd-61-ai-dang-len-lich-trinh.md` (Bố cục, "Ảnh theo nơi đến", Dữ liệu hiển thị; sửa 30/12/2026) · export `afp-design/app/exports/screens/rd-61-ai-dang-len-lich-trinh.png` (chưa vẽ nút ⓘ) · MASTER §4 `IconButton` |
| Consumer | Người dùng cuối (EU) |
| Chain | TASK-180 nền và RD-31 · TASK-181 RD-62, RD-63 · TASK-182 RD-61 |

## 3. Yêu cầu chức năng

- **FR-T182-1 — Nguồn ảnh.** Mỗi nơi có hai nguồn: ảnh máy chủ **đã tải xong** và ảnh đóng gói. Nơi có ít nhất một ảnh máy chủ tải xong thì chỉ dùng ảnh máy chủ; chưa có thì dùng ảnh đóng gói; không có cả hai thì cảnh vẽ (một nơi) hoặc bỏ qua (nhiều nơi). Không trộn hai nguồn trong một nơi.
- **FR-T182-2 — Tải trước.** Chuyến một nơi: tải lần lượt tối đa bốn ảnh máy chủ. Chuyến nhiều nơi: chỉ tải `photos[0]` của mỗi nơi, nơi đang hiện trước, vì mỗi nơi chỉ hiện một ảnh. Ảnh lỗi thì bỏ, không thử lại trong màn. Mở màn thì gọi `dropFailedDestinationPhotos` một lần sau khung hình đầu (TASK-180 FR-T180-2).
- **FR-T182-3 — Đổi khung.** Ảnh tải xong chỉ thay ở lần đổi khung kế tiếp: đổi bước (một nơi) hoặc đổi nơi (nhiều nơi). Riêng khi đang là cảnh vẽ thì thay ngay. Số ảnh dùng để chọn khung và góc lia là số ảnh máy chủ đã tải xong lúc đổi, theo bảng "Ảnh theo nơi đến": từ 4 ảnh mỗi bước một ảnh, 1 đến 3 ảnh thì lần lượt và lia góc.
- **FR-T182-4 — Nút ⓘ.** Ở góc trên phải, ngang hàng nút thu nhỏ, chỉ khi khung hiện tại là ảnh máy chủ. Mở tấm của đúng ảnh hiện tại; trong lúc hai ảnh đang mờ sang nhau thì tính là ảnh mới. Chuyến nhiều nơi: nhãn tên nơi lùi sang trái nút.
- **FR-T182-5 — Thẻ xoè.** Lượt xong mà khung đang là ảnh máy chủ thì mọi thẻ dùng chính ảnh đó với ba góc cắt có sẵn. Khung đang là ảnh đóng gói hoặc cảnh vẽ thì thẻ như hiện tại.

## 4. Giao diện & Trạng thái

- Nút theo TASK-180 §4, cách mép phải `AppSpace.s3`, mép trên bằng nút thu nhỏ.
- Lớp vẽ: nút là một ô riêng trong `_FrameLayout` của `planning_screen.dart`, vẽ sau lớp hero. Đặt trong lớp ảnh thì bị La Cà che. Khi phần ảnh gần mức thấp nhất (mở chi tiết trên máy nhỏ), nút được đè lên phần nón của La Cà; La Cà là hình trang trí, không nhận chạm. Ô này luôn có con (rỗng khi không có nút); delegate nhận thêm giá trị nào thì `shouldRelayout` so giá trị đó.
- Nút nằm ngoài phần `ExcludeSemantics` của ảnh, nhãn "Thông tin ảnh {tên nơi}".
- Mở tấm khi AI vẫn chạy: lượt không dừng, ảnh đứng yên như khi có màn khác che (hành vi có sẵn).
- Máy tắt hiệu ứng: ảnh máy chủ hiện ở lần đổi bước, đổi ngay, không lia.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải ảnh | Ảnh đóng gói hoặc cảnh vẽ, không có nút ⓘ |
| Có ảnh | Ảnh máy chủ, nút ⓘ |
| Rỗng, ảnh tải lỗi, mất mạng khi chưa có ảnh | Như đang tải |
| Lượt thất bại, mất mạng giữa lượt | Ảnh đang hiện nhạt màu như hiện có; nút ⓘ vẫn theo ảnh đang hiện |

## 5. Giao diện tích hợp & Dữ liệu

Đọc `destinationPhotosProvider` của TASK-180, tức `GET /api/app/v1/trip/destinations` (`limit` integer optional, `offset` integer optional; phản hồi `{success, data: Destination[], pagination}`). Không đổi các lượt gọi `plan-jobs`.

Field dùng: `Destination.id` UUIDv7, `name` string, `photos` `Photo[]` (tối đa 4) với `url` string, `width`, `height` integer, `author` string, `license`, `licenseUrl`, `sourceUrl` string?. Contract §3.1: ảnh được chọn để cắt dọc ở giữa vẫn rõ chủ thể.

## 5b. Data model & Migration

n/a: không lưu cục bộ.

## 6. Quy tắc nghiệp vụ & Biên

1. Luật kiểm ảnh, cỡ giải mã, không log: TASK-180 §6.1 đến §6.3, §6.6. Khung để tính cỡ là rộng màn × (cao màn × 1,24), chốt một lần khi vào màn, không theo chiều cao phần ảnh. Phần ảnh đổi chiều cao theo tờ trắng; tính theo nó thì mỗi lần mở chi tiết là một khoá bộ đệm mới, tải lại qua mạng. Tải trước và vẽ dùng cùng một `ImageProvider`.
2. `PlanningBackdrop` nhận ảnh qua tham số, mặc định rỗng; `PlanningScreen` đọc provider rồi truyền xuống. `planning_backdrop_test.dart` dựng widget không có `ProviderScope` nên widget không được tự đọc provider.
3. Nơi chưa có ảnh đóng gói mà ảnh máy chủ tải xong giữa chừng thì được thêm vào vòng đổi nơi, không đặt lại vòng, không đổi nơi đang hiện.
4. Đổi từ cảnh vẽ sang ảnh: không mờ dần từ ảnh trước, vì khung trước không có ảnh.
5. Lượt xong thì khung đứng tại chỗ; ảnh tải xong sau đó không thay khung, để thẻ xoè và nút ⓘ cùng một ảnh.
6. Đang mở tấm lúc đủ 2,6 giây thì màn không tự sang RD-62 (điều kiện `isCurrent` có sẵn); đóng tấm rồi bấm "Xem {n} phương án".
7. Không mượn ảnh của nơi khác (page spec).
8. **Nối ảnh hiện tại ra ngoài phần ảnh:** khung hiện tại là trạng thái của `_PlanningBackdropState`, còn nút ⓘ và thẻ xoè do `PlanningScreen` dựng. `PlanningScreen` giữ một `ValueNotifier` (ảnh máy chủ đang hiện và tên nơi, `null` khi là ảnh đóng gói hoặc cảnh vẽ) và truyền xuống qua tham số tuỳ chọn; phần ảnh ghi giá trị **sau khung hình** và kiểm `mounted`. Nút ⓘ, thẻ xoè nghe notifier đó; `PlanningScreen` huỷ nó ở `dispose`. Không gọi `setState` của màn cha từ `_sync()`, vì hàm này chạy trong `didUpdateWidget` và `didChangeDependencies`.
9. Test giả ảnh mạng theo TASK-180 TC-T180-7, không dùng `HttpOverrides`.

## 7. Xử lý lỗi

Không thêm mã lỗi. Lỗi đọc danh mục (401 `AUTH_*`, 403 `ACCOUNT_NOT_REGISTERED`, mạng, 5xx) hoặc ảnh: dùng ảnh đóng gói, cảnh vẽ, không báo, không ảnh hưởng lượt lên lịch. Không mở được liên kết: snackbar "Không mở được trang này.".

## 8. NFR liên quan

- NFR-02, NFR-07. Vùng chạm ≥ 48dp, có nhãn đọc, chữ 130% (rule 04).
- Tải ảnh không chặn và không làm chậm lượt hỏi trạng thái 2 giây một lần.

## 9. Acceptance Criteria (EARS)

- **AC-T182-1** — WHEN chuyến một nơi có bốn ảnh máy chủ đã tải xong, THE SYSTEM SHALL hiện mỗi bước một ảnh, mờ dần sang nhau.
- **AC-T182-2** — WHILE ảnh máy chủ chưa tải xong, không có hoặc lỗi, THE SYSTEM SHALL hiện ảnh đóng gói hoặc cảnh vẽ như hiện tại, không có nút ⓘ.
- **AC-T182-3** — WHEN ảnh máy chủ tải xong giữa một bước, THE SYSTEM SHALL giữ ảnh đang hiện tới lần đổi khung kế tiếp, trừ khi đang là cảnh vẽ.
- **AC-T182-4** — WHEN bấm ⓘ, THE SYSTEM SHALL mở tấm "Thông tin ảnh" của ảnh đang hiện và AI vẫn chạy.
- **AC-T182-5** — WHEN lượt xong trong lúc đang hiện ảnh máy chủ, THE SYSTEM SHALL dùng chính ảnh đó cho mọi thẻ xoè.
- **AC-T182-6** — WHEN chuyến có nhiều nơi, THE SYSTEM SHALL đổi ảnh qua từng nơi kèm đúng tên nơi, và nút ⓘ mở tấm của nơi đang hiện.

## 10. Test Cases

| ID | Lớp | Ca | Kỳ vọng |
|---|---|---|---|
| TC-T182-1 | widget | Một nơi, bốn ảnh tải xong trước khi vào, đi bước 1 đến 4 | Bốn ảnh lần lượt, góc cắt giữa (AC-1) |
| TC-T182-2 | widget | Một nơi, hai ảnh | Ảnh 1, 2, 1, 2; góc lia theo bước |
| TC-T182-3 | widget | Nơi có ảnh đóng gói; ảnh máy chủ tải xong ở giữa bước 1 | Bước 1 giữ ảnh đóng gói, không nút ⓘ; bước 2 là ảnh máy chủ, có nút ⓘ (AC-2, 3) |
| TC-T182-4 | widget | Nơi không có ảnh đóng gói; ảnh tải xong giữa bước 1 | Cảnh vẽ đổi ngay sang ảnh, `takeException() == null` (AC-3) |
| TC-T182-5 | widget | Ảnh thứ hai lỗi 400, ba ảnh còn lại tải được | Dùng ba ảnh, không văng lỗi |
| TC-T182-6 | widget | Màn thật: bấm ⓘ khi AI đang chạy, rồi đóng | Tấm đúng tác giả; lượt vẫn được hỏi trạng thái (AC-4) |
| TC-T182-7 | widget | Lượt xong, 3 phương án, đang hiện ảnh máy chủ; ca hai đang hiện ảnh đóng gói | Ca một ba thẻ cùng ảnh máy chủ, ba góc khác nhau; ca hai như trước; cả hai `takeException() == null` (AC-5) |
| TC-T182-8 | widget | Hai nơi, đợi 3,6 giây | Tên nơi, ảnh và tấm đổi cùng nhau; nhãn không chồng nút (AC-6) |
| TC-T182-9 | widget | Tắt hiệu ứng | Đổi ngay theo bước, không lia |
| TC-T182-10 | widget | Lượt thất bại; danh mục 500; mất mạng | Nội dung lỗi như cũ, ảnh nhạt màu; không nút ⓘ khi không có ảnh máy chủ |
| TC-T182-11 | widget | 360×640dp, chữ 130%, tên nơi dài; đóng và mở chi tiết | Không tràn; ⓘ ≥ 48×48dp, không giao nút thu nhỏ và tên chuyến; khi đè lên La Cà vẫn vẽ trên và bấm mở được tấm |
| TC-T182-11b | widget | Ảnh đã tải; mở rồi đóng chi tiết ba lần | Số yêu cầu tải ảnh không tăng |
| TC-T182-12 | widget | Ca có sẵn: `planning_backdrop_test.dart`, `planning_screen_layout_test.dart` | Vẫn xanh, không sửa giá trị kỳ vọng |

Không có phần AI trong app (chỉ đổi ảnh màn chờ) nên không có eval. Smoke: SP-44 (`TEST_PLAN.md`), phần màn chờ.

## 11. Giả định & Câu hỏi mở

- ✅ **A1** (Sang duyệt 30/12/2026) — Thẻ xoè nghiêng, chồng nhau và cả cụm là một vùng bấm, không đặt được nút ⓘ 48dp trên từng thẻ. Phiếu cho thẻ dùng đúng ảnh đang hiện ở trên, nên một nút ⓘ ghi công cho mọi ảnh trên màn. Đây là chỗ khác câu chốt "nút trên từng ảnh", Sang đã duyệt.
- 🟡 **A2** — Lần đầu trong phiên thường thấy ảnh đóng gói ở bước 1. Thực tế RD-31 đã đọc danh mục trước đó nên thường chỉ còn chờ tải ảnh.

## 12. Files to Create/Modify

- `lib/features/itinerary_options/presentation/planning_screen.dart` — sửa
- `lib/features/itinerary_options/presentation/widgets/planning_backdrop.dart` — sửa
- `lib/features/itinerary_options/presentation/widgets/planning_sheet.dart` — sửa
- `test/features/itinerary_options/planning_photos_test.dart` — tạo mới
