# TASK-113: Nối cộng đồng — RD-10 chuyến được chia sẻ, chép chuyến

**Complexity**: L · **Nhóm việc**: Hoàn thiện · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-108-noi-cong-dong (6/6) — TASK-108 nền → TASK-109 bảng tin, thích, lưu · TASK-110 bình luận · TASK-111 hồ sơ người khác, theo dõi · TASK-112 ẩn, chặn, báo cáo · TASK-113 chuyến chia sẻ, chép
**Dependencies**: TASK-108 (blocks) — `SharedTripApi.getSharedTrip`, `SharedTripDto`, `toSummary` · TASK-109 (data) — code song song được, chỉ merge sau 109 vì bảng tin phải là bài thật mới mở được chuyến thật (Sang chốt 26/12) · `community-api.md` v0.1.3, `place-api.md` v0.2 (contract, signed, đã có trên staging)
**Parallel**: no — `task-collision.sh "Hoàn thiện" TASK-113` (26/12): trùng `lib/core/di/data_overrides.dart` (TASK-108 đến 113, mỗi phiếu sửa một dòng cổng của mình; cùng file với các phiếu chưa merge 030, 033–035, 037–040, 043, 086) · `lib/core/shared/community/data/shared_trip_api.dart` (TASK-108, làm trước) · còn lại (`shared_trip_screen.dart`, `shared_trip_controller.dart`, `use_trip_sheets.dart` và test, `community_navigator.dart`) chỉ trùng phiếu đã merge (089, 093), không chặn. Chạy cùng lúc với 109–112 được trên worktree riêng
**Trạng thái**: Quy trình cỡ L (rule 11): 1 màn và 1 tấm chép, 3 route, 12 file, không chạm contract; đổi giá trị kỳ vọng của test cũ (Type B, Sang phán 26/12, §11 A5) nên đi cỡ L. Lịch trên staging thiếu tên nơi so với contract, nên lấy tên bằng route có sẵn (Sang chốt 26/12/2026, journal `2026-12-26-task-108-noi-cong-dong.md`).

## 1. Mục đích & Phạm vi

RD-10 hiện chuyến chia sẻ thật: đầu chuyến, lịch từng ngày có tên và loại nơi. Chép chuyến tạo chuyến mới trên staging, xong thì mở ngay đúng chuyến vừa chép (Sang chốt 26/12).

**Ngoài phạm vi:**
- Thích, lưu, bình luận, ẩn, báo cáo trên RD-10: TASK-109, 110, 112 (cùng cổng dùng chung).
- Phần staging chưa có, theo bảng "App hiện khi thiếu" của handoff cộng đồng:
  - Nhờ AI chỉnh: báo "Tính năng này sẽ có ở bản sau.".
  - Lượt dùng, lượt xem, chỗ nghỉ từng đêm, ảnh: ẩn.
- Mở bằng link (`by-link`): chờ trang web chờ (§1.3).
- Nút Hoàn tác ở snackbar "Đã chép vào Chuyến đi của tôi" (RD-10g): contract chưa có route huỷ bản chép; snackbar không có Hoàn tác (cách hiện có).
- Gợi ý ăn uống trong `meals`: contract §2.9 không chép phần này; RD-10 chỉ hiện hoạt động đã xếp giờ.

## 2. Truy vết

