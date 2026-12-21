# TASK-019: RD-11 — Danh sách và xoá chuyến đi đọc từ backend staging

**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none — TASK-020 (tạo chuyến) là phiếu kế tiếp, chưa viết; khi viết sẽ đặt `CH-019-noi-trip` cho cả hai phiếu
**Dependencies**: TASK-004 (file, đã xong) — sửa lại các file `core/shared/trip_list/**` và `trips_screen.dart` do TASK-004 tạo · TASK-018 (file) — cùng sửa `lib/features/trips/presentation/trips_screen.dart`; làm TASK-018 trước, TASK-019 sau · TASK-012 (file) — cùng sửa `trips_screen.dart` (dải nhắc email); phần này TASK-018 mang sang nên đi cùng thứ tự đó · `trip-api.md` v0.2 (contract, đã ký, backend `44a1f89` có đủ 3 endpoint) — viết `Remote…` bằng cách dựng `ApiClient` giả như `remote_auth_repository_test.dart`
**Parallel**: no — `task-collision.sh "Must còn lại" TASK-019` ra 7 file trùng: `trips_screen.dart` với TASK-004, TASK-012, TASK-018; 6 file còn lại (`core/shared/trip_list/**`, `data_overrides.dart`, 2 test) chỉ trùng TASK-004 (đã xong, không còn tranh). Làm tuần tự với TASK-018 và TASK-012, không chạy song song.
**Trạng thái**: Task-review PASS (lần 2, 21/12, sau khi sửa 5 điểm lần 1 và 2 chỗ chữ lần 2). Sang chốt 21/12 ba điểm ở §11 (Q1–Q3) theo đề xuất. Sang duyệt A1–A5 ở §11 (21/12), gồm A3: kỳ vọng "dev đọc fixture" của hai test ở `data_overrides` là Type B, sửa theo Q3. Đã duyệt, đủ điều kiện `/implement-task`.

## 1. Mục đích & Phạm vi

Màn RD-11 "Chuyến đi của tôi" và thẻ chuyến ở RD-01 hiện đọc fixture (bản dev) hoặc chuyến trong phiên (bản thật). Phiếu này đổi sang đọc `travel-backend` staging, ở **cả hai** bản (`main.dart` và `main_dev.dart`): danh sách chuyến, mở hộp xác nhận xoá, xoá chuyến. Giao diện giữ nguyên.

Staging `TripSummary` chỉ có 10 field (`trip-api.md` §3.5). App tự suy ra phần còn thiếu, theo cách đã chốt:

- `phase` tính trên máy từ ngày đi, ngày về theo giờ Việt Nam (design RD-11 "Dữ liệu hiển thị").
- Trạng thái lịch tính từ `hasItinerary`, `planning`, `itineraryMismatch`.
- Tên chuyến ghép từ tên điểm đến (design RD-11 "Bố cục").
- Ảnh bìa, số người, việc kế tiếp: chưa có nguồn, hiện nhãn thiếu theo rule 04, không hiện 0.
- `deletion-preview` chưa có: hộp xoá dùng thông tin từ `GET /trips/{id}`.

