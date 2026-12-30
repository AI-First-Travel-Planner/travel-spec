# TASK-184: RD-06 chấm sao, viết và xoá đánh giá địa điểm

**Complexity**: M (công ~7h; quy trình cỡ L theo rule 11 vì vượt 12 file và đổi kỳ vọng của test cũ, §11 A1; 2 màn, 3 endpoint, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-184-danh-gia-dia-diem (1/3)
**Dependencies**: TASK-114 (blocks, đã vào `main`) — màn RD-06 · TASK-148 (blocks, đã vào `main`) — khuôn tấm và Hoàn tác ở RD-06 · TASK-170 (blocks, đã vào `main`) — ảnh đại diện trong `ProfileSummary` · `community-api.md` v0.2 §2.11, §3.10, §3.11 (contract, đã ký; `registry.md` ghi `impl`, staging có đủ route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-184` (30/12), tính với phiếu chưa vào `main`: `lib/features/place/presentation/place_detail_screen.dart`, `test/features/place/presentation/place_detail_screen_test.dart`, `test/features/place/presentation/place_photo_gallery_test.dart`, `test/features/place/presentation/save_place_test.dart`, `scripts/dashboard/data.mjs` với TASK-185; `lib/features/place/presentation/place_detail_screen.dart`, `scripts/dashboard/data.mjs` với TASK-186; mười ba file đánh giá do phiếu này tạo (`lib/features/place/domain/place_review.dart`, `lib/features/place/data/dto/place_review_dto.dart`, `lib/features/place/data/dto/place_review_dto.freezed.dart`, `lib/features/place/data/dto/place_review_dto.g.dart`, `lib/features/place/data/place_review_api.dart`, `lib/features/place/data/remote_place_review_repository.dart`, `lib/features/place/state/place_review_controller.dart`, `test/support/fake_place_review_repository.dart`, `test/features/place/data/remote_place_review_repository_test.dart`, `test/staging/place_review_staging_test.dart`, `lib/features/place/presentation/widgets/place_review_section.dart`, `test/features/place/state/place_review_controller_test.dart`, `test/features/place/presentation/place_review_test.dart`) với TASK-186; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 162, 164, 165, 185, 186, 187; `lib/core/di/data_overrides.dart` với TASK-034, 035, 037, 038, 039, 040, 043, 094, 162, 164, 185. TASK-185, rồi TASK-186 làm sau phiếu này. Với các phiếu còn lại chỉ thêm khối mới, làm trên worktree riêng được, ai merge sau thì gộp `main`
**Trạng thái**: Sang duyệt phiếu và bảng đổi kỳ vọng test cũ ở §11 A1 ngày 30/12/2026; D1 đến D7 ở §11 chốt cùng ngày. `/task-review` độc lập 30/12/2026: lượt một BLOCKED vì `Parallel` thiếu TASK-186, kèm năm điểm nên sửa; đã sửa. Lượt hai NEEDS-FIX, hai việc bắt buộc là xác nhận lại D1 và sửa AC-T184-3, 4; người chấm ghi làm xong hai việc này thì đủ PASS. Cả hai đã xong 30/12/2026.

## 1. Mục đích & Phạm vi

Người dùng mở một địa điểm thì chấm được từ 1 đến 5 sao, viết thêm vài dòng nếu muốn, sửa hoặc xoá đánh giá của mình. Điểm ở đầu trang là điểm trung bình do người dùng app chấm, đổi ngay sau khi mình chấm.

**Trong phạm vi:**
- Điểm và số lượt ở đầu trang RD-06 lấy từ người dùng app, thay cho điểm của nguồn dữ liệu.
- Khối "Tổng quan đánh giá": điểm lớn, hàng sao, số lượt.
- Khối "Xếp hạng và đánh giá" với năm sao; đã chấm thì thành khối "Đánh giá của bạn".
- Màn viết đánh giá (RD-06k), mở toàn màn hình: chấm, viết, sửa, xoá; xoá xong có Hoàn tác.

**Ngoài phạm vi:**
- "Có trong {n} lịch trình" (RD-06l): TASK-185.
- Đánh giá của người khác: TASK-186, theo mockup `spikes/design/rd-06-danh-gia-gg-maps.html`.
- Điểm trên thẻ "Tham quan gần đây", "Ăn uống gần đây": vẫn là `Place.rating`, vì API nơi gần đó không trả điểm của người dùng app.
- Biểu đồ số lượt từng mức sao: contract chưa có số này (phương án B của mockup, Sang không chọn).
- Bốn điểm chấm trong bài check-in (RD-50): chưa có trên staging.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-KP-60: AC-KP-60.1, AC-KP-60.2 · FR-KP-58: AC-KP-58.1 (phần đánh giá) |
| FEATURE-LIST | F-60 (Could, SOW), EU-06 khung 06k |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11, nhánh "Chấm sao" → RD-06k |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 (đổi repository bằng override) · ADR-AP-01 (bảng feature, `place`) |
| Design | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` (khối đánh giá, RD-06k) · export `rd-06-danh-gia@states.png` · mockup bấm thử `spikes/design/rd-06-danh-gia-gg-maps.html` phương án A |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.2 (signed) §2.11, §3.2, §3.10, §3.11, §4 · `place-api.md` v0.9 §2.2 (gọi song song `review-summary`, lỗi thì ẩn khối) |
| Backend thật | `travel-backend` `origin/main`: `PlaceReviewController`, `PlaceReviewService`, `PlaceReviewQueryService` |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J10 "Đánh giá địa điểm" |
| Chain | TASK-184 chấm sao (phiếu này) · TASK-185 "Có trong {n} lịch trình" · TASK-186 đánh giá của mọi người (mockup đã duyệt 30/12/2026) |

## 3. Yêu cầu chức năng

- **FR-T184-1 — Đọc điểm chung.** Mở RD-06 thì gọi `GET …/review-summary` cùng lúc với chi tiết và hai dải nơi gần. Mỗi nơi giữ kết quả riêng. Đổi tài khoản thì bỏ kết quả cũ (`communitySessionProvider`).
- **FR-T184-2 — Điểm ở đầu trang.** Có lượt chấm: sao, điểm một chữ số thập phân và số lượt, dạng "4.3 (18)". `count = 0`: "Đánh giá: Không có". Lúc mở trang, đang tải hoặc lỗi: không hiện dòng điểm, vì khi đó chưa biết là có ai chấm hay chưa. Không dùng `Place.rating` ở đầu trang nữa.
- **FR-T184-3 — Khối đánh giá trên trang.** Nằm dưới mục "Bản đồ" và dòng "Xem trên trang nhà cung cấp", trên "Tham quan gần đây", theo thứ tự:
  - "Tổng quan đánh giá": điểm trung bình chữ lớn, hàng năm sao tô theo điểm lẻ (4.3 tô 86%), "{n} đánh giá". `count = 0` thì không có khối này.
  - Chưa chấm: "Xếp hạng và đánh giá", câu "Chia sẻ trải nghiệm để giúp người đi sau." và năm sao rỗng. Chạm sao thứ n mở màn viết với n sao chọn sẵn; chưa gửi gì.
  - Đã chấm: "Đánh giá của bạn" với ảnh đại diện, tên mình, số sao đã chấm, thời gian viết (§6 luật 9), lời đánh giá nếu có, nút sửa. Chạm nút sửa mở màn viết với số sao và lời cũ.
- **FR-T184-4 — Màn viết đánh giá (RD-06k).** Mở toàn màn hình, thanh trên có nút đóng và tên nơi. Dưới là ảnh đại diện, tên mình, câu "Mọi người dùng app đều xem được đánh giá này", năm sao, chữ theo số sao (1 Tệ, 2 Chưa ổn, 3 Tạm được, 4 Thích, 5 Rất thích), ô "Kể thêm nếu bạn muốn" tối đa 500 ký tự có bộ đếm. Tên và ảnh của mình lấy từ `accountDisplayNameProvider`, `accountAvatarProvider` (`lib/core/di/account_display_name.dart`), vì khi chưa chấm thì chưa có `Review.author`; tên `null` thì ghi "Người dùng". Nút chính ở chân màn: "Gửi đánh giá" khi chấm lần đầu, "Lưu" khi sửa. Nút "Xoá đánh giá" nằm dưới nút chính, chỉ có khi đã chấm.
- **FR-T184-5 — Gửi và sửa.** Gửi `PUT` với số sao và lời đã cắt khoảng trắng hai đầu; lời rỗng thì không gửi `content`. Xong thì đóng màn viết, đổi khối sang đánh giá vừa gửi, gọi lại `review-summary` lấy điểm chung mới, báo "Cảm ơn bạn đã đánh giá" (lần đầu) hoặc "Đã lưu đánh giá" (sửa). Lỗi thì màn viết vẫn mở, giữ số sao và chữ đã gõ. Đã đóng màn viết từ trước thì theo §6 luật 5.
- **FR-T184-6 — Xoá và Hoàn tác.** "Xoá đánh giá" gửi `DELETE` ngay, không hỏi lại. Xong thì đóng màn viết, khối trở về "Xếp hạng và đánh giá", gọi lại `review-summary`, báo "Đã xoá đánh giá" có Hoàn tác. Hoàn tác gửi `PUT` lại số sao và lời cũ, rồi gọi lại `review-summary`; đã rời RD-06 thì vẫn gửi (§6 luật 11).

## 4. Giao diện & Trạng thái

Theo export `rd-06-danh-gia@states.png` (nhóm "phần đánh giá trên trang địa điểm" và "trang viết đánh giá"). Export này thay khung RD-06b phần chấm sao và khung RD-06k trong `rd-06-chi-tiet-dia-diem@states.png`. Token, component lấy theo MASTER (rule 08).

| Trạng thái | Đầu trang | Khối đánh giá trên trang |
|---|---|---|
| Đang tải | Không có dòng điểm, nhãn loại vẫn hiện | Ẩn |
| Chưa ai chấm | "Đánh giá: Không có" | "Xếp hạng và đánh giá", năm sao rỗng; không có "Tổng quan đánh giá" |
| Có người chấm, mình chưa | "4.3 (17)" | "Tổng quan đánh giá", rồi "Xếp hạng và đánh giá" |
| Mình đã chấm | "4.3 (18)" | "Tổng quan đánh giá", rồi "Đánh giá của bạn" |
| Lỗi, mất mạng khi đọc điểm lúc mở trang | Không có dòng điểm | Ẩn cả khối, trang vẫn mở (`place-api.md` §2.2). Mở lại trang thì đọc lại |
| Đang đọc lại điểm sau khi gửi, xoá, Hoàn tác | Giữ điểm cũ tới khi có kết quả | Giữ "Tổng quan đánh giá" cũ; phần của mình đã theo kết quả vừa gửi |
| Đọc lại điểm sau khi gửi, xoá, Hoàn tác bị lỗi | Không có dòng điểm | Ẩn "Tổng quan đánh giá"; vẫn có "Đánh giá của bạn" hoặc "Xếp hạng và đánh giá" |
| Chi tiết nơi lỗi hoặc mất mạng | `StateView` có Thử lại như hiện nay; Thử lại đọc lại cả điểm chung | Không có |

Màn viết RD-06k:

| Trạng thái | Hiển thị |
|---|---|
| Chấm lần đầu | Số sao vừa chạm chọn sẵn, ô chữ trống, "0/500", "Gửi đánh giá" |
| Sửa | Số sao và lời cũ (điền đủ, kể cả khi dài hơn 500 ký tự, §6 luật 12), "Lưu", "Xoá đánh giá" (nút chữ màu lỗi) |
| Đang gửi hoặc đang xoá | Khoá sao, ô chữ và hai nút; nút đang chạy có vòng xoay |
| Lời không hợp lệ (`422`) | Câu của máy chủ dưới ô chữ, màn vẫn mở |
| Lỗi khác, mất mạng | Snackbar lỗi trên chân màn, màn vẫn mở, giữ nguyên lựa chọn |
| Bàn phím mở | Nút chính nằm trên bàn phím, ô chữ không bị che |

Trợ năng: mỗi sao rộng ít nhất 48dp, đọc "{n} sao" và trạng thái đang chọn; chữ theo số sao được đọc khi đổi; hàng sao chỉ để xem đọc là "{điểm} sao". Nút sửa đọc "Sửa đánh giá", dùng `AppIcons.notePencil` như các chỗ sửa khác. Cỡ chữ 130% không tràn.

## 5. Giao diện tích hợp & Dữ liệu

Trích `community-api.md` v0.2 §2.11. Mọi route: Bearer, bọc `{ success, data }`.

**`GET /api/app/v1/community/places/{placeId}/review-summary`** · Response `200`: `ReviewSummary` (§3.11)

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `placeId` | UUIDv7 | — | Không dùng |
| `count` | integer | — | Số lượt ở đầu trang |
| `averageStars` | number | ✔ | Điểm ở đầu trang; `null` khi `count = 0` |
| `myReview` | `Review` | ✔ | `null` là mình chưa chấm |

**`PUT /api/app/v1/community/places/{placeId}/reviews/me`**

| Body | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `stars` | integer | có | 1–5 |
| `content` | string | không | ≤ 1000 ký tự theo contract; app giới hạn 500 theo page spec (§11 A2) |

Response `201` khi tạo, `200` khi thay: `Review`. App coi hai mã như nhau.

**`DELETE /api/app/v1/community/places/{placeId}/reviews/me`** · Response `200`: `{ "deletedAt": "…" }`. App không đọc body.

**`Review`** (§3.10) — app đọc `author` (`ProfileSummary` §3.2, bằng `ProfileSummaryDto` có sẵn: tên và ảnh đại diện), `stars` (integer), `content` (string, null), `createdAt` (ISO UTC, thời gian viết). Các field `id`, `placeId`, `isMine`, `updatedAt` phiếu này không dùng.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Kết quả nằm trong state của phiên, nguồn chân lý ở máy chủ.

## 6. Quy tắc nghiệp vụ & Biên

1. Mỗi người một đánh giá cho mỗi nơi; chấm lại là thay. Không cần đã đến nơi (Sang chốt 17/12/2026, CQ-E10).
2. App không tự tính điểm trung bình. Điểm chung luôn là số máy chủ trả, vì máy chủ bỏ đánh giá của người đã chặn nhau (R-12.1).
3. Gửi, xoá hoặc Hoàn tác xong thì phần của mình đổi ngay theo kết quả vừa gửi. Trong lúc gọi lại `review-summary` thì giữ điểm cũ để số không nhấp nháy. Gọi lại bị lỗi thì ẩn dòng điểm ở đầu trang và "Tổng quan đánh giá" cho tới lần đọc sau, vì số cũ đã sai; phần của mình vẫn hiện. Chỉ nhận kết quả của lần đọc lại mới nhất: lần cũ về muộn thì bỏ, không ghi đè đánh giá vừa gửi hoặc vừa khôi phục.
4. `DELETE` trả `404 COMMUNITY_REVIEW_NOT_FOUND`: coi như đã xoá, báo "Đã xoá đánh giá" nhưng không có Hoàn tác.
5. Một lệnh gửi hoặc xoá chạy một lần; chạm thêm trong lúc chờ thì bỏ qua. Đóng màn viết giữa lúc chờ thì lệnh vẫn chạy tới cùng và kết quả vẫn vào khối:
   - gửi hoặc sửa thành công: không báo gì thêm;
   - xoá thành công: vẫn báo "Đã xoá đánh giá" có Hoàn tác;
   - lỗi: vẫn báo snackbar ở màn đang xem (`rootMessengerOf`, `showCommunityFailure` có sẵn trong `community_widgets.dart`). Phần chữ đã gõ không giữ lại.
6. `PUT`, `DELETE` tự idempotent nên không gửi `Idempotency-Key` (`docs/rd-spec/api-contracts/place.md` §2.5).
7. Kết quả của tài khoản trước không ghi vào phiên mới và không báo gì, như `sessionGuard` ở các màn cộng đồng.
8. Hai trang RD-06 của hai nơi trên ngăn xếp không dùng chung kết quả.
9. Thời gian viết tính từ `createdAt` tới giờ hiện tại, làm tròn xuống: dưới 1 phút "Vừa xong"; dưới 1 giờ "{n} phút trước"; dưới 24 giờ "{n} giờ trước"; dưới 7 ngày "{n} ngày trước"; dưới 30 ngày "{n} tuần trước"; dưới 365 ngày "{n} tháng trước" (30 ngày một tháng); từ 365 ngày "{n} năm trước". Giờ máy chậm hơn máy chủ thì ghi "Vừa xong". TASK-186 dùng chung hàm này. Sửa đánh giá thì thời gian giữ nguyên vì máy chủ giữ `createdAt`; Hoàn tác sau khi xoá thì máy chủ tạo đánh giá mới nên thời gian về "Vừa xong".
10. Đóng màn viết khi chưa gửi thì bỏ phần đang viết, không hỏi lại.
11. Hoàn tác xoá chạy được chừng nào snackbar còn hiện, kể cả khi đã rời RD-06: vẫn gửi `PUT` số sao và lời cũ. Còn ở RD-06 thì khối đổi theo; đã rời thì mở lại trang sẽ đọc từ máy chủ. Lỗi thì báo snackbar ở màn đang xem. Vì vậy lệnh gửi, xoá và Hoàn tác không được dựa vào state hay context của trang, vì chúng mất khi đóng trang; messenger và phiên lấy trước khi gửi, như `_hide` ở `post_card.dart`. Rời RD-06 khi lệnh gửi hoặc xoá đang chạy thì báo như luật 5. Đã đổi tài khoản thì Hoàn tác không gửi gì.
12. Ô chữ giới hạn 500 ký tự. Lời cũ dài hơn 500 (gửi từ nơi khác, contract cho tới 1000) thì giới hạn của ô là độ dài lời cũ (đếm bằng `characters.length`, đúng cách `TextField` đếm), để không cắt mất chữ của người dùng.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Nơi không có hoặc đã ngừng dùng | `COMMUNITY_PLACE_NOT_FOUND` (404) | "Không tìm thấy địa điểm." · "Place not found." | Đọc điểm lúc mở trang: ẩn khối. Đọc lại sau khi gửi: §6 luật 3. Gửi, xoá: snackbar `messageVi`, màn viết vẫn mở; đã đóng thì theo §6 luật 5 |
| Xoá khi máy chủ không còn đánh giá | `COMMUNITY_REVIEW_NOT_FOUND` (404) | "Bạn chưa đánh giá địa điểm này." · "You have not reviewed this place." | Coi như đã xoá (§6 luật 4) |
| Lời hoặc số sao sai | `COMMON_VALIDATION_FAILED` (422), `fieldErrors` `content` · `stars` | theo máy chủ | `content`: câu lỗi dưới ô chữ. `stars`: snackbar |
| Chưa đăng ký, phiên hết | `ACCOUNT_NOT_REGISTERED` (403) · `AUTH_*` (401) | theo máy chủ | Xử lý chung của `ApiClient` |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Đọc điểm lúc mở trang: ẩn khối. Đọc lại sau khi gửi: §6 luật 3. Gửi, xoá, Hoàn tác: snackbar `communityFailureText` |

## 8. NFR liên quan

- NFR-02: không ghi log lời đánh giá, tên người viết.
- NFR-10: đủ trạng thái ở §4; phần điểm chung lỗi thì ẩn theo contract, không chặn trang.
- NFR-11: vùng chạm ≥ 48dp, cỡ chữ 130% không vỡ, có nhãn cho trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T184-1** — WHEN mở RD-06 của nơi có người chấm, THE SYSTEM SHALL hiện ở đầu trang điểm trung bình và số lượt do người dùng app chấm (AC-KP-60.1).
- **AC-T184-2** — WHEN nơi chưa có ai chấm, THE SYSTEM SHALL ghi "Đánh giá: Không có", không hiện 0 (AC-KP-60.1, AC-KP-58.1).
- **AC-T184-3** — WHEN gửi đánh giá lần đầu thành công, THE SYSTEM SHALL đổi khối thành "Đánh giá của bạn", hiện điểm chung mới lấy từ máy chủ (AC-KP-60.1) và báo "Cảm ơn bạn đã đánh giá" nếu màn viết còn mở.
- **AC-T184-4** — WHEN sửa đánh giá thành công, THE SYSTEM SHALL hiện số sao, lời mới và báo "Đã lưu đánh giá" nếu màn viết còn mở.
- **AC-T184-5** — WHEN xoá đánh giá của mình thành công, THE SYSTEM SHALL báo "Đã xoá đánh giá" có Hoàn tác và hiện điểm chung tính lại (AC-KP-60.2).
- **AC-T184-6** — WHEN chạm Hoàn tác sau khi xoá, THE SYSTEM SHALL gửi lại đúng số sao và lời cũ.
- **AC-T184-7** — IF gửi hoặc xoá gặp lỗi khi màn viết đang mở, THEN THE SYSTEM SHALL giữ màn viết mở với số sao và chữ đã gõ, và báo lỗi.
- **AC-T184-8** — IF đọc điểm chung lúc mở trang gặp lỗi, THEN THE SYSTEM SHALL ẩn dòng điểm và khối chấm sao, các phần khác của trang vẫn hiện.
- **AC-T184-9** — IF gửi hoặc xoá gặp lỗi sau khi người dùng đã đóng màn viết, THEN THE SYSTEM SHALL vẫn báo lỗi ở màn đang xem.
- **AC-T184-10** — WHEN chạm Hoàn tác sau khi đã rời RD-06, THE SYSTEM SHALL vẫn gửi lại đúng số sao và lời cũ.
- **AC-T184-11** — IF đọc lại điểm chung sau khi gửi, xoá hoặc Hoàn tác gặp lỗi, THEN THE SYSTEM SHALL ẩn điểm chung và vẫn hiện phần của mình theo kết quả vừa gửi.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T184-1 | data | `review-summary` trả `count: 18`, `averageStars: 4.3`, `myReview` 4 sao, lời "Cảnh đẹp" | Gọi `GET community/places/p1/review-summary`; đọc đủ bốn giá trị |
| TC-T184-2 | data | `count: 0`, `averageStars: null`, `myReview: null` | Điểm `null`, số lượt 0, chưa có đánh giá của mình |
| TC-T184-3 | data | Gửi 4 sao, lời "  Nên đi sớm  " | `PUT …/reviews/me` body `{ "stars": 4, "content": "Nên đi sớm" }`; không có `Idempotency-Key` |
| TC-T184-4 | data | Gửi 5 sao, lời "   " | Body chỉ có `{ "stars": 5 }` |
| TC-T184-5 | data | `PUT` trả `201`, rồi lần sau `200` | Cả hai đều là xong |
| TC-T184-6 | data | `DELETE` trả `404 COMMUNITY_REVIEW_NOT_FOUND`; ca khác `404 COMMUNITY_PLACE_NOT_FOUND` | Ca đầu là đã xoá; ca sau là lỗi |
| TC-T184-7 | state | Gửi xong, `review-summary` lần hai trả `count: 19`, `averageStars: 4.4` | Điểm 4.4, 19 lượt, đánh giá của mình là cái vừa gửi |
| TC-T184-8 | state | Gửi xong, `review-summary` lần hai trả `NetworkFailure` | Đánh giá của mình là cái vừa gửi; điểm chung không có, không giữ số cũ |
| TC-T184-9 | state | Đổi tài khoản trong lúc `PUT` đang chạy | Kết quả cũ không ghi vào phiên mới |
| TC-T184-10 | widget | `Place.rating = 4.6`, `ratingCount = 12850`; điểm chung 4.3, 18 lượt | Đầu trang có "4.3 (18)", không có "4.6 (12.850)" |
| TC-T184-11 | widget | Điểm chung 4.7, 4699 lượt | "4.7 (4.699)" |
| TC-T184-12 | widget | `Place.rating = 4.6`, chưa ai chấm | "Đánh giá: Không có"; không có "4.6", "0.0" |
| TC-T184-13 | widget | Chưa chấm, chạm sao thứ 4 | Màn viết mở, 4 sao, chữ "Thích", "0/500", nút "Gửi đánh giá", không có "Xoá đánh giá"; chưa gọi `PUT` |
| TC-T184-14 | widget | Trong màn viết chạm lần lượt 1 đến 5 sao | "Tệ", "Chưa ổn", "Tạm được", "Thích", "Rất thích" |
| TC-T184-15 | widget | Gửi thành công | Màn viết đóng, snackbar "Cảm ơn bạn đã đánh giá", khối "Đánh giá của bạn", đầu trang theo điểm mới |
| TC-T184-16 | widget | Đã chấm 4 sao, lời "Cảnh đẹp": chạm sửa, đổi 5 sao, "Lưu" | Màn viết điền sẵn 4 sao và "Cảnh đẹp"; xong báo "Đã lưu đánh giá", khối có 5 sao |
| TC-T184-17 | widget | Xoá, rồi chạm Hoàn tác | `DELETE`; "Đã xoá đánh giá"; khối về "Xếp hạng và đánh giá"; Hoàn tác gửi `PUT` 4 sao, "Cảnh đẹp"; khối trở lại |
| TC-T184-18 | widget | Gửi gặp `OfflineFailure` | Màn viết còn mở, giữ số sao và chữ, snackbar mất mạng |
| TC-T184-19 | widget | `PUT` trả `422` với `fieldErrors.content` | Câu của máy chủ dưới ô chữ, màn viết còn mở |
| TC-T184-20 | widget | Đọc điểm chung lúc mở trang lỗi | Không có dòng điểm, không có khối chấm sao; tên, bảng thông tin, dải nơi gần vẫn hiện |
| TC-T184-21 | widget | Đang tải điểm chung | Đầu trang không hiện chữ "Đánh giá: Không có" |
| TC-T184-22 | widget | Dán 600 ký tự vào ô chữ | Ô giữ 500 ký tự |
| TC-T184-23 | widget | Chạm "Gửi đánh giá" hai lần liền | Một lời gọi `PUT` |
| TC-T184-24 | widget | Cỡ chữ 130%, khối đã chấm và màn viết khi sửa | `tester.takeException()` là `null`; mỗi sao rộng ít nhất 48dp, có nhãn "{n} sao" |
| TC-T184-26 | widget | Điểm chung 4.3, 17 lượt; ca khác `count: 0` | Ca đầu có "Tổng quan đánh giá", "4.3", "17 đánh giá"; ca sau không có "Tổng quan đánh giá", vẫn có "Xếp hạng và đánh giá" |
| TC-T184-27 | unit | Giờ hiện tại trừ `createdAt`: 30 giây · 59 phút · 23 giờ · 6 ngày · 7 ngày · 29 ngày · 30 ngày · 364 ngày · 365 ngày · âm 5 phút | "Vừa xong" · "59 phút trước" · "23 giờ trước" · "6 ngày trước" · "1 tuần trước" · "4 tuần trước" · "1 tháng trước" · "12 tháng trước" · "1 năm trước" · "Vừa xong" |
| TC-T184-28 | widget | Gửi xong, `review-summary` lần hai chưa trả; rồi trả lỗi mạng | Lúc chờ: điểm cũ còn, khối đã là "Đánh giá của bạn". Sau lỗi: không có dòng điểm và "Tổng quan đánh giá", vẫn có "Đánh giá của bạn" |
| TC-T184-29 | widget | Chưa chấm, tên tài khoản "Hoài An"; ca khác tên `null` | Màn viết có "Hoài An"; ca sau có "Người dùng" |
| TC-T184-30 | widget | Chạm gửi, đóng màn viết trước khi có kết quả: ca đầu `OfflineFailure`, ca sau thành công | Ca đầu: snackbar mất mạng trên RD-06, khối vẫn là "Xếp hạng và đánh giá". Ca sau: khối thành "Đánh giá của bạn", không có snackbar. Làm lại ca đầu khi đã rời cả RD-06: snackbar mất mạng ở màn đang xem |
| TC-T184-31 | widget | Chạm xoá, đóng màn viết trước khi có kết quả, xoá thành công | "Đã xoá đánh giá" có Hoàn tác; làm lại khi đã rời cả RD-06 cũng vậy |
| TC-T184-32 | widget | Xoá xong, quay lại màn trước, rồi chạm Hoàn tác: ca đầu thành công, ca sau `OfflineFailure` | Cả hai gửi `PUT` đúng số sao và lời cũ, không ném lỗi; ca sau có snackbar mất mạng ở màn đang xem |
| TC-T184-33 | state | Xoá xong, đổi tài khoản, rồi Hoàn tác | Không gọi `PUT` |
| TC-T184-34 | widget | `DELETE` trả `404 COMMUNITY_REVIEW_NOT_FOUND` | "Đã xoá đánh giá", không có Hoàn tác, khối về "Xếp hạng và đánh giá" |
| TC-T184-35 | widget | `PUT` trả `422` với `fieldErrors.stars` | Snackbar, màn viết còn mở |
| TC-T184-36 | widget | Mở trang; ca khác chi tiết nơi lỗi rồi chạm Thử lại | Ca đầu gọi `review-summary` một lần; ca sau gọi thêm một lần |
| TC-T184-37 | widget | Sửa lời cũ dài 620 ký tự: mở màn viết, xoá một ký tự | Ô có đủ 620 ký tự, xoá xong còn 619 |
| TC-T184-38 | state | Xoá xong, `review-summary` chưa trả; Hoàn tác thành công; rồi lần đọc cũ trả `myReview: null` | Đánh giá vừa khôi phục vẫn còn; điểm chung theo lần đọc mới |
| TC-T184-25 | staging | Tài khoản thử, một nơi thật. Đã có đánh giá của tài khoản này thì nhớ lại và xoá trước. Lấy số lượt gốc, chấm 4 sao, đọc lại, xoá, đọc lại | `myReview` 4 sao rồi `null`; số lượt gốc cộng 1 rồi về số lượt gốc. Cuối ca gửi lại đánh giá đã nhớ, nếu có |

SP: SP-47 (đã có trong `TEST_PLAN.md`).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:**
- **D1** — Điểm đầu trang là điểm của người dùng app, thay cho `Place.rating`. Chưa ai chấm thì ghi "Đánh giá: Không có", không lấy điểm nguồn thay vào. Sang xác nhận lại 30/12/2026 ("nếu không có để không có") và chốt chữ của nhãn cùng ngày khi biết staging đã có nơi mang điểm nguồn: từ 28/12 staging có thêm 4.044 nơi nạp từ dữ liệu ngoài git (travel-backend `DEPLOYS.md`), trong đó có nơi đã có điểm (`afp-backend` TASK-186 §1). Các nơi này sẽ đổi từ có điểm sang "Không có" ở đầu trang tới khi có người dùng chấm; thẻ nơi gần đó vẫn hiện `Place.rating`. Nhãn mới chỉ dùng ở đầu trang RD-06, khi biết chắc `count = 0`: đổi giá trị khoá `placeDetailRatingUnknown`, khoá này chỉ dùng ở đó. Màn khác thiếu `Place.rating` vẫn ghi "Đánh giá: chưa xác định". Ghi chú ở `community-api.md` §3.11 còn chữ cũ; làm theo nhãn mới này.
- **D2** — Đánh giá của mọi người làm ở phiếu riêng (TASK-186), vẽ mockup và duyệt trước.
- **D3** — "Có trong {n} lịch trình" là phiếu thứ hai của chain (TASK-185).
- **D4** — Xoá đánh giá có Hoàn tác như bản chạy thử; page spec RD-06 sửa theo.
- **D5** — Bố cục kiểu Google Maps, phương án A của mockup `spikes/design/rd-06-danh-gia-gg-maps.html`: có khối tổng điểm, viết ở màn riêng, thời gian tương đối. Không làm biểu đồ số sao và sắp xếp (phương án B) vì cần đổi contract.
- **D6** — Lỗi khi gửi, sửa, xoá vẫn báo dù người dùng đã đóng màn viết; xoá thành công thì vẫn báo kèm Hoàn tác (§6 luật 5).
- **D7** — Hoàn tác xoá vẫn gửi lại đánh giá cũ dù đã rời RD-06 (§6 luật 11).

**Giả định:**
- **A1 — Đổi kỳ vọng của test cũ** ở `place_detail_screen_test.dart`, theo D1. Sang duyệt 30/12/2026 (hard rule #3):

| Test cũ | Đang kiểm | Đổi thành |
|---|---|---|
| "nơi tham quan đủ dữ liệu" (dòng 142) | "4.6 (12.850)" từ `Place.rating` | Cùng chữ, dữ liệu vào từ điểm chung (4.6, 12850 lượt) |
| TC-T114-7 (dòng 172) | `Place.rating = null` ⇒ "Đánh giá: chưa xác định" | "Đánh giá: Không có", dữ liệu vào là `count = 0` |
| TC-T114-13b (dòng 315) | "4.7 (4.699)" từ `Place.rating` | Thay bằng TC-T184-11, cùng chữ |
| "có điểm mà không có số lượt" (dòng 321) | "4.2" từ `Place.rating` | Bỏ: `count` luôn có trong `ReviewSummary` |

- **A2** — Ô chữ giới hạn 500 ký tự theo page spec; contract cho tới 1000. Lời cũ dài hơn thì theo §6 luật 12.
- **A3** — Câu "Chỉ mình người dùng thấy" của `RatingInput` ở `MASTER.md` §4 đã sửa cùng PR spec (travel-spec #259).
- **A4** — Lúc đang đọc lại điểm sau khi gửi thì giữ điểm cũ (§6 luật 3), mockup không vẽ lúc này.

**Cần người làm phát hành biết:** lời đánh giá là nội dung người dùng viết và gửi lên máy chủ, phải khai trong Data safety. Phiếu này chưa hiện lời đó cho người khác; phần đó ở TASK-186, kèm nút báo cáo.

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào 24 file.

- `lib/features/place/domain/place_review.dart` — tạo mới (model và giao diện `PlaceReviewRepository`)
- `lib/features/place/data/dto/place_review_dto.dart` — tạo mới
- `lib/features/place/data/dto/place_review_dto.freezed.dart` — tạo mới (sinh)
- `lib/features/place/data/dto/place_review_dto.g.dart` — tạo mới (sinh)
- `lib/features/place/data/place_review_api.dart` — tạo mới
- `lib/features/place/data/remote_place_review_repository.dart` — tạo mới (gồm mapper)
- `lib/features/place/state/place_review_controller.dart` — tạo mới
- `lib/features/place/presentation/widgets/place_review_section.dart` — tạo mới (tổng điểm, khối chấm sao, đánh giá của bạn, hàng sao, thời gian viết)
- `lib/features/place/presentation/rate_place_screen.dart` — tạo mới (màn viết)
- `lib/features/place/presentation/place_detail_screen.dart` — sửa
- `lib/core/di/data_overrides.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/support/fake_place_review_repository.dart` — tạo mới
- `test/features/place/data/remote_place_review_repository_test.dart` — tạo mới
- `test/features/place/state/place_review_controller_test.dart` — tạo mới
- `test/features/place/presentation/place_review_test.dart` — tạo mới
- `test/features/place/presentation/place_detail_screen_test.dart` — sửa (§11 A1, gắn bản giả)
- `test/features/place/presentation/place_photo_gallery_test.dart` — sửa (gắn bản giả)
- `test/features/place/presentation/save_place_test.dart` — sửa (gắn bản giả)
- `test/staging/place_review_staging_test.dart` — tạo mới
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
