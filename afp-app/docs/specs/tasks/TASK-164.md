# TASK-164: RD-02 Bản đồ khám phá: lớp Bạn bè, Lịch trình, Sự kiện, Tour & vé

**Complexity**: M (công ~8h; quy trình cỡ L theo rule 11: vượt trần 12 file của cỡ M; 1 màn, 2 endpoint, 24 file) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-133-ban-do-kham-pha (3/4). TASK-133 dựng màn và ba lớp có API. TASK-134 đổi thành phố, lưu nơi, lên lịch với AI. TASK-164 bốn lớp còn lại. TASK-165 tìm ở khu vực này, vị trí của tôi
**Dependencies**: TASK-133, TASK-134 (blocks) — màn, hàng lớp, tấm dưới, nút "Lên lịch với AI", icon `confetti`, `usersThree` · TASK-161 (file) — cùng thêm `destinationId` cho `fetchFeed`; phiếu nào lên sau thì dùng lại · `community-api.md` §2.7 (contract, đã ghim, staging có) · `event.md`, `tour.md` (contract, nháp, staging chưa có) — chạy bằng dữ liệu mẫu ở dev và staging
**Parallel**: no — chờ TASK-133, 134; TASK-161, 162 cùng sửa `feed_api.dart`, `remote_feed_repository.dart`, `community_repository.dart`, `mock_community_repository.dart` và ba file test đi kèm; TASK-135 cùng sửa `sample_overrides.dart`; còn lại là ba file l10n và `data_overrides.dart`, chỉ thêm dòng (đã kiểm bằng `task-collision.sh`)
**Trạng thái**: Sang duyệt 29/12/2026. `/task-review` độc lập 29/12: lượt hai PASS, các lỗi nhẹ còn lại đã sửa sau đó. Sang chốt 29/12: Bạn bè, Lịch trình là danh sách thật chưa có ghim; Sự kiện, Tour & vé dùng dữ liệu mẫu (journal `travel-connect/docs/progress/journal/2026-12-29-rd-02-ban-do-kham-pha.md`)

## 1. Mục đích & Phạm vi

Đủ bảy lớp của bản đồ khám phá. Bạn bè và Lịch trình đọc các chuyến được chia sẻ thật của thành phố đang xem. Sự kiện và Tour & vé chưa có API nên chạy dữ liệu mẫu ở bản dev, staging; **bản prod ẩn hai lớp này**.

**Trong phạm vi:** khung 02b, 02d, 02g, 02h; 02l cho bốn lớp; chip "Sự kiện" ở "Sáng nay đi đâu?"; ghim sự kiện và tour mẫu.

**Ngoài phạm vi:** ghim của Bạn bè và Lịch trình (bảng tin không có toạ độ) · bài check-in (khung 02c) · trang sự kiện RD-25 (TASK-126), trang tour RD-19 (TASK-034): mở màn chờ · lưu sự kiện, lưu tour.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.9 | FR-KP-66: 7 lớp, AC-KP-66.3 · BR-01 · R-11.3, R-12.1 |
| FEATURE-LIST v1.6 | F-66 (Could, Cần CR) |
| User flow | UF-11 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 · ADR-AP-01 |
| Design | `rd-02-ban-do-kham-pha.md`; `rd-25-su-kien.md` mục "Danh sách theo thời gian"; prototype `man-02.js`, `man-04.js`, `man-63.js` |
| Contract CONSUME | `community-api.md` v0.1.3 §2.1, §2.7, §3.8 |
| Consumer | Người dùng cuối (EU) |
| TEST_PLAN | SP-31 thêm bước xem lớp Lịch trình và mở một chuyến |
| **Chain** | CH-133: TASK-133 → TASK-134 → **TASK-164** (phiếu này) → TASK-165 |

## 3. Yêu cầu chức năng