**Ngoài phạm vi:** tạo, sửa chuyến (TASK-020); việc kế tiếp từ lịch trình (TASK-023); lọc theo `phase` ở máy chủ (staging không hỗ trợ); chuyến chung, yêu cầu vào chuyến, rời chuyến; ảnh bìa; mở chuyến đi vào RD-63, RD-61, RD-62 (các phiếu 021–023). Không mở ESCALATION cho field thiếu (Sang chốt 21/12).

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD v0.8 (`docs/rd-spec/PRD.md`) | F-40, F-41 · FR-CD-40, 41; AC xoá chuyến AC-AI-19.11 (huỷ lượt AI khi xoá) |
| NFR | NFR-ATP-03 (token không log), rule 04 (4 trạng thái, nhãn dữ liệu thiếu) |
| Design | `specs/afp-design/app/pages/rd-11-chuyen-di-cua-toi.md` (bố cục, trạng thái "Hỏi xoá", mục "Dữ liệu hiển thị"); đối chiếu `rd-01-trang-chu.md` cho thẻ chuyến |
| Contract staging | `specs/afp-ecosystem/api-contracts/trip-api.md` v0.2 §2.3, §2.4, §2.6, §3.4, §3.5, §4; `registry.md` dòng GET/DELETE trips; backend đối chiếu ở `44a1f89` (`TripSummaryResponse` đúng 10 field, luôn trả cả `null`; sắp `updatedAt` giảm dần) |
| Contract tham chiếu | `docs/rd-spec/api-contracts/trip-manage.md` §2.1–2.3 (bản nháp RD, nguồn của app hiện tại); phần vênh với staging ghi ở §5 và §11 |
| Kiến trúc | TASK-002 (`ApiClient`, `Result`, `Failure`), TASK-004 (`TripManageRepository`, `loadTrips`), rule 03 luật lớp, master plan §2 luật 1 (đổi nguồn = viết `remote_` + sửa `data_overrides.dart`) |
| Ledger | `docs/progress/journal/2026-12-21-ke-hoach-noi-backend.md` (quyết định mục D), `2026-12-21-bo-tai-khoan-gia.md` |
| Chain | Chưa lập chain. TASK-019: đọc, xoá. TASK-020 (chưa viết): tạo, sửa, sẽ bỏ `AppTripSource` |

## 3. Yêu cầu chức năng

- **FR-T019-1 — Client và DTO staging.** Thêm `TripManageApi` (paths gom một chỗ như `AuthApiPaths`): `GET /api/app/v1/trip/trips?limit&offset` đọc envelope đầy đủ để lấy `pagination`; `GET /api/app/v1/trip/trips/{tripId}`; `DELETE /api/app/v1/trip/trips/{tripId}`. DTO `freezed` riêng cho staging (`StagingTripSummaryDto`: 10 field §3.5; `StagingTripPlanningDto`: `jobId`, `jobStatus`, `optionsPending`; `StagingTripStateDto` cho `GET /trips/{id}`: chỉ `id`, `hasItinerary`, `planning`). Chỉ đọc field có trong contract, field lạ bỏ qua (rule 04). Không sửa DTO của bản giả (`trip_manage_dto.dart`) để fixture và test cũ giữ nguyên.
- **FR-T019-2 — Mapper suy field.** `StagingTripSummaryDto → TripSummary`:
  - `title` = tên điểm đến theo `order`: 1 nơi → "A"; 2 nơi → "A, B"; từ 3 nơi → "A, B và {n−2} nơi". Không có điểm đến → `null` (hiện "chưa xác định").
  - `phase`: so ngày hôm nay giờ Việt Nam (`vietnamTime()`, UTC+7 cố định) với `startDate`, `endDate`: hôm nay trước ngày đi → `upcoming`; trong khoảng, gồm cả hai đầu → `ongoing`; sau ngày về → `past`. Ngày thiếu hoặc không đọc được → `unknown`.
  - `scheduleStatus`, theo thứ tự ưu tiên: `planning.jobStatus ∈ {queued, running}` → `planning`; `planning.jobStatus = succeeded` và `optionsPending` → `optionsReady`; `hasItinerary` và `itineraryMismatch` → `mismatch`; `hasItinerary` → `saved`; còn lại → `none`. Giá trị `jobStatus` lạ → `unknown` (không đoán). `failed` không suy ra được vì contract chỉ trả `planning` cho lượt chưa kết thúc vòng đời (§3.4).
  - `itineraryMismatch`, `calendarDays`, `startDate`, `endDate`, `updatedAt` chuyển nguyên. `membership` = `active`; `myRole` = `owner` (contract §2.3 chỉ trả chuyến của người gọi). `coverImageUrl`, `memberCount`, `nextActivity` = `null`; thêm `TripSummary.nextActivityKnown` (mặc định `true`), mapper đặt `false`.
