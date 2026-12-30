# TASK-186: RD-06 đánh giá của mọi người

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file; 2 màn, 1 endpoint đọc mới, 1 endpoint ghi app đã gọi, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-184-danh-gia-dia-diem (3/3)
**Dependencies**: TASK-184 (blocks) — kho dữ liệu đánh giá, khối tổng điểm, hàng sao, thời gian viết, khối "Đánh giá của bạn", màn viết · TASK-185 (file) — cùng sửa `place_detail_screen.dart`; làm sau khi 185 vào `main` · TASK-112 (blocks, đã vào `main`) — tấm lý do báo cáo, chặn (`hideRevision` có từ TASK-089) · `community-api.md` v0.2 §2.4, §2.11, §3.10 (contract, đã ký; `registry.md` ghi `impl`, staging có route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-186` (30/12), tính với phiếu chưa vào `main`: mười ba file đánh giá của TASK-184 (`lib/features/place/domain/place_review.dart`, `lib/features/place/data/dto/place_review_dto.dart`, `lib/features/place/data/dto/place_review_dto.freezed.dart`, `lib/features/place/data/dto/place_review_dto.g.dart`, `lib/features/place/data/place_review_api.dart`, `lib/features/place/data/remote_place_review_repository.dart`, `lib/features/place/state/place_review_controller.dart`, `test/support/fake_place_review_repository.dart`, `test/features/place/data/remote_place_review_repository_test.dart`, `test/staging/place_review_staging_test.dart`, `lib/features/place/presentation/widgets/place_review_section.dart`, `test/features/place/state/place_review_controller_test.dart`, `test/features/place/presentation/place_review_test.dart`) với TASK-184; `lib/features/place/presentation/place_detail_screen.dart`, `scripts/dashboard/data.mjs` với TASK-184, 185; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 162, 164, 165, 184, 185, 187. Làm sau 184 và 185
**Trạng thái**: Sang duyệt phiếu và D1 ở §11 ngày 30/12/2026; sửa theo D2 (bố cục kiểu Google Maps) cùng ngày. `/task-review` độc lập 30/12/2026: lượt một NEEDS-FIX (sáu điểm, tám góp ý). Sang chốt D3, D4 cùng ngày; đã sửa. Lượt hai NEEDS-FIX còn hai câu (§4 "Thử lại", §6 luật 4), người chấm ghi sửa đúng hai câu này thì đủ PASS; đã sửa theo đúng đề xuất.

## 1. Mục đích & Phạm vi

Người dùng đọc được đánh giá của người khác về một địa điểm: ba cái mới nhất ngay trên trang, xem đủ ở một màn riêng, mở trang người viết và báo cáo người viết khi thấy nội dung xấu.

**Trong phạm vi:**
- Khối "Đánh giá" trên RD-06, dưới khối chấm sao.
- Màn "Đánh giá" của một nơi, tải thêm khi cuộn.
- Ba chấm trên từng đánh giá: xem trang người viết, báo cáo người viết.

**Ngoài phạm vi:**
- Báo cáo riêng một đánh giá: `ReportTargetType` chưa có loại này, phải qua CR (§11 A1).
- Lọc, sắp xếp, thích, trả lời đánh giá, ảnh kèm đánh giá, số bài của người viết: contract chưa có, PRD không yêu cầu.
- Chặn ngay từ đánh giá: người dùng mở trang người viết (RD-08) rồi chặn ở đó.
- Bài check-in tại nơi này (RD-06c).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD (`docs/rd-spec/PRD.md`) | FR-KP-60 (AC-KP-60.1) · FR-KP-71: AC-KP-71.3 (báo cáo) · R-12.1 (chặn nhau) |
| FEATURE-LIST | F-60 (Could, SOW), EU-06 |
| User flow | `docs/rd-spec/USERFLOW.md` UF-11 |
| NFR | NFR-02, NFR-10, NFR-11 |
| ADR | ADR-E07 · ADR-AP-01 (`place`) |
| Design | `afp-design/app/pages/rd-06-chi-tiet-dia-diem.md` (khối "Đánh giá") · export `rd-06-danh-gia@states.png` · mockup bấm thử `spikes/design/rd-06-danh-gia-gg-maps.html` phương án A |
| Contract CONSUME | `afp-ecosystem/api-contracts/community-api.md` v0.2 (signed) §2.4, §2.11, §3.2, §3.7, §3.10, §4 |
| Backend thật | `travel-backend` `origin/main`: `PlaceReviewController.list`, `PlaceReviewQueryService`, `PlaceReviewRepository` (thứ tự `created_at DESC, id DESC`) |
| Consumer | Người dùng cuối (EU) |
| Dashboard | Dòng J46 "Đánh giá của mọi người" |
| Chain | TASK-184 chấm sao · TASK-185 "Có trong {n} lịch trình" · TASK-186 (phiếu này) |

## 3. Yêu cầu chức năng

- **FR-T186-1 — Đọc danh sách.** Mở RD-06 thì gọi `GET …/reviews?limit=20&offset=0` cùng lúc với các phần khác. Khối trên trang và màn "Đánh giá" dùng chung kết quả này. Chi tiết nơi lỗi mà người dùng chạm Thử lại thì đọc lại cả danh sách này.
- **FR-T186-2 — Khối trên trang.** Tiêu đề "Đánh giá" và tối đa ba đánh giá mới nhất của người khác; của mình không lặp lại vì đã ở khối trên. Mỗi đánh giá: ảnh đại diện và tên, ba chấm, dòng dưới là số sao và thời gian viết (TASK-184 §6 luật 9), rồi lời đánh giá; chỉ chấm sao thì không có dòng chữ. Lời dài hơn ba dòng thì cắt và có "Xem thêm", chạm thì hiện hết tại chỗ. Có trên ba đánh giá của người khác thì thêm nút "Xem thêm đánh giá ({n})", n là `pagination.total`.
- **FR-T186-3 — Màn "Đánh giá".** Mở từ nút đó, là một màn riêng: thanh trên có "Đánh giá" và tên nơi; khối tổng điểm; "Đánh giá của bạn" kèm nút sửa nếu đã chấm (mở màn viết của TASK-184); rồi đánh giá của người khác theo thứ tự máy chủ, cùng cách hiện như trên trang. Tổng điểm ở màn này không có tiêu đề "Tổng quan đánh giá". Còn cách cuối danh sách dưới 400dp thì tải trang kế, 20 mục một lần, tới khi hết (§6 luật 3, 4); bỏ mục trùng `id`.
- **FR-T186-4 — Mở trang người viết.** Chạm ảnh hoặc tên thì mở RD-08 (`CommunityNavigator.openPerson`); chạm tên ở "Đánh giá của bạn" thì mở Trang cá nhân. Quay lại thì chỗ đang cuộn còn nguyên, trừ khi vừa chặn hoặc ẩn người đó, hoặc ẩn bài của họ: danh sách đọc lại từ đầu.
- **FR-T186-5 — Báo cáo người viết.** Ba chấm mở tấm "Đánh giá của {tên}" có "Xem trang của {tên}" và "Báo cáo {tên}". Báo cáo dùng tấm lý do có sẵn (`showReportSheet`, tiêu đề `personReportTitle`, câu phụ `personReportSubtitle` có sẵn), gửi `targetType = account`, `targetId` là `author.accountId`. Xong thì báo "Đã gửi báo cáo" nếu màn còn mở; lỗi thì vẫn báo ở màn đang xem dù đã rời màn, như `_report` ở `person_screen.dart`.
- **FR-T186-6 — Giữ danh sách đúng.** Máy chủ nhận xong việc gửi, sửa, xoá hoặc Hoàn tác đánh giá của mình (TASK-184) thì đọc lại danh sách từ trang đầu. Chặn hoặc bỏ chặn một người trong phiên thì đọc lại cả danh sách và điểm chung, vì máy chủ tính lại cả hai theo người xem. Trong lúc đọc lại thì giữ dữ liệu cũ (§6 luật 9).

## 4. Giao diện & Trạng thái

Theo export `rd-06-danh-gia@states.png` (nhóm "phần đánh giá trên trang địa điểm" và "trang tất cả đánh giá"). Token, component lấy theo MASTER (rule 08). Vị trí trên trang: dưới khối chấm sao, trên "Tham quan gần đây".

| Trạng thái | Khối trên trang | Màn "Đánh giá" |
|---|---|---|
| Đang tải lần đầu | Ẩn | Không mở được từ trang |
| Đang đọc lại (gửi, sửa, xoá, Hoàn tác, chặn) | Giữ khối cũ; dòng của người vừa chặn bỏ ngay | Giữ thanh trên, tổng điểm, "Đánh giá của bạn"; vòng xoay ở phần danh sách |
| Đang tải trang sau | Giữ nguyên | Vòng xoay cuối danh sách |
| Rỗng (chưa ai khác đánh giá) | Ẩn | Không mở được từ trang. Đang mở mà đọc lại thấy không còn ai: còn đánh giá của mình thì chỉ hiện khối tổng điểm và khối đó; không còn cái nào thì `StateView` rỗng "Chưa có đánh giá nào." |
| Lỗi ở trang đầu, cả lần đầu và khi đọc lại | Ẩn, trang vẫn mở | Đang mở mà đọc lại lỗi: "Đánh giá của bạn" vẫn giữ, tổng điểm cũng vậy nếu điểm chung đọc được; phần danh sách là câu lỗi và "Thử lại" |
| Mất mạng ở trang đầu | Như trên | Như trên, câu "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." và "Thử lại" |
| Lỗi, mất mạng ở trang sau | Giữ nguyên | Giữ các dòng đã có, "Thử lại" cuối danh sách |
| 1 đến 3 đánh giá của người khác | Hiện hết, không có nút xem thêm đánh giá | Danh sách đủ. Gặp khi đang mở mà số người giảm |
| Chi tiết nơi lỗi hoặc mất mạng | Không có; Thử lại của trang đọc lại cả danh sách này | Không mở được |
| Từ 4 đánh giá của người khác | Ba cái và nút "Xem thêm đánh giá ({n})" | Danh sách đủ |

Khi điểm chung đang thiếu (TASK-184 §6 luật 3):
- Chưa biết đánh giá của mình, vì lần đọc đầu chưa xong hoặc lỗi: màn "Đánh giá" không có tổng điểm và "Đánh giá của bạn"; đánh giá của mình nằm trong danh sách, theo `isMine`, không có ba chấm.
- Đã biết đánh giá của mình, nhưng đọc lại điểm bị lỗi: chỉ ẩn tổng điểm, vẫn có "Đánh giá của bạn".
- "Thử lại" khi đọc trang đầu lỗi thì đọc lại cả danh sách, và điểm chung nếu đang thiếu. "Thử lại" cuối danh sách chỉ gọi lại trang vừa lỗi.

Tấm ba chấm tự dựng trong `place_review_list.dart`, không dùng `CommunitySheet`, `CommunitySheetRow`: export không có câu phụ và mỗi dòng có icon (`AppIcons.navMe`, `AppIcons.flag`), hai widget đó không cho như vậy.

Trợ năng: vùng chạm tên, ba chấm, "Xem thêm", nút xem thêm đánh giá đều ≥ 48dp. Hàng sao đọc "{n} sao". Ba chấm đọc "Tuỳ chọn cho đánh giá của {tên}". Cỡ chữ 130%: chữ xuống dòng, không tràn.

## 5. Giao diện tích hợp & Dữ liệu

**`GET /api/app/v1/community/places/{placeId}/reviews`** (`community-api.md` v0.2 §2.11) · Bearer

| Query | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `limit` | integer | không | 1–50, mặc định 20. App gửi 20 |
| `offset` | integer | không | ≥ 0 |

Response `200`: `{ success, data: Review[], pagination { limit, offset, total } }`, mới trước.

**`Review`** (§3.10):

| Field | Kiểu | Null | Dùng |
|---|---|---|---|
| `id` | UUIDv7 | — | Bỏ trùng |
| `placeId` | UUIDv7 | — | Không dùng |
| `author` | `ProfileSummary` (§3.2) | — | `accountId`, `displayName` (trống thì "Người dùng"), `avatar` |
| `stars` | integer | — | Hàng sao |
| `content` | string | ✔ | `null` thì không có dòng chữ |
| `isMine` | boolean | — | Bỏ khỏi khối trên trang và khỏi danh sách khi đã có "Đánh giá của bạn" |
| `createdAt` | ISO UTC | — | Thời gian viết (TASK-184 §6 luật 9) |
| `updatedAt` | ISO UTC | — | Không dùng |

**`POST /api/app/v1/community/reports`** (§2.4) — app đã gọi từ TASK-112, dùng lại `communityInteractionsProvider.report`, `Idempotency-Key` do phần đó lo.

| Body | Kiểu | Bắt buộc | Giá trị |
|---|---|---|---|
| `targetType` | enum | có | `account` |
| `targetId` | string | có | `author.accountId` |
| `reason` | enum | có | `impersonation` · `offensive` · `spam` · `wrong_place_info` |

Response `201`, hoặc `200` khi đã báo trước đó: `{ reportId, createdAt }`. App không đọc body.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Danh sách nằm trong state của phiên.

## 6. Quy tắc nghiệp vụ & Biên

1. Máy chủ đã bỏ đánh giá của người chặn nhau (R-12.1); `total` cũng đã trừ.
2. `total` và điểm chung tính cả đánh giá của mình, nên màn "Đánh giá" luôn có đánh giá của mình để số khớp.
3. `offset` tính theo máy chủ (0, 20, 40…), không theo số dòng còn lại sau khi bỏ trùng. Hết khi `offset` vừa gọi cộng 20 bằng hoặc lớn hơn `total`, hoặc trang trả về rỗng; không so số dòng đang hiện với `total`.
4. Mỗi lúc chỉ một lượt tải trang sau. Đang đọc lại từ đầu thì không tải trang sau: lúc đó phần danh sách là vòng xoay, nội dung ngắn lại nên mẫu bên dưới sẽ tưởng là đã gần cuối. Danh sách đọc lại từ đầu thì bỏ kết quả của lượt đang chạy; đọc lại nhiều lần thì chỉ nhận lần mới nhất. Trang sau lỗi thì cuộn không tự gọi lại, chờ chạm "Thử lại" (rule 04). Danh sách ngắn, không cuộn được, mà còn trang sau thì tải tiếp ngay, tới khi đủ dài hoặc hết. Theo mẫu `_tripGrid` ở `lib/features/profile/presentation/saved_screen.dart` (nghe cả `ScrollNotification` và `ScrollMetricsNotification`) và `SavedTripsController`, thêm điều kiện dừng khi trang rỗng vì mẫu chưa có.
5. Một mục sai hình dạng thì bỏ riêng mục đó, danh sách vẫn hiện. Thiếu `pagination` thì cả trang là lỗi.
6. Báo cáo xong thì đánh giá vẫn hiện: máy chủ chỉ ẩn bình luận đã báo cáo, không ẩn đánh giá.
7. Đổi tài khoản thì bỏ kết quả cũ (`communitySessionProvider`) và ẩn khối ngay, không giữ dữ liệu cũ như luật 9.
8. Không ghi log lời đánh giá, tên người viết, URL ảnh đại diện.
9. Đọc lại thì giữ dữ liệu cũ tới khi có kết quả, để không nhấp nháy: khối trên trang giữ nguyên, màn "Đánh giá" giữ tổng điểm và "Đánh giá của bạn". Riêng người vừa chặn thì bỏ dòng ngay, theo `communityInteractionsProvider`. Chặn mà máy chủ báo lỗi thì dòng đó hiện lại. Đọc lại lỗi thì theo §4.
10. Việc chặn chỉ đọc lại khi `hideRevision` đổi, tức là sau khi máy chủ xác nhận. Không đọc lại theo danh sách `blocked`, vì danh sách đó đổi trước khi máy chủ ghi xong, đọc sớm sẽ nhận về cả người vừa chặn. `hideRevision` cũng tăng khi ẩn bài, ẩn người; đọc lại thừa một lần là chấp nhận được.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Nơi không có hoặc đã ngừng dùng | `COMMUNITY_PLACE_NOT_FOUND` (404) | "Không tìm thấy địa điểm." · "Place not found." | Trang: ẩn khối. Màn "Đánh giá": câu của máy chủ và "Thử lại", dùng `StateView.empty` như `_failure` ở `place_detail_screen.dart` vì `StateView.failure` không hiện câu máy chủ |
| Người bị báo cáo không còn | `COMMUNITY_REPORT_TARGET_NOT_FOUND` (404) | "Không tìm thấy nội dung cần báo cáo." · "Reported content not found." | Snackbar `messageVi` |
| Tự báo cáo mình | `COMMUNITY_REPORT_SELF` (422) | "Bạn không thể báo cáo chính mình." · "You cannot report yourself." | Không xảy ra vì đánh giá của mình không có ba chấm; có thì snackbar `messageVi` |
| Gửi báo cáo trùng khoá | `COMMON_IDEMPOTENCY_*` | theo máy chủ | Snackbar `communityFailureText` |
| Tham số sai | `COMMON_VALIDATION_FAILED` (422) | theo máy chủ | Như lỗi máy chủ |
| Chưa đăng ký, phiên hết | `ACCOUNT_NOT_REGISTERED` (403) · `AUTH_*` (401) | theo máy chủ | Như lỗi máy chủ |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Danh sách: theo §4. Báo cáo: snackbar `communityFailureText` |

## 8. NFR liên quan

- NFR-02: §6 luật 8.
- NFR-10: đủ trạng thái ở §4.
- NFR-11: vùng chạm ≥ 48dp, cỡ chữ 130%, nhãn cho trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T186-1** — WHEN mở RD-06 của nơi có đánh giá của người khác, THE SYSTEM SHALL hiện tối đa ba đánh giá mới nhất của họ, gồm tên, số sao, thời gian viết và lời nếu có.
- **AC-T186-2** — WHEN có trên ba đánh giá của người khác, THE SYSTEM SHALL hiện "Xem thêm đánh giá ({n})" và mở màn "Đánh giá" với danh sách đủ khi chạm.
- **AC-T186-3** — IF chưa có ai khác đánh giá, hoặc đọc trang đầu gặp lỗi, THEN THE SYSTEM SHALL ẩn khối "Đánh giá" và các phần khác của trang vẫn hiện.
- **AC-T186-4** — WHEN còn cách cuối màn "Đánh giá" dưới 400dp mà chưa hết đánh giá, THE SYSTEM SHALL tải trang kế; lỗi thì giữ các dòng đã có, hiện "Thử lại" và không tự gọi lại khi người dùng cuộn.
- **AC-T186-5** — WHEN chọn một lý do ở "Báo cáo {tên}", THE SYSTEM SHALL gửi báo cáo người viết và báo "Đã gửi báo cáo" nếu màn còn mở (AC-KP-71.3).
- **AC-T186-6** — WHEN máy chủ nhận xong việc gửi, sửa, xoá hoặc Hoàn tác đánh giá của mình, THE SYSTEM SHALL đọc lại danh sách để số lượt khớp với máy chủ.
- **AC-T186-7** — WHEN vừa chặn một người viết trong phiên, THE SYSTEM SHALL không còn hiện đánh giá của người đó (R-12.1).
- **AC-T186-8** — WHEN chạm "Xem thêm" ở một lời đánh giá dài, THE SYSTEM SHALL hiện hết lời đó tại chỗ.
- **AC-T186-9** — WHILE đang đọc lại, THE SYSTEM SHALL giữ khối trên trang, và ở màn "Đánh giá" giữ tổng điểm và "Đánh giá của bạn".
- **AC-T186-10** — WHEN chạm Thử lại sau khi chi tiết nơi lỗi, THE SYSTEM SHALL đọc lại cả danh sách đánh giá.

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T186-1 | data | Trang đầu có 2 mục, một mục `content: null` | Gọi `GET community/places/p1/reviews?limit=20&offset=0`; đủ 2 mục, `total` 2, lời `null` |
| TC-T186-2 | data | Một mục thiếu `stars`, một mục đúng | Giữ mục đúng, không ném lỗi |
| TC-T186-3 | state | `total: 25`; trang 1 có 20, trang 2 có 5 và trùng 1 `id`; gọi tải tiếp thêm lần nữa | `offset` 0 rồi 20; 24 dòng; không gọi `offset=40` |
| TC-T186-4 | state | Gọi tải tiếp hai lần liền | Một lời gọi trang 2 |
| TC-T186-5 | state | Đang tải trang 2 thì danh sách đọc lại từ đầu | Kết quả trang 2 cũ bị bỏ |
| TC-T186-6 | widget | Thu Hà 5 sao, Quốc Huy 4 sao, mình 4 sao; `total: 3` | Khối "Đánh giá" có Thu Hà, Quốc Huy, không có của mình; không có "Xem thêm đánh giá" |
| TC-T186-7 | widget | Sáu người khác, `total: 18` | Ba dòng đầu và "Xem thêm đánh giá (18)" |
| TC-T186-8 | widget | `createdAt: 2026-12-28T03:00:00Z`, giờ hiện tại `2026-12-30T04:00:00Z` | "2 ngày trước" |
| TC-T186-9 | widget | Danh sách rỗng; ca khác: chỉ có đánh giá của mình; ca khác: lỗi mạng; ca khác: đang tải | Không có tiêu đề "Đánh giá" và nút xem thêm; tên nơi, bảng thông tin vẫn hiện |
| TC-T186-10 | widget | Chạm "Xem thêm đánh giá (18)"; điểm chung 4.3, mình đã chấm | Màn "Đánh giá" có tên nơi, "4.3", "18 đánh giá", "Đánh giá của bạn" đúng một lần, không có ba chấm ở đó; không gọi lại trang đầu |
| TC-T186-11 | widget | Lời dài hơn ba dòng | Cắt ba dòng và có "Xem thêm"; chạm thì hiện hết, nút mất. Lời ngắn không có nút |
| TC-T186-12 | widget | Ở màn "Đánh giá", `total: 25`, trang 2 mất mạng; cuộn lên xuống thêm; rồi "Thử lại" thành công | Giữ các dòng đã có và "Thử lại"; cuộn thêm không có lời gọi mới; sau Thử lại đủ 25 |
| TC-T186-13 | widget | Chạm tên Quốc Huy; chạm tên ở "Đánh giá của bạn" | `openPerson` nhận đúng `accountId`; của mình gọi với `isMe: true` |
| TC-T186-14 | widget | Ba chấm của Quốc Huy, "Báo cáo Quốc Huy", "Quảng cáo, làm phiền" | Gửi `account`, đúng `accountId`, `spam`; snackbar "Đã gửi báo cáo"; dòng vẫn còn |
| TC-T186-15 | widget | Báo cáo gặp `OfflineFailure` | Snackbar mất mạng |
| TC-T186-16 | widget | Lần lượt gửi, xoá, Hoàn tác thành công (TASK-184) | Mỗi việc đọc lại `reviews` với `offset=0`; trong lúc chờ khối "Đánh giá" vẫn còn |
| TC-T186-17 | widget | Chặn Quốc Huy trong phiên, máy chủ trả danh sách không còn người này | Dòng Quốc Huy mất ngay; chỉ sau khi máy chủ nhận chặn mới đọc lại danh sách và `review-summary`, mỗi thứ một lần |
| TC-T186-18 | widget | Cỡ chữ 130%, cả trang địa điểm và màn "Đánh giá" | `tester.takeException()` là `null`; ba chấm rộng ít nhất 48dp |
| TC-T186-19 | staging | Tài khoản thử, một nơi thật. Đã có đánh giá của tài khoản này thì nhớ lại và xoá trước. Chấm 4 sao, đọc danh sách, xoá, đọc lại | Trang đầu có một mục `isMine: true`, 4 sao; xoá xong không còn. Cuối ca gửi lại đánh giá đã nhớ, nếu có |
| TC-T186-20 | widget | `total: 25`; ở màn "Đánh giá" chạm nút sửa, đổi 5 sao, "Lưu"; lần đọc lại chưa trả | Về màn "Đánh giá", "Đánh giá của bạn" có 5 sao, tổng điểm cũ còn, vòng xoay ở phần danh sách; trong lúc chờ không gọi `offset=20`; có kết quả thì danh sách hiện lại |
| TC-T186-21 | state | `total: 45`; trang 2 trả về rỗng | Coi là hết, không gọi `offset=40` |
| TC-T186-22 | widget | Màn 400×2400, `total: 25`, mỗi đánh giá chỉ có sao: mở màn "Đánh giá", không cuộn | Tự gọi `offset=20` đúng một lần; đủ 25 |
| TC-T186-23 | state | Đổi `communitySessionProvider` trong lúc đang tải | Kết quả cũ không ghi vào, không còn dữ liệu cũ; đọc lại từ `offset=0` |
| TC-T186-24 | widget | Đang ở màn "Đánh giá", đọc lại: ca đầu lỗi mạng rồi "Thử lại" thành công; ca sau về rỗng, mình cũng chưa chấm | Ca đầu: tổng điểm còn, phần danh sách có câu mất mạng và "Thử lại", rồi hiện lại. Ca sau: "Chưa có đánh giá nào." |
| TC-T186-25 | widget | Điểm chung: ca đầu lỗi từ lúc mở trang; ca sau lỗi khi đọc lại sau lúc mình vừa chấm | Ca đầu: đánh giá của mình nằm trong danh sách, không có ba chấm. Ca sau: có "Đánh giá của bạn", không có tổng điểm |
| TC-T186-26 | widget | Chi tiết nơi lỗi, chạm Thử lại thành công | Đọc lại `reviews`; khối "Đánh giá" hiện |
| TC-T186-27 | widget | Ở màn "Đánh giá", đọc lại trả `404 COMMUNITY_PLACE_NOT_FOUND` | "Không tìm thấy địa điểm." và "Thử lại" |
| TC-T186-28 | widget | Chặn Quốc Huy nhưng máy chủ báo lỗi | Dòng Quốc Huy hiện lại; không đọc lại danh sách |

SP: SP-49 (đã có trong `TEST_PLAN.md`).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:**
- **D1 — Điều kiện mở trên Google Play.** Mở ở cả ba bản như bình luận. `community-api` §1.3 yêu cầu có hàng chờ báo cáo và người xử lý trước khi mở bình luận; mục đó không nhắc đánh giá, nhưng đánh giá cũng là chữ người dùng viết cho người khác đọc. Vì vậy đánh giá nằm chung blocker B-21: chưa lên track Google Play nào tới khi B-21 đóng.
- **D2** — Bố cục kiểu Google Maps, phương án A của mockup `spikes/design/rd-06-danh-gia-gg-maps.html`, thay mockup duyệt trước đó cùng ngày. Ba chấm báo cáo người viết giữ nguyên. Không làm biểu đồ số sao và sắp xếp (phương án B) vì cần đổi contract.
- **D3** — Khối "Đánh giá" trên trang giữ nguyên trong lúc đọc lại; người vừa chặn thì bỏ dòng ngay (§6 luật 9).
- **D4** — Màn "Đánh giá" giữ tổng điểm và "Đánh giá của bạn" trong lúc đọc lại, vòng xoay chỉ ở phần danh sách (§4).

**Câu hỏi mở:** không có.

**Giả định:**
- **A1** — Báo cáo gửi về người viết, không chỉ ra đánh giá nào, vì `ReportTargetType` chỉ có `account`, `post`, `comment`. Người quản trị phải tự tìm đánh giá bị báo. Muốn chỉ đúng đánh giá thì cần CR thêm `review` vào §3.7.
- **A2** — Sửa đánh giá không đưa nó lên đầu: Backend sắp theo ngày viết lần đầu. App hiện `createdAt` nên thời gian và thứ tự khớp nhau.
- **A3** — Câu "Chưa có đánh giá nào." không có trong mockup. Chỉ gặp khi đang mở màn "Đánh giá" mà người viết duy nhất bị chặn hoặc xoá đánh giá.

**Cần người làm phát hành biết:** từ phiếu này lời đánh giá hiện cho người khác xem. Data safety phải khai nội dung người dùng tạo được chia sẻ trong app (TASK-184 §11).

## 12. Files to Create/Modify

Journal ở `docs/progress/journal/` là sổ ghi, không tính vào số file. Trạng thái chặn cần các cổng feed, people, safety: test gắn `communityOverrides` có sẵn trong `test/support`. Ba test RD-06 cũ đã được TASK-184, 185 gắn đủ nên không phải sửa.

- `lib/features/place/domain/place_review.dart` — sửa (thêm mục danh sách, hàm đọc trang)
- `lib/features/place/data/dto/place_review_dto.dart` — sửa (thêm `id`, `isMine`)
- `lib/features/place/data/dto/place_review_dto.freezed.dart` — sửa (sinh)
- `lib/features/place/data/dto/place_review_dto.g.dart` — sửa (sinh)
- `lib/features/place/data/place_review_api.dart` — sửa
- `lib/features/place/data/remote_place_review_repository.dart` — sửa
- `lib/features/place/state/place_review_controller.dart` — sửa (đọc lại điểm chung khi chặn, báo danh sách đọc lại)
- `lib/features/place/state/place_review_list_controller.dart` — tạo mới
- `lib/features/place/presentation/widgets/place_review_section.dart` — sửa (chạm tên mình mở Trang cá nhân, tổng điểm không tiêu đề)
- `lib/features/place/presentation/widgets/place_review_list.dart` — tạo mới (khối trên trang, dòng đánh giá, ba chấm)
- `lib/features/place/presentation/place_reviews_screen.dart` — tạo mới
- `lib/features/place/presentation/place_detail_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/support/fake_place_review_repository.dart` — sửa (mặc định danh sách rỗng)
- `test/features/place/data/remote_place_review_repository_test.dart` — sửa
- `test/features/place/state/place_review_controller_test.dart` — sửa (gắn `communityOverrides`)
- `test/features/place/presentation/place_review_test.dart` — sửa (gắn `communityOverrides`)
- `test/features/place/state/place_review_list_controller_test.dart` — tạo mới
- `test/features/place/presentation/place_review_list_test.dart` — tạo mới
- `test/staging/place_review_staging_test.dart` — sửa
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