- **FR-T164-1 — Hàng lớp đủ.** Thứ tự: Đề xuất, Bạn bè, Sự kiện, Tham quan, Ăn uống, Tour & vé, Lịch trình. Sự kiện, Tour & vé và chip "Sự kiện" chỉ hiện khi `exploreSampleLayersProvider` khác `null`.
- **FR-T164-2 — Lịch trình.** `fetchFeed(FeedTab.forYou, destinationId: …)`, `limit = 20`, cuộn gần cuối thì tải tiếp. "Lịch trình tại {thành phố}", lưới thẻ: ảnh, tên các điểm đến, "{n} ngày · {n} người", người đăng. Chạm thì `openSharedTrip`.
- **FR-T164-3 — Bạn bè.** `fetchFeed(FeedTab.following, destinationId: …)`, cùng cách tải. "Bạn bè ở {thành phố}", dòng nhỏ "{n} lịch trình" (`total`), mỗi dòng: ảnh, tên chuyến, "{tên} · {lúc}". Chạm thì `openSharedTrip`. Rỗng: `followingCount == 0` thì khung 02b, còn lại thì trạng thái "chưa chia sẻ chuyến nào". `followRevision` của `communityInteractionsProvider` đổi (vừa theo dõi hoặc bỏ theo dõi ai) thì tải lại cả danh sách và `followingCount`. Nút "Tìm bạn bè" gọi `openSearch`.
- **FR-T164-4 — Sự kiện (mẫu).** "Sự kiện tại {thành phố}", "{n} sự kiện", chip Tất cả, Hôm nay, Cuối tuần, Tháng này; ba nhóm "Đang diễn ra", "Sắp tới", "Chưa rõ ngày", trong nhóm gần nhất trước. Mỗi dòng: ảnh; tên; "{Miễn phí | giá | Vé chưa xác định} · {loại}"; ngày và giờ bắt đầu; "{nơi tổ chức}, {thành phố}". Luật lọc ở §6.6. Ghim đặt đúng nơi tổ chức. Chạm thì `openEvent`.
- **FR-T164-5 — Tour & vé (mẫu).** "Tour & vé tại {thành phố}", lưới thẻ: ảnh, tên, giá, sao. Chạm thì `openTour`.
- **FR-T164-6 — Dữ liệu mẫu chỉ ở dev và staging.** `exploreSampleLayersProvider` mặc định `null`; `sampleOverrides` gắn `SampleExploreLayers`. Dữ liệu chép từ prototype, khớp theo tên thành phố, thêm toạ độ nơi tổ chức và điểm tham quan của tour.

## 4. Giao diện & Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương trong tấm |
| Bạn bè, chưa theo dõi ai (02b) | "Theo dõi bạn bè để xem họ đã đi đâu", câu phụ của page spec, nút "Tìm bạn bè" |
| Bạn bè, rỗng | "Bạn bè chưa chia sẻ chuyến nào ở {thành phố}", "Theo dõi thêm người để thấy nhiều nơi hơn.", nút "Tìm bạn bè" |
| Lịch trình, Sự kiện, Tour rỗng (02l) | "Chưa có dữ liệu {lịch trình\|sự kiện\|tour} ở {thành phố}", nút "Lên lịch với AI" |
| Lọc sự kiện ra rỗng | "Không có sự kiện nào trong thời gian này." |
| Lỗi, mất mạng | `StateView` trong tấm, có Thử lại |
| Tải trang tiếp lỗi | Dòng Thử lại ở cuối, giữ phần đã có |

- Lớp Bạn bè, Lịch trình không có ghim: bản đồ giữ khung đang xem.
- `travelerCount` null thì bỏ phần "{n} người". Giá tour null: "Giá: chưa xác định". Giờ sự kiện null: "Giờ chưa xác định"; vé null: "Vé chưa xác định"; ngày null: nhóm "Chưa rõ ngày". Không hiện 0.
- Màu ghim: `colorIndex` 2 Sự kiện, 5 Tour & vé. Lớp Đề xuất không thêm ghim sự kiện, tour (§6.4).

## 5. Giao diện tích hợp & Dữ liệu

`GET /api/app/v1/community/feed` · Bearer · query `tab` enum bắt buộc (`for_you`, `following`) · `destinationId` UUID tuỳ chọn · `limit` 1–50, gửi 20 · `offset` ≥ 0.