| Nguồn | Phần dùng |
|---|---|
| PRD | FR-KP-64: AC-KP-64.1, 64.2 (chép không tạo bản trùng, R-08.5) · AC-KP-64.3 (nhờ AI chỉnh): chưa làm, báo "bản sau" |
| User flow | `docs/rd-spec/USERFLOW.md` UF-08, R-08.5, R-08.7 |
| Design | `specs/afp-design/app/pages/rd-10-chuyen-duoc-chia-se.md`; export `rd-10-chuyen-duoc-chia-se.png`, `@states.png` (không đổi bố cục) |
| Contract | `afp-ecosystem/api-contracts/community-api.md` v0.1.3 (signed; `registry.md`: impl) §2.6, §2.9, §3.4, §4 · `place-api.md` v0.2 (signed; `registry.md`: impl) §2.2, §3.1, §3.5, §4 · `trip-api.md` §4 (`TRIP_VALIDATION_FAILED`, fieldError `TRIP_START_DATE_IN_PAST`) · `account-api.md` §4.1 (mã idempotency). OpenAPI staging đọc 26/12 (`SharedTripResponse`, `TripCopyRequest`, `Copied`) |
| Consumer | Người dùng cuối (EU) |
| Chain | 108 nền · 109 RD-60 · 110 bình luận · 111 RD-08 · 112 ẩn, chặn, báo cáo · **113 RD-10** (phiếu này) |

## 3. Yêu cầu chức năng

- **FR-T113-1 — Đọc chuyến.** `RemoteSharedTripRepository.fetchSharedTrip(id)` gọi `SharedTripApi.getSharedTrip` (TASK-108):
  - Đầu chuyến lấy bằng `toSummary`.
  - `itinerary` `null` thì `days` là `null`; màn đã có trạng thái "chưa có lịch" ở TASK-093.
  - Ngày thứ i (đếm từ 1) theo thứ tự máy chủ thành `SharedDay(dayIndex: i, date: day.date)`. `lodgingName` để `null`.
- **FR-T113-2 — Tên và loại nơi.**
  - Gom các `placeId` khác nhau trong lịch, rồi gọi `GET /place/places/{placeId}`, tối đa 4 lời gọi cùng lúc.
  - Mỗi hoạt động thành `SharedActivity { placeId, name, type, startTime, endTime }`.
  - Một nơi lỗi (404, mất mạng, 5xx) thì tên là "chưa xác định" (`L10n.notDetermined`) và loại `other`; các nơi khác vẫn hiện.
  - Chỉ khi lời gọi chuyến lỗi thì cả màn mới lỗi.
- **FR-T113-3 — Loại nơi.** Map sang `StopType`:
  - Theo `type`: `dining` thành `dining`, `lodging` thành `lodging`.
  - `attraction` theo `category`: `beach` thành `beach`, `temple_church` thành `spiritual`, `park_nature` thành `nature`, `market_shopping` thành `shopping`, `entertainment` thành `entertainment`; còn lại (`museum`, `bridge`, `landmark`, `null`) là `attraction`.
  - Giá trị lạ về `other`.
- **FR-T113-4 — Chép.** `copyTrip` gọi `POST /community/shared-trips/{id}/copies`:
  - Body `{ startDate, budgetVnd, travelerCount? }`, header `Idempotency-Key`. `travelerCount` `null` thì không gửi khoá đó.
  - `201` hoặc `200` đều là xong; `tripId` và `isNew` đọc từ `data`, không suy từ mã HTTP.
- **FR-T113-5 — Lỗi từng ô và mở chuyến.**
  - Khi `422 TRIP_VALIDATION_FAILED`, tấm chép (`use_trip_sheets.dart`) đưa câu của `details.fieldErrors` về dưới đúng ô `startDate`, `budgetVnd`, `travelerCount`. Lỗi không gắn ô nào thì giữ câu chung dưới biểu mẫu.
  - `community_navigator.dart` `openMyTrip(tripId)` mở `ItineraryScreen.server(tripId: tripId)` thay cho danh sách chuyến.
  - `shared_trip_controller.dart` `CopyTripController.submit` trả `Result<({String tripId, bool isNew})>?` thay cho `Result<String>?`, để giữ `isNew`. `showCopyTripSheet` trả bản ghi này.
  - `shared_trip_screen.dart` `_useTrip`, nhánh `UseTripChoice.copy`, theo đúng thứ tự: gán `_copiedTripId`; `isNew = true` thì báo "Đã chép vào Chuyến đi của tôi", `isNew = false` thì không báo (§6.1); rồi mới gọi `navigator.openMyTrip(context, tripId)`. Không `await` việc mở chuyến trước khi báo: ở app thật `AppCommunityNavigator._push` chỉ xong khi người dùng đóng màn lịch.
  - Mọi fieldError đã gắn vào ô thì ẩn câu chung; còn fieldError không khớp ô nào, hoặc không có fieldError, thì câu chung hiện `communityFailureText(context, failure)` (cách hiện có; `NetworkFailure` không có `messageVi`).