- **FR-T019-3 — Repository thật.** `RemoteTripManageRepository implements TripManageRepository` (không nhận `LocalTripSource`):
  - `fetchTrips`: một lần `GET /trips` theo `limit`, `offset`, trả `TripListResult` với `pagination` của máy chủ, `counts` tính từ trang này (phụ thuộc FR-T019-4). `phase != null` → `Err(ServerFailure)` kèm comment: staging không lọc theo phase và app không gọi cách này.
  - `fetchDeletionPreview(id)`: gọi `GET /trips/{id}` rồi dựng `TripDeletionPreview`: `willDelete.itinerary = hasItinerary`, năm số đếm = 0, `otherMemberCount = 0`, `planningInProgress = planning.jobStatus ∈ {queued, running}`. `404` → `ApiFailure(TRIP_NOT_FOUND)`. Không báo số hoạt động, vì không có nguồn.
  - `deleteTrip(id)`: `DELETE /trips/{id}` → `DeletedTrip(id, deletedAt)`. Gọi lại khi đã xoá → `404 TRIP_NOT_FOUND` (controller đã coi là đã xoá, TASK-004).
  - Mọi lỗi về `Failure` (mạng, 4xx theo `code`, 5xx, chưa đăng nhập) qua `ApiClient`, không throw.
- **FR-T019-4 — `loadTrips` đúng khi counts và thứ tự đến từ nhiều trang.** `loadTrips` tính `counts` từ toàn bộ `items` đã gộp (bỏ dòng chờ duyệt), không lấy `counts` của trang đầu; rồi sắp theo một hàm so sánh chung đặt ở `domain/trip_manage.dart` (đúng luật bản giả đang dùng: nhóm theo `phase`; `upcoming` theo `startDate` tăng, chưa có ngày thì cuối; `past` theo `endDate` giảm; còn lại giữ thứ tự gốc). Bản giả dùng lại hàm này thay đoạn sắp xếp riêng. Hành vi quan sát được với bản giả không đổi.
- **FR-T019-5 — Nối ở một điểm.** `lib/core/di/data_overrides.dart`: `remoteOverridesWith` và `devOverridesWith` cùng gắn `RemoteTripManageRepository` qua `_apiClientOverride` (trong `_authOverrides`). `devOverridesWith` bỏ `FakeTripManageRepository`, bỏ override `fixtureLoaderProvider` và token `mock:user-a`. Provider `fixtureLoaderProvider` và `FakeTripManageRepository` giữ lại cho test. Cập nhật comment ở `main_dev.dart`, `bootstrap.dart` và dòng lệnh chạy ở `.claude/rules/05-commands.md`.
- **FR-T019-6 — Màn hình.** `trips_screen.dart`: thẻ **Đang đi** khi `nextActivityKnown == false` ẩn dòng "việc kế tiếp" (không hiện "Hôm nay không còn hoạt động", vì chưa biết). Các phần còn lại giữ nguyên: ô "Người đi" đã ẩn khi `memberCount == null`, ảnh bìa rơi về ô biểu tượng khi `coverImageUrl == null`. Hộp xoá: không đổi chữ; không có dòng số đếm và số thành viên vì bằng 0; có dòng cảnh báo `tripsDeletePlanningWarning` khi `planningInProgress`. Chuyến tạo ở app chưa lên máy chủ không còn hiện ở RD-11 (xem §6, §11 A2).

## 4. Giao diện & Trạng thái

Màn và bố cục: RD-11 (`rd-11-chuyen-di-cua-toi.md` + export `rd-11-chuyen-di-cua-toi.png`, `@states.png`); không dựng màn mới, không đổi token. Bốn trạng thái dùng `AsyncStateView` đã có (TASK-003/004):