```
{ success, data: FeedItem[], pagination: { limit, offset, total } }
FeedItem { kind: "shared_trip", sharedTrip: SharedTripSummary }
SharedTripSummary (phần dùng) { id: string, author: { accountId, displayName }, destinations: { id, name }[],
                                dayCount: integer, travelerCount: integer|null, publishedAt: ISO UTC }
```

App đọc qua `FeedRepository` và `SharedTripPost` đã có; `fetchFeed` thêm tham số tuỳ chọn `destinationId`. `followingCount` (integer, null được) lấy từ `GET /api/app/v1/community/me/profile` (`community-api.md` §2.1). Cổng `myFollowingCountProvider` ở `core` mặc định trả `null`; `data_overrides.dart` gắn bản đọc `profileRepositoryProvider` và nghe `followRevision`. Không dùng `myProfileControllerProvider`: controller đó chỉ đọc một lần và nằm trong `features/profile`.

Sự kiện, tour: không gọi API. `ExploreSampleLayers.events(city)`, `tours(city)`.

## 5b. Data model & Migration

n/a: không lưu trên máy.

## 6. Quy tắc nghiệp vụ & Biên

1. Máy chủ đã lọc người chặn nhau (R-12.1). Chặn hoặc ẩn bài trong phiên thì lọc theo `communityInteractionsProvider`; `offset` của trang sau trừ các bài đã ẩn, như `feed_controller.dart` (`_offset`).
2. Đổi thành phố thì tải lại từ trang đầu; kết quả thành phố cũ bị bỏ. Trang sau trùng `id` thì bỏ dòng trùng.
3. `followingCount` null hoặc chưa tải được thì dùng trạng thái "chưa chia sẻ chuyến nào", không khẳng định người dùng chưa theo dõi ai.
4. Lớp Đề xuất chỉ có nơi thật, để ghim mẫu không lẫn vào ghim thật trong cùng một lớp.
5. Ngày của sự kiện mẫu sinh theo hôm nay (giờ Việt Nam), không chép ngày cố định của prototype vì sẽ hết hạn; đồng hồ tiêm được trong test.
6. Lọc sự kiện: có ít nhất một ngày diễn ra nằm trong khoảng. "Hôm nay" là hôm nay; "Cuối tuần" là thứ bảy, chủ nhật của tuần này, tính từ hôm nay; "Tháng này" là từ hôm nay tới hết tháng. Sự kiện chưa rõ ngày chỉ có ở "Tất cả".

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Tham số sai | `COMMON_VALIDATION_FAILED` (422) | theo máy chủ | `StateView` lỗi, Thử lại |
| Chưa đăng ký | `ACCOUNT_NOT_REGISTERED` (403) | theo máy chủ | Theo xử lý chung |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | `StateView` có Thử lại |

## 8. NFR liên quan

