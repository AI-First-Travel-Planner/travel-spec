# TASK-186: RD-06 đánh giá của mọi người

**Complexity**: M (công ~6h; quy trình cỡ L theo rule 11 vì vượt 12 file; 2 màn, 1 endpoint đọc mới, 1 endpoint ghi app đã gọi, không chạm contract, không thêm package) · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-184-danh-gia-dia-diem (3/3)
**Dependencies**: TASK-184 (blocks) — kho dữ liệu đánh giá, khối tổng điểm, hàng sao, thời gian viết, khối "Đánh giá của bạn", màn viết · TASK-185 (file) — cùng sửa `place_detail_screen.dart`; làm sau khi 185 vào `main` · TASK-112 (blocks, đã vào `main`) — tấm lý do báo cáo, chặn · `community-api.md` v0.2 §2.4, §2.11, §3.10 (contract, đã ký; `registry.md` ghi `impl`, staging có route)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-186` (30/12), tính với phiếu chưa vào `main`: mười file đánh giá của TASK-184 (`lib/features/place/domain/place_review.dart`, `lib/features/place/data/dto/place_review_dto.dart` và hai file sinh, `lib/features/place/data/place_review_api.dart`, `lib/features/place/data/remote_place_review_repository.dart`, `lib/features/place/state/place_review_controller.dart`, `test/support/fake_place_review_repository.dart`, `test/features/place/data/remote_place_review_repository_test.dart`, `test/staging/place_review_staging_test.dart`) với TASK-184; `lib/features/place/presentation/place_detail_screen.dart`, `scripts/dashboard/data.mjs` với TASK-184, 185; `lib/core/l10n/arb/app_vi.arb`, `lib/core/l10n/gen/app_localizations.dart`, `lib/core/l10n/gen/app_localizations_vi.dart` với TASK-035, 036, 037, 038, 039, 043, 044, 094, 107, 162, 164, 165, 184, 185. Làm sau 184 và 185
**Trạng thái**: Sang duyệt phiếu và D1 ở §11 ngày 30/12/2026; sửa theo D2 (bố cục kiểu Google Maps) cùng ngày. `/task-review`: tự chấm lúc viết phiếu, không có lỗi chặn; cần một lượt `/task-review` độc lập PASS trước khi code.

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

- **FR-T186-1 — Đọc danh sách.** Mở RD-06 thì gọi `GET …/reviews?limit=20&offset=0` cùng lúc với các phần khác. Khối trên trang và màn "Đánh giá" dùng chung kết quả này.
- **FR-T186-2 — Khối trên trang.** Tiêu đề "Đánh giá" và tối đa ba đánh giá mới nhất của người khác; của mình không lặp lại vì đã ở khối trên. Mỗi đánh giá: ảnh đại diện và tên, ba chấm, dòng dưới là số sao và thời gian viết (TASK-184 §6 luật 9), rồi lời đánh giá; chỉ chấm sao thì không có dòng chữ. Lời dài hơn ba dòng thì cắt và có "Xem thêm", chạm thì hiện hết tại chỗ. Có trên ba đánh giá của người khác thì thêm nút "Xem thêm đánh giá ({n})", n là `pagination.total`.
- **FR-T186-3 — Màn "Đánh giá".** Mở từ nút đó, là một màn riêng: thanh trên có "Đánh giá" và tên nơi; khối tổng điểm; "Đánh giá của bạn" kèm nút sửa nếu đã chấm (mở màn viết của TASK-184); rồi đánh giá của người khác theo thứ tự máy chủ, cùng cách hiện như trên trang. Cuộn gần cuối thì tải trang kế, 20 mục một lần, tới khi đủ `total`; bỏ mục trùng `id`.
- **FR-T186-4 — Mở trang người viết.** Chạm ảnh hoặc tên thì mở RD-08 (`CommunityNavigator.openPerson`); chạm tên ở "Đánh giá của bạn" thì mở Trang cá nhân. Quay lại thì chỗ đang cuộn còn nguyên.
- **FR-T186-5 — Báo cáo người viết.** Ba chấm mở tấm "Đánh giá của {tên}" có "Xem trang của {tên}" và "Báo cáo {tên}". Báo cáo dùng tấm lý do có sẵn (`showReportSheet`), gửi `targetType = account`, `targetId` là `author.accountId`. Xong thì báo "Đã gửi báo cáo".
- **FR-T186-6 — Giữ danh sách đúng.** Gửi, sửa, xoá hoặc Hoàn tác đánh giá của mình (TASK-184) thì đọc lại danh sách từ trang đầu. Chặn hoặc bỏ chặn một người trong phiên thì đọc lại cả danh sách và điểm chung, vì máy chủ tính lại cả hai theo người xem.

## 4. Giao diện & Trạng thái

Theo export `rd-06-danh-gia@states.png` (nhóm "phần đánh giá trên trang địa điểm" và "trang tất cả đánh giá"). Token, component lấy theo MASTER (rule 08). Vị trí trên trang: dưới khối chấm sao, trên "Tham quan gần đây".

| Trạng thái | Khối trên trang | Màn "Đánh giá" |
|---|---|---|
| Đang tải | Ẩn | Đang đọc lại từ đầu: vòng xoay giữa màn, giữ thanh trên. Tải trang sau: vòng xoay cuối danh sách |
| Rỗng (chưa ai khác đánh giá) | Ẩn | Không mở được từ trang. Đang mở mà đọc lại thấy không còn ai: còn đánh giá của mình thì chỉ hiện khối tổng điểm và khối đó; không còn cái nào thì `StateView` rỗng "Chưa có đánh giá nào." |
| Lỗi ở trang đầu | Ẩn, trang vẫn mở | Đang mở mà đọc lại lỗi: câu lỗi và "Thử lại" |
| Mất mạng ở trang đầu | Như trên | "Không có kết nối mạng. Kiểm tra kết nối rồi thử lại." và "Thử lại" |
| Lỗi, mất mạng ở trang sau | Giữ nguyên | Giữ các dòng đã có, "Thử lại" cuối danh sách |
| 1 đến 3 đánh giá của người khác | Hiện hết, không có nút xem thêm đánh giá | — |
| Từ 4 đánh giá của người khác | Ba cái và nút "Xem thêm đánh giá ({n})" | Danh sách đủ |

Điểm chung chưa đọc được thì màn "Đánh giá" không có khối tổng điểm và "Đánh giá của bạn"; khi đó đánh giá của mình nằm trong danh sách, theo `isMine`, không có ba chấm.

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
3. `offset` tính theo máy chủ (0, 20, 40…), không theo số dòng còn lại sau khi bỏ trùng.
4. Mỗi lúc chỉ một lượt tải trang sau. Danh sách đọc lại từ đầu thì bỏ kết quả của lượt đang chạy.
5. Một mục sai hình dạng thì bỏ riêng mục đó, danh sách vẫn hiện.
6. Báo cáo xong thì đánh giá vẫn hiện: máy chủ chỉ ẩn bình luận đã báo cáo, không ẩn đánh giá.
7. Đổi tài khoản thì bỏ kết quả cũ (`communitySessionProvider`).
8. Không ghi log lời đánh giá, tên người viết, URL ảnh đại diện.

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) | messageVi · messageEn | UX |
|---|---|---|---|
| Nơi không có hoặc đã ngừng dùng | `COMMUNITY_PLACE_NOT_FOUND` (404) | "Không tìm thấy địa điểm." · "Place not found." | Trang: ẩn khối. Màn "Đánh giá": câu của máy chủ và "Thử lại" |
| Người bị báo cáo không còn | `COMMUNITY_REPORT_TARGET_NOT_FOUND` (404) | "Không tìm thấy nội dung cần báo cáo." · "Reported content not found." | Snackbar `messageVi` |
| Tự báo cáo mình | `COMMUNITY_REPORT_SELF` (422) | "Bạn không thể báo cáo chính mình." · "You cannot report yourself." | Không xảy ra vì đánh giá của mình không có ba chấm; có thì snackbar `messageVi` |
| Tham số sai | `COMMON_VALIDATION_FAILED` (422) | theo máy chủ | Như lỗi máy chủ |
| Chưa đăng ký, phiên hết | `ACCOUNT_NOT_REGISTERED` (403) · `AUTH_*` (401) | theo máy chủ | Xử lý chung của `ApiClient` |
| Mất mạng, lỗi máy chủ | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | — | Danh sách: theo §4. Báo cáo: snackbar `communityFailureText` |

## 8. NFR liên quan

- NFR-02: §6 luật 8.
- NFR-10: đủ trạng thái ở §4.
- NFR-11: vùng chạm ≥ 48dp, cỡ chữ 130%, nhãn cho trình đọc màn hình.

## 9. Acceptance Criteria (EARS)

- **AC-T186-1** — WHEN mở RD-06 của nơi có đánh giá của người khác, THE SYSTEM SHALL hiện tối đa ba đánh giá mới nhất của họ, gồm tên, số sao, thời gian viết và lời nếu có.
- **AC-T186-2** — WHEN có trên ba đánh giá của người khác, THE SYSTEM SHALL hiện "Xem thêm đánh giá ({n})" và mở màn "Đánh giá" với danh sách đủ khi chạm.
- **AC-T186-3** — IF chưa có ai khác đánh giá, hoặc đọc trang đầu gặp lỗi, THEN THE SYSTEM SHALL ẩn khối "Đánh giá" và các phần khác của trang vẫn hiện.
- **AC-T186-4** — WHEN cuộn gần cuối màn "Đánh giá" mà còn đánh giá, THE SYSTEM SHALL tải trang kế; lỗi thì giữ các dòng đã có và hiện "Thử lại".
- **AC-T186-5** — WHEN chọn một lý do ở "Báo cáo {tên}", THE SYSTEM SHALL gửi báo cáo người viết và báo "Đã gửi báo cáo" (AC-KP-71.3).
- **AC-T186-6** — WHEN đánh giá của mình vừa gửi, sửa hoặc xoá, THE SYSTEM SHALL đọc lại danh sách để số lượt khớp với máy chủ.
- **AC-T186-8** — WHEN chạm "Xem thêm" ở một lời đánh giá dài, THE SYSTEM SHALL hiện hết lời đó tại chỗ.
- **AC-T186-7** — WHEN vừa chặn một người viết trong phiên, THE SYSTEM SHALL không còn hiện đánh giá của người đó (R-12.1).

## 10. Test Cases

| Mã | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-T186-1 | data | Trang đầu có 2 mục, một mục `content: null` | Gọi `GET community/places/p1/reviews?limit=20&offset=0`; đủ 2 mục, `total` 2, lời `null` |
| TC-T186-2 | data | Một mục thiếu `stars`, một mục đúng | Giữ mục đúng, không ném lỗi |
| TC-T186-3 | state | `total: 25`; trang 1 có 20, trang 2 có 5 và trùng 1 `id` | `offset` 0 rồi 20; 24 dòng; không gọi thêm |
| TC-T186-4 | state | Gọi tải tiếp hai lần liền | Một lời gọi trang 2 |
| TC-T186-5 | state | Đang tải trang 2 thì danh sách đọc lại từ đầu | Kết quả trang 2 cũ bị bỏ |
| TC-T186-6 | widget | Thu Hà 5 sao, Quốc Huy 4 sao, mình 4 sao; `total: 3` | Khối "Đánh giá" có Thu Hà, Quốc Huy, không có của mình; không có "Xem thêm đánh giá" |
| TC-T186-7 | widget | Sáu người khác, `total: 18` | Ba dòng đầu và "Xem thêm đánh giá (18)" |
| TC-T186-8 | widget | `createdAt: 2026-12-28T03:00:00Z`, giờ hiện tại `2026-12-30T04:00:00Z` | "2 ngày trước" |
| TC-T186-9 | widget | Danh sách rỗng; ca khác: chỉ có đánh giá của mình; ca khác: lỗi mạng; ca khác: đang tải | Không có tiêu đề "Đánh giá" và nút xem thêm; tên nơi, bảng thông tin vẫn hiện |
| TC-T186-10 | widget | Chạm "Xem thêm đánh giá (18)"; điểm chung 4.3, mình đã chấm | Màn "Đánh giá" có tên nơi, "4.3", "18 đánh giá", "Đánh giá của bạn" đúng một lần, không có ba chấm ở đó; không gọi lại trang đầu |
| TC-T186-11 | widget | Lời dài hơn ba dòng | Cắt ba dòng và có "Xem thêm"; chạm thì hiện hết, nút mất. Lời ngắn không có nút |
| TC-T186-12 | widget | Ở màn "Đánh giá", trang 2 mất mạng rồi "Thử lại" thành công | Giữ 20 dòng và có "Thử lại"; sau đó đủ dòng |
| TC-T186-13 | widget | Chạm tên Quốc Huy; chạm tên ở "Đánh giá của bạn" | `openPerson` nhận đúng `accountId`; của mình gọi với `isMe: true` |
| TC-T186-14 | widget | Ba chấm của Quốc Huy, "Báo cáo Quốc Huy", "Quảng cáo, làm phiền" | Gửi `account`, đúng `accountId`, `spam`; snackbar "Đã gửi báo cáo"; dòng vẫn còn |
| TC-T186-15 | widget | Báo cáo gặp `OfflineFailure` | Snackbar mất mạng |
| TC-T186-16 | widget | Chấm sao thành công (TASK-184) | Đọc lại `reviews` với `offset=0` |
| TC-T186-17 | widget | Chặn Quốc Huy trong phiên, máy chủ trả danh sách không còn người này | Đọc lại danh sách và `review-summary`; không còn dòng Quốc Huy |
| TC-T186-18 | widget | Cỡ chữ 130%, cả trang địa điểm và màn "Đánh giá" | `tester.takeException()` là `null`; ba chấm rộng ít nhất 48dp |
| TC-T186-20 | widget | Ở màn "Đánh giá" chạm nút sửa, đổi 5 sao, "Lưu" | Về màn "Đánh giá", khối của mình có 5 sao, đọc lại danh sách |
| TC-T186-19 | staging | Tài khoản thử, một nơi thật: chấm 4 sao, đọc danh sách, xoá | Có một mục `isMine: true`, 4 sao; xoá xong không còn. Nơi đó đã có đánh giá của tài khoản thử thì gửi lại đánh giá cũ ở cuối ca |

SP: SP-49 (thêm vào `TEST_PLAN.md` cùng phiếu).

## 11. Giả định & Câu hỏi mở

**Sang chốt 30/12/2026:**
- **D1 — Điều kiện mở trên Google Play.** Mở ở cả ba bản như bình luận. `community-api` §1.3 yêu cầu có hàng chờ báo cáo và người xử lý trước khi mở bình luận; mục đó không nhắc đánh giá, nhưng đánh giá cũng là chữ người dùng viết cho người khác đọc. Vì vậy đánh giá nằm chung blocker B-21: chưa lên track Google Play nào tới khi B-21 đóng.
- **D2** — Bố cục kiểu Google Maps, phương án A của mockup `spikes/design/rd-06-danh-gia-gg-maps.html`, thay mockup duyệt trước đó cùng ngày. Ba chấm báo cáo người viết giữ nguyên. Không làm biểu đồ số sao và sắp xếp (phương án B) vì cần đổi contract.

**Câu hỏi mở:** không có.

**Giả định:**
- **A1** — Báo cáo gửi về người viết, không chỉ ra đánh giá nào, vì `ReportTargetType` chỉ có `account`, `post`, `comment`. Người quản trị phải tự tìm đánh giá bị báo. Muốn chỉ đúng đánh giá thì cần CR thêm `review` vào §3.7.
- **A2** — Sửa đánh giá không đưa nó lên đầu: Backend sắp theo ngày viết lần đầu. App hiện `createdAt` nên thời gian và thứ tự khớp nhau.
- **A3** — Câu "Chưa có đánh giá nào." không có trong mockup. Chỉ gặp khi đang mở màn "Đánh giá" mà người viết duy nhất bị chặn hoặc xoá đánh giá.

## 12. Files to Create/Modify

- `lib/features/place/domain/place_review.dart` — sửa (thêm mục danh sách, hàm đọc trang)
- `lib/features/place/data/dto/place_review_dto.dart` — sửa (thêm `id`, `isMine`, `createdAt`)
- `lib/features/place/data/dto/place_review_dto.freezed.dart` — sửa (sinh)
- `lib/features/place/data/dto/place_review_dto.g.dart` — sửa (sinh)
- `lib/features/place/data/place_review_api.dart` — sửa
- `lib/features/place/data/remote_place_review_repository.dart` — sửa
- `lib/features/place/state/place_review_controller.dart` — sửa (đọc lại điểm chung khi chặn, báo danh sách đọc lại)
- `lib/features/place/state/place_review_list_controller.dart` — tạo mới
- `lib/features/place/presentation/widgets/place_review_list.dart` — tạo mới (khối trên trang, dòng đánh giá, ba chấm)
- `lib/features/place/presentation/place_reviews_screen.dart` — tạo mới
- `lib/features/place/presentation/place_detail_screen.dart` — sửa
- `lib/core/l10n/arb/app_vi.arb` — sửa
- `lib/core/l10n/gen/app_localizations.dart` — sửa
- `lib/core/l10n/gen/app_localizations_vi.dart` — sửa
- `test/support/fake_place_review_repository.dart` — sửa (mặc định danh sách rỗng)
- `test/features/place/data/remote_place_review_repository_test.dart` — sửa
- `test/features/place/state/place_review_list_controller_test.dart` — tạo mới
- `test/features/place/presentation/place_review_list_test.dart` — tạo mới
- `test/staging/place_review_staging_test.dart` — sửa
- `scripts/dashboard/data.mjs` — sửa (rule 13)
- `docs/progress/CHECKLIST-TINH-NANG.md` — sửa (rule 13)
