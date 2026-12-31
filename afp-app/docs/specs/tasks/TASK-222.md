# TASK-222: RD-15 — Phim nghiêng theo hướng đi, tối theo giờ, tốc độ 0.5x 1x 1.5x

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11 vì hơn 12 file và sửa cách dựng khung của ADR-AP-05) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-222-phim-theo-mau (1/3) — **TASK-222 camera, nền, tốc độ** → TASK-223 ảnh nơi và thẻ nơi → TASK-224 bìa và thẻ kết
**Dependencies**: TASK-043, TASK-044 (blocks), đã vào `main` — phim, lượt xuất video · TASK-221 (file) — cùng sửa `film_timeline.dart`, `recap_screen.dart`; phiếu vào sau thì gộp `main`
**Parallel**: no — kiểm bằng `task-collision.sh "Hoàn thiện"` 31/12/2026, trừ phiếu đã có mã trên `main`: `lib/core/map/app_map.dart`, `lib/core/map/vietmap_app_map.dart`, `test/support/recording_app_map.dart` với TASK-107, 165 · các tệp `trip_recap` với TASK-223, 224 và TASK-221 (`film_timeline.dart`, `recap_screen.dart`; phiếu ở PR travel-spec #307) · `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 094, 107, 162, 164, 165, 193, 194
**Trạng thái**: viết 31/12/2026. Sang duyệt bản xem thử cùng ngày: "duyệt, làm theo bản xem thử này luôn".

## 1. Mục đích & Phạm vi

Phim ở RD-15 và video xuất ra đang nhìn thẳng từ trên xuống, luôn hướng bắc. Phiếu này đổi sang góc nhìn của bản xem thử: bản đồ nghiêng, xoay theo đường đi, La Cà chạy xe máy, trời tối dần theo giờ. Người dùng chọn được 0.5x, 1x, 1.5x.

**Ngoài phạm vi:**
- Ảnh nơi, thẻ nơi dạng vé, địa chỉ và phương tiện trong video: TASK-223.
- Bìa, thẻ kết, tên và ảnh đại diện: TASK-224.
- Nhà khối 3D: Sang duyệt không làm (ADR-AP-05 sửa 31/12/2026).
- Bản đồ ở RD-56, RD-02 và các màn khác: giữ nguyên hướng bắc, không nghiêng.

## 2. Truy vết

| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-51 · SCR-EU-15 (`docs/rd-spec/FEATURE-LIST.md`) | Could |
| PRD | FR-CD-51: AC-CD-51.2 (tự phát), AC-CD-51.3 (dựng trên máy, huỷ được) | Không đổi PRD |
| Userflow | UF-10 | |
| NFR | NFR-02 (không log vị trí) · NFR-04 (dựng trên máy) · NFR-10, NFR-11 | |
| ADR | ADR-AP-05 sửa 31/12/2026 · ADR-E05 S8, S24 | |
| Contract | Không gọi API mới | Dữ liệu của TASK-043 |
| Design | `afp-design/app/pages/rd-15-nhin-lai-chuyen-di.md`, mục "Phim theo mẫu" · export `rd-15-nhin-lai-chuyen-di@states.png` (bố cục tấm, thanh điều khiển) | Bản chạy thử ở `travel-connect` `spikes/design/rd-15-video-theo-mau.html` |
| Consumer | Người dùng cuối (EU) | |
| Chain | 222 nền phim · 223 nội dung mỗi nơi · 224 mở đầu, kết thúc | |

## 3. Yêu cầu chức năng

- **FR-T222-1 — Khung nhìn nghiêng.** `MapCamera { center, zoom, pitch, bearing }` (hai trường sau mặc định 0) và `MapViewport` nhận thêm `pitch`, `bearing`. `project` cho đúng chỗ trên màn như SDK: góc nhìn dọc 36,87 độ, khoảng cách từ mắt tới tâm bằng 1,5 lần chiều cao khung. Điểm ở sau mắt thì không có chỗ trên màn, và đoạn tuyến đi qua đó được cắt. `AppMapController.moveTo` và `capture` nhận `MapCamera`. `AppMap.quiet` (mặc định tắt) ẩn các lớp có mã bắt đầu bằng `poi`, cùng `water_point`, `park_label`, `road_shield`, `road_motorway_shield`; kiểu bản đồ không có lớp nào trong số đó thì bỏ qua, không báo lỗi.
- **FR-T222-2 — Camera của phim.** Nghiêng 60 độ. La Cà ở giữa chiều ngang, 63% chiều cao khung. Hướng camera là hướng đi đã làm mượt, đổi liên tục, không quay quá nửa vòng ở chỗ nối hai đoạn. Đứng ở một nơi thì xoay chậm từ hướng tới sang hướng đi tiếp. Thời lượng ở §6.
- **FR-T222-3 — Lớp phim.** Tuyến, ghim vẽ dẹt theo mặt đất, khớp với nền. La Cà ngồi xe máy ở chặng xe máy; chặng khác, chặng thiếu phương tiện thì đứng trên vòng tròn có biểu tượng như hiện nay. Dải trời ở mép trên. Sang ngày mới thì khung tối đi rồi sáng lại, chữ "Ngày {n}" ở giữa.
- **FR-T222-4 — Sáng, tối theo giờ.** Độ tối của một khung tính từ đồng hồ phim (§6). Nền chuyển dần giữa hai kiểu bản đồ sáng và tối; thẻ, trời, chữ, biểu tượng đồng hồ đổi theo, lấy màu từ bảng sáng và bảng tối (`AppColorPalette`), không qua `AppColors` vì bảng đó theo giao diện của app. Bản đồ tối chỉ gắn khi phim có khung cần tới.
- **FR-T222-5 — Nền của video.** Chụp bản đồ nghiêng ở một số khung, các khung ở giữa vẽ lại ảnh đó qua phép biến đổi phối cảnh. Khung nào cũng phải được ảnh phủ kín. Phần ảnh nằm sau mắt của khung thì cắt trước khi vẽ. Khung đang chuyển sáng tối thì cần ảnh của cả hai kiểu.
- **FR-T222-6 — Tốc độ.** Nhóm "Tốc độ" ở RD-15e có "0.5x", "1x" (mặc định), "1.5x", áp cho phim đang xem và video xuất ra. Đổi tốc độ thì thời điểm phim giữ nguyên. Câu ở RD-15f thành "Video gồm bản đồ, tên các nơi, giờ đến và phương tiện. Không gồm chi phí và người đi cùng.", vì video nay vẽ phương tiện.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải · lỗi · mất mạng · rỗng | Như TASK-043, không đổi |
| Bản đồ nền chưa sẵn sàng hoặc lỗi | Như TASK-043 AC-9: không có lớp phim, thẻ và thanh điều khiển vẫn dùng được, "Xuất video" khoá |
| Bản đồ tối chưa sẵn sàng | Phim chạy trên bản đồ sáng, phủ lớp tối theo độ tối của khung; bản đồ tối lên thì thay |
| Đang phát | Camera nghiêng đi theo La Cà |
| Sang ngày mới | Khung tối, "Ngày {n}" |
| Tuỳ chọn phim (RD-15e) | "Tốc độ": 0.5x, 1x, 1.5x · "Xem": Cả chuyến, Ngày 1… |
| Giảm chuyển động | Không tự phát. Bấm Phát thì phim chạy, La Cà không nhún |

Logo Vietmap giữ chỗ như hiện nay, không bị tuyến, ghim, trời hay lớp tối che (ADR-E05 S24).

## 5. Giao diện tích hợp & Dữ liệu

Không gọi API mới. Dữ liệu là `RecapFilm` của TASK-043.

Kiểu bản đồ sáng `tm`, tối `dm` của Vietmap, đã dùng trong app (`vietmapStyleUrl`).

## 5b. Data model & Migration

n/a: không lưu trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. **Thời lượng (giây, ở 1x):** đứng ở một nơi 2,3 · đi `kẹp(mét ÷ 1800, 2,2, 3,6)` · sang ngày 1,6. Cách lấy quãng đường khi thiếu giữ như TASK-043.
2. **Mức phóng:** 15,5 khi đứng. Khi đi, hạ vừa đủ để nền ở chỗ La Cà trôi trung bình cả đoạn không quá 420 dp mỗi giây, thấp nhất 5, đổi êm ở 35% đầu và cuối.
3. **Hướng camera:** lấy từ tuyến; không có tuyến thì hướng từ nơi này tới nơi kia. Nơi đầu ngày xoay 20 độ tới hướng đi tiếp, nơi cuối ngày xoay thêm 20 độ từ hướng tới. Ngày chỉ có một nơi: từ hướng bắc xoay 20 độ.
4. **Độ tối** theo phút trong ngày: 0 từ 06:30 tới 17:10; tăng dần tới 1 lúc 18:10; 1 tới 05:50; giảm dần tới 0 lúc 06:30. Hai đoạn đổi theo đường cong đối xứng, giữa đoạn là 0,5. Không có giờ: 0. Đồng hồ hiện mặt trăng khi độ tối từ 0,5.
5. **Giao diện tối của app** không đổi nền phim: phim theo giờ trong phim, để video giống nhau trên mọi máy.
6. **Chụp nền:** bản đồ chụp 640×640 dp, lùi 0,4 mức phóng so với khung. Mỗi ảnh chụp cho một khung. Khung khác dùng lại ảnh đó khi: được phủ kín, cùng độ nghiêng, mức phóng lệch không quá 0,5 và hướng lệch không quá 15 độ so với khung mà ảnh được chụp cho. Ảnh kiểu sáng và kiểu tối tính riêng.
7. **Khung vuông 1:1:** cùng camera, La Cà ở 58% chiều cao.
8. **Không log** toạ độ, hướng, tên nơi.

## 7. Xử lý lỗi

Không có mã lỗi máy chủ. Chụp nền lỗi, bản đồ riêng không sẵn sàng sau 20 giây: như TASK-044 §7. Bản đồ tối lỗi khi đang xem: phim chạy tiếp trên bản đồ sáng có lớp phủ tối. Bản đồ tối lỗi khi đang xuất: video dùng lớp phủ tối, không dừng.

## 8. NFR liên quan

- NFR-02, NFR-04: như TASK-044.
- NFR-11: chip tốc độ cao từ 48dp, trình đọc màn hình đọc được mức đang chọn; chữ 130% không tràn ở 360dp.
- Hiệu năng (đề xuất, đo ở SP-67): video 60 giây dựng xong trong 3 phút trên máy tầm trung; phim trên màn không giật thấy rõ.

## 9. Acceptance Criteria (EARS)

- **AC-T222-1** — WHILE phim đang phát, THE SYSTEM SHALL hiện bản đồ nghiêng 60 độ, xoay theo hướng đi, La Cà ở 63% chiều cao khung.
- **AC-T222-2** — THE SYSTEM SHALL vẽ tuyến và ghim khớp với nền bản đồ, lệch dưới 2 dp ở vùng La Cà đang đứng.
- **AC-T222-3** — WHILE La Cà đi chặng xe máy, THE SYSTEM SHALL vẽ La Cà ngồi xe máy; WHERE chặng dùng phương tiện khác hoặc thiếu phương tiện, THE SYSTEM SHALL vẽ biểu tượng như TASK-043.
- **AC-T222-4** — WHEN đồng hồ phim đi qua 17:10 tới 18:10, THE SYSTEM SHALL chuyển nền, trời và thẻ sang bản tối dần dần, không đổi đột ngột trong một khung.
- **AC-T222-5** — THE SYSTEM SHALL cho nền phim theo giờ trong phim, không theo giao diện sáng tối của app.
- **AC-T222-6** — WHEN người dùng mở "Tuỳ chọn phim", THE SYSTEM SHALL hiện "0.5x", "1x", "1.5x" và chọn sẵn "1x".
- **AC-T222-7** — WHEN người dùng đổi tốc độ, THE SYSTEM SHALL giữ nguyên thời điểm phim, chạy đúng 0,5 · 1 · 1,5 lần, và dùng mức đó cho video xuất ra.
- **AC-T222-8** — WHEN xuất video, THE SYSTEM SHALL phủ kín mọi khung bằng nền bản đồ và chụp nền ở dưới một phần tư số khung, tính riêng từng kiểu bản đồ.
- **AC-T222-9** — THE SYSTEM SHALL giữ nguyên bản đồ ở các màn khác.
- **AC-T222-10** — WHERE máy bật giảm chuyển động, THE SYSTEM SHALL không tự phát phim và không cho La Cà nhún.

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T222-1 | Khung 360×640, tâm (16, 108), mức phóng 15, nghiêng 60, hướng 0: chiếu tâm; điểm trên đất cách tâm 100 dp về phía bắc, phía nam, phía đông | Tâm ở (180, 320); bắc (180; 274,1), nam (180; 375,0), đông (280; 320), sai số 0,1 dp |
| TC-T222-2 | Cùng khung, hướng 90: điểm cách tâm 100 dp về phía đông | (180; 274,1), sai số 0,1 dp |
| TC-T222-3 | Nghiêng 0, hướng 0 | Mọi ca cũ của `map_viewport_test.dart` giữ nguyên giá trị |
| TC-T222-4 | Tuyến có một điểm ở sau mắt | Đoạn bị cắt, mọi điểm trả về đều hữu hạn |
| TC-T222-5 | Khung của phim ở mọi mốc 0,1 giây, khung dọc và vuông | La Cà ở (50%, 63%) và (50%, 58%), sai số 0,5 dp |
| TC-T222-6 | Hướng camera của phim hai ngày, năm nơi, lấy mẫu 24 lần mỗi giây | Hai mẫu liền nhau trong một ngày lệch không quá 12 độ |
| TC-T222-7 | Thời lượng: hai ngày, chặng 5.000 m · chặng 100 m · chặng 90.000 m | 2,3 · 2,78 · 2,3 · 1,6 · 2,3, tổng 11,28 (sai số 0,01) · 2,2 · 3,6 |
| TC-T222-8 | Độ tối lúc 12:00, 17:10, 17:40, 18:10, 23:00, 05:50, 06:10, 06:30, không có giờ | 0 · 0 · 0,5 · 1 · 1 · 1 · 0,5 · 0 · 0 |
| TC-T222-9 | Phim chỉ có giờ ban ngày · phim có nơi 18:30 | Một bản đồ · hai bản đồ, bản thứ hai kiểu tối |
| TC-T222-10 | App đang ở giao diện tối, phim lúc 09:00 | Bản đồ của phim là kiểu sáng |
| TC-T222-11 | Biến đổi phối cảnh, khung dọc và khung vuông: điểm trên ảnh chụp ở camera khác camera của khung (lệch 10 độ, 100 dp, 0,4 mức phóng) | Rơi đúng chỗ `project` của điểm đó, sai số dưới 1 dp; phần ảnh sau mắt không được vẽ |
| TC-T222-12 | Mọi khung, dọc và vuông, ba tốc độ. Phim mẫu: ngày 1 có bốn nơi lúc 08:00, 10:00, 16:30, 18:30, chặng 4 km, 40 km, 0,8 km, rẽ 90 độ ở nơi thứ hai và 150 độ ở nơi thứ ba; ngày 2 có một nơi lúc 07:00 | Bốn góc khung nằm trong ảnh chụp; số lần chụp của từng kiểu dưới một phần tư số khung |
| TC-T222-13 | Khung video dựng ngoài màn lúc 12:00 · 18:30 · 17:40 | 720×1280; ảnh sáng · ảnh tối · trộn cả hai |
| TC-T222-14 | Bản đồ tối lỗi khi xuất | Video vẫn dựng xong, có lớp phủ tối |
| TC-T222-15 | Chặng xe máy · đi bộ · thiếu phương tiện | Có xe máy · biểu tượng đi bộ · biểu tượng đường đi |
| TC-T222-16 | RD-15e: mở, chọn "1.5x" | "1x" chọn sẵn; thời điểm phim giữ nguyên; 1 giây thật chạy 1,5 giây phim |
| TC-T222-17 | Thông số video: phim 30 giây, 1.5x · 0.5x | 480 khung · 1.440 khung |
| TC-T222-18 | Màn 360dp, chữ 130%; đủ trạng thái đang tải, rỗng, lỗi, mất mạng | Không tràn; như TASK-043 |
| TC-T222-19 | Máy bật giảm chuyển động | Không tự phát; phát thì La Cà không nhún |
| TC-T222-20 | Test của RD-56, RD-02 | Xanh, không đổi giá trị |
| TC-T222-21 | `quiet`: kiểu bản đồ có `poi_z14`, `road_shield`, `road_minor_label` · không có lớp nào phải ẩn · `quiet` tắt | Ẩn hai lớp đầu, giữ `road_minor_label` · không lỗi · không ẩn gì |
| TC-T222-22 | Tấm "Xuất video" | Đúng câu ở FR-T222-6 |

Không gọi AI, không cần eval case. **Map TEST_PLAN:** SP-67.

## 11. Giả định & Câu hỏi mở

**Đổi so với TASK-043, TASK-044** (theo bản xem thử Sang duyệt 31/12/2026; giá trị test cũ đổi theo bảng này, không đổi gì ngoài bảng):

| Mục | Cũ | Nay |
|---|---|---|
| Thời lượng (TASK-043 FR-2, TC-04) | Đứng 1,4 · đi `kẹp(mét ÷ 2500, 1,6, 3,2)` · sang ngày 1,2 | §6 luật 1 |
| Mức phóng khi đứng | 15 | 15,5 |
| Tốc độ trôi trung bình tối đa | 260 dp mỗi giây | 420 dp mỗi giây |
| Đổi êm mức phóng ở hai đầu đoạn đi | 20% | 35% |
| Camera khi đứng (TASK-044 TC-16) | Đứng yên, cả đoạn chụp nền một lần | Xoay chậm. 33 khung đầu của phim vẫn chụp một lần, vì xoay dưới 15 độ; giá trị trong test giữ nguyên |
| Ghim | Có số thứ tự | Chấm tròn không số |
| Sang ngày | Thu nhỏ bản đồ rồi phóng lại | Khung tối đi rồi sáng lại |
| Nền sáng, tối | Theo giao diện của app | Theo giờ trong phim |
| Tốc độ (TASK-044 FR-3, AC-1, TC-02, TC-06) | Chậm 0,6 · Vừa 1 · Nhanh 1,6 | 0.5x · 1x · 1.5x |
| Vùng chụp nền | Rộng gấp rưỡi khung, nhìn thẳng | 640×640 dp, nghiêng |
| Dưới chân La Cà trong video (TASK-044 AC-8) | Ghim, không cho biết phương tiện | Như phim trên màn |
| Câu ở RD-15f (TASK-044 AC-3, TC-07) | "Video gồm bản đồ, tên các nơi và giờ đến. …" | FR-T222-6 |

- A1: xe máy là phương tiện duy nhất có hình riêng vì bản xem thử chỉ vẽ xe máy. Hình cho phương tiện khác: phiếu sau, cần vẽ trước.
- A2: bản xem thử dựng bằng trình duyệt. Độ mượt trên màn và thời gian dựng video trên máy thật chưa đo: SP-67.
- A4: thời lượng ở §6 luật 1 lấy theo bản xem thử (đứng 2,2 tới 2,6 giây, đi 2,9 giây, sang ngày 1,6 giây), làm tròn thành công thức.
- A3: SDK Android của Vietmap giới hạn độ nghiêng 60 độ; TC và SP-67 kiểm lớp phim khớp nền ở góc này.
- B-44 (điều khoản Vietmap về hình bản đồ trong video) vẫn mở, không chặn phiếu.

**Trùng tệp:** phiếu vào `main` sau thì gộp `main` rồi chạy lại test của phần mình.

## 12. Files to Create/Modify

- `lib/core/map/map_viewport.dart` — sửa
- `lib/core/map/app_map.dart` — sửa
- `lib/core/map/vietmap_app_map.dart` — sửa
- `lib/core/map/map_types.dart` — sửa (`MapCamera`, danh sách lớp phải ẩn)
- `lib/core/design_system/tokens/app_map_colors.dart` — sửa (màu trời sáng, tối)
- `lib/features/trip_recap/domain/film_timeline.dart` — sửa
- `lib/features/trip_recap/domain/video_export.dart` — sửa
- `lib/features/trip_recap/presentation/film_frame.dart` — sửa
- `lib/features/trip_recap/presentation/film_vehicle.dart` — tạo mới (xe máy của La Cà)
- `lib/features/trip_recap/presentation/frame_renderer.dart` — sửa
- `lib/features/trip_recap/presentation/film_options_sheet.dart` — sửa
- `lib/features/trip_recap/presentation/recap_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh ra)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh ra)
- `test/support/recording_app_map.dart` — sửa
- `test/core/map/map_viewport_test.dart` — sửa
- `test/core/map/map_types_test.dart` — sửa
- `test/features/trip_recap/film_timeline_test.dart` — sửa
- `test/features/trip_recap/video_export_test.dart` — sửa
- `test/features/trip_recap/video_export_sheet_test.dart` — sửa
- `test/features/trip_recap/recap_screen_test.dart` — sửa