- NFR-02: không log tên người, nội dung chuyến. NFR-10: đủ 4 trạng thái mỗi lớp. NFR-11 và rule 04: vùng chạm, chữ 130%, trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T164-1** — WHEN người dùng chạm lớp Lịch trình, THE SYSTEM SHALL liệt kê chuyến công khai của thành phố đang xem lấy từ máy chủ.
- **AC-T164-2** — WHEN người dùng chạm lớp Bạn bè, THE SYSTEM SHALL chỉ liệt kê chuyến của người mình theo dõi ở thành phố đang xem.
- **AC-T164-3** — WHILE người dùng chưa theo dõi ai, THE SYSTEM SHALL hiện khung 02b với nút "Tìm bạn bè".
- **AC-T164-4** — WHERE bản chạy là prod, THE SYSTEM SHALL không hiện lớp Sự kiện, Tour & vé và chip "Sự kiện".
- **AC-T164-5** — WHEN người dùng xem lớp Sự kiện, THE SYSTEM SHALL đặt ghim đúng nơi tổ chức; sự kiện không có toạ độ thì không có ghim.
- **AC-T164-6** — WHILE sự kiện hoặc tour thiếu ngày, giờ, giá, THE SYSTEM SHALL ghi "chưa xác định", không hiện 0.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T164-1 | data | `fetchFeed(forYou, destinationId: 'd1')`; rồi không truyền | Query có `destinationId=d1`; rồi không có khoá đó |
| TC-T164-2 | widget | Lớp Lịch trình, `total` 25 | 20 thẻ, cuộn thì đủ 25, không trùng |
| TC-T164-3 | widget | Trang hai lỗi rồi Thử lại | Giữ 20 thẻ đầu, sau đó đủ |
| TC-T164-4 | widget | Bạn bè rỗng: `followingCount` 0; 3; null | 02b; "Bạn bè chưa chia sẻ chuyến nào ở …"; như ca 3 |
| TC-T164-5 | widget | Chạm thẻ Lịch trình, dòng Bạn bè, "Tìm bạn bè" | `openSharedTrip` đúng mã; `openSearch` |
| TC-T164-6 | widget | `remoteOverrides`; rồi thêm `sampleOverrides`. Cả hai ca gắn bản giả cho danh mục điểm đến, `ExploreMapRepository`, bảng tin | 5 lớp, không có chip "Sự kiện"; rồi 7 lớp đúng thứ tự |
| TC-T164-7 | widget | Hội An, lớp Sự kiện | Ghim ở toạ độ nơi tổ chức; chạm gọi `openEvent`; sự kiện không có toạ độ có trong danh sách, không có ghim |
| TC-T164-8 | widget | Đồng hồ đặt ở thứ tư: chip "Hôm nay" không có sự kiện nào; "Cuối tuần" với sự kiện lặp thứ bảy, chủ nhật; sự kiện chưa rõ ngày | "Không có sự kiện nào trong thời gian này."; có sự kiện lặp; chưa rõ ngày chỉ ở "Tất cả" |
| TC-T164-9 | widget | Sự kiện không ngày, không giờ, không vé; tour không giá | Nhóm "Chưa rõ ngày", "Giờ chưa xác định", "Vé chưa xác định", "Giá: chưa xác định" |
| TC-T164-10 | widget | Thành phố không có dữ liệu mẫu | "Chưa có dữ liệu tour ở {thành phố}", có "Lên lịch với AI" |
| TC-T164-11 | widget | Đang tải, mất mạng, lỗi, Thử lại ở lớp Lịch trình | Đủ trạng thái |
| TC-T164-12 | widget | Chặn người đăng trong phiên | Chuyến của người đó mất khỏi hai lớp; trang sau không sót bài |
| TC-T164-16 | widget | Đang ở 02b, theo dõi một người chưa có chuyến ở đây rồi quay lại | "Bạn bè chưa chia sẻ chuyến nào ở {thành phố}", không còn 02b |
| TC-T164-13 | app | Đọc mã `lib/main.dart`, `lib/core/di/data_overrides.dart` | Không import dữ liệu mẫu |
| TC-T164-14 | staging | Bảng tin `for_you` có `destinationId` | `Ok`; mọi chuyến có điểm đến đó |
| TC-T164-15 | widget | Chữ 130%, rộng 360 | Không tràn |

Smoke: SP-31. Ảnh khung 02b, 02d, 02g, 02h đặt cạnh export trong PR.

## 11. Giả định & Câu hỏi mở

- A1: `total` của Bạn bè là số chuyến chia sẻ, nên dòng nhỏ ghi "{n} lịch trình" thay cho "{n} check-in", và câu rỗng đổi theo. Chữ mới đã chốt khi Sang duyệt phiếu 29/12/2026. Khi có bài check-in thì trở lại chữ của page spec.
- A2: `SharedTripSummary` không có ảnh; thẻ hiện khung theo loại, cùng cách với bảng tin Khám phá.
- A3: chốt CQ-E20 ngày 17/12 bỏ lớp tour; Sang chốt lại 29/12 là đủ bảy lớp. `docs/rd-spec/api-contracts/discover-map.md` còn ghi sáu lớp và `tour.md` không có toạ độ: đưa vào handoff.
- A4: cần handoff Backend: `discover/map/pins` (ghim Bạn bè, Lịch trình), check-in, sự kiện, tour có toạ độ.
- G1: nơi tổ chức, tour mẫu không mở được trang thật tới khi có TASK-126, TASK-034.

## 12. Files to Create/Modify