| Trạng thái | Mã | Hiển thị | Hành động |
|---|---|---|---|
| Đang tải | loading | Vòng chờ của `AsyncStateView`; gọi staging nên chậm hơn fixture | Không |
| Rỗng | empty | Màn RD-11b (nhân vật chào, "Bạn chưa có chuyến đi nào"), khi `pagination.total = 0` | "Lên lịch với AI", "Tự điền thông tin" |
| Lỗi | error | `l.stateErrorMessage` cho 5xx và lỗi lạ; `401` theo luồng phiên hết hạn đã có (TASK-012) | "Thử lại" gọi lại `GET /trips` |
| Mất mạng | offline | `l.stateOfflineMessage` khi `OfflineFailure` | "Thử lại" |
| Hỏi xoá | confirm | Hộp thoại RD-11 "Xoá chuyến {tên}?"; thêm dòng cảnh báo khi đang lập lịch | "Huỷ", "Xoá" |
| Xoá xong | done | Snackbar `tripsDeletedToast`, danh sách tải lại | Không |

Chuyến thiếu `title` hiện "chưa xác định" (`l.notDetermined`); `phase = unknown` rơi nhóm `tripsGroupUnknown` như hiện nay.

## 5. Giao diện tích hợp & Dữ liệu

Tiền tố `/api/app/v1/trip`; `Authorization: Bearer` do interceptor gắn; không gửi `Idempotency-Key` cho GET, DELETE (contract §2.6 không yêu cầu).

| Endpoint | Request | Response |
|---|---|---|
| `GET /trip/trips` (§2.3) | query `limit` (1–50), `offset` (≥0). App dùng `limit=50` qua `loadTrips` | `{success, data: TripSummary[], pagination:{limit,offset,total}}`; mỗi phần tử: `id` (UUID) · `destinations[{destinationId,name,order}]` · `startDate`,`endDate` (`YYYY-MM-DD`) · `calendarDays` (int) · `budgetVnd` (int) · `hasItinerary` (bool) · `itineraryMismatch` (bool) · `planning` (`{jobId,jobStatus:queued\|running\|succeeded,optionsPending}` hoặc null) · `updatedAt` (ISO UTC). App dùng: tất cả trừ `budgetVnd`, `planning.jobId` (không đưa vào entity) |
| `GET /trip/trips/{tripId}` (§2.4) | không có body | `{success, data: Trip}`; app chỉ đọc `id`, `hasItinerary`, `planning`. `404 TRIP_NOT_FOUND` |
| `DELETE /trip/trips/{tripId}` (§2.6) | không có body | `{success, data:{id, deletedAt}}`; `404 TRIP_NOT_FOUND` khi đã xoá hoặc không thuộc người gọi |

**Vênh giữa nháp RD và staging (app theo staging):** nháp RD có `title`, `phase`, `scheduleStatus` 6 giá trị, `coverImageUrl`, `memberCount`, `myRole`, `membership`, `nextActivity`, `counts` và endpoint `deletion-preview`; staging không có. Xử lý ở FR-T019-2, 3, 4. Không đổi contract; không ESCALATION (Sang chốt).

## 5b. Data model & Migration

n/a — không lưu cục bộ, không thêm package, không migration. Danh sách chuyến chỉ giữ trong state Riverpod. Không có token hay email trong log (rule 04).

## 6. Quy tắc nghiệp vụ & Biên

