# TASK-224: RD-15 — Bìa và thẻ kết của phim, tên và ảnh đại diện

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì hơn 12 file và đưa tên, ảnh người dùng vào video chia sẻ) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-222-phim-theo-mau (3/3) — TASK-222 camera, nền, tốc độ → TASK-223 ảnh nơi và thẻ nơi → **TASK-224 bìa và thẻ kết**
**Dependencies**: TASK-222, TASK-223 (blocks) — độ tối, tải ảnh trước khi xuất · `trip-api.md` v0.7 (contract, signed) — ảnh điểm đến đã đọc ở TASK-180 · TASK-221 (file) — cùng sửa `film_timeline.dart`, `recap_screen.dart`
**Parallel**: no — kiểm bằng `task-collision.sh "Hoàn thiện"` 31/12/2026, trừ phiếu đã có mã trên `main`: các tệp `trip_recap` với TASK-222, 223 và TASK-221 (`film_timeline.dart`, `recap_screen.dart`; phiếu ở PR travel-spec #307) · `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 094, 162, 164 · `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 094, 107, 162, 164, 165, 193, 194
**Trạng thái**: viết 31/12/2026. Sang duyệt bản xem thử cùng ngày: "duyệt, làm theo bản xem thử này luôn".

## 1. Mục đích & Phạm vi

Phim có mở đầu và kết thúc: bìa với ảnh điểm đến, tên chuyến, ngày đi, tên người dùng; thẻ kết với bản đồ cả chuyến và ba số tóm tắt. Ảnh đại diện đi cạnh La Cà suốt phim. Video xuất ra có đủ các phần này.

**Ngoài phạm vi:** tự chọn ảnh bìa · tắt tên trong video · số ảnh của chuyến (chờ Backend, B-43) · nhạc nền.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-51 · SCR-EU-15 | Could |
| PRD | FR-CD-51: AC-CD-51.2, AC-CD-51.3 | Không đổi PRD |
| NFR | NFR-02 · NFR-04 · NFR-10 · NFR-11 | |
| ADR | ADR-AP-05 · ADR-E11 mục 5 | |
| Contract | `trip-api.md` v0.7 §3.1 (`Destination.photos`, đã đọc ở TASK-180) · `community-api.md` v0.6 (hồ sơ của mình, đã đọc ở TASK-016, 170) | Không gọi route mới |
| Design | `afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md`, mục "Phim theo mẫu", dòng "Bìa", "Thẻ kết", "Khung vuông 1:1" · export `rd-15-nhin-lai-chuyen-di@states.png` | Bản chạy thử `spikes/design/rd-15-video-theo-mau.html` |
| Consumer | Người dùng cuối (EU) | |
| Chain | 222 nền phim · 223 nội dung mỗi nơi · 224 mở đầu, kết thúc | |

## 3. Yêu cầu chức năng

- **FR-T224-1 — Bìa.** 3 giây đầu phim: ảnh điểm đến phủ kín khung, "Nhìn lại chuyến đi", tên chuyến, dòng ngày, ảnh đại diện và tên. La Cà đi xe từ mép trái vào. Cuối đoạn, bìa mờ dần sang bản đồ ở nơi đầu tiên. Trên màn, ảnh máy chủ có nút ⓘ (`PhotoInfoButton`, TASK-180) mở nguồn và giấy phép; bấm ⓘ thì phim dừng.
- **FR-T224-2 — Thẻ kết.** 3,8 giây cuối: khung tối đi rồi hiện bản đồ kiểu tối nhìn thẳng xuống, gồm mọi tuyến và ghim trong phạm vi phim. Thẻ "Hẹn gặp lại ở chuyến đi sau!" trượt lên với tên chuyến, ba số Ngày, Địa điểm, Km, ảnh đại diện và tên, "Tạo bằng Travel Connect".
- **FR-T224-3 — Ảnh đại diện cạnh La Cà** trong suốt phim.
- **FR-T224-4 — Video đủ các phần.** Bìa và thẻ kết có trong video; ảnh bìa, ảnh đại diện được tải sẵn cùng lượt tải ảnh của TASK-223. Câu ở RD-15f thành "Video gồm bản đồ, ảnh, tên, địa chỉ các nơi, giờ đến, phương tiện và quãng đường, cùng tên và ảnh đại diện của bạn. Không gồm chi phí và người đi cùng."

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải · lỗi · mất mạng · rỗng của màn | Như TASK-043; phim rỗng thì không có bìa, thẻ kết |
| Bản đồ đang tải hoặc lỗi | Chưa hiện bìa: giữ vòng chờ, câu báo và nút "Thử lại" của bản đồ như TASK-043 AC-9. Bản đồ sẵn sàng thì bìa hiện và phim chạy từ đầu |
| Ảnh điểm đến chưa tải, lỗi, không có | Nền màu thương hiệu, không có ghi công ảnh, không có nút ⓘ |
| Chưa có ảnh đại diện | Chữ cái đầu của tên |
| Chưa có tên người dùng | Tên hiển thị; không có nữa thì ẩn hàng này và ảnh đại diện cạnh La Cà |
| Thiếu ngày đi hoặc ngày về | Chỉ "{n} ngày" |
| Thiếu quãng đường ở ít nhất một chặng | Ô Km ghi "chưa xác định" |
| Giảm chuyển động | La Cà đứng sẵn ở bìa, thẻ kết không trượt |
| Xem một ngày | Bìa giữ nguyên; thẻ kết: bản đồ và ba số tính theo ngày đó |
| Khung vuông 1:1 | Bìa, thẻ kết thu gọn; không đủ chỗ thì bỏ hàng ảnh đại diện và tên, giữ ba số |

## 5. Giao diện tích hợp & Dữ liệu

Không gọi route mới. Dữ liệu đã có trong app:

| Dữ liệu | Nguồn |
|---|---|
| Tên chuyến, điểm đến, ngày đi, ngày về, số ngày | `TripSummary` mà RD-15 đang nhận |
| Ảnh điểm đến và ghi công | `destinationPhotosProvider` (TASK-180): `photos[0]` của điểm đến đầu tiên, có `author`, `license` |
| Tên hiển thị, ảnh đại diện | `accountDisplayNameProvider`, `accountAvatarProvider` |
| Tên người dùng | Hồ sơ của mình; thêm cổng `accountUsernameProvider` ở `core`, nối như hai cổng trên |
| Quãng đường | `RecapMove.meters` của TASK-043 |

## 5b. Data model & Migration

n/a: không lưu trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. **Tên chuyến:** `title`; không có thì tên các điểm đến nối bằng dấu phẩy; tối đa hai dòng.
2. **Dòng ngày:** "2 thg 1 – 3 thg 1, 2027 · 2 ngày"; khác năm thì ghi năm ở cả hai ngày; ngày đi trùng ngày về thì "2 thg 1, 2027 · 1 ngày". Số ngày là `calendarDays`, không có thì số ngày trong phim.
3. **Ba số:** Ngày là số ngày của phạm vi đang xem (cả chuyến: như dòng ngày; một ngày: 1). Địa điểm là số nơi khác nhau có trong phim. Km là tổng quãng đường các chặng, một chữ số thập phân. Không cộng quãng đường giữa hai ngày vì lịch không có.
4. **Tên:** có tên người dùng thì "@{tên}", không thì tên hiển thị. Không dùng email, số điện thoại.
5. **Thời điểm 0** của phim là đầu bìa; tổng thời lượng và thanh kéo tính cả bìa, thẻ kết. Chọn ngày thì về đầu bìa.
6. **Bản đồ của thẻ kết** chừa chỗ cho thẻ: mọi ghim nằm trong nửa trên khung. Mức phóng cao nhất 15; một nơi duy nhất thì 13. Nền ở thẻ kết không dùng lại ảnh chụp nghiêng.
7. **Ghi công:** ảnh bìa ghi như TASK-223 §6 luật 2 (không có giấy phép thì chỉ "Ảnh: {tác giả}"). Không dùng ảnh đóng gói của app, vì app không có dữ liệu tác giả của các ảnh đó để ghi công trong video. Dòng ghi công bản đồ có ở mọi khung có bản đồ.
8. **Đăng xuất hoặc đổi tài khoản:** màn đóng như hiện nay, không giữ tên hay ảnh.
9. **Không log** tên, URL ảnh.

## 7. Xử lý lỗi

Không có mã lỗi máy chủ mới. Hồ sơ, ảnh điểm đến, ảnh đại diện lỗi thì theo §4, không chặn phim và không báo.

## 8. NFR liên quan

NFR-02 · NFR-04: tên, ảnh chỉ nằm trong tệp trên máy · Data safety: không thu thập thêm · NFR-11: trình đọc màn hình đọc tên chuyến ở bìa, ba số ở thẻ kết; chữ 130% không tràn ở 360dp.

## 9. Acceptance Criteria (EARS)

- **AC-T224-1** — WHEN phim bắt đầu, THE SYSTEM SHALL hiện bìa 3 giây với ảnh điểm đến, tên chuyến, dòng ngày, ảnh đại diện và tên của người dùng.
- **AC-T224-2** — WHEN phim qua nơi cuối, THE SYSTEM SHALL hiện bản đồ có mọi tuyến, ghim trong phạm vi phim và thẻ kết với số ngày, số địa điểm, số km.
- **AC-T224-3** — IF ít nhất một chặng thiếu quãng đường, THEN THE SYSTEM SHALL ghi "chưa xác định" ở ô Km, không hiện tổng thiếu.
- **AC-T224-4** — IF thiếu ảnh điểm đến, ảnh đại diện, tên hay ngày đi, THEN THE SYSTEM SHALL thay theo §4 và phim vẫn chạy.
- **AC-T224-5** — WHILE phim chạy, THE SYSTEM SHALL hiện ảnh đại diện của người dùng cạnh La Cà.
- **AC-T224-6** — WHEN xuất video, THE SYSTEM SHALL đưa bìa và thẻ kết vào video, và độ dài ghi ở tấm "Xuất video" tính cả hai phần.
- **AC-T224-7** — WHEN người dùng mở tấm "Xuất video", THE SYSTEM SHALL nói rõ video có tên và ảnh đại diện của họ.
- **AC-T224-8** — THE SYSTEM SHALL không đưa email, số điện thoại, chi phí, người đi cùng vào phim và video.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T224-1 | Dòng thời gian: phim hai ngày, chặng 5.000 m | Đoạn đầu là bìa 3 giây, đoạn cuối là thẻ kết 3,8 giây; tổng 18,08 (sai số 0,01) |
| TC-T224-2 | Phim một nơi · phim rỗng | Bìa, đứng, thẻ kết · không đoạn nào |
| TC-T224-3 | Dòng ngày: 02/01/2027 đến 03/01/2027 · 02/01/2027 đến 02/01/2027 · 31/12/2026 đến 02/01/2027 · thiếu ngày về | "2 thg 1 – 3 thg 1, 2027 · 2 ngày" · "2 thg 1, 2027 · 1 ngày" · "31 thg 12, 2026 – 2 thg 1, 2027 · 3 ngày" · "2 ngày" |
| TC-T224-4 | Ba số: chặng 3.943, 6.836, 4.494 m, năm nơi, hai ngày · một chặng thiếu quãng đường · chỉ xem ngày 2 (một nơi) | 2, 5, "15.3" · Km "chưa xác định" · 1, 1, "0.0" |
| TC-T224-5 | Tên: có tên người dùng · chỉ có tên hiển thị · không có gì | "@minhanh" · "Minh Anh" · không có hàng tên, không có ảnh cạnh La Cà |
| TC-T224-6 | Widget: giây 1,5 · giây cuối | Bìa đủ chữ, có ghi công ảnh · thẻ kết đủ chữ, "Tạo bằng Travel Connect" |
| TC-T224-7 | Widget: ảnh điểm đến lỗi · điểm đến không có ảnh · có ảnh, bấm ⓘ | Nền màu, không ghi công, phim vẫn chạy · như trên · phim dừng, mở tấm nguồn ảnh có giấy phép, ảnh gốc |
| TC-T224-8 | Khung thẻ kết: phim năm nơi, khung dọc và vuông | Mọi ghim nằm trên mép thẻ |
| TC-T224-9 | Khung video ở bìa và thẻ kết, dọc và vuông | Đúng kích thước, có tên, không tràn; không có email, " đ" |
| TC-T224-10 | Tấm "Xuất video" | Đúng câu ở FR-T224-4; độ dài gồm bìa, thẻ kết |
| TC-T224-12 | Widget: bản đồ lỗi rồi "Thử lại" được | Thấy câu báo và "Thử lại", không có bìa · bìa hiện, phim chạy từ giây 0 |
| TC-T224-13 | Cổng tên người dùng: hồ sơ đang tải · lỗi · tên chỉ có dấu cách · "minhanh" | Không có · không có · không có · "minhanh" |
| TC-T224-14 | Máy bật giảm chuyển động | La Cà đứng sẵn ở bìa, thẻ kết không trượt |
| TC-T224-11 | Màn 360dp, chữ 130%, tên chuyến dài; đang tải, rỗng, lỗi, mất mạng | Không tràn; như TASK-043 |

Không gọi AI, không cần eval case. **Map TEST_PLAN:** SP-69.

## 11. Giả định & Câu hỏi mở

**Đổi so với TASK-044** (Sang duyệt bản xem thử 31/12/2026): video có tên và ảnh đại diện của người dùng; TASK-044 §1 ghi "logo app trong video" là ngoài phạm vi, nay thẻ kết có dòng chữ "Tạo bằng Travel Connect" (chữ, không phải logo).

**Đổi so với TASK-043, 222, 223:**

| Mục | Cũ | Nay |
|---|---|---|
| Tổng thời lượng (TC-T222-7) | 11,28 | 18,08: thêm bìa 3 và thẻ kết 3,8; thời lượng từng đoạn khác giữ nguyên |
| Số bản đồ (FR-T222-4, TC-T222-9) | Phim chỉ có giờ ban ngày: một bản đồ | Phim nào cũng có hai, vì thẻ kết dùng kiểu tối; bản tối gắn khi phim tới nơi cuối hoặc trước giờ tối |
| Camera nghiêng, chỗ của La Cà (AC-T222-1, TC-T222-5, 6, 12) | Mọi mốc của phim | Mọi mốc trừ bìa và thẻ kết |
| Giây 0 (TASK-043 AC-2, TC-05, TC-10, TC-11) | Nơi đầu, "Đã đến" | Bìa; nơi đầu ở giây 3 |
| Hết phim (TASK-043 TC-12) | Đứng ở nơi cuối | Thẻ kết |
| Mốc thời gian trong test cũ của TASK-043, 044, 222, 223 | Tính từ nơi đầu | Dời thêm 3 giây (72 khung ở 1x); giá trị kỳ vọng tại mốc đã dời giữ nguyên, trừ các dòng khác trong bảng này |
| Câu ở RD-15f (FR-T223-5, TC-T223-12) | Chưa có tên, ảnh đại diện | FR-T224-4 |

- A3: trong video, ảnh bìa chỉ có dòng chữ ghi công, không mở được liên kết; trên màn thì có nút ⓘ như `trip-api.md` §3.1 yêu cầu.
- A1: bản xem thử ghi "15.3" cho Km và không vẽ trường hợp thiếu quãng đường; nhãn "chưa xác định" theo rule 04.
- A2: phim chuyến của người khác (TASK-221) không có tên và ảnh của người đang xem: ẩn hàng tên và ảnh cạnh La Cà khi phim không phải chuyến của mình. Phiếu nào vào `main` sau thì thêm điều kiện này.

## 12. Files to Create/Modify

- `lib/core/di/account_display_name.dart` — sửa (`accountUsernameProvider`)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/features/profile/state/profile_display_name.dart` — sửa
- `lib/features/trip_recap/domain/film_timeline.dart` — sửa
- `lib/features/trip_recap/domain/video_export.dart` — sửa (camera thẻ kết)
- `lib/features/trip_recap/domain/film_summary.dart` — tạo mới (tên chuyến, dòng ngày, ba số)
- `lib/features/trip_recap/state/film_photos.dart` — sửa
- `lib/features/trip_recap/presentation/film_cover.dart` — tạo mới (bìa, thẻ kết)
- `lib/features/trip_recap/presentation/film_frame.dart` — sửa
- `lib/features/trip_recap/presentation/frame_renderer.dart` — sửa
- `lib/features/trip_recap/presentation/recap_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh ra)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh ra)
- `test/features/profile/state/profile_username_test.dart` — tạo mới
- `test/features/trip_recap/film_summary_test.dart` — tạo mới
- `test/features/trip_recap/film_cover_test.dart` — tạo mới
- `test/features/trip_recap/film_timeline_test.dart` — sửa
- `test/features/trip_recap/video_export_test.dart` — sửa
- `test/features/trip_recap/video_export_sheet_test.dart` — sửa
- `test/features/trip_recap/recap_screen_test.dart` — sửa