- **FR-T113-6 — Gắn vào app.** `requestAdjustment` trả `UnsupportedFailure` ngay, không gọi mạng. Trong `_communityOverrides` của `data_overrides.dart`, đổi dòng `sharedTripRepositoryProvider` sang `RemoteSharedTripRepository`. Override phải `ref.watch(communitySessionProvider)` (TASK-108 §6.5).

## 4. Giao diện & Trạng thái

Bố cục giữ như TASK-093; chỉ đổi chỗ hiện câu lỗi trong tấm chép.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Khung xương (đợi xong cả tên nơi rồi mới hiện lịch) |
| Không tìm thấy | "Không tìm thấy chuyến đi được chia sẻ." và nút Quay lại |
| Lỗi, mất mạng | `StateView` có Thử lại |
| Chuyến không còn lịch | Câu "chưa có lịch" của TASK-093 |
| Một nơi không lấy được | Dòng hoạt động ghi "chưa xác định", biểu tượng loại chung |
| Tấm chép: lỗi một ô | Câu đỏ dưới đúng ô đó |
| Tấm chép: lỗi chung | Câu dưới biểu mẫu (cách hiện có) |
| Chép xong | Đóng tấm, mở lịch của chuyến vừa chép; lần đầu kèm snackbar "Đã chép vào Chuyến đi của tôi" |

## 5. Giao diện tích hợp & Dữ liệu

Auth Bearer. Ghép id bằng `Uri.encodeComponent`.