- **Giờ Việt Nam:** nhóm Đang đi/Sắp đi/Đã đi so theo `vietnamTime()`; đúng 00:00 ngày đi → Đang đi, hết ngày về (23:59) → vẫn Đang đi, sang ngày kế → Đã đi. Test phải truyền thời gian giả, không phụ thuộc đồng hồ máy.
- **Nhãn thiếu (rule 04):** không hiện 0 cho "người đi", không hiện "Hôm nay không còn hoạt động" khi không biết. Không bịa ảnh bìa.
- **Phân trang:** `loadTrips` giữ các kiểm tra hiện có (offset khớp, `total` ổn định, không trùng id); chuyến đi mới tạo ở máy khác giữa hai trang làm `total` đổi → `ServerFailure` → "Thử lại". Chấp nhận ở phiếu này.
- **Xoá:** chỉ gửi `DELETE` sau khi người dùng xác nhận; chạm Xoá hai lần chỉ một lệnh (đã có `_busy` ở `TripDeletionController`). `404` khi xoá = đã xoá, danh sách tải lại. Xoá chuyến đang lập lịch: backend huỷ lượt AI (contract §2.6), app cảnh báo trước.
- **Đổi tài khoản:** danh sách theo `Authorization`, nên chuyến của tài khoản trước không hiện sau khi đăng nhập tài khoản khác (TASK-015 đã dọn state).
- **Hết hạn phiên:** `401` giữ luồng hiện có, không vòng lặp (`ApiClient` thử lại tối đa 1 lần sau refresh).
- **Chuyến chưa lên máy chủ:** tạo chuyến ở app vẫn đi qua luồng cũ (`AppTripSource`, chưa nối); chuyến đó không hiện ở RD-11 cho đến TASK-020. Xem §11 A2.

## 7. Xử lý lỗi

| Mã / điều kiện | HTTP | messageVi (máy chủ) | App hiển thị |
|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Snackbar `l.tripNotFound` khi xoá; danh sách tải lại; xoá chuyến đã xoá trước đó thì coi như xong |
| `AUTH_*` | 401 | theo `account-api.md` §4.1 | Phiên hết hạn (RD-71f) theo luồng TASK-015, không làm lỗi riêng |
| `ACCOUNT_NOT_REGISTERED` | 403 | theo `account-api.md` §4.1 | Điều hướng như đã có ở TASK-012 |
| `COMMON_VALIDATION_FAILED` | 422 | theo `account-api.md` §4.1 | `stateErrorMessage` (app luôn gửi `limit` 1–50) |
| Mất mạng, quá giờ | — | — | `stateOfflineMessage` + "Thử lại" |
| 5xx, body lạ | 5xx | — | `stateErrorMessage` + "Thử lại"; không lộ body thô |

Mã `TRIP_NOT_OWNER` của bản giả không xảy ra với staging; giữ nhánh xử lý cho bản giả.

## 8. NFR liên quan

- Mục tiêu đề xuất, không có nguồn trong PRD v0.8 (NFR-09 chỉ nói về lên lịch AI 60 giây): danh sách hiện trong ≤2 giây trên mạng di động bình thường với ≤50 chuyến (một request `limit=50`). Chưa đo; số đo thật ghi vào journal khi chạy trên máy.
- NFR-ATP-03 (rule 02) và quy ước không log của `ApiClient` (chưa đối chiếu số NFR tương ứng trong PRD v0.8): không log token, email, `Authorization`; không bật bộ ghi log request (đã có ở `ApiClient`).
- Coverage ≥70% toàn hệ (rule 02); phần mới ≥85% dòng cho mapper và repository.

## 9. Acceptance Criteria (EARS)

