# TASK-223: RD-15 — Ảnh nơi kiểu polaroid, thẻ nơi dạng vé, địa chỉ và phương tiện trong video

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11 vì hơn 12 file và đổi nội dung video người dùng chia sẻ) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-222-phim-theo-mau (2/3) — TASK-222 camera, nền, tốc độ → **TASK-223 ảnh nơi và thẻ nơi** → TASK-224 bìa và thẻ kết
**Dependencies**: TASK-222 (blocks) — độ tối, thời lượng đứng 2,3 giây, lớp phim mới · `itinerary-api.md` v0.22, `place-api.md` v0.11 (contract, signed) · TASK-221 (file) — cùng sửa `recap_film.dart`, `recap_screen.dart`
**Parallel**: no — kiểm bằng `task-collision.sh "Hoàn thiện"` 31/12/2026, trừ phiếu đã có mã trên `main`: các tệp `trip_recap` với TASK-222, 224 và TASK-221 (`recap_film.dart`, `recap_screen.dart`; phiếu ở PR travel-spec #307) · `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 094, 107, 162, 164, 165, 193, 194
**Trạng thái**: viết 31/12/2026. Sang duyệt bản xem thử cùng ngày: "duyệt, làm theo bản xem thử này luôn".

## 1. Mục đích & Phạm vi

Khi La Cà tới một nơi, phim hiện ảnh của nơi đó như một tấm polaroid. Thẻ nơi thành dạng vé, có ảnh nhỏ. Video xuất ra có cùng nội dung với phim trên màn: thêm địa chỉ, phương tiện, quãng đường.

**Ngoài phạm vi:** bìa, thẻ kết, tên và ảnh đại diện (TASK-224) · ảnh người dùng tự chụp trong chuyến (chờ Backend, B-35, B-43) · trang chi tiết của nơi khi chạm vào thẻ.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-51 · SCR-EU-15 | Could |
| PRD | FR-CD-51: AC-CD-51.3 (dựng trên máy, không gửi lên máy chủ) | Không đổi PRD |
| NFR | NFR-02 · NFR-04 · NFR-10 · NFR-11 | |
| ADR | ADR-AP-05 · ADR-E11 mục 5 (URL ảnh có hạn, không lưu, không log) | |
| Contract | `itinerary-api.md` v0.22 §2.7 (`activities[].place`) · `place-api.md` v0.11 §2.2, §3.1, §3.7 | Không đổi |
| Design | `afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md`, mục "Phim theo mẫu", dòng "Tới một nơi", "Thẻ nơi", "Khung vuông 1:1" · export `rd-15-nhin-lai-chuyen-di@states.png` (vị trí thẻ) | Bản chạy thử `spikes/design/rd-15-video-theo-mau.html` |
| Consumer | Người dùng cuối (EU) | |
| Chain | 222 nền phim · 223 nội dung mỗi nơi · 224 mở đầu, kết thúc | |

## 3. Yêu cầu chức năng

- **FR-T223-1 — Đọc ảnh.** Mỗi nơi trong phim có thêm mã nơi, nguồn gốc (`origin`) và ảnh. Ảnh nhỏ là `place.coverPhoto` trong lịch trình; ảnh lớn là `photos[0]` của chi tiết nơi, tải khi phim sắp tới nơi đó. Chưa có ảnh lớn thì dùng ảnh nhỏ. Lời gọi chi tiết nơi nằm ở `RecapRepository.placePhoto(placeId)` (tầng data); tầng state chỉ quyết định lúc nào tải và giữ kết quả.
- **FR-T223-2 — Polaroid.** Lúc đứng ở nơi có ảnh: nền tối lại, polaroid hiện rồi ẩn êm, ghim tròn có ảnh ở chỗ La Cà, dấu "Ngày {n}". Mép dưới ghi "Ảnh: {tác giả} · {giấy phép}".
- **FR-T223-3 — Thẻ nơi dạng vé.** Ảnh nhỏ, đường xé, tên (tối đa hai dòng), địa chỉ (tối đa hai dòng), hàng nhãn ngày, phương tiện và quãng đường, "Đang đến" hoặc "Đã đến". Sang nơi mới thì thẻ trượt vào.
- **FR-T223-4 — Video cùng nội dung.** Video có polaroid, địa chỉ, phương tiện, quãng đường như phim trên màn. Trước khi dựng, app tải sẵn ảnh của mọi nơi trong phạm vi đang xuất.
- **FR-T223-5 — Nói đúng video gồm gì.** Câu ở RD-15f thành "Video gồm bản đồ, ảnh, tên, địa chỉ các nơi, giờ đến, phương tiện và quãng đường. Không gồm chi phí và người đi cùng."

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải · lỗi · mất mạng · rỗng của màn | Như TASK-043 |
| Nơi có ảnh | Polaroid, ghim ảnh, thẻ nơi có ảnh nhỏ |
| Ảnh lớn đang tải | Polaroid dùng ảnh nhỏ, ảnh lớn lên thì thay |
| Nơi không có ảnh, ảnh tải lỗi, mất mạng khi tải ảnh | Không có polaroid, nền không tối, thẻ nơi hiện biểu tượng ghim. Không báo lỗi |
| Địa chỉ `null` | "Địa chỉ: chưa xác định" |
| Phương tiện hoặc quãng đường thiếu | "Di chuyển"; chỉ có tên phương tiện |
| Khung vuông 1:1 | Polaroid thu 60%, nằm phía trên thẻ nơi, không che đồng hồ |

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/itinerary/trips/{tripId}/itinerary` (đã dùng ở TASK-043), response `{ success, data: Itinerary }`. Không có body.

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `days[].activities[].place.id` | UUIDv7 | — | **Đọc thêm.** Gọi chi tiết nơi |
| `…place.origin` | `catalog` · `user_manual` · `user_pinned` | — | **Đọc thêm.** Chỉ `catalog` mới gọi chi tiết nơi |
| `…place.coverPhoto` | `Photo` | ✔ | **Đọc thêm.** Ảnh nhỏ |
| `…place.address` | string | ✔ | Đã đọc |

`GET /api/app/v1/place/places/{placeId}` (đã dùng ở TASK-145), response `{ success, data: PlaceDetail }`. Không có query, body.

| Field | Kiểu | Null | Dùng cho |
|---|---|---|---|
| `photos[]` | `Photo[]` | — (có thể rỗng) | Lấy phần tử đầu làm ảnh lớn |

`Photo` (`place-api.md` §3.7): `url` string https · `width`, `height` integer · `author` string · `license` string ✔ · `licenseUrl` ✔ · `sourceUrl` ✔.

## 5b. Data model & Migration

n/a: không lưu trên máy. Ảnh chỉ ở bộ nhớ đệm ảnh của Flutter.

## 6. Quy tắc nghiệp vụ & Biên

1. **Ảnh dùng được** khi `url` là https có tên máy chủ, `author` không trống, `width`, `height` lớn hơn 0 (như TASK-142 §6.1). Trượt một điều thì coi như không có ảnh. Một ảnh sai dạng không làm hỏng cả phim.
2. **Ghi công:** có `license` thì "Ảnh: {tác giả} · {giấy phép}", không có thì "Ảnh: {tác giả}". Chữ luôn hiện cùng ảnh, cả trong video.
3. **Ảnh ngoài** (`license` là `null` và `sourceUrl` khác `null`, tức ảnh Google Maps, `place-api.md` §3.7): hiện trong phim trên màn, **không đưa vào video**, vì video là tệp người dùng gửi ra ngoài app. Trong video, nơi đó như nơi không có ảnh.
4. **Tải ảnh lớn khi xem:** nơi đang tới và nơi kế. Mỗi nơi gọi chi tiết tối đa một lần cho một lần mở màn. Nơi có mặt nhiều lần dùng chung.
5. **Tải trước khi xuất:** tối đa 4 nơi cùng lúc, cả lượt không quá 15 giây; hết giờ thì dùng ảnh đang có. Huỷ được trong lúc này.
6. **Thời lượng** không đổi theo ảnh: nơi không có ảnh vẫn đứng 2,3 giây.
7. **Nơi tự thêm** (`origin` khác `catalog`): không gọi chi tiết, không có ảnh.
8. **Không log** URL ảnh, địa chỉ, tên nơi.

## 7. Xử lý lỗi

| Mã | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `PLACE_NOT_FOUND` | 404 | Không tìm thấy địa điểm. | Place not found. | Dùng ảnh nhỏ nếu có; không báo |
| Lỗi 5xx, thân sai dạng, mất mạng, quá giờ | — | — | — | Như trên |

## 8. NFR liên quan

NFR-02, NFR-04 (ảnh tải về máy để dựng, video không gửi đi) · NFR-10 · NFR-11: trình đọc màn hình đọc tên nơi và địa chỉ một lần mỗi nơi; polaroid, ghim ảnh là hình trang trí nên bỏ qua; chữ 130% không tràn ở 360dp.

## 9. Acceptance Criteria (EARS)

- **AC-T223-1** — WHEN La Cà tới một nơi có ảnh, THE SYSTEM SHALL làm tối nền và hiện ảnh nơi đó dạng polaroid kèm "Ngày {n}" và ghi công ảnh.
- **AC-T223-2** — IF nơi không có ảnh hoặc ảnh tải lỗi, THEN THE SYSTEM SHALL không hiện polaroid, không làm tối nền và không báo lỗi.
- **AC-T223-3** — THE SYSTEM SHALL hiện tên, địa chỉ, phương tiện, quãng đường ở thẻ nơi, cả trong phim và trong video; phần thiếu ghi theo §4.
- **AC-T223-4** — WHEN xuất video, THE SYSTEM SHALL tải sẵn ảnh trong tối đa 15 giây rồi dựng, kể cả khi thiếu ảnh.
- **AC-T223-5** — THE SYSTEM SHALL không đưa ảnh ngoài vào video.
- **AC-T223-6** — THE SYSTEM SHALL ghi tác giả và giấy phép ở mọi khung có ảnh lớn.
- **AC-T223-7** — WHEN người dùng mở tấm "Xuất video", THE SYSTEM SHALL hiện câu ở FR-T223-5.
- **AC-T223-8** — THE SYSTEM SHALL không đưa chi phí hay người đi cùng vào phim và video.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T223-1 | Repository: nơi có `coverPhoto` đủ field, `origin` `catalog` | Đọc đúng mã nơi, ảnh, tác giả "Balou46", giấy phép "CC BY-SA 3.0" |
| TC-T223-2 | Repository: `coverPhoto` `null`; `url` http; `author` trống; `coverPhoto` là chuỗi; `width` 0 | Không có ảnh; phim vẫn tải được, đủ số nơi |
| TC-T223-3 | Chi tiết nơi: `photos` có hai ảnh · rỗng · 404 · 500 | Ảnh đầu · ảnh nhỏ · ảnh nhỏ · ảnh nhỏ, không báo lỗi |
| TC-T223-4 | Phim ba nơi, hai nơi cùng mã; phát hết phim | Mỗi mã gọi chi tiết một lần; `user_manual` không gọi |
| TC-T223-5 | Ghi công: có giấy phép · không có giấy phép | "Ảnh: Balou46 · CC BY-SA 3.0" · "Ảnh: Google Maps" |
| TC-T223-6 | Widget: đứng giữa đoạn ở nơi có ảnh · nơi không có ảnh | Polaroid, "Ngày 1", nền tối · không polaroid, nền không tối, có biểu tượng ghim |
| TC-T223-7 | Widget: ảnh tải lỗi | Như nơi không có ảnh; nhật ký không có URL |
| TC-T223-8 | Thẻ nơi: đi xe máy 3.900 m, có địa chỉ · thiếu phương tiện, địa chỉ `null` | "Xe máy · 3.9 km", địa chỉ, "Đang đến" · "Di chuyển", "Địa chỉ: chưa xác định" |
| TC-T223-9 | Khung video của nơi có ảnh, khung dọc và vuông | Có polaroid, địa chỉ, "km", ghi công ảnh, ghi công bản đồ; không có " đ", tên người đi cùng, thanh điều khiển; không tràn |
| TC-T223-10 | Khung video của nơi chỉ có ảnh ngoài | Không có polaroid, không có "Google Maps"; trên màn thì có |
| TC-T223-11 | Xuất video: ảnh không bao giờ tải xong · bấm Huỷ khi đang tải ảnh | Sau 15 giây vẫn dựng · dừng ngay, "Đã huỷ tạo video." |
| TC-T223-12 | Tấm "Xuất video" | Đúng câu ở FR-T223-5 |
| TC-T223-13 | Màn 360dp, chữ 130%, tên và địa chỉ dài; đang tải, rỗng, lỗi, mất mạng | Không tràn; bốn trạng thái như TASK-043 |

Không gọi AI, không cần eval case. **Map TEST_PLAN:** SP-68.

## 11. Giả định & Câu hỏi mở

**Đổi so với TASK-043, TASK-044** (Sang duyệt bản xem thử 31/12/2026):

| Mục | Cũ | Nay |
|---|---|---|
| Nội dung video (TASK-044 AC-3, AC-8, §6, TC-07, TC-12) | Không địa chỉ, phương tiện, quãng đường | Có, cùng phim trên màn. Vẫn không có chi phí, người đi cùng |
| Câu ở RD-15f (FR-T222-6, TC-T222-22) | "Video gồm bản đồ, tên các nơi, giờ đến và phương tiện. Không gồm chi phí và người đi cùng." | FR-T223-5 |
| Thẻ nơi (TASK-043 FR-4) | Ô biểu tượng ghim, tên một dòng | Dạng vé, ảnh nhỏ, tên hai dòng |

- A1: §6 luật 3 (không đưa ảnh Google Maps vào video) là cách làm thận trọng của phiếu, không có trong bản xem thử. Ảnh ngoài chỉ bật ở bản demo nội bộ (`place-api.md` §3.7).
- A2: chữ ghi công không mở được liên kết trong video; trang chi tiết nơi (RD-06) vẫn có đủ liên kết như contract yêu cầu.
- A4: TASK-221 thêm một `RecapRepository` cho chuyến được chia sẻ. Phim đó dùng cùng luật ảnh ở §6 nếu chuyến chia sẻ có `coverPhoto`, không có thì như nơi không có ảnh. TASK-221 vào `main` trước thì phiếu này sửa thêm repository và test của nó.
- A3: Di San Vô Giá (Hội An) chưa có ảnh (B-36), hiện như nơi không có ảnh.

## 12. Files to Create/Modify

- `lib/features/trip_recap/domain/recap_film.dart` — sửa
- `lib/features/trip_recap/data/dto/recap_dto.dart` — sửa
- `lib/features/trip_recap/data/dto/recap_dto.freezed.dart` — sửa (sinh ra)
- `lib/features/trip_recap/data/dto/recap_dto.g.dart` — sửa (sinh ra)
- `lib/features/trip_recap/data/remote_recap_repository.dart` — sửa
- `lib/features/trip_recap/state/film_photos.dart` — tạo mới (tải ảnh lớn, tải trước khi xuất)
- `lib/features/trip_recap/state/video_export_controller.dart` — sửa
- `lib/features/trip_recap/presentation/film_frame.dart` — sửa
- `lib/features/trip_recap/presentation/film_place.dart` — tạo mới (polaroid, ghim ảnh, thẻ vé)
- `lib/features/trip_recap/presentation/frame_renderer.dart` — sửa
- `lib/features/trip_recap/presentation/recap_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh ra)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh ra)
- `test/features/trip_recap/recap_data_test.dart` — sửa
- `test/features/trips/presentation/trip_manage_screen_test.dart` — sửa (bản giả của `RecapRepository`)
- `test/features/trip_recap/film_photos_test.dart` — tạo mới
- `test/features/trip_recap/film_place_test.dart` — tạo mới
- `test/features/trip_recap/video_export_test.dart` — sửa
- `test/features/trip_recap/video_export_sheet_test.dart` — sửa
- `test/features/trip_recap/recap_screen_test.dart` — sửa