| Method · Path | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/shared-trips/{sharedTripId}` | TASK-108 | `200 { data: SharedTrip }` (§3.4), đọc bằng `SharedTripDto` |
| `GET /api/app/v1/place/places/{placeId}` | Không body | `200 { data: PlaceDetail }` · chỉ đọc `place.id` uuid, `place.name` string, `place.type` (`attraction` \| `lodging` \| `dining`), `place.category` string? |
| `POST /api/app/v1/community/shared-trips/{sharedTripId}/copies` | Header `Idempotency-Key` bắt buộc · Body: `startDate` string `YYYY-MM-DD`, bắt buộc, không trước hôm nay · `budgetVnd` int, bắt buộc · `travelerCount` int, tuỳ chọn | `201` hoặc `200 { data: { tripId: uuid, isNew: bool } }`; `isNew` đọc từ body |

Lỗi `422 TRIP_VALIDATION_FAILED` mang `error.details.fieldErrors[] { field, code, messageVi }`. `ApiClient` đã đọc vào `ApiFailure.fieldErrors`.

## 5b. Data model & Migration

n/a: không lưu cục bộ. Tên nơi không lưu đệm giữa hai lần mở màn.

## 6. Quy tắc nghiệp vụ & Biên

1. Đã chép rồi thì máy chủ trả chuyến cũ, `isNew = false`, không tạo bản trùng (R-08.5). App mở chuyến đó, không báo "Đã chép vào Chuyến đi của tôi".
2. `startDate`, `endDate` `null` (người đăng tắt `showDates`) thì mọi `date` của ngày là `null`; màn ghi "Ngày 1, Ngày 2…".
3. `costEstimate` `null` thì màn ẩn dòng chi phí (`shared_trip_screen.dart:446–454`, cách hiện có), không hiện 0.
4. Cùng một `placeId` xuất hiện nhiều lần chỉ gọi một lần. Không quá 4 lời gọi nơi chạy cùng lúc.
5. Gửi lại sau lỗi mạng giữ nguyên `Idempotency-Key` (cách hiện có ở `copyTripControllerProvider`).
6. Không log tên nơi, lời kể, id (NFR-02).

## 7. Xử lý lỗi

| Tình huống | Mã (HTTP) · messageVi · messageEn | UX |
|---|---|---|
| Mất mạng, lỗi máy chủ (chuyến) | `OfflineFailure`, `NetworkFailure`, `ServerFailure` | `StateView` có Thử lại |
| Không có, link đổi, riêng tư, bị chặn | `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) · Không tìm thấy chuyến đi được chia sẻ. · Shared trip not found. | Câu cố định, nút Quay lại |
| Nơi không còn | `PLACE_NOT_FOUND` (404) · Không tìm thấy địa điểm. · Place not found. | Dòng đó ghi "chưa xác định" |
| Chép khi chuyến không còn, riêng tư, bị chặn | `COMMUNITY_SHARED_TRIP_NOT_FOUND` (404) | Câu `messageVi` dưới biểu mẫu |
| Chép chuyến đã hết lịch | `COMMUNITY_COPY_NO_ITINERARY` (409) · Chuyến này chưa có lịch trình để chép. · This trip has no itinerary to copy. | Câu dưới biểu mẫu |
| Chép chuyến của mình | `COMMUNITY_COPY_OWN_TRIP` (422) · Đây là chuyến của bạn. · This is your own trip. | Câu dưới biểu mẫu |
| Ô sai, kể cả ngày đã qua | `TRIP_VALIDATION_FAILED` (422) + `fieldErrors[] { field, code, messageVi }`; ngày đã qua là fieldError `TRIP_START_DATE_IN_PAST` ở `startDate` (`trip-api.md` §4) | Câu `messageVi` dưới đúng ô |
| Thiếu key | `COMMON_IDEMPOTENCY_KEY_REQUIRED` (400) | Câu dưới biểu mẫu; TC-T113-6 bảo đảm luôn gửi key |
| Cùng key, khác nội dung | `COMMON_IDEMPOTENCY_KEY_MISMATCH` (422) | Câu dưới biểu mẫu. Không xảy ra vì khoá theo bộ (ngày, ngân sách, số người) |
| Lần trước cùng key chưa xong | `COMMON_IDEMPOTENCY_IN_PROGRESS` (409) | Câu dưới biểu mẫu; bấm lại thì dùng cùng key |
| Nhờ AI chỉnh | `UnsupportedFailure` khi gửi biểu mẫu | Snackbar "Tính năng này sẽ có ở bản sau." (`adjust_trip_screen.dart` `_submit`, cách hiện có) |

## 8. NFR liên quan

NFR-02 · NFR-10 (4 trạng thái) · rule 04 (thiếu ≠ 0; Idempotency-Key).

## 9. Acceptance Criteria (EARS)

- **AC-T113-1** — WHEN mở RD-10 của chuyến có 2 ngày, 5 hoạt động ở 4 nơi khác nhau, THE SYSTEM SHALL gọi `GET …/shared-trips/{id}` một lần và `GET /place/places/{placeId}` đúng 4 lần.
- **AC-T113-2** — WHEN một nơi trả `404 PLACE_NOT_FOUND`, THE SYSTEM SHALL hiện "chưa xác định" cho hoạt động đó và hiện đủ các hoạt động còn lại.
- **AC-T113-3** — WHEN chép thành công, THE SYSTEM SHALL gọi ngay `openMyTrip` với `tripId` vừa nhận, và `openMyTrip` mở `ItineraryScreen.server`; WHEN `isNew = false`, THE SYSTEM SHALL không hiện "Đã chép vào Chuyến đi của tôi".
- **AC-T113-4** — WHEN chép trả `422 TRIP_VALIDATION_FAILED` có `fieldErrors` ở `budgetVnd`, THE SYSTEM SHALL hiện câu đó dưới ô ngân sách.
- **AC-T113-5** — WHEN gửi biểu mẫu ở màn Nhờ AI chỉnh, THE SYSTEM SHALL không gọi mạng và hiện "Tính năng này sẽ có ở bản sau." (TC-T113-10; giao diện đã có ở `adjust_trip_screen_test.dart` "AC-T093-5").