- AC-1: WHEN màn RD-11 mở ở bất kỳ bản nào (`main.dart`, `main_dev.dart`) THE SYSTEM SHALL gọi `GET /trip/trips` và không đọc fixture.
- AC-2: WHEN `data` rỗng và `pagination.total = 0` THE SYSTEM SHALL hiện trạng thái rỗng RD-11b.
- AC-3: WHEN hôm nay (giờ Việt Nam) nằm trong `[startDate, endDate]` THE SYSTEM SHALL xếp chuyến vào nhóm Đang đi; trước `startDate` → Sắp đi; sau `endDate` → Đã đi.
- AC-4: WHEN `planning.jobStatus` là `queued` hoặc `running` THE SYSTEM SHALL hiện nhãn "AI đang lên lịch trình"; `succeeded` và `optionsPending` → "Chờ chọn phương án"; `hasItinerary` và `itineraryMismatch` → "Lịch trình chưa khớp"; `hasItinerary` → ngày chuyến; không có gì → "Chưa có lịch trình".
- AC-5: WHEN chuyến có ≥3 điểm đến THE SYSTEM SHALL đặt tên "A, B và {n−2} nơi" theo `order`.
- AC-6: WHEN chuyến Đang đi chưa có nguồn việc kế tiếp THE SYSTEM SHALL ẩn dòng việc kế tiếp và không hiện "Hôm nay không còn hoạt động".
- AC-7: WHEN người dùng chọn Xoá THE SYSTEM SHALL gọi `GET /trip/trips/{id}`, hiện hộp xác nhận (kèm cảnh báo nếu đang lập lịch), và chỉ gọi `DELETE` sau khi người dùng xác nhận.
- AC-8: WHEN `DELETE` trả 200 THE SYSTEM SHALL tải lại danh sách và hiện `tripsDeletedToast`; WHEN trả `404 TRIP_NOT_FOUND` THE SYSTEM SHALL coi là đã xoá và tải lại.
- AC-9: IF mạng mất THEN THE SYSTEM SHALL hiện trạng thái mất mạng với "Thử lại", không hiện danh sách cũ như dữ liệu mới.
- AC-10: WHEN `counts` được yêu cầu THE SYSTEM SHALL tính từ toàn bộ chuyến đã tải (mọi trang), bỏ dòng chờ duyệt.

## 10. Test Cases