- `lib/features/explore_map/domain/explore_layers.dart` — tạo mới (lớp, sự kiện, tour, cổng dữ liệu mẫu)
- `lib/features/explore_map/data/sample_explore_layers.dart` — tạo mới
- `lib/features/explore_map/state/explore_trips_controller.dart` — tạo mới
- `lib/features/explore_map/state/explore_map_controller.dart` — sửa
- `lib/features/explore_map/presentation/explore_map_screen.dart` — sửa
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` — sửa
- `lib/features/explore_map/presentation/widgets/explore_trip_layers.dart` — tạo mới
- `lib/features/explore_map/presentation/widgets/explore_sample_layers.dart` — tạo mới
- `lib/core/shared/community/domain/community_repository.dart` — sửa (`destinationId`)
- `lib/core/shared/community/data/remote_feed_repository.dart` — sửa
- `lib/core/shared/community/data/feed_api.dart` — sửa
- `lib/core/shared/community/data/mock_community_repository.dart` — sửa (nhận tham số mới)
- `lib/core/shared/community/state/my_following_count.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/di/sample_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa (sinh mã)
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa (sinh mã)
- `test/core/shared/community/remote_feed_repository_test.dart` — sửa (thêm ca)
- `test/core/shared/community/community_order_test.dart` — sửa (chữ ký `fetchFeed` của bản giả)
- `test/features/explore/explore_screen_test.dart` — sửa (chữ ký `fetchFeed` của bản giả)
- `test/features/explore_map/explore_layers_test.dart` — tạo mới
- `test/app/sample_overrides_test.dart` — sửa (thêm ca)
- `test/staging/community_feed_staging_test.dart` — sửa (thêm ca)

## Kết quả `task-collision.sh`

`bash .claude/skills/_shared/task-collision.sh "Hoàn thiện"` chạy 29/12/2026 trên các phiếu cùng nhóm chưa có `feat(` hay `fix(` ở travel-connect `origin/main` (`b1f3fb75`), chia ba phần rồi gộp; trích các dòng có TASK-164. TASK-163 (nhánh riêng, nhóm việc khác) đối chiếu §12 bằng tay: không đụng.

- `lib/core/l10n/gen/app_localizations_vi.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-165
- `lib/core/l10n/gen/app_localizations.dart` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-165
- `lib/core/l10n/arb/app_vi.arb` → TASK-030, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-043, TASK-044, TASK-087, TASK-094, TASK-107, TASK-133, TASK-134, TASK-135, TASK-138, TASK-161, TASK-162, TASK-165
- `lib/core/di/data_overrides.dart` → TASK-034, TASK-035, TASK-037, TASK-038, TASK-039, TASK-040, TASK-043, TASK-094, TASK-112, TASK-113, TASK-133, TASK-151, TASK-152, TASK-153, TASK-160, TASK-161, TASK-162
- `lib/features/explore_map/presentation/widgets/explore_map_sheet.dart` → TASK-133, TASK-134, TASK-165
- `lib/features/explore_map/presentation/explore_map_screen.dart` → TASK-133, TASK-134, TASK-165
- `lib/features/explore_map/state/explore_map_controller.dart` → TASK-133, TASK-134, TASK-165
- `test/core/shared/community/community_order_test.dart` → TASK-094, TASK-161, TASK-162
- `lib/core/shared/community/data/mock_community_repository.dart` → TASK-161, TASK-162
- `test/core/shared/community/remote_feed_repository_test.dart` → TASK-161, TASK-162
- `lib/core/shared/community/domain/community_repository.dart` → TASK-161, TASK-162
- `lib/core/shared/community/data/remote_feed_repository.dart` → TASK-161, TASK-162
- `test/features/explore/explore_screen_test.dart` → TASK-161, TASK-162
- `test/staging/community_feed_staging_test.dart` → TASK-161, TASK-162
- `lib/core/shared/community/data/feed_api.dart` → TASK-161, TASK-162
- `test/features/explore_map/explore_layers_test.dart` → TASK-165
- `test/app/sample_overrides_test.dart` → TASK-135
- `lib/core/di/sample_overrides.dart` → TASK-135