## 10. Test Cases

| Mã | Tình huống | Kỳ vọng |
|---|---|---|
| TC-T113-1 | Chuyến 2 ngày, 5 hoạt động, `placeId` p1, p2, p1, p3, p4 | 1 request chuyến, 4 request nơi; `days.length == 2`, `days[1].dayIndex == 2` |
| TC-T113-2 | Nơi p2 trả 404 | Hoạt động của p2: `name == "chưa xác định"`, `type == other`; các hoạt động khác đúng tên |
| TC-T113-3 | Nơi `{type: attraction, category: temple_church}`; `{attraction, entertainment}`; `{attraction, museum}` | `spiritual`; `entertainment`; `attraction` |
| TC-T113-4 | Nơi `{type: dining}` | `StopType.dining` |
| TC-T113-5 | `itinerary: null` | `days == null`, không gọi `place` |
| TC-T113-6 | `copyTrip(startDate: "2027-01-10", budgetVnd: 8000000, travelerCount: 2, key: "k1")` trả `201` | Body đúng, header `Idempotency-Key: k1`; `(tripId, isNew: true)` |
| TC-T113-7 | `copyTrip` trả `200 {isNew: false}`; và `201 {isNew: false}` | Cả hai `isNew == false` (đọc body) |
| TC-T113-8 | `copyTrip` trả 422 `TRIP_VALIDATION_FAILED`, `fieldErrors: [{field: budgetVnd, messageVi: "Ngân sách tối thiểu 100.000 đ"}]` | Widget: câu hiện dưới ô ngân sách, không ở câu chung |
| TC-T113-9 | `openMyTrip(context, "trip-9")`, override `itineraryRepositoryProvider` bằng repository giả | Đẩy `ItineraryScreen` có `serverTripId == "trip-9"` |
| TC-T113-10 | `requestAdjustment` | `UnsupportedFailure`, không có request |
| TC-T113-11 | `remoteOverrides`: đọc `sharedTripRepositoryProvider` (ca nằm trong `remote_shared_trip_repository_test.dart`) | Là `RemoteSharedTripRepository`; sau `invalidate(communitySessionProvider)` là instance mới |
| TC-T113-13 | Chuyến có 6 `placeId` khác nhau, adapter giữ phản hồi tới khi ca cho đi | Lúc cao nhất có đúng 4 request nơi đang chờ; xong đủ 6 |
| TC-T113-14 | Widget `use_trip_sheets_test.dart`: chép, repository giả trả `isNew: false` | `navigator.calls == ['my-trip:copy-t1']`; không có "Đã chép vào Chuyến đi của tôi" |
| TC-T113-12 | Staging thật: lấy `data[0].sharedTrip.id` của `GET /community/feed?tab=for_you&limit=1` qua `getEnvelope` (`FeedItem` có dạng `{ kind, sharedTrip }`), rồi `fetchSharedTrip` (`test/staging`; bỏ qua khi thiếu `API_BASE_URL`, `STAGING_ID_TOKEN` hoặc bảng tin rỗng) | `Ok`, mỗi hoạt động có `name` khác rỗng |