Test mới theo TDD (`test(TASK-019)` đỏ trước `feat(TASK-019)`, trừ khi `00-authority` §B). Giữ nguyên toàn bộ expected của test cũ; test cũ đỏ vì đổi cách dựng thì sửa phần dựng, không sửa kỳ vọng (hard rule #3).

| # | Case | Kỳ vọng | Smoke |
|---|---|---|---|
| TC-01 | Mapper: 1, 2, 3, 5 điểm đến, `order` đảo trong JSON | "A" · "A, B" · "A, B và 1 nơi" · "A, B và 3 nơi", đúng thứ tự `order` | — |
| TC-02 | Mapper `phase` với thời gian giả: trước ngày đi, đúng ngày đi, ngày về 23:59, sang ngày kế, ngày thiếu | `upcoming`, `ongoing`, `ongoing`, `past`, `unknown` | — |
| TC-03 | Mapper `scheduleStatus`: bảng đủ tổ hợp (running, queued, succeeded+pending, succeeded không pending, hasItinerary+mismatch, hasItinerary, không gì, `jobStatus` lạ) | `planning`, `planning`, `optionsReady`, `saved` hoặc `none` theo `hasItinerary`, `mismatch`, `saved`, `none`, `unknown` | — |
| TC-04 | `RemoteTripManageRepository.fetchTrips` với JSON ví dụ §2.3 (có field lạ, có `null`) | Entity đúng; field lạ bị bỏ; `membership.active`, `myRole=owner`, `coverImageUrl`, `memberCount`, `nextActivity` null, `nextActivityKnown=false`; `pagination` khớp | — (§11 A5) |
| TC-05 | `fetchTrips(phase: ongoing)` | `Err(ServerFailure)`, không gọi mạng | — |
| TC-06 | `fetchDeletionPreview` với `GET /trips/{id}` 200 (running; hasItinerary) và 404 | `planningInProgress=true`, `willDelete.itinerary=true`, các số đếm = 0 · `Err(ApiFailure TRIP_NOT_FOUND)` | — (§11 A5) |
| TC-07 | `deleteTrip` 200 / 404 / mất mạng / 500 | `Ok(DeletedTrip)` · `Err(TRIP_NOT_FOUND)` · `Err(OfflineFailure)` · `Err(ServerFailure)` | — (§11 A5) |
| TC-08 | `loadTrips` với hai trang (60 chuyến) và phase đảo | `counts` cộng đủ 60 chuyến; thứ tự: Đang đi, Sắp đi theo ngày đi tăng, Đã đi theo ngày về giảm; bản giả cho kết quả y như cũ | — |
| TC-09 | Widget RD-11: bốn trạng thái (đang tải, rỗng, lỗi + Thử lại, mất mạng + Thử lại) với repository thật dựng bằng `ApiClient` giả | Đủ bốn trạng thái, "Thử lại" gọi lại `GET` | — (§11 A5) |
| TC-10 | Widget: thẻ Đang đi với `nextActivityKnown=false` · thẻ có `memberCount=null` | Không có chữ "Hôm nay không còn hoạt động" · ô "Người đi" ẩn, không hiện 0 | — |
| TC-11 | Widget: xoá chuyến đang lập lịch: Xoá → hộp có cảnh báo → Xoá | `GET /trips/{id}` rồi `DELETE`; snackbar `tripsDeletedToast`; danh sách tải lại; không có `DELETE` nếu bấm Huỷ | — (§11 A5) |
| TC-12 | `data_overrides`: `devOverridesWith` và `remoteOverridesWith` đều resolve `tripManageRepositoryProvider` thành `RemoteTripManageRepository`; dev không còn override `fixtureLoaderProvider` | Đúng | — |
| TC-13 | Staging thật (`test/staging/trips_staging_test.dart`, bỏ qua khi không có `API_BASE_URL`) | `GET /trip/trips` không token → 401; có token (nếu cung cấp) → 200 và khớp DTO | — |

Không có AI, nên không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở

**Đã chốt (Sang, 21/12, ledger `2026-12-21-ke-hoach-noi-backend.md`):**
- Q1: phiếu chỉ danh sách và xoá; tạo chuyến để TASK-020.
- Q2: field thiếu app tự suy ra; không đổi contract, không ESCALATION.
- Q3: `main_dev.dart` cũng gọi staging, không giữ fixture.

**Giả định cần Sang xác nhận khi duyệt:**
- **A1:** tên chuyến ghép từ điểm đến (đúng design RD-11) thay vì `title` (staging không có). Nếu Sang muốn nhãn "chưa xác định", chỉ sửa mapper.
- **A2:** không gộp chuyến tạo ở app vào danh sách. Hệ quả: từ khi phiếu này xong đến khi TASK-020 xong, chuyến vừa tạo ở app (còn nằm trong phiên, chưa lên máy chủ) không hiện ở RD-11; chuyến của staging hiện bình thường. Phương án khác: giữ gộp `source.snapshot()` như bản giả hiện nay, đổi lại là lẫn dữ liệu giả với thật (trái quyết định "không mock" 21/12). Đề xuất: không gộp, làm TASK-020 ngay sau phiếu này.

- **A3 (hard rule #3, `00-authority` §A):** hai test `test/core/di/data_overrides_test.dart` và `test/core/di/remote_overrides_identity_test.dart` đang kỳ vọng bản dev đọc fixture. Câu chốt Q3 của Sang là về hành vi, chưa nói rõ đó là Type B với giá trị kỳ vọng. Khi duyệt phiếu, Sang nói rõ "kỳ vọng dev đọc fixture của hai test này là Type B, sửa theo Q3"; chưa có câu đó thì không sửa kỳ vọng, `/implement-task` dừng và hỏi.
- **A4 (lệch chữ so với design RD-11):** (a) khi chưa biết việc kế tiếp, app ẩn dòng thay vì hiện "Hôm nay không còn hoạt động" (chữ này nghĩa là đã biết và không còn hoạt động); (b) design ghi "chuyến mới nhất đứng đầu mỗi nhóm", còn hành vi TASK-004 (giữ nguyên ở phiếu này) xếp Sắp đi theo ngày đi tăng dần, Đã đi theo ngày về giảm dần. Cần Sang chốt (a) bằng cách cập nhật mô tả dòng này ở design page (commit `design(rd-11)`), (b) theo TASK-004 hay design.
- **A5 (smoke test):** `TEST_PLAN.md` lúc viết phiếu chỉ có SP-01…SP-07 (đăng nhập, tạo chuyến, lưu, sửa tay, bản đồ, xoá tài khoản, mất mạng lúc chờ AI), không có SP cho danh sách và xoá chuyến. Đã duyệt và thêm **SP-08** "Mở Chuyến đi của tôi → xoá một chuyến" (F-40, F-41) vào `TEST_PLAN.md`, commit `5b902ee`; các TC ở §10 không ánh xạ SP khác.

**Còn mở:**
- `failed` không suy ra được từ staging (xem FR-T019-2). Nhãn "AI chưa tạo được lịch" chưa có nguồn; chờ TASK-021.
- `TRIP_NOT_OWNER`, rời chuyến, chuyến chung: staging chỉ có chuyến cá nhân. Chưa cần.
- Số hạn mức: một người nhiều hơn 50 chuyến thì `loadTrips` gọi nhiều trang; đủ cho giai đoạn này.
- Test cũ phải sửa phần dựng, không đổi kỳ vọng: `test/core/di/data_overrides_test.dart` (TC-07 cũ: "dev có `fixtureLoaderProvider`") và `test/core/di/remote_overrides_identity_test.dart`. Kỳ vọng "dev đọc fixture" của hai file này chỉ được đổi khi Sang nói rõ là Type B (xem A3); chưa có câu đó thì giữ nguyên kỳ vọng và dừng hỏi, không tự sửa cho xanh.

## 12. Files to Create/Modify

- `lib/core/shared/trip_list/domain/trip_manage.dart` — sửa (thêm `nextActivityKnown`, hàm so sánh chung)
- `lib/core/shared/trip_list/data/dto/staging_trip_dto.dart` — tạo mới
- `lib/core/shared/trip_list/data/dto/staging_trip_dto.freezed.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_list/data/dto/staging_trip_dto.g.dart` — tạo mới (sinh tự động)
- `lib/core/shared/trip_list/data/trip_summary_mapper.dart` — tạo mới
- `lib/core/shared/trip_list/data/trip_manage_api.dart` — tạo mới
- `lib/core/shared/trip_list/data/remote_trip_manage_repository.dart` — tạo mới
- `lib/core/shared/trip_list/data/fake_trip_manage_repository.dart` — sửa (dùng hàm so sánh chung)
- `lib/core/shared/trip_list/state/trip_list_controller.dart` — sửa (counts và thứ tự trong `loadTrips`)
- `lib/features/trips/presentation/trips_screen.dart` — sửa (ẩn dòng việc kế tiếp khi chưa biết)
- `lib/core/di/data_overrides.dart` — sửa
- `lib/main_dev.dart` — sửa (comment)
- `lib/bootstrap.dart` — sửa (comment)
- `.claude/rules/05-commands.md` — sửa (dòng chạy bản dev)
- `test/core/shared/trip_list/trip_summary_mapper_test.dart` — tạo mới
- `test/core/shared/trip_list/remote_trip_manage_repository_test.dart` — tạo mới
- `test/core/shared/trip_list/trip_manage_test.dart` — sửa (thêm case counts, thứ tự; giữ kỳ vọng cũ)
- `test/trips_screen_today_test.dart` — sửa (thêm case TC-10; giữ kỳ vọng cũ)
- `test/features/trips/presentation/trips_screen_remote_test.dart` — tạo mới
- `test/core/di/data_overrides_test.dart` — sửa (dựng theo Q3)
- `test/core/di/remote_overrides_identity_test.dart` — sửa (dựng theo Q3)
- `test/staging/trips_staging_test.dart` — tạo mới
- `docs/progress/journal/2026-12-21-task-019-noi-backend-chuyen-di.md` — tạo mới (ledger khi làm)

Tổng 23 file (2 file sinh tự động, 1 file journal), trong trần 24. Một lệnh `dart run build_runner build` sinh `.freezed.dart`, `.g.dart`.