Lớp test: unit (repository, adapter Dio giả) và widget (`use_trip_sheets_test.dart`, điều hướng), cùng ca staging. Smoke trên máy thật: mở một chuyến từ Khám phá, chép, thấy lịch mới; ghi vào journal riêng của phiếu (`docs/progress/journal/`, hard rule #7). Journal không ghi ở §12 vì tên theo ngày làm.

## 11. Giả định & Câu hỏi mở

- A1 — **Lệch contract, đã ghi handoff.** `community-api.md` §3.4 ghi `SharedActivity { date, startTime, endTime, place }`, nhưng OpenAPI staging 26/12 chỉ có `placeId`. Sang chốt theo staging: app tra `GET /place/places/{id}`. Đề nghị backend trả kèm `place { name, type }` để bỏ N lời gọi; ghi ở `docs/progress/cr-drafts/HANDOFF-backend-cong-dong.md`. Backend sửa xong thì phiếu sau bỏ bước tra.
- A2: map `category` sang `StopType` là cách hiện của app, contract không quy định (`place-api.md` §3.1 chỉ liệt kê `category`).
- A3: tối đa 4 lời gọi nơi cùng lúc là con số chọn để không dồn tải; chưa đo.
- A4: trước đây `openMyTrip` mở danh sách chuyến vì mã chuyến mẫu không có trên máy chủ (`lib/app/community_navigator.dart:46`). Nối xong thì mở thẳng chuyến. Chỗ gọi khác: `person_screen.dart:251` (`_openTogether`, chuyến chung) dùng mã mẫu `my-da-nang`; trước khi staging có chuyến chung, mở mục này sẽ ra màn lỗi. Chấp nhận theo lời chốt "`main` lẫn thật và mẫu" (26/12); mục chuyến chung đang ẩn khi nối RD-08 (TASK-111).
- A5 — **Type B, Sang phán 26/12** (journal `2026-12-26-task-108-noi-cong-dong.md`; treo hard rule #3 cho đúng hai chỗ). Chép xong mở chuyến ngay nên trong `test/features/shared_trip/use_trip_sheets_test.dart`:

  | Ca | Dòng | Cũ | Mới |
  |---|---|---|---|
  | "chép xong mà tải lại lỗi thì vẫn mở được chuyến đã chép…" | 104 | `['my-trip:copy-t1']` | `['my-trip:copy-t1', 'my-trip:copy-t1']` (một lần sau khi chép, một lần khi bấm Mở chuyến đã chép) |
  | "TC-T093-4 / AC-T093-2…" | 143 | `['my-trip:copy-t1']` | `['my-trip:copy-t1', 'my-trip:copy-t1']` |

  Hai ca thêm một dòng `expect(navigator.calls, ['my-trip:copy-t1'])` ngay sau `tapVisible(tester, _submit)`. Ngoài hai dòng này, không đổi giá trị kỳ vọng nào khác; ca khác đỏ thì dừng, báo Sang.

## 12. Files to Create/Modify

- `lib/core/shared/community/data/shared_trip_api.dart` — sửa (thêm `copyTrip`)
- `lib/core/shared/community/data/place_name_api.dart` — tạo mới
- `lib/core/shared/community/data/remote_shared_trip_repository.dart` — tạo mới
- `lib/core/di/data_overrides.dart` — sửa (cổng `sharedTripRepositoryProvider`)
- `lib/app/community_navigator.dart` — sửa (`openMyTrip`)
- `lib/features/shared_trip/state/shared_trip_controller.dart` — sửa (`submit` giữ `isNew`)
- `lib/features/shared_trip/presentation/shared_trip_screen.dart` — sửa (`_useTrip`: chép xong mở chuyến)
- `lib/features/shared_trip/presentation/use_trip_sheets.dart` — sửa (lỗi từng ô)
- `test/core/shared/community/remote_shared_trip_repository_test.dart` — tạo mới
- `test/features/shared_trip/use_trip_sheets_test.dart` — sửa (ca TC-T113-8, TC-T113-14; hai dòng Type B ở §11 A5)
- `test/app/community_navigator_test.dart` — tạo mới
- `test/staging/community_shared_trip_staging_test.dart` — tạo mới
